extern crate std;

use crate::{ContractError, CredentialProof, CredentialProofClient};
use soroban_sdk::{testutils::Address as _, Address, Env};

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

