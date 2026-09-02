# Pre-award acceptance manifest

This manifest maps every current claim to inspectable evidence. Testnet identifiers remain absent until Michael Sampaga separately approves deployment.

| Requirement or claim | Evidence |
| --- | --- |
| Contract exposes only three methods | `contracts/credential-proof/src/lib.rs`; optimized WASM exports reported by `stellar contract build` |
| Initialization requires auth from the supplied address | Test `initialization_requires_issuer_authentication`; deploy-time trust-boundary prerequisite in `SECURITY.md` |
| Issuance requires issuer auth | Test `issue_requires_issuer_authentication` |
| Only configured issuer may issue | Test `non_issuer_address_returns_issuer_mismatch` |
| Duplicate commitment rejected | Test `duplicate_commitment_is_rejected` |
| Invalid expiry rejected | Test `past_or_present_expiry_is_rejected` |
| Unknown commitment returns no record | Test `unknown_commitment_returns_no_record` |
| Synthetic record can be issued and read | Test `authorized_issuer_can_issue_and_read_a_synthetic_commitment` |
| Static evidence page builds | Test `builds the static evidence page` |
| Public/private copy boundary enforced | `scripts/check-site.test.mjs`; `npm run site:check` |
| Pre-award deployment remains locked | Tests `blocks on-chain identifiers while the pre-award deployment lock is active` and `blocks a deployment-status change before award approval`; `npm run site:check` |
| Partial or malformed deployment evidence fails closed | Tests `fails closed when deployed evidence is incomplete`, `fails closed on whitespace deployment placeholders`, and `fails closed on malformed deployment identifiers` |
| Reviewer-facing visual baseline is present | `docs/screenshots/`; screenshot integrity test in `scripts/check-site.test.mjs` |
| Toolchain pinned | `rust-toolchain.toml`, `contracts/credential-proof/Cargo.toml`, `.github/workflows/ci.yml` |
| Local WASM checksum | `bc83afb05f6c8596fef24374568d2282cc55747c1c0e536cf07cc675140bff4c`; reproduced locally and checked against `deployments/testnet.json` in public CI |
| Public CI | `.github/workflows/ci.yml`; badge and run history linked from `README.md` |
| Public repository URL | [github.com/michaelsampaga/doghouse-certified-stellar-proof](https://github.com/michaelsampaga/doghouse-certified-stellar-proof) |
| Testnet contract ID | Not deployed — awaiting Michael Sampaga's approval |
| Deployment transaction | Not deployed — awaiting Michael Sampaga's approval |
| Synthetic issuance transaction | Not deployed — awaiting Michael Sampaga's approval |
| Public evidence-page URL | Not published — awaiting Michael Sampaga's approval |

## Acceptance boundary

Passing this manifest demonstrates only a reproducible pre-award baseline with synthetic data. It does not demonstrate funded lifecycle work, private-platform integration, a live walletless verifier, production certification readiness, or Mainnet readiness.
