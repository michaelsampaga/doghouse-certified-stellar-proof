# Doghouse Certified × Stellar

[![Verify public proof](https://github.com/michaelsampaga/doghouse-certified-stellar-proof/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/michaelsampaga/doghouse-certified-stellar-proof/actions/workflows/ci.yml)

Doghouse Certified is an evidence-led certification platform for venues that want to welcome dogs clearly, safely, and professionally.

This repository contains a minimal, public Soroban baseline for publishing a privacy-preserving Doghouse Certified credential record on Stellar Testnet.

This repository is a **pre-award technical baseline**, not the proposed 30-day InstaAward delivery and not a production certification system. It demonstrates that one authenticated issuer can record one opaque synthetic credential commitment and that the stored record can be read publicly.

## Current status

- Contract implementation: complete locally
- Contract tests: 9 passing locally
- Contract surface: `initialize`, `issue`, `get_status`
- Data: synthetic only
- Network: Stellar Testnet only
- Testnet deployment: intentionally pending award approval
- Public GitHub repository: [michaelsampaga/doghouse-certified-stellar-proof](https://github.com/michaelsampaga/doghouse-certified-stellar-proof)
- Public CI: contract, site, boundary, deployment-lock, and checksum checks
- Evidence site: local only; not yet published

No contract ID, transaction hash, live verifier URL, or production-readiness claim is made. Public CI verifies only the reproducible pre-award baseline described here.

## Visual baseline

These screenshots are **local pre-award artifacts** captured from the repository's current static evidence page. They document the presentation and reproducible local baseline only. They **do not demonstrate Testnet deployment**, a live verifier, funded lifecycle functions, production readiness, or certification authority.

![Doghouse Certified Stellar pre-award technical baseline on desktop](docs/screenshots/pre-award-overview-desktop.png)

<table>
  <tr>
    <th width="34%">Mobile overview</th>
    <th width="66%">Local reviewer evidence</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/pre-award-overview-mobile.png" alt="Doghouse Certified Stellar pre-award technical baseline on mobile"></td>
    <td><img src="docs/screenshots/pre-award-evidence-desktop.png" alt="Local baseline evidence with Testnet deployment explicitly pending"></td>
  </tr>
</table>

## What the proof stores

| Field | Public representation |
| --- | --- |
| Issuer | Authorized Stellar account address |
| Credential | Opaque `BytesN<32>` synthetic commitment |
| Issued at | Ledger timestamp at issuance |
| Expires at | Caller-supplied future timestamp |

The repository contains no real assessment, identity, certificate, standards logic, reviewer rationale, or private application data.

## Contract behavior

- `initialize(issuer)` authenticates and stores one issuer. It can run only once. This separate-initialization shape is an undeployed code baseline, not a public deployment procedure; any approved deployment must bind the intended issuer atomically as described in [SECURITY.md](SECURITY.md).
- `issue(issuer, credential_commitment, expires_at)` authenticates the issuer, rejects an issuer mismatch, invalid expiry, or duplicate commitment, then stores the minimal record.
- `get_status(credential_commitment)` returns the stored record or `None`. It does not dynamically evaluate expiry.

## Reproduce locally

Required versions are pinned or documented:

- Rust `1.92.0` with `wasm32v1-none`, `rustfmt`, and `clippy`
- Stellar CLI `27.1.0`
- `soroban-sdk` `27.0.4`
- Node.js `24.14.0`
- npm `11.9.0`

Run:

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

The static page is generated in `dist/`. It is a deployment-evidence page, not a credential verifier.

## Public/private boundary

The MIT-licensed public proof is intentionally isolated. The Doghouse Certified application, certification standards, assessment workflows, evidence, reviewer decisions, integrations, and operational data remain private and are not dependencies of this repository.

## Excluded from this baseline

The following are proposed funded work or later production work—not hidden functionality in this repository:

- canonical Rust/TypeScript commitment generation;
- suspend, withdraw, renew, restore, or issuer-rotation lifecycle actions;
- dynamic expiry evaluation;
- walletless credential verification and fail-closed RPC behavior;
- SDK or private-platform integration;
- multi-issuer governance and storage recovery;
- Mainnet deployment; and
- production security or certification readiness.

See [ARCHITECTURE.md](ARCHITECTURE.md), [SECURITY.md](SECURITY.md), and [evidence/acceptance-manifest.md](evidence/acceptance-manifest.md) for the exact boundary and reviewer evidence map.

## Author

Created by Michael Sampaga. Technical contact: `michael@doghouse.ph`.
