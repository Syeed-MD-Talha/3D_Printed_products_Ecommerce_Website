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
