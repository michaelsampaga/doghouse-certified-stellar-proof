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

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct CredentialRecord {
    pub issuer: Address,
    pub issued_at: u64,
    pub expires_at: u64,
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

    pub fn issue(
        env: Env,
        issuer: Address,
        credential_commitment: BytesN<32>,
        expires_at: u64,
    ) -> Result<CredentialRecord, ContractError> {
        issuer.require_auth();

        let configured_issuer: Address = env
            .storage()
            .instance()
            .get(&DataKey::Issuer)
            .ok_or(ContractError::NotInitialized)?;
        if configured_issuer != issuer {
            return Err(ContractError::IssuerMismatch);
        }
        let issued_at = env.ledger().timestamp();
        if expires_at <= issued_at {
            return Err(ContractError::InvalidExpiry);
        }
        let key = DataKey::Credential(credential_commitment);
        if env.storage().persistent().has(&key) {
            return Err(ContractError::DuplicateCredential);
        }
        let record = CredentialRecord {
            issuer,
            issued_at,
            expires_at,
        };
        env.storage().persistent().set(&key, &record);
        Ok(record)
    }

    pub fn get_status(env: Env, credential_commitment: BytesN<32>) -> Option<CredentialRecord> {
        env.storage()
            .persistent()
            .get(&DataKey::Credential(credential_commitment))
    }
}

#[cfg(test)]
mod test;
