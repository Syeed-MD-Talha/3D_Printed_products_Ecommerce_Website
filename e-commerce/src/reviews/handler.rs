use crate::error::AppError;
use crate::reviews::{
    dto::{CreateReviewInput, ProductReviewsResponse, ReviewStats},
    service,
};
use axum::{
    Router,
    extract::{Path, State},
    http::StatusCode,
    response::Json,
    routing::get,
};
use axum_extra::extract::cookie::CookieJar;
use sqlx::PgPool;

pub fn routes(pool: PgPool) -> Router {
    Router::new()
        .route("/products/{id}/reviews", get(list_reviews).post(create_review))
        .route("/reviews/stats", get(stats))
        .with_state(pool)
}

async fn list_reviews(
    Path(id): Path<i32>,
    State(pool): State<PgPool>,
) -> Result<Json<ProductReviewsResponse>, AppError> {
    Ok(Json(service::list_reviews(&pool, id).await?))
}

async fn stats(State(pool): State<PgPool>) -> Result<Json<ReviewStats>, AppError> {
    Ok(Json(service::review_stats(&pool).await?))
}

async fn create_review(
    Path(id): Path<i32>,
    State(pool): State<PgPool>,
    jar: CookieJar,
    Json(payload): Json<CreateReviewInput>,
) -> Result<(StatusCode, Json<ProductReviewsResponse>), AppError> {
    let response = service::create_review(&pool, jar, id, payload).await?;
    Ok((StatusCode::CREATED, Json(response)))
}
