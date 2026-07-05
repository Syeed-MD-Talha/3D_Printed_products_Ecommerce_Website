use crate::cart::service as cart_service;
use crate::error::{AppError, AppResult};
use crate::orders::repository as orders_repository;
use crate::payments::dto::{CreatePaymentInput, CreatePaymentResponse};
use crate::payments::repository;
use crate::users::model::User;
use crate::users::service as users_service;
use bkash_rs::prelude::*;
use sqlx::PgPool;

pub async fn create_payment(
    pool: &PgPool,
    user: &User,
    _input: CreatePaymentInput,
) -> AppResult<CreatePaymentResponse> {
    let cart = cart_service::get_cart(pool, user).await?;
    if cart.items.is_empty() {
        return Err(AppError::bad_request("Your bag is empty"));
    }

    let callback_url = std::env::var("BKASH_CALLBACK_URL")
        .unwrap_or_else(|_| "http://127.0.0.1:3000/checkout/callback".to_string());

    let amount_str = format!("{:.2}", cart.total);
    let bkash = build_bkash_client().await?;
    let req = bkash_rs::models::checkout::payment::CreatePaymentRequest::new(
        user.id.to_string(),
        callback_url,
        bkash_rs::models::common::Money::bdt(&amount_str),
        bkash_rs::models::common::Currency::Bdt,
    )
    .with_merchant_invoice_number(format!("order-{}-{}", user.id, uuid::Uuid::new_v4()));

    let resp = bkash
        .checkout()
        .create_payment(req)
        .await
        .map_err(|e| AppError::internal(format!("bKash create payment failed: {}", e)))?;

    repository::insert_payment(pool, user.id, &resp.payment_id, cart.total).await?;

    Ok(CreatePaymentResponse {
        payment_id: resp.payment_id,
        bkash_url: resp.bkash_url,
    })
}

pub async fn handle_callback(
    pool: &PgPool,
    payment_id: String,
    status: Option<String>,
) -> AppResult<String> {
    let payment = repository::find_payment_by_payment_id(pool, &payment_id)
        .await?
        .ok_or_else(|| AppError::not_found("Payment not found"))?;

    if payment.status != "pending" {
        let query = if payment.status == "completed" {
            format!(
                "status=success&trx_id={}",
                payment.trx_id.as_deref().unwrap_or("")
            )
        } else {
            format!("status={}", payment.status)
        };
        return Ok(format!("/checkout?{}", query));
    }

    match status.as_deref() {
        Some("success") => {
            let bkash = build_bkash_client().await?;
            let exec_resp = bkash
                .checkout()
                .execute_payment(&payment_id)
                .await
                .map_err(|e| AppError::internal(format!("bKash execute payment failed: {}", e)))?;

            if exec_resp.transaction_status.to_lowercase() != "completed" {
                repository::update_payment_status(pool, payment.id, "failed", None).await?;
                return Ok("/checkout?status=failed".to_string());
            }

            repository::update_payment_status(
                pool,
                payment.id,
                "completed",
                Some(&exec_resp.trx_id),
            )
            .await?;

            let user = users_service::get_user(pool, payment.user_id).await?;
            let cart = cart_service::get_cart(pool, &user).await?;
            orders_repository::create_order_items(pool, payment.id, &cart.items).await?;
            cart_service::clear_cart(pool, &user).await?;

            Ok(format!(
                "/checkout?status=success&trx_id={}",
                exec_resp.trx_id
            ))
        }
        Some("cancel") | Some("cancelled") => {
            repository::update_payment_status(pool, payment.id, "cancelled", None).await?;
            Ok("/checkout?status=cancelled".to_string())
        }
        Some(other) => {
            repository::update_payment_status(pool, payment.id, other, None).await?;
            Ok(format!("/checkout?status={}", other))
        }
        None => {
            repository::update_payment_status(pool, payment.id, "cancelled", None).await?;
            Ok("/checkout?status=cancelled".to_string())
        }
    }
}

pub fn bkash_config_status() -> (bool, String) {
    let required = [
        "BKASH_APP_KEY",
        "BKASH_APP_SECRET",
        "BKASH_USERNAME",
        "BKASH_PASSWORD",
    ];

    let mut missing = Vec::new();
    for key in &required {
        if std::env::var(key).is_err() {
            missing.push(*key);
        }
    }

    if !missing.is_empty() {
        return (
            false,
            format!(
                "bKash is not configured. Missing environment variables: {}. Please set them before checkout.",
                missing.join(", ")
            ),
        );
    }

    (
        true,
        "bKash is configured. Make sure BKASH_CALLBACK_URL is publicly reachable by bKash servers."
            .to_string(),
    )
}

async fn build_bkash_client() -> AppResult<Bkash> {
    let environment = match std::env::var("BKASH_ENVIRONMENT").as_deref() {
        Ok("production") => Environment::Production,
        _ => Environment::Sandbox,
    };

    let app_key = std::env::var("BKASH_APP_KEY")
        .map_err(|_| AppError::internal("BKASH_APP_KEY is not set"))?;
    let app_secret = std::env::var("BKASH_APP_SECRET")
        .map_err(|_| AppError::internal("BKASH_APP_SECRET is not set"))?;
    let username = std::env::var("BKASH_USERNAME")
        .map_err(|_| AppError::internal("BKASH_USERNAME is not set"))?;
    let password = std::env::var("BKASH_PASSWORD")
        .map_err(|_| AppError::internal("BKASH_PASSWORD is not set"))?;

    let config = Bkash::builder()
        .environment(environment)
        .app_key(app_key)
        .app_secret(app_secret)
        .username(username)
        .password(password)
        .build()
        .map_err(|e| AppError::internal(format!("bKash config error: {}", e)))?;

    Bkash::new(config)
        .await
        .map_err(|e| AppError::internal(format!("bKash authentication failed: {}", e)))
}
