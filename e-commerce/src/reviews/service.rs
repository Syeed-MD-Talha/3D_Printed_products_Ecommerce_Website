use crate::auth::service as auth_service;
use crate::auth::cookies::ACCESS_TOKEN_COOKIE;
use crate::error::{AppError, AppResult};
use crate::reviews::{
    dto::{CreateReviewInput, ProductReviewsResponse, ReviewStats},
    repository,
};
use axum_extra::extract::cookie::CookieJar;
use sqlx::PgPool;

pub async fn create_review(
    pool: &PgPool,
    jar: CookieJar,
    product_id: i32,
    payload: CreateReviewInput,
) -> AppResult<ProductReviewsResponse> {
    validate_rating(payload.rating)?;

    let token = jar
        .get(ACCESS_TOKEN_COOKIE)
        .map(|cookie| cookie.value().to_string())
        .ok_or_else(|| AppError::unauthorized("Authentication required"))?;

    let actor = auth_service::current_user(pool, token).await?;
    if actor.role == "admin" {
        return Err(AppError::forbidden("Admins cannot leave reviews"));
    }

    repository::create_review(
        pool,
        product_id,
        actor.id,
        payload.rating,
        payload.comment,
    )
    .await?;

    list_reviews(pool, product_id).await
}

pub async fn list_reviews(pool: &PgPool, product_id: i32) -> AppResult<ProductReviewsResponse> {
    let (average, total, reviews) = repository::list_reviews_by_product(pool, product_id).await?;
    Ok(ProductReviewsResponse {
        average_rating: (average * 10.0).round() / 10.0,
        total_reviews: total,
        reviews,
    })
}

pub async fn review_stats(pool: &PgPool) -> AppResult<ReviewStats> {
    let total_reviews = repository::total_reviews(pool).await?;
    Ok(ReviewStats { total_reviews })
}

fn validate_rating(rating: i32) -> AppResult<()> {
    if rating < 1 || rating > 5 {
        return Err(AppError::bad_request("Rating must be between 1 and 5"));
    }
    Ok(())
}
