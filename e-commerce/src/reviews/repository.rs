use crate::error::{AppError, AppResult};
use crate::reviews::model::Review;
use sqlx::PgPool;

pub async fn create_review(
    pool: &PgPool,
    product_id: i32,
    user_id: i32,
    rating: i32,
    comment: Option<String>,
) -> AppResult<Review> {
    let row = sqlx::query_as::<_, Review>(
        "INSERT INTO product_reviews (product_id, user_id, rating, comment)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (product_id, user_id)
         DO UPDATE SET rating = EXCLUDED.rating, comment = EXCLUDED.comment
         RETURNING id, product_id, user_id,
                   (SELECT name FROM users WHERE id = $2) as user_name,
                   rating, comment, created_at",
    )
    .bind(product_id)
    .bind(user_id)
    .bind(rating)
    .bind(comment)
    .fetch_one(pool)
    .await
    .map_err(|_| AppError::internal("Failed to save review"))?;

    Ok(row)
}

pub async fn total_reviews(pool: &PgPool) -> AppResult<i64> {
    let count = sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM product_reviews")
        .fetch_one(pool)
        .await
        .map_err(|_| AppError::internal("Failed to count reviews"))?;
    Ok(count)
}

pub async fn list_reviews_by_product(
    pool: &PgPool,
    product_id: i32,
) -> AppResult<(f64, i64, Vec<Review>)> {
    let reviews = sqlx::query_as::<_, Review>(
        "SELECT r.id, r.product_id, r.user_id, u.name as user_name,
                r.rating, r.comment, r.created_at
         FROM product_reviews r
         JOIN users u ON u.id = r.user_id
         WHERE r.product_id = $1
         ORDER BY r.created_at DESC",
    )
    .bind(product_id)
    .fetch_all(pool)
    .await
    .map_err(|_| AppError::internal("Failed to load reviews"))?;

    let total = sqlx::query_scalar::<_, i64>(
        "SELECT COUNT(*) FROM product_reviews WHERE product_id = $1",
    )
    .bind(product_id)
    .fetch_one(pool)
    .await
    .map_err(|_| AppError::internal("Failed to count reviews"))?;

    let average = sqlx::query_scalar::<_, Option<f64>>(
        "SELECT AVG(rating)::float8 FROM product_reviews WHERE product_id = $1",
    )
    .bind(product_id)
    .fetch_one(pool)
    .await
    .map_err(|_| AppError::internal("Failed to calculate average rating"))?
    .unwrap_or(0.0);

    Ok((average, total, reviews))
}
