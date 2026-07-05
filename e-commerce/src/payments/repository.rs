use crate::error::{AppError, AppResult};
use crate::payments::model::Payment;
use sqlx::{PgPool, Row};

pub async fn insert_payment(
    pool: &PgPool,
    user_id: i32,
    payment_id: &str,
    amount: f64,
) -> AppResult<Payment> {
    let row = sqlx::query(
        "INSERT INTO payments (user_id, payment_id, amount, status) VALUES ($1, $2, $3, 'pending') RETURNING id, user_id, status, trx_id",
    )
    .bind(user_id)
    .bind(payment_id)
    .bind(amount)
    .fetch_one(pool)
    .await
    .map_err(|_| AppError::internal("Failed to record payment"))?;

    Ok(map_payment(row))
}

pub async fn find_payment_by_payment_id(
    pool: &PgPool,
    payment_id: &str,
) -> AppResult<Option<Payment>> {
    let row = sqlx::query("SELECT id, user_id, status, trx_id FROM payments WHERE payment_id = $1")
        .bind(payment_id)
        .fetch_optional(pool)
        .await
        .map_err(|_| AppError::internal("Failed to lookup payment"))?;

    Ok(row.map(map_payment))
}

pub async fn update_payment_status(
    pool: &PgPool,
    id: i32,
    status: &str,
    trx_id: Option<&str>,
) -> AppResult<()> {
    sqlx::query("UPDATE payments SET status = $1, trx_id = $2, updated_at = NOW() WHERE id = $3")
        .bind(status)
        .bind(trx_id)
        .bind(id)
        .execute(pool)
        .await
        .map_err(|_| AppError::internal("Failed to update payment status"))?;

    Ok(())
}

fn map_payment(row: sqlx::postgres::PgRow) -> Payment {
    Payment {
        id: row.get("id"),
        user_id: row.get("user_id"),
        status: row.get("status"),
        trx_id: row.get("trx_id"),
    }
}
