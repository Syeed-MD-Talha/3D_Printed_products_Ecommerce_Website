use crate::{
    error::{AppError, AppResult},
    users::model::User,
};
use argon2::{
    Argon2,
    password_hash::{PasswordHasher, PasswordVerifier, phc::PasswordHash},
};
use axum::{
    Router,
    extract::State,
    http::StatusCode,
    response::{IntoResponse, Json},
    routing::{get, post},
};
use axum_extra::extract::cookie::{Cookie, CookieJar, SameSite};
use chrono::{Duration, Utc};
use jsonwebtoken::{Algorithm, DecodingKey, EncodingKey, Header, Validation, decode, encode};
use serde::{Deserialize, Serialize};
use sqlx::{PgPool, Row};
use uuid::Uuid;

const ACCESS_TOKEN_COOKIE: &str = "access_token";
const REFRESH_TOKEN_COOKIE: &str = "refresh_token";
const DEFAULT_JWT_SECRET: &str = "development-secret";

#[derive(Debug, Deserialize)]
pub struct RegisterUserInput {
    pub name: String,
    pub email: String,
    pub password: String,
}

#[derive(Debug, Deserialize)]
pub struct LoginUserInput {
    pub email: String,
    pub password: String,
}

#[derive(Debug, Deserialize)]
pub struct RefreshTokenInput {
    pub refresh_token: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct AuthResponse {
    pub user: User,
}

#[derive(Debug, Serialize, Deserialize)]
struct Claims {
    sub: i32,
    exp: usize,
    iat: usize,
}

pub fn routes(pool: PgPool) -> Router {
    Router::new()
        .route("/auth/register", post(register))
        .route("/auth/login", post(login))
        .route("/auth/logout", post(logout))
        .route("/auth/me", get(current_user))
        .route("/auth/refresh", post(refresh_token))
        .with_state(pool)
}

async fn register(
    State(pool): State<PgPool>,
    jar: CookieJar,
    Json(payload): Json<RegisterUserInput>,
) -> Result<impl IntoResponse, AppError> {
    if payload.name.trim().is_empty()
        || payload.email.trim().is_empty()
        || payload.password.is_empty()
    {
        return Err(AppError::bad_request(
            "name, email, and password are required",
        ));
    }

    let password_hash = hash_password(&payload.password)?;
    let row = sqlx::query(
        "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email",
    )
    .bind(&payload.name)
    .bind(&payload.email)
    .bind(&password_hash)
    .fetch_one(&pool)
    .await
    .map_err(|err| match err {
        sqlx::Error::Database(db_err) if db_err.code().as_deref() == Some("23505") => {
            AppError::conflict("A user with that email already exists")
        }
        _ => AppError::internal("Failed to create user"),
    })?;

    let user = User {
        id: row.get("id"),
        name: row.get("name"),
        email: row.get("email"),
    };

    issue_tokens(&pool, jar, user.id).await
}

async fn login(
    State(pool): State<PgPool>,
    jar: CookieJar,
    Json(payload): Json<LoginUserInput>,
) -> Result<impl IntoResponse, AppError> {
    if payload.email.trim().is_empty() || payload.password.is_empty() {
        return Err(AppError::bad_request("email and password are required"));
    }

    let row = sqlx::query("SELECT id, name, email, password_hash FROM users WHERE email = $1")
        .bind(&payload.email)
        .fetch_optional(&pool)
        .await
        .map_err(|_| AppError::internal("Failed to look up user"))?;

    let Some(row) = row else {
        return Err(AppError::unauthorized("Invalid credentials"));
    };

    let password_hash: Option<String> = row.get("password_hash");
    let password_hash =
        password_hash.ok_or_else(|| AppError::unauthorized("Invalid credentials"))?;
    verify_password(&payload.password, &password_hash)?;

    let user = User {
        id: row.get("id"),
        name: row.get("name"),
        email: row.get("email"),
    };

    issue_tokens(&pool, jar, user.id).await
}

async fn logout(State(pool): State<PgPool>, jar: CookieJar) -> Result<impl IntoResponse, AppError> {
    let refresh_token = jar
        .get(REFRESH_TOKEN_COOKIE)
        .map(|cookie| cookie.value().to_string());
    let jar = jar
        .remove(clear_cookie(ACCESS_TOKEN_COOKIE))
        .remove(clear_cookie(REFRESH_TOKEN_COOKIE));

    if let Some(refresh_token) = refresh_token {
        let refresh_token_hash = hash_refresh_token(&refresh_token)?;
        sqlx::query("UPDATE users SET refresh_token_hash = NULL WHERE refresh_token_hash = $1")
            .bind(&refresh_token_hash)
            .execute(&pool)
            .await
            .map_err(|_| AppError::internal("Failed to clear session"))?;
    }

    Ok((StatusCode::NO_CONTENT, jar))
}

async fn current_user(
    State(pool): State<PgPool>,
    jar: CookieJar,
) -> Result<impl IntoResponse, AppError> {
    let token = jar
        .get(ACCESS_TOKEN_COOKIE)
        .map(|cookie| cookie.value().to_string())
        .ok_or_else(|| AppError::unauthorized("Authentication required"))?;

    let user_id = verify_access_token(&token)?;
    let row = sqlx::query("SELECT id, name, email FROM users WHERE id = $1")
        .bind(user_id)
        .fetch_optional(&pool)
        .await
        .map_err(|_| AppError::internal("Failed to load current user"))?;

    let Some(row) = row else {
        return Err(AppError::not_found("User not found"));
    };

    Ok(Json(User {
        id: row.get("id"),
        name: row.get("name"),
        email: row.get("email"),
    }))
}

async fn refresh_token(
    State(pool): State<PgPool>,
    jar: CookieJar,
    Json(payload): Json<RefreshTokenInput>,
) -> Result<impl IntoResponse, AppError> {
    let incoming = payload
        .refresh_token
        .or_else(|| {
            jar.get(REFRESH_TOKEN_COOKIE)
                .map(|cookie| cookie.value().to_string())
        })
        .ok_or_else(|| AppError::unauthorized("Refresh token required"))?;

    let row = sqlx::query(
        "SELECT id, refresh_token_hash FROM users WHERE refresh_token_hash IS NOT NULL",
    )
    .fetch_all(&pool)
    .await
    .map_err(|_| AppError::internal("Failed to look up refresh tokens"))?;

    let mut user_id = None;
    for item in row {
        let stored_hash: Option<String> = item.get("refresh_token_hash");
        if let Some(stored_hash) = stored_hash {
            if verify_refresh_token(&incoming, &stored_hash).is_ok() {
                user_id = Some(item.get("id"));
                break;
            }
        }
    }

    let user_id = user_id.ok_or_else(|| AppError::unauthorized("Invalid refresh token"))?;
    issue_tokens(&pool, jar, user_id).await
}

async fn issue_tokens(
    pool: &PgPool,
    mut jar: CookieJar,
    user_id: i32,
) -> AppResult<(CookieJar, Json<AuthResponse>)> {
    let access_token = create_access_token(user_id)?;
    let refresh_token = Uuid::new_v4().to_string();
    let refresh_hash = hash_refresh_token(&refresh_token)?;

    sqlx::query("UPDATE users SET refresh_token_hash = $1 WHERE id = $2")
        .bind(&refresh_hash)
        .bind(user_id)
        .execute(pool)
        .await
        .map_err(|_| AppError::internal("Failed to persist refresh token"))?;

    jar = jar.add(build_cookie(ACCESS_TOKEN_COOKIE, &access_token));
    jar = jar.add(build_cookie(REFRESH_TOKEN_COOKIE, &refresh_token));

    let user = get_user_by_id(pool, user_id).await?;
    Ok((jar, Json(AuthResponse { user })))
}

async fn get_user_by_id(pool: &PgPool, user_id: i32) -> AppResult<User> {
    let row = sqlx::query("SELECT id, name, email FROM users WHERE id = $1")
        .bind(user_id)
        .fetch_one(pool)
        .await
        .map_err(|_| AppError::internal("Failed to load user"))?;

    Ok(User {
        id: row.get("id"),
        name: row.get("name"),
        email: row.get("email"),
    })
}

fn build_cookie(name: &str, value: &str) -> Cookie<'static> {
    Cookie::build((name.to_string(), value.to_string()))
        .path("/")
        .http_only(true)
        .same_site(SameSite::Lax)
        .finish()
}

fn clear_cookie(name: &str) -> Cookie<'static> {
    Cookie::build((name.to_string(), "".to_string()))
        .path("/")
        .expires(time::OffsetDateTime::now_utc() - time::Duration::seconds(1))
        .http_only(true)
        .same_site(SameSite::Lax)
        .finish()
}

fn hash_password(password: &str) -> AppResult<String> {
    let argon2 = Argon2::default();
    let password_hash = argon2
        .hash_password(password.as_bytes())
        .map_err(|_| AppError::internal("Failed to hash password"))?;
    Ok(password_hash.to_string())
}

fn verify_password(password: &str, password_hash: &str) -> AppResult<()> {
    let parsed_hash = PasswordHash::new(password_hash)
        .map_err(|_| AppError::unauthorized("Invalid credentials"))?;
    Argon2::default()
        .verify_password(password.as_bytes(), &parsed_hash)
        .map_err(|_| AppError::unauthorized("Invalid credentials"))
}

fn hash_refresh_token(token: &str) -> AppResult<String> {
    hash_password(token)
}

fn verify_refresh_token(token: &str, password_hash: &str) -> AppResult<()> {
    verify_password(token, password_hash)
}

fn create_access_token(user_id: i32) -> AppResult<String> {
    let now = Utc::now();
    let exp = (now + Duration::minutes(15)).timestamp() as usize;
    let iat = now.timestamp() as usize;
    let claims = Claims {
        sub: user_id,
        exp,
        iat,
    };
    let secret = std::env::var("JWT_SECRET").unwrap_or_else(|_| DEFAULT_JWT_SECRET.to_string());
    encode(
        &Header::default(),
        &claims,
        &EncodingKey::from_secret(secret.as_bytes()),
    )
    .map_err(|_| AppError::internal("Failed to create access token"))
}

fn verify_access_token(token: &str) -> AppResult<i32> {
    let secret = std::env::var("JWT_SECRET").unwrap_or_else(|_| DEFAULT_JWT_SECRET.to_string());
    let validation = Validation::new(Algorithm::HS256);
    let token_data = decode::<Claims>(
        token,
        &DecodingKey::from_secret(secret.as_bytes()),
        &validation,
    )
    .map_err(|_| AppError::unauthorized("Invalid or expired access token"))?;
    Ok(token_data.claims.sub)
}

#[cfg(test)]
mod tests {
    use super::{hash_password, verify_password};

    #[test]
    fn password_hashing_round_trip() {
        let password = "super-secret";
        let hash = hash_password(password).unwrap();
        verify_password(password, &hash).unwrap();
    }
}
