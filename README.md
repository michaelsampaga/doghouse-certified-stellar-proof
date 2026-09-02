# Doghouse Certified × Stellar

[![Verify public proof](https://github.com/michaelsampaga/doghouse-certified-stellar-proof/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/michaelsampaga/doghouse-certified-stellar-proof/actions/workflows/ci.yml)

**Doghouse Certified is the platform. Stellar is the trust rail.**

Doghouse Certified is a standards-led certification platform for dog-welcoming venues. It structures a venue-scoped readiness assessment across six pillars, keeps evidence and findings private, requires independent review and an authorized human decision, and publishes a clear credential status for guests.

The platform is in private beta, demonstrates its workflow with synthetic records, and is preparing its first external café pilot. The proposed 30-day Stellar integration will make the issuer-recorded lifecycle status independently checkable without exposing the assessment behind it.

This public repository isolates a narrower, pre-award Soroban feasibility proof from the private product. The baseline binds one authorized Testnet issuer at deployment, records one opaque synthetic credential commitment, and makes that minimal issue/read record independently readable.

It is not a production certification system. It contains no Doghouse Certified standards, assessment evidence, customer data, reviewer rationale, scoring logic, or private-platform code.

## Problem

“Dog-friendly” claims are easy to publish but rarely show what was assessed, who governed the decision, or whether a venue still meets the standard. Venue operators need a practical route to readiness, while dog guardians and guests need a current trust signal rather than an unsupported label.

## Solution

Doghouse Certified turns a versioned operating standard, private evidence assessment, independent review, corrective action, and an authorized human decision into a clear public credential status. The proposed Soroban lifecycle will store only the minimum record needed to verify the issuer-recorded status on Stellar Testnet; standards, evidence, identities, reviewer reasoning, and certification logic stay private.

This is a **pre-award feasibility baseline**. The synthetic smoke deployment and static evidence-site publication are complete existing feasibility work and **not part of the proposed funded 160 hours**. The site is deployment evidence, **not the funded walletless verifier**.

## Features

- Atomic deployment binds the intended issuer before any public contract call.
- Authenticated issuance rejects the wrong issuer, duplicate commitments, and non-future expiry values.
- Public read access returns the stored synthetic record or no record for an unknown commitment.
- A strict deployment manifest exposes explorer links only when every required identifier is complete and valid.
- Reproducible builds use pinned Rust, Stellar CLI, Soroban SDK, Node.js, npm, and lockfiles.
- Tests and documentation enforce the boundary between this public proof and the private Doghouse Certified platform.

## How Stellar Is Used

1. Doghouse Certified privately evaluates evidence and makes the certification decision outside this repository.
2. When the smoke contract is deployed to Stellar Testnet, the intended issuer is bound atomically in the deployment transaction.
3. That issuer authenticates one synthetic `issue` call containing an opaque `BytesN<32>` commitment and a future expiry timestamp.
4. Soroban enforces issuer authorization and stores the minimal record.
5. Anyone can call `get_status` or inspect the public evidence links without accessing private Doghouse Certified evidence.

Stellar proves that the configured issuer recorded the displayed commitment and timestamps. It does **not** prove the underlying venue quality, certification judgment, identity, or legal validity.

## Reviewer Evidence

| Evidence | Reviewer path |
| --- | --- |
| Public repository | [github.com/michaelsampaga/doghouse-certified-stellar-proof](https://github.com/michaelsampaga/doghouse-certified-stellar-proof) |
| Final 30-day SOW | [Google Docs — Doghouse Certified InstaAward](https://docs.google.com/document/d/1hCirkxDRU1Yw3OCpABh-6hY3yRVrTMP2VgZXMNNl_EA/edit?usp=sharing) |
| Public CI | [Verify public proof](https://github.com/michaelsampaga/doghouse-certified-stellar-proof/actions/workflows/ci.yml) |
| Evidence site | [michaelsampaga.github.io/doghouse-certified-stellar-proof](https://michaelsampaga.github.io/doghouse-certified-stellar-proof/) |
| Testnet Contract ID | [`CAZLWQNO…X4ROZJ5U`](https://stellar.expert/explorer/testnet/contract/CAZLWQNOOZVOYC5WDJEMDI46XMMU7N43T35MQAG5I3WVMHSKX4ROZJ5U) |
| Deployment transaction | [`0eedcce8…e1ab2742`](https://stellar.expert/explorer/testnet/tx/0eedcce8e2f1acb32bdccdbc8e2f1e76ae9e333ebdd4095180e52ae3e1ab2742) |
| Synthetic issue transaction | [`65bf9bb3…38afbe84`](https://stellar.expert/explorer/testnet/tx/65bf9bb335e0def3e3457545711496d6fb5d5d9acb8247836e63753138afbe84) |
| Authorized Testnet issuer | [`GDH3DW7C…24ULV4FLT`](https://stellar.expert/explorer/testnet/account/GDH3DW7CED22CWQSZCAHSUL7YTXDC5PEOIRQYPQIS6G3KZL24ULV4FLT) |
| Reproducible WASM SHA-256 | `835e06c6d6d403a75af1eaca6332261f92c778394b235c2da404120b7ed95cae` |
| Exact smoke evidence | [`evidence/testnet-deployment.md`](evidence/testnet-deployment.md) |
| Acceptance map | [`evidence/acceptance-manifest.md`](evidence/acceptance-manifest.md) |

Current verified contract surface: deployment constructor `__constructor(issuer)`, public `issue`, and public `get_status`. The repository currently has seven passing Rust contract tests and nineteen Node evidence/boundary tests.

## Product Screenshots

These repository screenshots document the product-first reviewer journey and its current Testnet evidence. The linked contract and transaction records—not screenshots—are the authoritative on-chain proof. Neither the screenshots nor the site prove a funded walletless verifier, completed lifecycle functions, production readiness, or certification authority.

![Doghouse Certified product and trust-rail overview on desktop](docs/screenshots/pre-award-overview-desktop.png)

<table>
  <tr>
    <th width="34%">Mobile overview</th>
    <th width="66%">Reviewer evidence</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/pre-award-overview-mobile.png" alt="Doghouse Certified product overview on mobile"></td>
    <td><img src="docs/screenshots/pre-award-evidence-desktop.png" alt="Doghouse Certified current Testnet evidence"></td>
  </tr>
</table>

## Public Data Model

| Field | Public representation |
| --- | --- |
| Issuer | Authorized Stellar account address |
| Credential | Opaque `BytesN<32>` synthetic commitment |
| Issued at | Ledger timestamp at issuance |
| Expires at | Caller-supplied future timestamp |

The commitment is synthetic. Canonical private-record serialization and matching Rust/TypeScript vectors belong to the proposed funded work.

## Contract Behavior

- `__constructor(issuer)` requires authorization and atomically binds the single issuer during deployment.
- `issue(issuer, credential_commitment, expires_at)` requires issuer authorization, enforces exact issuer equality, rejects invalid expiry or a duplicate commitment, and stores the minimal record.
- `get_status(credential_commitment)` returns the stored record or `None`. This feasibility baseline stores expiry but does not dynamically evaluate it.

## Reproduce Locally

Required versions are pinned or documented:

- Rust `1.92.0` with `wasm32v1-none`, `rustfmt`, and `clippy`
- Stellar CLI `27.1.0`
- `soroban-sdk` `27.0.4`
- Node.js `24.14.0`
- npm `11.9.0`

```sh
cargo fmt --all --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
stellar contract build
shasum -a 256 target/wasm32v1-none/release/doghouse_credential_proof.wasm
npm test
npm run site:build
npm run site:check
```

The static page is generated in `dist/`. It reads a committed evidence manifest; it is not a walletless credential verifier and does not query the contract.

## Public/Private Boundary

The MIT-licensed proof is intentionally isolated. The Doghouse Certified application, standards, assessment workflows, evidence, reviewer decisions, integrations, and operational data remain private and are not dependencies of this repository.

## Proposed Funded Work

The following remain in the proposed 30-day InstaAward scope or later production work; they are not hidden functionality in this baseline:

- versioned canonical commitment serialization and matching Rust/TypeScript vectors;
- suspend and withdraw lifecycle transitions, status precedence, and dynamic read-time expiry;
- the walletless verifier and fail-closed RPC behavior;
- completed-lifecycle Testnet deployment and positive/negative transaction evidence;
- final reproducibility package, acceptance evidence, and tagged release;
- SDK or private-platform integration, which remains outside the InstaAward scope;
- Production-network deployment and security readiness, which remain future work.

See [ARCHITECTURE.md](ARCHITECTURE.md), [SECURITY.md](SECURITY.md), and the [acceptance manifest](evidence/acceptance-manifest.md) for the exact boundary.

## Team

**Michael Sampaga — Founder, product owner, and accountable technical builder.** Michael defines the trust model, governs implementation and QA, executes deployment, and owns acceptance of the public technical evidence.

Technical contact: `michael@doghouse.ph`
