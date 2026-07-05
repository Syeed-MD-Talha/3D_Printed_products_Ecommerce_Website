use crate::auth::model::{RefreshTokenRecord, UserAuthRecord};
use crate::error::{AppError, AppResult};
use crate::users::model::User;
use sqlx::{PgPool, Row};

pub async fn create_user(
    pool: &PgPool,
    name: &str,
    email: &str,
    password_hash: &str,
) -> AppResult<User> {
    let row = sqlx::query(
        "INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, 'user') RETURNING id, name, email, role",
    )
    .bind(name)
    .bind(email)
    .bind(password_hash)
    .fetch_one(pool)
    .await
    .map_err(|err| match err {
        sqlx::Error::Database(db_err) if db_err.code().as_deref() == Some("23505") => {
            AppError::conflict("A user with that email already exists")
        }
        _ => AppError::internal("Failed to create user"),
    })?;

    Ok(User {
        id: row.get("id"),
        name: row.get("name"),
        email: row.get("email"),
        role: row.get("role"),
    })
}

pub async fn create_admin_user(
    pool: &PgPool,
    name: &str,
    email: &str,
    password_hash: &str,
) -> AppResult<User> {
    let row = sqlx::query(
        "INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, 'admin') RETURNING id, name, email, role",
    )
    .bind(name)
    .bind(email)
    .bind(password_hash)
    .fetch_one(pool)
    .await
    .map_err(|err| match err {
        sqlx::Error::Database(db_err) if db_err.code().as_deref() == Some("23505") => {
            AppError::conflict("A user with that email already exists")
        }
        _ => AppError::internal("Failed to create admin user"),
    })?;

    Ok(User {
        id: row.get("id"),
        name: row.get("name"),
        email: row.get("email"),
        role: row.get("role"),
    })
}

pub async fn find_user_by_email(pool: &PgPool, email: &str) -> AppResult<Option<UserAuthRecord>> {
    let row =
        sqlx::query("SELECT id, name, email, role, password_hash FROM users WHERE email = $1")
            .bind(email)
            .fetch_optional(pool)
            .await
            .map_err(|_| AppError::internal("Failed to look up user"))?;

    Ok(row.map(|row| UserAuthRecord {
        id: row.get("id"),
        name: row.get("name"),
        email: row.get("email"),
        role: row.get("role"),
        password_hash: row.get("password_hash"),
    }))
}

pub async fn find_user_by_id(pool: &PgPool, user_id: i32) -> AppResult<Option<User>> {
    let row = sqlx::query("SELECT id, name, email, role FROM users WHERE id = $1")
        .bind(user_id)
        .fetch_optional(pool)
        .await
        .map_err(|_| AppError::internal("Failed to load user"))?;

    Ok(row.map(|row| User {
        id: row.get("id"),
        name: row.get("name"),
        email: row.get("email"),
        role: row.get("role"),
    }))
}

pub async fn list_users_with_refresh_tokens(pool: &PgPool) -> AppResult<Vec<RefreshTokenRecord>> {
    let rows = sqlx::query(
        "SELECT id, refresh_token_hash FROM users WHERE refresh_token_hash IS NOT NULL",
    )
    .fetch_all(pool)
    .await
    .map_err(|_| AppError::internal("Failed to look up refresh tokens"))?;

    Ok(rows
        .into_iter()
        .filter_map(|row| {
            let refresh_token_hash: Option<String> = row.get("refresh_token_hash");
            refresh_token_hash.map(|refresh_token_hash| RefreshTokenRecord {
                id: row.get("id"),
                refresh_token_hash,
            })
        })
        .collect())
}

pub async fn store_refresh_token_hash(
    pool: &PgPool,
    user_id: i32,
    refresh_token_hash: &str,
) -> AppResult<()> {
    sqlx::query("UPDATE users SET refresh_token_hash = $1 WHERE id = $2")
        .bind(refresh_token_hash)
        .bind(user_id)
        .execute(pool)
        .await
        .map_err(|_| AppError::internal("Failed to persist refresh token"))?;

    Ok(())
}

pub async fn clear_refresh_token_hash(pool: &PgPool, refresh_token_hash: &str) -> AppResult<()> {
    sqlx::query("UPDATE users SET refresh_token_hash = NULL WHERE refresh_token_hash = $1")
        .bind(refresh_token_hash)
        .execute(pool)
        .await
        .map_err(|_| AppError::internal("Failed to clear session"))?;

    Ok(())
}

pub async fn update_password_hash(
    pool: &PgPool,
    user_id: i32,
    password_hash: &str,
) -> AppResult<()> {
    sqlx::query("UPDATE users SET password_hash = $1 WHERE id = $2")
        .bind(password_hash)
        .bind(user_id)
        .execute(pool)
        .await
        .map_err(|_| AppError::internal("Failed to update password"))?;

    Ok(())
}

pub async fn upsert_pending_registration(
    pool: &PgPool,
    email: &str,
    name: &str,
    password_hash: &str,
    otp_hash: &str,
    expires_at: chrono::NaiveDateTime,
) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO pending_registrations (email, name, password_hash, otp_hash, expires_at)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (email)
         DO UPDATE SET name = EXCLUDED.name,
                       password_hash = EXCLUDED.password_hash,
                       otp_hash = EXCLUDED.otp_hash,
                       expires_at = EXCLUDED.expires_at",
    )
    .bind(email)
    .bind(name)
    .bind(password_hash)
    .bind(otp_hash)
    .bind(expires_at)
    .execute(pool)
    .await
    .map_err(|_| AppError::internal("Failed to store pending registration"))?;

    Ok(())
}

pub struct PendingRegistration {
    pub name: String,
    pub email: String,
    pub password_hash: String,
    pub otp_hash: String,
    pub expires_at: chrono::NaiveDateTime,
}

pub async fn find_pending_registration(
    pool: &PgPool,
    email: &str,
) -> AppResult<Option<PendingRegistration>> {
    let row = sqlx::query(
        "SELECT name, email, password_hash, otp_hash, expires_at FROM pending_registrations WHERE email = $1",
    )
    .bind(email)
    .fetch_optional(pool)
    .await
    .map_err(|_| AppError::internal("Failed to look up pending registration"))?;

    Ok(row.map(|row| PendingRegistration {
        name: row.get("name"),
        email: row.get("email"),
        password_hash: row.get("password_hash"),
        otp_hash: row.get("otp_hash"),
        expires_at: row.get("expires_at"),
    }))
}

pub async fn delete_pending_registration(pool: &PgPool, email: &str) -> AppResult<()> {
    sqlx::query("DELETE FROM pending_registrations WHERE email = $1")
        .bind(email)
        .execute(pool)
        .await
        .map_err(|_| AppError::internal("Failed to clean up pending registration"))?;

    Ok(())
}
