use crate::cart::dto::CartItemResponse;
use crate::error::{AppError, AppResult};
use crate::orders::model::{OrderItem, OrderPayment};
use chrono::NaiveDateTime;
use sqlx::{PgPool, Row};

pub async fn list_payments_by_user(pool: &PgPool, user_id: i32) -> AppResult<Vec<OrderPayment>> {
    let rows = sqlx::query(
        "SELECT id, status, trx_id, created_at FROM payments WHERE user_id = $1 ORDER BY created_at DESC",
    )
    .bind(user_id)
    .fetch_all(pool)
    .await
    .map_err(|_| AppError::internal("Failed to load orders"))?;

    Ok(rows
        .into_iter()
        .map(|row| OrderPayment {
            id: row.get("id"),
            status: row.get("status"),
            trx_id: row.get("trx_id"),
            created_at: row.get::<NaiveDateTime, _>("created_at"),
        })
        .collect())
}

pub async fn list_order_items(pool: &PgPool, payment_id: i32) -> AppResult<Vec<OrderItem>> {
    let rows = sqlx::query(
        "SELECT product_id, name, price, quantity, image_url FROM order_items WHERE payment_id = $1 ORDER BY id",
    )
    .bind(payment_id)
    .fetch_all(pool)
    .await
    .map_err(|_| AppError::internal("Failed to load order items"))?;

    Ok(rows
        .into_iter()
        .map(|row| OrderItem {
            product_id: row.get("product_id"),
            name: row.get("name"),
            price: row.get("price"),
            quantity: row.get("quantity"),
            image_url: row.get("image_url"),
        })
        .collect())
}

pub async fn create_order_items(
    pool: &PgPool,
    payment_id: i32,
    items: &[CartItemResponse],
) -> AppResult<()> {
    for item in items {
        sqlx::query(
            "INSERT INTO order_items (payment_id, product_id, name, price, quantity, image_url) VALUES ($1, $2, $3, $4, $5, $6)",
        )
        .bind(payment_id)
        .bind(item.product_id)
        .bind(&item.name)
        .bind(item.price)
        .bind(item.quantity)
        .bind(&item.image_url)
        .execute(pool)
        .await
        .map_err(|_| AppError::internal("Failed to record order items"))?;
    }

    Ok(())
}
