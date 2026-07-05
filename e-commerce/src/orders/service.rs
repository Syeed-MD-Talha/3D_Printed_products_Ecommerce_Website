use crate::error::AppResult;
use crate::orders::dto::{OrderItemResponse, OrderResponse};
use crate::orders::repository;
use crate::users::model::User;
use sqlx::PgPool;

pub async fn list_user_orders(pool: &PgPool, user: &User) -> AppResult<Vec<OrderResponse>> {
    let payments = repository::list_payments_by_user(pool, user.id).await?;
    let mut orders = Vec::with_capacity(payments.len());

    for payment in payments {
        let items = repository::list_order_items(pool, payment.id).await?;
        let items_response: Vec<OrderItemResponse> = items
            .into_iter()
            .map(|item| OrderItemResponse {
                product_id: item.product_id,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                image_url: item.image_url,
                line_total: round_cents(item.price * item.quantity as f64),
            })
            .collect();

        let total = round_cents(
            items_response
                .iter()
                .map(|item| item.line_total)
                .sum::<f64>(),
        );

        orders.push(OrderResponse {
            id: payment.id,
            status: payment.status,
            trx_id: payment.trx_id,
            created_at: payment.created_at.to_string(),
            items: items_response,
            total,
        });
    }

    Ok(orders)
}

fn round_cents(value: f64) -> f64 {
    (value * 100.0).round() / 100.0
}
