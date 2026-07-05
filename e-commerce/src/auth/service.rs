use crate::auth::{
    dto::{ChangePasswordInput, LoginUserInput, RegisterUserInput},
    model::AuthSession,
    repository, security, token,
};
use crate::error::{AppError, AppResult};
use crate::users::model::User;
use sqlx::PgPool;

pub async fn register_user(pool: &PgPool, payload: RegisterUserInput) -> AppResult<AuthSession> {
    validate_register_input(&payload)?;
    let password_hash = security::hash_password(&payload.password)?;
    let user = repository::create_user(pool, &payload.name, &payload.email, &password_hash).await?;
    issue_session(pool, user).await
}

pub async fn login_user(pool: &PgPool, payload: LoginUserInput) -> AppResult<AuthSession> {
    validate_login_input(&payload)?;

    let record = repository::find_user_by_email(pool, &payload.email)
        .await?
        .ok_or_else(|| AppError::unauthorized("Invalid credentials"))?;

    security::verify_password(&payload.password, &record.password_hash)?;

    let user = User {
        id: record.id,
        name: record.name,
        email: record.email,
        role: record.role,
    };

    issue_session(pool, user).await
}

pub async fn current_user(pool: &PgPool, access_token: String) -> AppResult<User> {
    let user_id = token::verify_access_token(&access_token)?;
    repository::find_user_by_id(pool, user_id)
        .await?
        .ok_or_else(|| AppError::not_found("User not found"))
}

pub async fn refresh_session(pool: &PgPool, refresh_token: String) -> AppResult<AuthSession> {
    let records = repository::list_users_with_refresh_tokens(pool).await?;
    let mut user_id = None;

    for record in records {
        if security::verify_refresh_token(&refresh_token, &record.refresh_token_hash).is_ok() {
            user_id = Some(record.id);
            break;
        }
    }

    let user_id = user_id.ok_or_else(|| AppError::unauthorized("Invalid refresh token"))?;
    let user = repository::find_user_by_id(pool, user_id)
        .await?
        .ok_or_else(|| AppError::not_found("User not found"))?;

    issue_session(pool, user).await
}

pub async fn logout_user(pool: &PgPool, refresh_token: Option<String>) -> AppResult<()> {
    if let Some(refresh_token) = refresh_token {
        let refresh_token_hash = security::hash_refresh_token(&refresh_token)?;
        repository::clear_refresh_token_hash(pool, &refresh_token_hash).await?;
    }

    Ok(())
}

pub async fn change_password(
    pool: &PgPool,
    actor: &User,
    payload: ChangePasswordInput,
) -> AppResult<()> {
    if payload.new_password.trim().is_empty() {
        return Err(AppError::bad_request("New password cannot be empty"));
    }

    let record = repository::find_user_by_email(pool, &actor.email)
        .await?
        .ok_or_else(|| AppError::unauthorized("User not found"))?;

    security::verify_password(&payload.current_password, &record.password_hash)?;

    let new_hash = security::hash_password(&payload.new_password)?;
    repository::update_password_hash(pool, actor.id, &new_hash).await?;

    Ok(())
}

async fn issue_session(pool: &PgPool, user: User) -> AppResult<AuthSession> {
    let access_token = token::create_access_token(user.id)?;
    let refresh_token = uuid::Uuid::new_v4().to_string();
    let refresh_token_hash = security::hash_refresh_token(&refresh_token)?;

    repository::store_refresh_token_hash(pool, user.id, &refresh_token_hash).await?;

    Ok(AuthSession {
        user,
        access_token,
        refresh_token,
    })
}

fn validate_register_input(payload: &RegisterUserInput) -> AppResult<()> {
    if payload.name.trim().is_empty() {
        return Err(AppError::bad_request("name cannot be empty"));
    }
    if payload.email.trim().is_empty() {
        return Err(AppError::bad_request("email cannot be empty"));
    }
    if payload.password.trim().is_empty() {
        return Err(AppError::bad_request("password cannot be empty"));
    }

    Ok(())
}

fn validate_login_input(payload: &LoginUserInput) -> AppResult<()> {
    if payload.email.trim().is_empty() {
        return Err(AppError::bad_request("email cannot be empty"));
    }
    if payload.password.trim().is_empty() {
        return Err(AppError::bad_request("password cannot be empty"));
    }

    Ok(())
}
