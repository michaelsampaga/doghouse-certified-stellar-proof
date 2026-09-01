# Security policy

## Supported scope

The current code is a pre-award, synthetic-data proof on Stellar Testnet. It is not supported for production certification, identity, financial, or Mainnet use.

Security reports about this repository may be sent to `michael@doghouse.ph`. Please include reproduction steps and avoid placing secrets or personal data in the report.

## Security properties in scope

- Initialization requires authorization from the address being configured as issuer.
- Issuance requires authorization and exact equality with the configured issuer.
- Duplicate commitments and non-future expiry values are rejected.
- A missing commitment returns no record.
- The repository and CI contain no deployment identity, secret, write token, or private-system credential.

## Secret handling

No Stellar secret is required for local tests or builds. If Testnet deployment is later approved, a disposable Testnet identity must be generated outside this repository and held by the Stellar CLI's secure local configuration. Secret values must never enter source files, command arguments captured in logs, screenshots, issues, commits, or chat.

## Known non-production limitations

- The current three-method baseline separates deployment from `initialize`. Authentication proves control of the supplied issuer address, but it does not prove that Doghouse or the deployer selected that address. The current WASM must therefore not be used in a public `deploy` then `initialize` sequence.
- Expiry is stored but not dynamically evaluated.
- No lifecycle exists after issuance.
- Persistent-storage TTL recovery is not implemented.
- No issuer rotation or multi-party governance exists.
- The commitment format is synthetic and not a production privacy guarantee.
- The evidence page depends on a static deployment manifest and is not a live verifier.
- Independent audit and production threat modeling have not occurred.

These are boundaries of the baseline, not claims that the risks are solved elsewhere.

## Deployment prerequisite

Before any award-approved Testnet deployment, the reviewed build must bind the intended issuer atomically during deployment, such as through a Soroban constructor or an equivalently reviewed atomic deployment flow. The deployment record must then identify the reviewed WASM checksum, contract ID, deployment transaction, synthetic issuance transaction, and timestamp. Until that work is approved and complete, repository checks require all on-chain identifiers to remain null.
