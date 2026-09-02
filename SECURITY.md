# Security policy

## Supported scope

The current code is a pre-award, synthetic-data proof on Stellar Testnet. It is not supported for production certification, identity, financial, or production-network use.

Security reports about this repository may be sent to `michael@doghouse.ph`. Please include reproduction steps and avoid placing secrets or personal data in the report.

## Security properties in scope

- The deployment constructor requires authorization from the address being bound as issuer.
- Issuance requires authorization and exact equality with the configured issuer.
- Duplicate commitments and non-future expiry values are rejected.
- A missing commitment returns no record.
- The repository and CI contain no deployment identity, secret, write token, or private-system credential.

## Secret handling

No Stellar secret is required for local tests or builds. Testnet deployment uses a dedicated disposable identity held in the Stellar CLI's secure local configuration, separate from any production or funding-recipient wallet. Secret values must never enter source files, command arguments captured in logs, screenshots, issues, commits, or chat.

## Known non-production limitations

- Native `Env::register` tests automatically authorize constructor execution. They verify atomic issuer binding but are not represented as a negative constructor-authentication test; the signed Testnet deployment supplies the end-to-end evidence.
- Expiry is stored but not dynamically evaluated.
- No lifecycle exists after issuance.
- Persistent-storage TTL recovery is not implemented.
- No issuer rotation or multi-party governance exists.
- The commitment format is synthetic and not a production privacy guarantee.
- The evidence page depends on a static deployment manifest and is not a live verifier.
- Independent audit and production threat modeling have not occurred.

These are boundaries of the baseline, not claims that the risks are solved elsewhere.

## Deployment evidence rule

The reviewed build binds the intended issuer atomically through its Soroban constructor. The deployment record may move from pending to deployed only when the reviewed WASM checksum, Contract ID, deployment transaction, synthetic issuance transaction, and timestamp are all known. Repository checks reject every partial or malformed evidence state.
