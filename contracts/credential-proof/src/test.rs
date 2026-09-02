extern crate std;

use crate::{
    ContractError, CredentialProof, CredentialProofArgs, CredentialProofClient, CredentialRecord,
};
use soroban_sdk::{
    testutils::{Address as _, Ledger as _},
    Address, BytesN, Env,
};

fn registered_contract<'a>(env: &'a Env, issuer: &Address) -> CredentialProofClient<'a> {
    let contract_id = env.register(CredentialProof, CredentialProofArgs::__constructor(issuer));
    CredentialProofClient::new(env, &contract_id)
}

#[test]
fn constructor_binds_the_issuer_before_the_first_public_call() {
    let env = Env::default();
    env.mock_all_auths();
    env.ledger().set_timestamp(1_800_000_000);
    let issuer = Address::generate(&env);
    let client = registered_contract(&env, &issuer);
    let commitment = BytesN::from_array(&env, &[6_u8; 32]);

    assert!(client
        .try_issue(&issuer, &commitment, &1_800_086_400)
        .is_ok());
}

#[test]
fn authorized_issuer_can_issue_and_read_a_synthetic_commitment() {
    let env = Env::default();
    env.mock_all_auths();
    env.ledger().set_timestamp(1_800_000_000);
    let issuer = Address::generate(&env);
    let client = registered_contract(&env, &issuer);
    let commitment = BytesN::from_array(&env, &[7_u8; 32]);
    let expires_at = 1_800_086_400;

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
fn non_issuer_address_returns_issuer_mismatch() {
    let env = Env::default();
    env.mock_all_auths();
    env.ledger().set_timestamp(1_800_000_000);
    let issuer = Address::generate(&env);
    let client = registered_contract(&env, &issuer);
    let non_issuer = Address::generate(&env);
    let commitment = BytesN::from_array(&env, &[9_u8; 32]);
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
    let issuer = Address::generate(&env);
    let client = registered_contract(&env, &issuer);
    let commitment = BytesN::from_array(&env, &[10_u8; 32]);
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
    let issuer = Address::generate(&env);
    let client = registered_contract(&env, &issuer);
    let commitment = BytesN::from_array(&env, &[11_u8; 32]);
    let expires_at = 1_800_086_400;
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
    let issuer = Address::generate(&env);
    let client = registered_contract(&env, &issuer);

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
    let issuer = Address::generate(&env);
    let client = registered_contract(&env, &issuer);
    let commitment = BytesN::from_array(&env, &[14_u8; 32]);

    assert_eq!(client.get_status(&commitment), None);
}
