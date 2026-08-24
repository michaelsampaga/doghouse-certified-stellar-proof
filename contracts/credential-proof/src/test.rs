extern crate std;

use crate::{ContractError, CredentialProof, CredentialProofClient, CredentialRecord};
use soroban_sdk::{
    testutils::{Address as _, Ledger as _},
    Address, BytesN, Env,
};

fn registered_contract(env: &Env) -> CredentialProofClient<'_> {
    let contract_id = env.register(CredentialProof, ());
    CredentialProofClient::new(env, &contract_id)
}

#[test]
fn authenticated_initialization_succeeds_once() {
    let env = Env::default();
    env.mock_all_auths();
    let client = registered_contract(&env);
    let issuer = Address::generate(&env);

    client.initialize(&issuer);

    assert_eq!(
        client.try_initialize(&issuer),
        Err(Ok(ContractError::AlreadyInitialized))
    );
}

#[test]
fn initialization_requires_issuer_authentication() {
    let env = Env::default();
    let client = registered_contract(&env);
    let issuer = Address::generate(&env);

    assert!(client.try_initialize(&issuer).is_err());
}

#[test]
fn authorized_issuer_can_issue_and_read_a_synthetic_commitment() {
    let env = Env::default();
    env.mock_all_auths();
    env.ledger().set_timestamp(1_800_000_000);
    let client = registered_contract(&env);
    let issuer = Address::generate(&env);
    let commitment = BytesN::from_array(&env, &[7_u8; 32]);
    let expires_at = 1_800_086_400;

    client.initialize(&issuer);
    let record = client.issue(&issuer, &commitment, &expires_at);

    let expected = CredentialRecord {
        issuer,
        issued_at: 1_800_000_000,
        expires_at,
    };
    assert_eq!(record, expected);
    assert_eq!(client.get_status(&commitment), Some(expected));
}

#[test]
fn issue_before_initialization_returns_not_initialized() {
    let env = Env::default();
    env.mock_all_auths();
    env.ledger().set_timestamp(1_800_000_000);
    let client = registered_contract(&env);
    let issuer = Address::generate(&env);
    let commitment = BytesN::from_array(&env, &[8_u8; 32]);

    assert_eq!(
        client.try_issue(&issuer, &commitment, &1_800_086_400),
        Err(Ok(ContractError::NotInitialized))
    );
}

#[test]
fn non_issuer_address_returns_issuer_mismatch() {
    let env = Env::default();
    env.mock_all_auths();
    env.ledger().set_timestamp(1_800_000_000);
    let client = registered_contract(&env);
    let issuer = Address::generate(&env);
    let non_issuer = Address::generate(&env);
    let commitment = BytesN::from_array(&env, &[9_u8; 32]);
    client.initialize(&issuer);

    assert_eq!(
        client.try_issue(&non_issuer, &commitment, &1_800_086_400),
        Err(Ok(ContractError::IssuerMismatch))
    );
}

#[test]
fn issue_requires_issuer_authentication() {
    let env = Env::default();
    env.mock_all_auths();
    env.ledger().set_timestamp(1_800_000_000);
    let client = registered_contract(&env);
    let issuer = Address::generate(&env);
    let commitment = BytesN::from_array(&env, &[10_u8; 32]);
    client.initialize(&issuer);
    env.set_auths(&[]);

    assert!(client
        .try_issue(&issuer, &commitment, &1_800_086_400)
        .is_err());
}

#[test]
fn duplicate_commitment_is_rejected() {
    let env = Env::default();
    env.mock_all_auths();
    env.ledger().set_timestamp(1_800_000_000);
    let client = registered_contract(&env);
    let issuer = Address::generate(&env);
    let commitment = BytesN::from_array(&env, &[11_u8; 32]);
    let expires_at = 1_800_086_400;
    client.initialize(&issuer);
    client.issue(&issuer, &commitment, &expires_at);

    assert_eq!(
        client.try_issue(&issuer, &commitment, &expires_at),
        Err(Ok(ContractError::DuplicateCredential))
    );
}

#[test]
fn past_or_present_expiry_is_rejected() {
    let env = Env::default();
    env.mock_all_auths();
    env.ledger().set_timestamp(1_800_000_000);
    let client = registered_contract(&env);
    let issuer = Address::generate(&env);
    client.initialize(&issuer);

    let present_commitment = BytesN::from_array(&env, &[12_u8; 32]);
    assert_eq!(
        client.try_issue(&issuer, &present_commitment, &1_800_000_000),
        Err(Ok(ContractError::InvalidExpiry))
    );

    let past_commitment = BytesN::from_array(&env, &[13_u8; 32]);
    assert_eq!(
        client.try_issue(&issuer, &past_commitment, &1_799_999_999),
        Err(Ok(ContractError::InvalidExpiry))
    );
}

#[test]
fn unknown_commitment_returns_no_record() {
    let env = Env::default();
    let client = registered_contract(&env);
    let commitment = BytesN::from_array(&env, &[14_u8; 32]);

    assert_eq!(client.get_status(&commitment), None);
}
