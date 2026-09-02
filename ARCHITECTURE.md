# Architecture

## Purpose

This repository proves one narrow idea: a Doghouse Certified credential can be represented on Stellar by an opaque synthetic commitment whose issuance is authorized by one issuer and whose stored metadata can be read independently.

It does not implement the Doghouse Certified platform.

## Data flow

```text
synthetic BytesN<32> commitment
  -> intended Testnet issuer bound atomically at deployment
  -> authenticated Soroban issue and public get_status
  -> static deployment-evidence page
```

## Components

### Soroban contract

`contracts/credential-proof` contains the only executable trust-rail logic. Instance storage holds the configured issuer. Persistent storage maps an opaque 32-byte commitment to:

- issuer address;
- issuance ledger timestamp; and
- future expiry timestamp.

The contract exposes a deployment constructor, `__constructor(issuer)`, and exactly two public methods: `issue` and `get_status`.

The constructor requires authorization from the supplied issuer and stores that address inside the deployment transaction. There is no separately callable initializer, so another account cannot race the deployer to select itself as issuer. Native registration tests verify the atomic state binding; the real Testnet smoke transaction is the end-to-end deployment evidence.

### Deployment record

`deployments/testnet.json` is the single source for public deployment identifiers. Automated checks accept only one of two complete states: the exact pending record with null on-chain identifiers, or a deployed Testnet record with a valid Contract ID, deployment transaction, synthetic issue transaction, timestamp, and WASM checksum. Partial states fail closed. The repository never synthesizes or guesses identifiers.

### Evidence page

`site/` contains a dependency-free static page. It reads the deployment record and exposes links only when a complete Testnet evidence set is present. Partial or malformed evidence fails closed and produces no explorer link. The page accepts no user input and performs no contract lookup.

## Trust and privacy boundary

On-chain:

- one Stellar issuer address;
- one opaque synthetic commitment per record; and
- minimal timestamps.

Private and outside this repository:

- Doghouse Certified standards and certification logic;
- application and operational architecture;
- assessment evidence and reviewer rationale;
- identities, organizations, and production credentials; and
- private APIs, data models, and integrations.

The commitment is synthetic in this baseline. Canonical serialization, cross-language commitment compatibility, and production privacy analysis are explicitly deferred to funded work.

## Error behavior

| Error | Meaning |
| --- | --- |
| `NotInitialized` | The configured issuer record is unavailable, so issuance fails closed |
| `IssuerMismatch` | The authenticated caller is not the configured issuer |
| `DuplicateCredential` | The commitment already has a record |
| `InvalidExpiry` | Expiry is not later than the ledger timestamp |

## Non-goals

This baseline has no token, payment, DeFi, custody, KYC, wallet connection, identity disclosure, live verifier, dynamic expiry, credential lifecycle beyond issuance, or Mainnet component.
