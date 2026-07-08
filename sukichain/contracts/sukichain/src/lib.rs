#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, Address, Env, Vec,
};

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const INTEREST_RATE_BPS: u32 = 400; // 4% flat
const LOAN_MULTIPLIER: u32 = 3; // max loan = 3x contributions
const INITIAL_REPUTATION: u32 = 100;
const REPUTATION_PER_CONTRIBUTION: u32 = 10;
const REPUTATION_PER_REPAYMENT: u32 = 20;
const REPUTATION_PENALTY_DEFAULT: u32 = 20;
const MIN_REPUTATION_FOR_LOAN: u32 = 100;
const MIN_GROUP_SIZE: u32 = 4;
const MAX_GROUP_SIZE: u32 = 8;

// ---------------------------------------------------------------------------
// Data types
// ---------------------------------------------------------------------------

#[contracttype]
#[derive(Clone)]
pub struct Group {
    pub id: u64,
    pub members: Vec<Address>,
    pub contribution_amount: i128,
    pub contribution_interval_secs: u64,
    pub pool_balance: i128,
    pub created_at: u64,
}

#[contracttype]
#[derive(Clone)]
pub struct MemberRecord {
    pub address: Address,
    pub group_id: u64,
    pub total_contributed: i128,
    pub consecutive_on_time: u32,
    pub reputation_score: u32,
    pub active_loan_id: Option<u64>,
}

#[contracttype]
#[derive(Clone)]
pub struct LoanRecord {
    pub id: u64,
    pub group_id: u64,
    pub borrower: Address,
    pub principal: i128,
    pub interest_rate_bps: u32,
    pub vouchers: Vec<Address>,
    pub due_at: u64,
    pub disbursed: bool,
    pub repaid: bool,
    pub defaulted: bool,
}

#[contracttype]
pub enum DataKey {
    Group(u64),
    GroupCount,
    Member(Address),
    Loan(u64),
    LoanCount,
    LoansByGroup(u64),
    TokenAddress,
}

// ---------------------------------------------------------------------------
// Contract
// ---------------------------------------------------------------------------

#[contract]
pub struct SukiChain;

#[contractimpl]
impl SukiChain {
    // Initialize — set the mUSDC token address (call once after deploy)
    pub fn initialize(env: Env, admin: Address, token: Address) {
        if env.storage().instance().has(&DataKey::TokenAddress) {
            panic!("already initialized");
        }
        admin.require_auth();
        env.storage().instance().set(&DataKey::TokenAddress, &token);
    }

    // Create a lending group
    pub fn create_group(
        env: Env,
        caller: Address,
        members: Vec<Address>,
        contribution_amount: i128,
        contribution_interval_secs: u64,
    ) -> u64 {
        caller.require_auth();

        let size = members.len();
        if size < MIN_GROUP_SIZE || size > MAX_GROUP_SIZE {
            panic!("group size must be 4-8 members");
        }
        if contribution_amount <= 0 {
            panic!("contribution must be positive");
        }
        if !members.contains(&caller) {
            panic!("creator must be a group member");
        }

        let group_id: u64 = env
            .storage()
            .instance()
            .get(&DataKey::GroupCount)
            .unwrap_or(0u64);
        env.storage()
            .instance()
            .set(&DataKey::GroupCount, &(group_id + 1));

        let now = env.ledger().timestamp();
        let group = Group {
            id: group_id,
            members: members.clone(),
            contribution_amount,
            contribution_interval_secs,
            pool_balance: 0,
            created_at: now,
        };
        env.storage().instance().set(&DataKey::Group(group_id), &group);

        for i in 0..size {
            let member = members.get(i).unwrap();
            let record = MemberRecord {
                address: member.clone(),
                group_id,
                total_contributed: 0,
                consecutive_on_time: 0,
                reputation_score: INITIAL_REPUTATION,
                active_loan_id: None,
            };
            env.storage().instance().set(&DataKey::Member(member), &record);
        }

        group_id
    }

    // Contribute — member deposits mUSDC into the group pool
    pub fn contribute(env: Env, caller: Address, group_id: u64) {
        caller.require_auth();

        let mut group: Group = env
            .storage()
            .instance()
            .get(&DataKey::Group(group_id))
            .expect("group not found");

        if !group.members.contains(&caller) {
            panic!("not a group member");
        }

        let token_addr: Address = env
            .storage()
            .instance()
            .get(&DataKey::TokenAddress)
            .expect("token not set");

        // Transfer mUSDC from caller to this contract (pool)
        let token_client = soroban_sdk::token::Client::new(&env, &token_addr);
        token_client.transfer_from(
            &env.current_contract_address(),
            &caller,
            &env.current_contract_address(),
            &group.contribution_amount,
        );

        // Update pool
        group.pool_balance += group.contribution_amount;
        env.storage()
            .instance()
            .set(&DataKey::Group(group_id), &group);

        // Update member record
        let mut record: MemberRecord = env
            .storage()
            .instance()
            .get(&DataKey::Member(caller.clone()))
            .expect("member not found");
        record.total_contributed += group.contribution_amount;
        record.consecutive_on_time += 1;
        record.reputation_score += REPUTATION_PER_CONTRIBUTION;
        env.storage()
            .instance()
            .set(&DataKey::Member(caller), &record);
    }

    // Read-only: reputation score
    pub fn get_reputation(env: Env, address: Address) -> u32 {
        let record: MemberRecord = env
            .storage()
            .instance()
            .get(&DataKey::Member(address))
            .expect("member not found");
        record.reputation_score
    }

    // Read-only: group details
    pub fn get_group(env: Env, group_id: u64) -> Group {
        env.storage()
            .instance()
            .get(&DataKey::Group(group_id))
            .expect("group not found")
    }

    // Read-only: member record
    pub fn get_member(env: Env, address: Address) -> MemberRecord {
        env.storage()
            .instance()
            .get(&DataKey::Member(address))
            .expect("member not found")
    }

    // Read-only: get a single loan
    pub fn get_loan(env: Env, loan_id: u64) -> LoanRecord {
        env.storage()
            .instance()
            .get(&DataKey::Loan(loan_id))
            .expect("loan not found")
    }

    // Read-only: get token address
    pub fn get_token(env: Env) -> Address {
        env.storage()
            .instance()
            .get(&DataKey::TokenAddress)
            .expect("token not set")
    }

    // Read-only: get all loans for a group
    pub fn get_group_loans(env: Env, group_id: u64) -> Vec<LoanRecord> {
        let loan_ids: Vec<u64> = env
            .storage()
            .instance()
            .get(&DataKey::LoansByGroup(group_id))
            .unwrap_or(Vec::new(&env));

        let mut loans = Vec::new(&env);
        for i in 0..loan_ids.len() {
            let lid = loan_ids.get(i).unwrap();
            let loan: LoanRecord = env
                .storage()
                .instance()
                .get(&DataKey::Loan(lid))
                .expect("loan not found");
            loans.push_back(loan);
        }
        loans
    }

    // Request a loan
    pub fn request_loan(
        env: Env,
        caller: Address,
        group_id: u64,
        amount: i128,
        duration_secs: u64,
    ) -> u64 {
        caller.require_auth();

        let group: Group = env
            .storage()
            .instance()
            .get(&DataKey::Group(group_id))
            .expect("group not found");

        if !group.members.contains(&caller) {
            panic!("not a group member");
        }

        let mut record: MemberRecord = env
            .storage()
            .instance()
            .get(&DataKey::Member(caller.clone()))
            .expect("member not found");

        if record.reputation_score < MIN_REPUTATION_FOR_LOAN {
            panic!("reputation too low");
        }
        if record.active_loan_id.is_some() {
            panic!("already has active loan");
        }

        let max_loan = record.total_contributed * (LOAN_MULTIPLIER as i128);
        if amount > max_loan {
            panic!("exceeds loan cap");
        }
        if amount <= 0 {
            panic!("amount must be positive");
        }

        let loan_id: u64 = env
            .storage()
            .instance()
            .get(&DataKey::LoanCount)
            .unwrap_or(0u64);
        env.storage()
            .instance()
            .set(&DataKey::LoanCount, &(loan_id + 1));

        let now = env.ledger().timestamp();
        let loan = LoanRecord {
            id: loan_id,
            group_id,
            borrower: caller.clone(),
            principal: amount,
            interest_rate_bps: INTEREST_RATE_BPS,
            vouchers: Vec::new(&env),
            due_at: now + duration_secs,
            disbursed: false,
            repaid: false,
            defaulted: false,
        };
        env.storage()
            .instance()
            .set(&DataKey::Loan(loan_id), &loan);

        // Track loans by group
        let mut loans: Vec<u64> = env
            .storage()
            .instance()
            .get(&DataKey::LoansByGroup(group_id))
            .unwrap_or(Vec::new(&env));
        loans.push_back(loan_id);
        env.storage()
            .instance()
            .set(&DataKey::LoansByGroup(group_id), &loans);

        // Mark member as having active loan
        record.active_loan_id = Some(loan_id);
        env.storage()
            .instance()
            .set(&DataKey::Member(caller), &record);

        loan_id
    }

    // Vouch for a loan — if majority reached, auto-disburse
    pub fn vouch_for_loan(env: Env, caller: Address, loan_id: u64) {
        caller.require_auth();

        let mut loan: LoanRecord = env
            .storage()
            .instance()
            .get(&DataKey::Loan(loan_id))
            .expect("loan not found");

        if loan.disbursed {
            panic!("loan already disbursed");
        }
        if loan.repaid || loan.defaulted {
            panic!("loan already closed");
        }
        if loan.vouchers.contains(&caller) {
            panic!("already vouched");
        }
        if loan.borrower == caller {
            panic!("borrower cannot vouch for own loan");
        }

        let group: Group = env
            .storage()
            .instance()
            .get(&DataKey::Group(loan.group_id))
            .expect("group not found");

        if !group.members.contains(&caller) {
            panic!("not a group member");
        }

        // Add voucher
        loan.vouchers.push_back(caller);

        // Check majority: need > half of OTHER members
        let total_other = group.members.len() - 1;
        let majority = total_other / 2 + 1;
        let should_disburse = loan.vouchers.len() >= majority;

        if should_disburse {
            // Transfer from pool to borrower
            let token_addr: Address = env
                .storage()
                .instance()
                .get(&DataKey::TokenAddress)
                .expect("token not set");
            let token_client = soroban_sdk::token::Client::new(&env, &token_addr);
            token_client.transfer(
                &env.current_contract_address(),
                &loan.borrower,
                &loan.principal,
            );

            // Update pool
            let mut updated_group = group.clone();
            updated_group.pool_balance -= loan.principal;
            env.storage()
                .instance()
                .set(&DataKey::Group(group.id), &updated_group);

            loan.disbursed = true;
        }

        env.storage()
            .instance()
            .set(&DataKey::Loan(loan_id), &loan);
    }

    // Repay loan — borrower pays principal + interest back to pool
    pub fn repay_loan(env: Env, caller: Address, loan_id: u64) {
        caller.require_auth();

        let mut loan: LoanRecord = env
            .storage()
            .instance()
            .get(&DataKey::Loan(loan_id))
            .expect("loan not found");

        if loan.borrower != caller {
            panic!("only borrower can repay");
        }
        if !loan.disbursed {
            panic!("loan not yet disbursed");
        }
        if loan.repaid {
            panic!("already repaid");
        }
        if loan.defaulted {
            panic!("loan defaulted");
        }

        let interest = loan.principal * (loan.interest_rate_bps as i128) / 10_000;
        let total_due = loan.principal + interest;

        let token_addr: Address = env
            .storage()
            .instance()
            .get(&DataKey::TokenAddress)
            .expect("token not set");

        // Transfer from borrower to contract (pool)
        let token_client = soroban_sdk::token::Client::new(&env, &token_addr);
        token_client.transfer_from(
            &env.current_contract_address(),
            &caller,
            &env.current_contract_address(),
            &total_due,
        );

        // Update pool
        let mut group: Group = env
            .storage()
            .instance()
            .get(&DataKey::Group(loan.group_id))
            .expect("group not found");
        group.pool_balance += total_due;
        env.storage()
            .instance()
            .set(&DataKey::Group(loan.group_id), &group);

        // Mark repaid
        loan.repaid = true;
        env.storage()
            .instance()
            .set(&DataKey::Loan(loan_id), &loan);

        // Update member: clear active loan, boost reputation
        let mut record: MemberRecord = env
            .storage()
            .instance()
            .get(&DataKey::Member(caller.clone()))
            .expect("member not found");
        record.active_loan_id = None;
        record.reputation_score += REPUTATION_PER_REPAYMENT;
        env.storage()
            .instance()
            .set(&DataKey::Member(caller), &record);
    }

    // Check default — callable after due date if unpaid
    pub fn check_default(env: Env, loan_id: u64) {
        let mut loan: LoanRecord = env
            .storage()
            .instance()
            .get(&DataKey::Loan(loan_id))
            .expect("loan not found");

        if loan.repaid {
            panic!("loan already repaid");
        }
        if loan.defaulted {
            panic!("already defaulted");
        }
        if !loan.disbursed {
            panic!("loan not yet disbursed");
        }

        let now = env.ledger().timestamp();
        if now < loan.due_at {
            panic!("loan not yet due");
        }

        loan.defaulted = true;
        env.storage()
            .instance()
            .set(&DataKey::Loan(loan_id), &loan);

        // Penalize borrower
        let mut record: MemberRecord = env
            .storage()
            .instance()
            .get(&DataKey::Member(loan.borrower.clone()))
            .expect("member not found");
        record.active_loan_id = None;
        if record.reputation_score >= REPUTATION_PENALTY_DEFAULT {
            record.reputation_score -= REPUTATION_PENALTY_DEFAULT;
        } else {
            record.reputation_score = 0;
        }
        env.storage()
            .instance()
            .set(&DataKey::Member(loan.borrower), &record);
    }
}

mod test;
