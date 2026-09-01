# Architecture

## Purpose

This repository proves one narrow idea: a Doghouse Certified credential can be represented on Stellar by an opaque synthetic commitment whose issuance is authorized by one issuer and whose stored metadata can be read independently.

It does not implement the Doghouse Certified platform.

## Data flow

```text
synthetic BytesN<32> commitment
  -> locally authenticated synthetic issuer
  -> undeployed Soroban issue/get baseline
  -> local evidence page
```

## Components

### Soroban contract

`contracts/credential-proof` contains the only executable trust-rail logic. Instance storage holds the configured issuer. Persistent storage maps an opaque 32-byte commitment to:

- issuer address;
- issuance ledger timestamp; and
- future expiry timestamp.

The contract exposes exactly three methods: `initialize`, `issue`, and `get_status`.

The current `initialize` method proves only that the supplied address authorized its own configuration. Because it is separate from deployment, it is not the trust root for a public deployment. Before an approved Testnet deployment, the intended issuer must be bound atomically during deployment. That deploy-safe change belongs to the proposed technical scope and is not represented as completed here.

### Deployment record

`deployments/testnet.json` is the single source for public deployment identifiers. Null fields mean no corresponding external action has occurred. While the repository is in its pre-award state, automated checks require the exact pending status and null contract, transaction, and deployment-time fields. The repository never synthesizes or guesses identifiers.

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
| `AlreadyInitialized` | An issuer is already configured |
| `NotInitialized` | Issuance was attempted before initialization |
| `IssuerMismatch` | The authenticated caller is not the configured issuer |
| `DuplicateCredential` | The commitment already has a record |
| `InvalidExpiry` | Expiry is not later than the ledger timestamp |

## Non-goals

This baseline has no token, payment, DeFi, custody, KYC, wallet connection, identity disclosure, live verifier, dynamic expiry, credential lifecycle beyond issuance, or Mainnet component.
