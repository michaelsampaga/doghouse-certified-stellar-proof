#![no_std]

use soroban_sdk::{contract, contracterror, contractimpl, contracttype, Address, BytesN, Env};

#[contract]
pub struct CredentialProof;

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum ContractError {
    AlreadyInitialized = 1,
    NotInitialized = 2,
    IssuerMismatch = 3,
    DuplicateCredential = 4,
    InvalidExpiry = 5,
}

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Issuer,
    Credential(BytesN<32>),
}

#[contractimpl]
impl CredentialProof {
    pub fn initialize(env: Env, issuer: Address) -> Result<(), ContractError> {
        issuer.require_auth();

        if env.storage().instance().has(&DataKey::Issuer) {
            return Err(ContractError::AlreadyInitialized);
        }

        env.storage().instance().set(&DataKey::Issuer, &issuer);
        Ok(())
    }
}

#[cfg(test)]
mod test;
