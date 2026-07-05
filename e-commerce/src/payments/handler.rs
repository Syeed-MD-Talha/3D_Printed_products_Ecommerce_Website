use crate::auth::{cookies::ACCESS_TOKEN_COOKIE, service as auth_service};
use crate::error::AppError;
use crate::payments::dto::{
    BkashConfigResponse, CallbackQuery, CreatePaymentInput, CreatePaymentResponse,
};
use crate::payments::service;
use crate::users::model::User;
use axum::{
    Router,
    extract::{Query, State},
    response::{Json, Redirect},
    routing::{get, post},
};
use axum_extra::extract::cookie::CookieJar;
use sqlx::PgPool;

pub fn routes(pool: PgPool) -> Router {
    Router::new()
        .route("/checkout/config", get(config_check))
        .route("/checkout/payment", post(create_payment))
        .route("/checkout/callback", get(callback))
        .with_state(pool)
}

async fn config_check() -> Json<BkashConfigResponse> {
    let (enabled, message) = service::bkash_config_status();
    Json(BkashConfigResponse { enabled, message })
}

async fn create_payment(
    State(pool): State<PgPool>,
    jar: CookieJar,
    Json(payload): Json<CreatePaymentInput>,
) -> Result<Json<CreatePaymentResponse>, AppError> {
    let actor = current_actor(&pool, jar).await?;
    Ok(Json(service::create_payment(&pool, &actor, payload).await?))
}

async fn callback(
    Query(query): Query<CallbackQuery>,
    State(pool): State<PgPool>,
) -> Result<Redirect, AppError> {
    let redirect_url = service::handle_callback(&pool, query.payment_id, query.status).await?;
    Ok(Redirect::temporary(&redirect_url))
}

async fn current_actor(pool: &PgPool, jar: CookieJar) -> Result<User, AppError> {
    let token = jar
        .get(ACCESS_TOKEN_COOKIE)
        .map(|cookie| cookie.value().to_string())
        .ok_or_else(|| AppError::unauthorized("Authentication required"))?;

    auth_service::current_user(pool, token).await
}
