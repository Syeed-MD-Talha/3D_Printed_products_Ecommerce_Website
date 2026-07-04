use crate::auth::{
    cookies::{build_cookie, clear_cookie, ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE},
    dto::{AuthResponse, LoginUserInput, RefreshTokenInput, RegisterUserInput},
    service,
};
use crate::error::AppError;
use axum::{
    extract::{State},
    http::StatusCode,
    response::{IntoResponse, Json},
    routing::{get, post},
    Router,
};
use axum_extra::extract::cookie::CookieJar;
use sqlx::PgPool;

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
    let session = service::register_user(&pool, payload).await?;
    Ok(auth_response_with_cookies(jar, session))
}

async fn login(
    State(pool): State<PgPool>,
    jar: CookieJar,
    Json(payload): Json<LoginUserInput>,
) -> Result<impl IntoResponse, AppError> {
    let session = service::login_user(&pool, payload).await?;
    Ok(auth_response_with_cookies(jar, session))
}

async fn logout(State(pool): State<PgPool>, jar: CookieJar) -> Result<impl IntoResponse, AppError> {
    let refresh_token = jar
        .get(REFRESH_TOKEN_COOKIE)
        .map(|cookie| cookie.value().to_string());

    service::logout_user(&pool, refresh_token).await?;

    let jar = jar
        .remove(clear_cookie(ACCESS_TOKEN_COOKIE))
        .remove(clear_cookie(REFRESH_TOKEN_COOKIE));

    Ok((StatusCode::NO_CONTENT, jar))
}

async fn current_user(
    State(pool): State<PgPool>,
    jar: CookieJar,
) -> Result<Json<crate::users::model::User>, AppError> {
    let token = jar
        .get(ACCESS_TOKEN_COOKIE)
        .map(|cookie| cookie.value().to_string())
        .ok_or_else(|| AppError::unauthorized("Authentication required"))?;

    Ok(Json(service::current_user(&pool, token).await?))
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

    let session = service::refresh_session(&pool, incoming).await?;
    Ok(auth_response_with_cookies(jar, session))
}

fn auth_response_with_cookies(
    mut jar: CookieJar,
    session: crate::auth::model::AuthSession,
) -> (CookieJar, Json<AuthResponse>) {
    jar = jar.add(build_cookie(ACCESS_TOKEN_COOKIE, &session.access_token));
    jar = jar.add(build_cookie(REFRESH_TOKEN_COOKIE, &session.refresh_token));

    (jar, Json(AuthResponse { user: session.user }))
}
