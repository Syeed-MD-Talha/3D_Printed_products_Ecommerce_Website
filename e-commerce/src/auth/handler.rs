use crate::auth::{
    cookies::{ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE, build_cookie, clear_cookie},
    dto::{
        AuthResponse, ChangePasswordInput, LoginUserInput, RefreshTokenInput, RegisterUserInput,
        VerifyOtpInput,
    },
    service,
};
use crate::error::AppError;
use crate::users::model::User;
use axum::{
    Router,
    extract::State,
    http::StatusCode,
    response::{IntoResponse, Json},
    routing::{get, post},
};
use axum_extra::extract::cookie::CookieJar;
use sqlx::PgPool;

pub fn routes(pool: PgPool) -> Router {
    Router::new()
        .route("/auth/register", post(register))
        .route("/auth/register/verify", post(verify_registration))
        .route("/auth/login", post(login))
        .route("/auth/logout", post(logout))
        .route("/auth/me", get(current_user))
        .route("/auth/change-password", post(change_password))
        .route("/auth/refresh", post(refresh_token))
        .with_state(pool)
}

async fn register(
    State(pool): State<PgPool>,
    Json(payload): Json<RegisterUserInput>,
) -> Result<StatusCode, AppError> {
    service::initiate_registration(&pool, payload).await?;
    Ok(StatusCode::NO_CONTENT)
}

async fn verify_registration(
    State(pool): State<PgPool>,
    jar: CookieJar,
    Json(payload): Json<VerifyOtpInput>,
) -> Result<impl IntoResponse, AppError> {
    let session = service::verify_registration(&pool, payload).await?;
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
    let actor = current_actor(&pool, jar).await?;
    Ok(Json(actor))
}

async fn change_password(
    State(pool): State<PgPool>,
    jar: CookieJar,
    Json(payload): Json<ChangePasswordInput>,
) -> Result<StatusCode, AppError> {
    let actor = current_actor(&pool, jar).await?;
    service::change_password(&pool, &actor, payload).await?;
    Ok(StatusCode::NO_CONTENT)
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

async fn current_actor(pool: &PgPool, jar: CookieJar) -> Result<User, AppError> {
    let token = jar
        .get(ACCESS_TOKEN_COOKIE)
        .map(|cookie| cookie.value().to_string())
        .ok_or_else(|| AppError::unauthorized("Authentication required"))?;

    service::current_user(pool, token).await
}
