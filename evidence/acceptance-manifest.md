# Baseline acceptance manifest

This manifest maps every current claim to inspectable evidence. The committed deployment record contains a complete Testnet evidence set; automated checks reject partial or malformed identifiers.

| Requirement or claim | Evidence |
| --- | --- |
| Contract exposes only one constructor and two public calls | `contracts/credential-proof/src/lib.rs`; optimized WASM exports `__constructor`, `issue`, and `get_status` |
| Issuer is bound atomically at deployment | Test `constructor_binds_the_issuer_before_the_first_public_call`; constructor source in `contracts/credential-proof/src/lib.rs`; signed Testnet deployment supplies end-to-end evidence |
| Issuance requires issuer auth | Test `issue_requires_issuer_authentication` |
| Only configured issuer may issue | Test `non_issuer_address_returns_issuer_mismatch` |
| Duplicate commitment rejected | Test `duplicate_commitment_is_rejected` |
| Invalid expiry rejected | Test `past_or_present_expiry_is_rejected` |
| Unknown commitment returns no record | Test `unknown_commitment_returns_no_record` |
| Synthetic record can be issued and read | Test `authorized_issuer_can_issue_and_read_a_synthetic_commitment` |
| Static evidence page builds | Test `builds the static evidence page` |
| Public/private copy boundary enforced | `scripts/check-site.test.mjs`; `npm run site:check` |
| Deployment evidence is all-or-nothing | Tests `blocks on-chain identifiers while the pre-award deployment lock is active`, `blocks a deployment-status change before award approval`, and `accepts a complete Testnet deployment evidence record`; `npm run site:check` |
| Partial or malformed deployment evidence fails closed | Tests `fails closed when deployed evidence is incomplete`, `fails closed on whitespace deployment placeholders`, and `fails closed on malformed deployment identifiers` |
| Reviewer-facing visual baseline is present | `docs/screenshots/`; screenshot integrity test in `scripts/check-site.test.mjs` |
| Toolchain pinned | `rust-toolchain.toml`, `contracts/credential-proof/Cargo.toml`, `.github/workflows/ci.yml` |
| Reproducible WASM checksum | `835e06c6d6d403a75af1eaca6332261f92c778394b235c2da404120b7ed95cae`; reproduced locally and checked against `deployments/testnet.json` in public CI |
| Public CI | `.github/workflows/ci.yml`; badge and run history linked from `README.md` |
| Public repository URL | [github.com/michaelsampaga/doghouse-certified-stellar-proof](https://github.com/michaelsampaga/doghouse-certified-stellar-proof) |
| Testnet Contract ID | [`CAZLWQNOOZVOYC5WDJEMDI46XMMU7N43T35MQAG5I3WVMHSKX4ROZJ5U`](https://stellar.expert/explorer/testnet/contract/CAZLWQNOOZVOYC5WDJEMDI46XMMU7N43T35MQAG5I3WVMHSKX4ROZJ5U); `deployments/testnet.json` |
| Deployment transaction | [`0eedcce8e2f1acb32bdccdbc8e2f1e76ae9e333ebdd4095180e52ae3e1ab2742`](https://stellar.expert/explorer/testnet/tx/0eedcce8e2f1acb32bdccdbc8e2f1e76ae9e333ebdd4095180e52ae3e1ab2742); RPC status `SUCCESS`, ledger `4460658` |
| Synthetic issuance transaction | [`65bf9bb335e0def3e3457545711496d6fb5d5d9acb8247836e63753138afbe84`](https://stellar.expert/explorer/testnet/tx/65bf9bb335e0def3e3457545711496d6fb5d5d9acb8247836e63753138afbe84); RPC status `SUCCESS`, ledger `4460682` |
| Successful public read-back | `evidence/testnet-deployment.md`; `get_status` returned the same issuer and timestamps for the synthetic commitment |
| Public evidence-page URL | [michaelsampaga.github.io/doghouse-certified-stellar-proof](https://michaelsampaga.github.io/doghouse-certified-stellar-proof/) |

## Acceptance boundary

Passing this manifest demonstrates only a reproducible pre-award feasibility baseline with synthetic data. It does not demonstrate funded lifecycle work, private-platform integration, a live walletless verifier, production certification readiness, or Mainnet readiness. Any smoke deployment and static evidence-site publication recorded here are pre-award work and excluded from the proposed funded 160 hours.
