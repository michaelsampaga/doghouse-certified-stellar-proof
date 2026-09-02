# Testnet smoke evidence

This is pre-award feasibility evidence for one synthetic issue/read flow. It is not the proposed funded credential lifecycle or walletless verifier.

## Public identifiers

| Item | Value |
| --- | --- |
| Network | Stellar Testnet |
| Authorized issuer | [`GDH3DW7CED22CWQSZCAHSUL7YTXDC5PEOIRQYPQIS6G3KZL24ULV4FLT`](https://stellar.expert/explorer/testnet/account/GDH3DW7CED22CWQSZCAHSUL7YTXDC5PEOIRQYPQIS6G3KZL24ULV4FLT) |
| Contract ID | [`CAZLWQNOOZVOYC5WDJEMDI46XMMU7N43T35MQAG5I3WVMHSKX4ROZJ5U`](https://stellar.expert/explorer/testnet/contract/CAZLWQNOOZVOYC5WDJEMDI46XMMU7N43T35MQAG5I3WVMHSKX4ROZJ5U) |
| WASM upload transaction | [`e3ca4c0bc5535aee95a9141f0d8730435429100031967aa8ded6d6b47bc7c99d`](https://stellar.expert/explorer/testnet/tx/e3ca4c0bc5535aee95a9141f0d8730435429100031967aa8ded6d6b47bc7c99d) |
| Contract deployment transaction | [`0eedcce8e2f1acb32bdccdbc8e2f1e76ae9e333ebdd4095180e52ae3e1ab2742`](https://stellar.expert/explorer/testnet/tx/0eedcce8e2f1acb32bdccdbc8e2f1e76ae9e333ebdd4095180e52ae3e1ab2742) |
| Synthetic issue transaction | [`65bf9bb335e0def3e3457545711496d6fb5d5d9acb8247836e63753138afbe84`](https://stellar.expert/explorer/testnet/tx/65bf9bb335e0def3e3457545711496d6fb5d5d9acb8247836e63753138afbe84) |
| Deployed at | `2026-09-02T05:27:57Z` |
| WASM SHA-256 | `835e06c6d6d403a75af1eaca6332261f92c778394b235c2da404120b7ed95cae` |

The local WASM hash and the hash reported for the deployed contract are identical.

## Synthetic record

The test commitment is deliberately synthetic and contains no Doghouse Certified customer, venue, assessment, or reviewer data.

```text
commitment: dc20260902000000000000000000000000000000000000000000000000000001
issuer: GDH3DW7CED22CWQSZCAHSUL7YTXDC5PEOIRQYPQIS6G3KZL24ULV4FLT
issued_at: 1788326997 (2026-09-02T05:29:57Z)
expires_at: 1893456000 (2030-01-01T00:00:00Z)
```

The signed `issue` invocation returned:

```json
{"expires_at":1893456000,"issued_at":1788326997,"issuer":"GDH3DW7CED22CWQSZCAHSUL7YTXDC5PEOIRQYPQIS6G3KZL24ULV4FLT"}
```

An unsigned `get_status` read immediately returned the same record:

```json
{"expires_at":1893456000,"issued_at":1788326997,"issuer":"GDH3DW7CED22CWQSZCAHSUL7YTXDC5PEOIRQYPQIS6G3KZL24ULV4FLT"}
```

RPC lookups reported `SUCCESS` for the deployment transaction at ledger `4460658` and the issue transaction at ledger `4460682`.

## Scope boundary

This smoke proof establishes that the accountable builder can compile, authorize, deploy, write, and read a minimal Soroban contract. It does not include suspend/withdraw transitions, status precedence, dynamic expiry evaluation, canonical private-record serialization, the walletless verifier, private-platform integration, production-network deployment, or production security claims. Those remain in the proposed funded scope or later production work as stated in the SOW.
