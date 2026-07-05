use crate::error::{AppError, AppResult};
use crate::users::{
    dto::{CreateUserInput, UpdateUserInput},
    model::User,
    repository,
};
use sqlx::PgPool;

pub async fn list_users(pool: &PgPool) -> AppResult<Vec<User>> {
    repository::list_users(pool).await
}

pub async fn create_user(pool: &PgPool, payload: CreateUserInput) -> AppResult<User> {
    repository::create_user(pool, payload).await
}

pub async fn get_user(pool: &PgPool, id: i32) -> AppResult<User> {
    repository::get_user(pool, id)
        .await?
        .ok_or_else(|| AppError::not_found(format!("User with id {} was not found", id)))
}

pub async fn update_user(
    pool: &PgPool,
    actor: User,
    id: i32,
    payload: UpdateUserInput,
) -> AppResult<User> {
    ensure_admin(&actor)?;
    repository::update_user(pool, id, payload)
        .await?
        .ok_or_else(|| AppError::not_found(format!("User with id {} was not found", id)))
}

pub async fn delete_user(pool: &PgPool, actor: User, id: i32) -> AppResult<()> {
    ensure_admin(&actor)?;
    if actor.id == id {
        return Err(AppError::forbidden("You cannot delete your own account"));
    }
    if repository::delete_user(pool, id).await? {
        Ok(())
    } else {
        Err(AppError::not_found(format!(
            "User with id {} was not found",
            id
        )))
    }
}

fn ensure_admin(actor: &User) -> AppResult<()> {
    if actor.role == "admin" {
        Ok(())
    } else {
        Err(AppError::forbidden("Admin permission required"))
    }
}
