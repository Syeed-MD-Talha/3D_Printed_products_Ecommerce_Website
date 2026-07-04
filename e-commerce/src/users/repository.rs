use crate::error::{AppError, AppResult};
use crate::users::{
    dto::{CreateUserInput, UpdateUserInput},
    model::User,
};
use sqlx::{PgPool, Row};

pub async fn list_users(pool: &PgPool) -> AppResult<Vec<User>> {
    let rows = sqlx::query("SELECT id, name, email, role FROM users ORDER BY id")
        .fetch_all(pool)
        .await
        .map_err(|_| AppError::internal("Failed to load users from the database"))?;

    Ok(rows
        .into_iter()
        .map(|row| User {
            id: row.get("id"),
            name: row.get("name"),
            email: row.get("email"),
            role: row.get("role"),
        })
        .collect())
}

pub async fn create_user(pool: &PgPool, payload: CreateUserInput) -> AppResult<User> {
    let row =
        sqlx::query("INSERT INTO users (name, email, role) VALUES ($1, $2, 'user') RETURNING id, name, email, role")
            .bind(&payload.name)
            .bind(&payload.email)
            .fetch_one(pool)
            .await
            .map_err(|_| AppError::internal("Failed to create user in the database"))?;

    Ok(User {
        id: row.get("id"),
        name: row.get("name"),
        email: row.get("email"),
        role: row.get("role"),
    })
}

pub async fn get_user(pool: &PgPool, id: i32) -> AppResult<Option<User>> {
    let row = sqlx::query("SELECT id, name, email, role FROM users WHERE id = $1")
        .bind(id)
        .fetch_optional(pool)
        .await
        .map_err(|_| AppError::internal("Failed to fetch user from the database"))?;

    Ok(row.map(|row| User {
        id: row.get("id"),
        name: row.get("name"),
        email: row.get("email"),
        role: row.get("role"),
    }))
}

pub async fn update_user(
    pool: &PgPool,
    id: i32,
    payload: UpdateUserInput,
) -> AppResult<Option<User>> {
    let row = sqlx::query(
        "UPDATE users SET name = $1, email = $2 WHERE id = $3 RETURNING id, name, email, role",
    )
    .bind(&payload.name)
    .bind(&payload.email)
    .bind(id)
    .fetch_optional(pool)
    .await
    .map_err(|_| AppError::internal("Failed to update user in the database"))?;

    Ok(row.map(|row| User {
        id: row.get("id"),
        name: row.get("name"),
        email: row.get("email"),
        role: row.get("role"),
    }))
}

pub async fn delete_user(pool: &PgPool, id: i32) -> AppResult<bool> {
    let result = sqlx::query("DELETE FROM users WHERE id = $1")
        .bind(id)
        .execute(pool)
        .await
        .map_err(|_| AppError::internal("Failed to delete user from the database"))?;

    Ok(result.rows_affected() > 0)
}
