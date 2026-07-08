#![cfg(test)]

use soroban_sdk::{testutils::Address as _, Address, Env, Vec};

use crate::{SukiChain, SukiChainClient};

fn create_token(env: &Env) -> Address {
    env.register_stellar_asset_contract(Address::generate(env))
}

fn setup() -> (Env, SukiChainClient, Address) {
    let env = Env::default();
    env.mock_all_auths();
    let contract = env.register(SukiChain, ());
    let client = SukiChainClient::new(&env, &contract);
    let admin = Address::generate(&env);
    let token = create_token(&env);
    client.initialize(&admin, &token);
    (env, client, token)
}

fn mint_tokens(env: &Env, token: &Address, to: &Address, amount: i128) {
    let token_client = soroban_sdk::token::Client::new(env, token);
    token_client.mint(to, &amount);
}

#[test]
fn test_create_group() {
    let (env, client, _token) = setup();
    let alice = Address::generate(&env);
    let bob = Address::generate(&env);
    let carol = Address::generate(&env);
    let dave = Address::generate(&env);

    let members: Vec<Address> = vec![&env, alice.clone(), bob.clone(), carol.clone(), dave.clone()];
    let group_id = client.create_group(&alice, &members, &1000, &86400);
    assert_eq!(group_id, 0);

    let group = client.get_group(&0);
    assert_eq!(group.members.len(), 4);
    assert_eq!(group.contribution_amount, 1000);
    assert_eq!(group.pool_balance, 0);
}

#[test]
#[should_panic(expected = "group size must be 4-8 members")]
fn test_create_group_too_small() {
    let (env, client, _token) = setup();
    let alice = Address::generate(&env);
    let bob = Address::generate(&env);
    let members: Vec<Address> = vec![&env, alice, bob];
    client.create_group(&Address::generate(&env), &members, &1000, &86400);
}

#[test]
fn test_contribute() {
    let (env, client, token) = setup();
    let alice = Address::generate(&env);
    let bob = Address::generate(&env);
    let carol = Address::generate(&env);
    let dave = Address::generate(&env);

    let members: Vec<Address> = vec![&env, alice.clone(), bob.clone(), carol.clone(), dave.clone()];
    client.create_group(&alice, &members, &1000, &86400);

    mint_tokens(&env, &token, &alice, 10_000);
    client.contribute(&alice, &0);

    let group = client.get_group(&0);
    assert_eq!(group.pool_balance, 1000);

    let record = client.get_member(&alice);
    assert_eq!(record.total_contributed, 1000);
    assert_eq!(record.reputation_score, 110);
    assert_eq!(record.consecutive_on_time, 1);
}

#[test]
fn test_request_loan_eligible() {
    let (env, client, token) = setup();
    let alice = Address::generate(&env);
    let bob = Address::generate(&env);
    let carol = Address::generate(&env);
    let dave = Address::generate(&env);

    let members: Vec<Address> = vec![&env, alice.clone(), bob.clone(), carol.clone(), dave.clone()];
    client.create_group(&alice, &members, &1000, &86400);

    mint_tokens(&env, &token, &alice, 10_000);
    client.contribute(&alice, &0);

    let loan_id = client.request_loan(&alice, &0, &2000, &2592000);
    assert_eq!(loan_id, 0);

    let loan = client.get_loan(&0);
    assert_eq!(loan.principal, 2000);
    assert_eq!(loan.interest_rate_bps, 400);
    assert_eq!(loan.disbursed, false);
}

#[test]
#[should_panic(expected = "exceeds loan cap")]
fn test_request_loan_over_cap() {
    let (env, client, token) = setup();
    let alice = Address::generate(&env);
    let bob = Address::generate(&env);
    let carol = Address::generate(&env);
    let dave = Address::generate(&env);

    let members: Vec<Address> = vec![&env, alice.clone(), bob.clone(), carol.clone(), dave.clone()];
    client.create_group(&alice, &members, &1000, &86400);

    mint_tokens(&env, &token, &alice, 10_000);
    client.contribute(&alice, &0);

    client.request_loan(&alice, &0, &4000, &2592000);
}

#[test]
fn test_vouch_and_disburse() {
    let (env, client, token) = setup();
    let alice = Address::generate(&env);
    let bob = Address::generate(&env);
    let carol = Address::generate(&env);
    let dave = Address::generate(&env);

    let members: Vec<Address> = vec![&env, alice.clone(), bob.clone(), carol.clone(), dave.clone()];
    client.create_group(&alice, &members, &1000, &86400);

    // Fund the pool
    for member in [&alice, &bob, &carol, &dave] {
        mint_tokens(&env, &token, &member, 10_000);
        client.contribute(&member, &0);
    }

    let group = client.get_group(&0);
    assert_eq!(group.pool_balance, 4000);

    // Alice requests a loan
    let loan_id = client.request_loan(&alice, &0, &2000, &2592000);

    // Bob vouches
    client.vouch_for_loan(&bob, &loan_id);
    let loan = client.get_loan(&loan_id);
    assert_eq!(loan.vouchers.len(), 1);
    assert_eq!(loan.disbursed, false);

    // Carol vouches → majority reached → auto-disburse
    client.vouch_for_loan(&carol, &loan_id);
    let loan = client.get_loan(&loan_id);
    assert_eq!(loan.vouchers.len(), 2);
    assert_eq!(loan.disbursed, true);

    // Pool should be 2000
    let group = client.get_group(&0);
    assert_eq!(group.pool_balance, 2000);
}

#[test]
fn test_repay_loan() {
    let (env, client, token) = setup();
    let alice = Address::generate(&env);
    let bob = Address::generate(&env);
    let carol = Address::generate(&env);
    let dave = Address::generate(&env);

    let members: Vec<Address> = vec![&env, alice.clone(), bob.clone(), carol.clone(), dave.clone()];
    client.create_group(&alice, &members, &1000, &86400);

    // Fund pool
    for member in [&alice, &bob, &carol, &dave] {
        mint_tokens(&env, &token, &member, 10_000);
        client.contribute(&member, &0);
    }

    // Request + vouch + disburse
    let loan_id = client.request_loan(&alice, &0, &2000, &2592000);
    client.vouch_for_loan(&bob, &loan_id);
    client.vouch_for_loan(&carol, &loan_id);

    // Alice needs tokens to repay (2000 + 4% = 2080)
    mint_tokens(&env, &token, &alice, 10_000);
    client.repay_loan(&alice, &loan_id);

    let loan = client.get_loan(&loan_id);
    assert_eq!(loan.repaid, true);

    let group = client.get_group(&0);
    assert_eq!(group.pool_balance, 4080);

    let record = client.get_member(&alice);
    assert_eq!(record.reputation_score, 100 + 10 + 20);
}

#[test]
fn test_get_reputation() {
    let (env, client, token) = setup();
    let alice = Address::generate(&env);
    let bob = Address::generate(&env);
    let carol = Address::generate(&env);
    let dave = Address::generate(&env);

    let members: Vec<Address> = vec![&env, alice.clone(), bob.clone(), carol.clone(), dave.clone()];
    client.create_group(&alice, &members, &1000, &86400);

    assert_eq!(client.get_reputation(&alice), 100);

    mint_tokens(&env, &token, &alice, 10_000);
    client.contribute(&alice, &0);

    assert_eq!(client.get_reputation(&alice), 110);
}
