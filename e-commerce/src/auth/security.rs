use crate::error::{AppError, AppResult};
use argon2::{
    Argon2,
    password_hash::{PasswordHasher, PasswordVerifier, phc::PasswordHash},
};

pub fn hash_password(password: &str) -> AppResult<String> {
    let argon2 = Argon2::default();
    let password_hash = argon2
        .hash_password(password.as_bytes())
        .map_err(|_| AppError::internal("Failed to hash password"))?;

    Ok(password_hash.to_string())
}

pub fn verify_password(password: &str, password_hash: &str) -> AppResult<()> {
    let parsed_hash = PasswordHash::new(password_hash)
        .map_err(|_| AppError::unauthorized("Invalid credentials"))?;

    Argon2::default()
        .verify_password(password.as_bytes(), &parsed_hash)
        .map_err(|_| AppError::unauthorized("Invalid credentials"))
}

pub fn hash_refresh_token(token: &str) -> AppResult<String> {
    hash_password(token)
}

pub fn verify_refresh_token(token: &str, password_hash: &str) -> AppResult<()> {
    verify_password(token, password_hash)
}

pub fn hash_otp(otp: &str) -> AppResult<String> {
    hash_password(otp)
}

pub fn verify_otp(otp: &str, otp_hash: &str) -> AppResult<()> {
    verify_password(otp, otp_hash)
}
