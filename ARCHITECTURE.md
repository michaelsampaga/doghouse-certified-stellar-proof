# Architecture

## Purpose

This repository proves one narrow idea: a Doghouse Certified credential can be represented on Stellar by an opaque synthetic commitment whose issuance is authorized by one issuer and whose stored metadata can be read independently.

It does not implement the Doghouse Certified platform.

## Data flow

```text
synthetic BytesN<32> commitment
  -> authenticated Testnet issuer
  -> Soroban issue/get proof
  -> deployment evidence page
```

## Components

### Soroban contract

`contracts/credential-proof` contains the only executable trust-rail logic. Instance storage holds the configured issuer. Persistent storage maps an opaque 32-byte commitment to:

- issuer address;
- issuance ledger timestamp; and
- future expiry timestamp.

The contract exposes exactly three methods: `initialize`, `issue`, and `get_status`.

### Deployment record

`deployments/testnet.json` is the single source for public deployment identifiers. Null fields mean no corresponding external action has occurred. The repository never synthesizes or guesses contract or transaction IDs.

### Evidence page

`site/` contains a dependency-free static page. It reads the deployment record and exposes links only when real Testnet identifiers are present. It accepts no input and performs no contract lookup.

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
| `AlreadyInitialized` | An issuer is already configured |
| `NotInitialized` | Issuance was attempted before initialization |
| `IssuerMismatch` | The authenticated caller is not the configured issuer |
| `DuplicateCredential` | The commitment already has a record |
| `InvalidExpiry` | Expiry is not later than the ledger timestamp |

## Non-goals

This baseline has no token, payment, DeFi, custody, KYC, wallet connection, identity disclosure, live verifier, dynamic expiry, credential lifecycle beyond issuance, or Mainnet component.
