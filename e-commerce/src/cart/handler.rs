use crate::auth::{cookies::ACCESS_TOKEN_COOKIE, service as auth_service};
use crate::cart::dto::{AddCartItemInput, CartResponse, UpdateCartItemInput};
use crate::cart::service;
use crate::error::AppError;
use crate::users::model::User;
use axum::{
    Router,
    extract::{Path, State},
    response::Json,
    routing::{get, post, put},
};
use axum_extra::extract::cookie::CookieJar;
use sqlx::PgPool;

pub fn routes(pool: PgPool) -> Router {
    Router::new()
        .route("/cart", get(get_cart))
        .route("/cart/items", post(add_item))
        .route(
            "/cart/items/{product_id}",
            put(update_item).delete(remove_item),
        )
        .with_state(pool)
}

async fn get_cart(
    State(pool): State<PgPool>,
    jar: CookieJar,
) -> Result<Json<CartResponse>, AppError> {
    let actor = current_actor(&pool, jar).await?;
    Ok(Json(service::get_cart(&pool, &actor).await?))
}

async fn add_item(
    State(pool): State<PgPool>,
    jar: CookieJar,
    Json(payload): Json<AddCartItemInput>,
) -> Result<Json<CartResponse>, AppError> {
    let actor = current_actor(&pool, jar).await?;
    Ok(Json(service::add_item(&pool, &actor, payload).await?))
}

async fn update_item(
    Path(product_id): Path<i32>,
    State(pool): State<PgPool>,
    jar: CookieJar,
    Json(payload): Json<UpdateCartItemInput>,
) -> Result<Json<CartResponse>, AppError> {
    let actor = current_actor(&pool, jar).await?;
    Ok(Json(
        service::update_item(&pool, &actor, product_id, payload).await?,
    ))
}

async fn remove_item(
    Path(product_id): Path<i32>,
    State(pool): State<PgPool>,
    jar: CookieJar,
) -> Result<Json<CartResponse>, AppError> {
    let actor = current_actor(&pool, jar).await?;
    Ok(Json(service::remove_item(&pool, &actor, product_id).await?))
}

async fn current_actor(pool: &PgPool, jar: CookieJar) -> Result<User, AppError> {
    let token = jar
        .get(ACCESS_TOKEN_COOKIE)
        .map(|cookie| cookie.value().to_string())
        .ok_or_else(|| AppError::unauthorized("Authentication required"))?;

    auth_service::current_user(pool, token).await
}
