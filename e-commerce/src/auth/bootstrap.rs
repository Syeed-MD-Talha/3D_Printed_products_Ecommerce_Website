use crate::auth::{repository, security};
use crate::error::{AppError, AppResult};
use sqlx::PgPool;
use std::env;

pub async fn bootstrap_admin(pool: &PgPool) -> AppResult<()> {
    let admin_name = env_or_default("ADMIN_NAME", "Admin");
    let admin_email = env_or_default("ADMIN_EMAIL", "admin@example.com");
    let admin_password = env_or_default("ADMIN_PASSWORD", "Admin123!");

    if let Some(existing) = repository::find_user_by_email(pool, &admin_email).await? {
        if existing.role == "admin" {
            println!("Admin account already exists for {}", admin_email);
            return Ok(());
        }

        return Err(AppError::conflict(format!(
            "Bootstrap admin email {} already belongs to a non-admin account",
            admin_email
        )));
    }

    let password_hash = security::hash_password(&admin_password)?;
    repository::create_admin_user(pool, &admin_name, &admin_email, &password_hash).await?;
    println!("Bootstrapped admin account for {}", admin_email);
    Ok(())
}

fn env_or_default(key: &str, default: &str) -> String {
    match env::var(key) {
        Ok(value) => value,
        Err(_) => {
            println!("{key} not set, using local default");
            default.to_string()
        }
    }
}
