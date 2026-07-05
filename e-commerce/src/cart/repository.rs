use crate::cart::model::CartItem;
use crate::error::{AppError, AppResult};
use sqlx::{PgPool, Row};

pub async fn get_cart_items(pool: &PgPool, user_id: i32) -> AppResult<Vec<CartItem>> {
    let rows = sqlx::query(
        "SELECT p.id AS product_id, p.name, p.price, p.image_url, c.quantity
         FROM cart_items c
         JOIN products p ON p.id = c.product_id
         WHERE c.user_id = $1
         ORDER BY c.created_at",
    )
    .bind(user_id)
    .fetch_all(pool)
    .await
    .map_err(|_| AppError::internal("Failed to load cart items"))?;

    Ok(rows
        .into_iter()
        .map(|row| CartItem {
            product_id: row.get("product_id"),
            name: row.get("name"),
            price: row.get("price"),
            image_url: row.get("image_url"),
            quantity: row.get("quantity"),
        })
        .collect())
}

pub async fn upsert_cart_item(
    pool: &PgPool,
    user_id: i32,
    product_id: i32,
    quantity: i32,
) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO cart_items (user_id, product_id, quantity)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id, product_id)
         DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity,
                       updated_at = NOW()",
    )
    .bind(user_id)
    .bind(product_id)
    .bind(quantity)
    .execute(pool)
    .await
    .map_err(|_| AppError::internal("Failed to add item to cart"))?;

    Ok(())
}

pub async fn update_cart_item_quantity(
    pool: &PgPool,
    user_id: i32,
    product_id: i32,
    quantity: i32,
) -> AppResult<bool> {
    let result = sqlx::query(
        "UPDATE cart_items
         SET quantity = $1, updated_at = NOW()
         WHERE user_id = $2 AND product_id = $3",
    )
    .bind(quantity)
    .bind(user_id)
    .bind(product_id)
    .execute(pool)
    .await
    .map_err(|_| AppError::internal("Failed to update cart item"))?;

    Ok(result.rows_affected() > 0)
}

pub async fn delete_cart_item(pool: &PgPool, user_id: i32, product_id: i32) -> AppResult<()> {
    sqlx::query("DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2")
        .bind(user_id)
        .bind(product_id)
        .execute(pool)
        .await
        .map_err(|_| AppError::internal("Failed to remove cart item"))?;

    Ok(())
}

pub async fn clear_cart(pool: &PgPool, user_id: i32) -> AppResult<()> {
    sqlx::query("DELETE FROM cart_items WHERE user_id = $1")
        .bind(user_id)
        .execute(pool)
        .await
        .map_err(|_| AppError::internal("Failed to clear cart"))?;

    Ok(())
}
