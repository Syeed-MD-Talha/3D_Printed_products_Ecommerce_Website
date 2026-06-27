use crate::error::AppError;
use crate::products::{
    dto::{CreateProductInput, ProductQuery, UpdateProductInput},
    model::Product,
    service,
};
use axum::{
    Router,
    extract::{Path, Query, State},
    http::StatusCode,
    response::Json,
    routing::get,
};
use sqlx::PgPool;

pub fn routes(pool: PgPool) -> Router {
    Router::new()
        .route("/products", get(list_products).post(create_product))
        .route(
            "/products/{id}",
            get(get_product).put(update_product).delete(delete_product),
        )
        .with_state(pool)
}

async fn list_products(State(pool): State<PgPool>) -> Result<Json<Vec<Product>>, AppError> {
    Ok(Json(service::list_products(&pool).await?))
}

async fn create_product(
    State(pool): State<PgPool>,
    Json(payload): Json<CreateProductInput>,
) -> Result<(StatusCode, Json<Product>), AppError> {
    let product = service::create_product(&pool, payload).await?;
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
    Json(payload): Json<UpdateProductInput>,
) -> Result<Json<Product>, AppError> {
    Ok(Json(service::update_product(&pool, id, payload).await?))
}

async fn delete_product(
    Path(id): Path<i32>,
    State(pool): State<PgPool>,
) -> Result<StatusCode, AppError> {
    service::delete_product(&pool, id).await?;
    Ok(StatusCode::NO_CONTENT)
}
