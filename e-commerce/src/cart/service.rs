use crate::cart::dto::{AddCartItemInput, CartItemResponse, CartResponse, UpdateCartItemInput};
use crate::cart::repository;
use crate::error::{AppError, AppResult};
use crate::products::repository as products_repository;
use crate::users::model::User;
use sqlx::PgPool;

pub async fn get_cart(pool: &PgPool, user: &User) -> AppResult<CartResponse> {
    let rows = repository::get_cart_items(pool, user.id).await?;
    let items: Vec<CartItemResponse> = rows
        .into_iter()
        .map(|row| CartItemResponse {
            product_id: row.product_id,
            name: row.name,
            price: row.price,
            image_url: row.image_url,
            quantity: row.quantity,
            line_total: round_cents(row.price * row.quantity as f64),
        })
        .collect();

    let total = round_cents(items.iter().map(|item| item.line_total).sum());

    Ok(CartResponse { items, total })
}

pub async fn add_item(
    pool: &PgPool,
    user: &User,
    input: AddCartItemInput,
) -> AppResult<CartResponse> {
    let quantity = input.quantity.unwrap_or(1);
    if quantity <= 0 {
        return Err(AppError::bad_request("Quantity must be greater than zero"));
    }

    let product = products_repository::get_product(pool, input.product_id)
        .await?
        .ok_or_else(|| AppError::not_found(format!("Product {} not found", input.product_id)))?;

    repository::upsert_cart_item(pool, user.id, product.id, quantity).await?;
    get_cart(pool, user).await
}

pub async fn update_item(
    pool: &PgPool,
    user: &User,
    product_id: i32,
    input: UpdateCartItemInput,
) -> AppResult<CartResponse> {
    if input.quantity <= 0 {
        return Err(AppError::bad_request("Quantity must be greater than zero"));
    }

    let updated =
        repository::update_cart_item_quantity(pool, user.id, product_id, input.quantity).await?;

    if !updated {
        return Err(AppError::not_found(format!(
            "Product {} is not in your cart",
            product_id
        )));
    }

    get_cart(pool, user).await
}

pub async fn remove_item(pool: &PgPool, user: &User, product_id: i32) -> AppResult<CartResponse> {
    repository::delete_cart_item(pool, user.id, product_id).await?;
    get_cart(pool, user).await
}

pub async fn clear_cart(pool: &PgPool, user: &User) -> AppResult<CartResponse> {
    repository::clear_cart(pool, user.id).await?;
    get_cart(pool, user).await
}

fn round_cents(value: f64) -> f64 {
    (value * 100.0).round() / 100.0
}
