# KapwaFi

> **Peer-backed micro-credit on Stellar — no collateral, no shakedowns, just people vouching for people.**

## Quick Start

```bash
cd sukichain-frontend && npm install && npm run dev
```

Open [http://localhost:5173](http://localhost:5173) — click **"Demo: See It Work"** to try the full loop instantly.

## Project Description

KapwaFi digitizes the Grameen-style joint-liability lending model on Stellar. Small trusted groups (4-8 members) pool mUSDC contributions into an on-chain treasury, build portable reputation scores through consistent participation, and unlock transparent, fixed-rate micro-loans backed by peer vouching instead of collateral. 4% flat interest vs ~20% from informal lenders. Built for the 99.6% of Philippine MSMEs locked out of formal credit.

| Field | Value |
|-------|-------|
| Contract Address | `CDYX7PMK2SBD763BJJGBVOMH3PHOKLZABRQLVCUDF72AZODR5DBJMWJN` |
| mUSDC Token | `CB74236ALKREJ3KJ4PFN3OEQ6M73MMVQSFJXAAK5P4EOC3WWCE4SUH2S` |
| Network | Stellar Testnet |
| GitHub | https://github.com/l9rins/KapwaFi |

---

## The Problem

Filipino micro-entrepreneurs — sari-sari store owners, market vendors, tricycle/jeepney drivers — are largely locked out of formal credit due to collateral and paperwork requirements. That pushes them to informal "5-6" lenders (~20% interest per short cycle, aggressive daily collection) or predatory loan apps (hidden fees, harassment-based collection). This isn't a niche issue — roughly **99.6% of Philippine businesses are MSMEs** operating inside this exact credit gap.

## The Solution

KapwaFi digitizes the **Grameen-style joint-liability lending model** on Stellar:

- Small trusted groups (4-8 members) pool contributions into an on-chain treasury
- Members build an **on-chain reputation score** through consistent participation
- Transparent, fixed-rate micro-loans backed by **peer vouching** instead of collateral
- **4% flat interest** vs. ~20% from informal lenders
- Loan cap of 3x your own total contributions
- Idle pooled funds can be supplied to a live Blend Capital pool to earn yield (supply-side only — stretch goal)

## Architecture

```
[Freighter Wallet] <────> [React Frontend] <────> [Soroban Contract]
                                                   │
                                                   ├── Group Registry
                                                   ├── Loan Manager
                                                   ├── Reputation Engine
                                                   └── mUSDC Token (SAC)
                                                         │
                                                         v  (idle funds, supply-side only)
                                                  [Blend Capital Pool]
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Smart Contract | Soroban (Rust) — `soroban-sdk v26.1.0` |
| Token | Stellar Asset Contract (mUSDC) |
| Network | Stellar Testnet |
| Frontend | React + TypeScript + Vite + Tailwind CSS |
| Wallet | Freighter browser extension (`@stellar/freighter-api`) |
| External (stretch) | Blend Capital SDK (supply-side only) |

## Deployed Contracts

| Contract | Address |
|----------|---------|
| KapwaFi Lending | `CDYX7PMK2SBD763BJJGBVOMH3PHOKLZABRQLVCUDF72AZODR5DBJMWJN` |
| mUSDC Token | `CB74236ALKREJ3KJ4PFN3OEQ6M73MMVQSFJXAAK5P4EOC3WWCE4SUH2S` |

## Local Development

### Prerequisites

- [Rust](https://rustup.rs/) with `wasm32v1-none` target
- [Stellar CLI](https://developers.stellar.org/docs/tools/cli/install-cli) v27+
- [Node.js](https://nodejs.org/) v18+
- [Freighter](https://freighter.app/) browser extension (testnet)

### Smart Contract

```bash
# Build the contract
cd sukichain
stellar contract build

# Run tests (requires compatible host dependencies)
cargo test --manifest-path contracts/kapwafi/Cargo.toml
```

### Frontend

```bash
cd sukichain-frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser with Freighter installed and set to Testnet.

## Smart Contract Functions

### Core (Demo-Critical Path)

| Function | Description |
|----------|-------------|
| `initialize(admin, token)` | Set the mUSDC token address |
| `create_group(caller, members, amount, interval)` | Create a lending group (4-8 members) |
| `contribute(caller, group_id)` | Deposit mUSDC into group pool, boost reputation |
| `request_loan(caller, group_id, amount, duration)` | Request a loan (eligibility checked) |
| `vouch_for_loan(caller, loan_id)` | Vouch for a loan request; auto-disburses at majority |
| `repay_loan(caller, loan_id)` | Repay principal + 4% interest, boost reputation |

### Read-Only

| Function | Description |
|----------|-------------|
| `get_group(group_id)` | Get group details |
| `get_member(address)` | Get member record |
| `get_reputation(address)` | Get reputation score |
| `get_loan(loan_id)` | Get loan details |
| `get_group_loans(group_id)` | Get all loans for a group |
| `get_token()` | Get mUSDC token address |

### Stretch

| Function | Description |
|----------|-------------|
| `check_default(loan_id)` | Mark a defaulted loan after due date |

## Business Rules

- **Interest rate**: 4% flat (hardcoded)
- **Loan cap**: 3x borrower's total contributions
- **Vouching threshold**: Majority (>50%) of other group members
- **Group size**: 4-8 members
- **Initial reputation**: 100 points
- **Reputation per contribution**: +10
- **Reputation per repayment**: +20
- **Reputation penalty on default**: -20
- **Minimum reputation for loan**: 100

## Product Features

- **Live Activity Feed** — real-time on-chain events from contract (`server.getEvents()`)
- **Reputation Leaderboard** — tiered credit scoring (Gold/Silver/Bronze) with on-chain reputation
- **Credit Profiles** — per-member reputation gauge, loan history, peer vouching stats
- **Admin Panel** — contract details, protocol parameters, deployer-only access
- **Network Detection** — automatic testnet mismatch warning in navbar
- **Transaction Polling** — `server.pollTransaction()` for confirmed ledger status
- **Stellar Expert Links** — every toast notification links to the transaction on Stellar Expert
- **Demo Mode** — one-click seeded demo with real on-chain vouching from generated keypairs

## Demo Script (3-Minute Pitch)

1. **Open landing page** — explain the problem: 99.6% MSMEs, credit gap, 5-6 lenders (30s)
2. **Click "Demo"** — shows the seed page (10s)
3. **Click "Seed Demo Group"** — generates accounts, creates group (30s)
4. **Go to Dashboard** — show members, reputation scores, pool balance (30s)
5. **Request Loan** — show eligibility, submit request (30s)
6. **Vouch** — switch wallets, vouch as group members (30s)
7. **Auto-disburse** — show loan received, pool balance updated (15s)
8. **Repay** — repay loan, show reputation increase (30s)

**Total: ~3 minutes**

## What Makes This Different

| Feature | KapwaFi | Traditional Microfinance | Loan Apps |
|---------|-----------|------------------------|-----------|
| Collateral | None (peer vouching) | Required | None but predatory |
| Interest | 4% flat | Varies | 20%+ with hidden fees |
| Transparency | On-chain, auditable | Opaque | Opaque |
| Collection | Community accountability | Field officers | Harassment |
| Reputation | On-chain, portable | Internal only | Black-box scoring |

## Demo Video

> *Recording coming soon — watch the full loop from group creation to loan repayment on Stellar Testnet.*

<!-- TODO: Embed Loom/YouTube demo here before hackathon submission -->

## Design Decisions

- **Single contract** instead of multiple — simpler for hackathon, easier to demo in 3 minutes
- **Immutable by design** — no upgradability complexity (mirrors Blend's own philosophy)
- **Blend Capital (supply-side only)** — idle pooled funds earn yield in a live Blend lending pool. Blend is overcollateralized and not suited for issuing uncollateralized loans — we use it only for the treasury yield layer
- **Demo seed page** — hidden dev-only route so judges can try the full loop without manually managing multiple wallets

## Roadmap

- [ ] Blend Capital supply-side integration (idle fund yield)
- [ ] Multi-group support per member
- [ ] Contribution history tracking with on-chain streaks
- [ ] Mobile-responsive PWA
- [ ] Fiat on/off-ramp integration (GCash, Maya)
- [ ] Production security audit
- [ ] Multi-language support (Filipino, Bisaya, Ilocano)

## License

MIT

---

**Built for the APAC Stellar Hackathon — Local Finance & Real World Access**

*One-line pitch: "KapwaFi turns the Filipino barkada's trust into bankable credit — no collateral, no shakedowns, just people vouching for people."*
