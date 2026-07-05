use crate::auth::{cookies::ACCESS_TOKEN_COOKIE, service as auth_service};
use crate::error::AppError;
use crate::orders::dto::OrderResponse;
use crate::orders::service;
use crate::users::model::User;
use axum::{Router, extract::State, response::Json, routing::get};
use axum_extra::extract::cookie::CookieJar;
use sqlx::PgPool;

pub fn routes(pool: PgPool) -> Router {
    Router::new()
        .route("/orders", get(list_orders))
        .with_state(pool)
}

async fn list_orders(
    State(pool): State<PgPool>,
    jar: CookieJar,
) -> Result<Json<Vec<OrderResponse>>, AppError> {
    let actor = current_actor(&pool, jar).await?;
    Ok(Json(service::list_user_orders(&pool, &actor).await?))
}

async fn current_actor(pool: &PgPool, jar: CookieJar) -> Result<User, AppError> {
    let token = jar
        .get(ACCESS_TOKEN_COOKIE)
        .map(|cookie| cookie.value().to_string())
        .ok_or_else(|| AppError::unauthorized("Authentication required"))?;

    auth_service::current_user(pool, token).await
}
