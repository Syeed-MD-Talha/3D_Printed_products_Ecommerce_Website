use crate::auth::{cookies::ACCESS_TOKEN_COOKIE, service as auth_service};
use crate::error::AppError;
use crate::products::{
    dto::{CreateProductInput, FeaturedProduct, ProductQuery, UpdateProductInput},
    model::Product,
    service,
};
use axum::{
    Router,
    extract::{DefaultBodyLimit, Path, Query, State},
    handler::Handler,
    http::StatusCode,
    response::Json,
    routing::get,
};
use axum_extra::extract::cookie::CookieJar;
use sqlx::PgPool;

// Allow larger JSON bodies on admin image-upload routes. Admin sends product
// images as base64 data URLs in a JSON string, so Axum's 2 MiB default blocks
// any reasonably sized product photo.
const PRODUCT_BODY_LIMIT: usize = 32 * 1024 * 1024;

pub fn routes(pool: PgPool) -> Router {
    Router::new()
        .route(
            "/products",
            get(list_products)
                .post(create_product.layer(DefaultBodyLimit::max(PRODUCT_BODY_LIMIT))),
        )
        .route(
            "/products/{id}",
            get(get_product)
                .put(update_product.layer(DefaultBodyLimit::max(PRODUCT_BODY_LIMIT)))
                .delete(delete_product),
        )
        .route("/products/featured", get(list_featured_products))
        .with_state(pool)
}

async fn list_products(State(pool): State<PgPool>) -> Result<Json<Vec<Product>>, AppError> {
    Ok(Json(service::list_products(&pool).await?))
}

async fn list_featured_products(
    State(pool): State<PgPool>,
) -> Result<Json<Vec<FeaturedProduct>>, AppError> {
    Ok(Json(service::list_featured_products(&pool).await?))
}

async fn create_product(
    State(pool): State<PgPool>,
    jar: CookieJar,
    Json(payload): Json<CreateProductInput>,
) -> Result<(StatusCode, Json<Product>), AppError> {
    let actor = current_actor(&pool, jar).await?;
    let product = service::create_product(&pool, actor, payload).await?;
    Ok((StatusCode::CREATED, Json(product)))
}

async fn get_product(
    Path(id): Path<i32>,
    Query(query): Query<ProductQuery>,
    State(pool): State<PgPool>,
) -> Result<Json<crate::products::dto::ProductDetails>, AppError> {
    Ok(Json(service::get_product_details(&pool, id, query).await?))
}

async fn update_product(
    Path(id): Path<i32>,
    State(pool): State<PgPool>,
    jar: CookieJar,
    Json(payload): Json<UpdateProductInput>,
) -> Result<Json<Product>, AppError> {
    let actor = current_actor(&pool, jar).await?;
    Ok(Json(
        service::update_product(&pool, actor, id, payload).await?,
    ))
}

async fn delete_product(
    Path(id): Path<i32>,
    State(pool): State<PgPool>,
    jar: CookieJar,
) -> Result<StatusCode, AppError> {
    let actor = current_actor(&pool, jar).await?;
    service::delete_product(&pool, actor, id).await?;
    Ok(StatusCode::NO_CONTENT)
}

async fn current_actor(
    pool: &PgPool,
    jar: CookieJar,
) -> Result<crate::users::model::User, AppError> {
    let token = jar
        .get(ACCESS_TOKEN_COOKIE)
        .map(|cookie| cookie.value().to_string())
        .ok_or_else(|| AppError::unauthorized("Authentication required"))?;

    auth_service::current_user(pool, token).await
}
