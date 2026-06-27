use crate::error::{AppError, AppResult};
use crate::products::{
    dto::{CreateProductInput, ProductDetails, ProductQuery, UpdateProductInput},
    model::Product,
    repository,
};
use sqlx::PgPool;

pub async fn list_products(pool: &PgPool) -> AppResult<Vec<Product>> {
    repository::list_products(pool).await
}

pub async fn create_product(pool: &PgPool, payload: CreateProductInput) -> AppResult<Product> {
    validate_product_fields(
        Some(&payload.name),
        Some(payload.price),
        Some(&payload.description),
    )?;
    repository::create_product(pool, payload).await
}

pub async fn get_product_details(
    pool: &PgPool,
    id: i32,
    query: ProductQuery,
) -> AppResult<ProductDetails> {
    let product = repository::get_product(pool, id)
        .await?
        .ok_or_else(|| AppError::not_found(format!("Product with id {} was not found", id)))?;

    Ok(ProductDetails {
        id: product.id,
        name: product.name,
        price: product.price,
        description: product.description,
        view: query.view,
        message: format!("Retrieved product {}", product.id),
    })
}

pub async fn update_product(
    pool: &PgPool,
    id: i32,
    payload: UpdateProductInput,
) -> AppResult<Product> {
    if let Some(name) = payload.name.as_deref() {
        validate_name(name)?;
    }
    if let Some(price) = payload.price {
        validate_price(price)?;
    }
    if let Some(description) = payload.description.as_deref() {
        validate_description(description)?;
    }

    repository::update_product(pool, id, payload)
        .await?
        .ok_or_else(|| AppError::not_found(format!("Product with id {} was not found", id)))
}

pub async fn delete_product(pool: &PgPool, id: i32) -> AppResult<()> {
    if repository::delete_product(pool, id).await? {
        Ok(())
    } else {
        Err(AppError::not_found(format!(
            "Product with id {} was not found",
            id
        )))
    }
}

fn validate_product_fields(
    name: Option<&str>,
    price: Option<f64>,
    description: Option<&str>,
) -> AppResult<()> {
    if let Some(name) = name {
        validate_name(name)?;
    }

    if let Some(price) = price {
        validate_price(price)?;
    }

    if let Some(description) = description {
        validate_description(description)?;
    }

    Ok(())
}

fn validate_name(name: &str) -> AppResult<()> {
    if name.trim().is_empty() {
        Err(AppError::bad_request("Product name cannot be empty"))
    } else {
        Ok(())
    }
}

fn validate_price(price: f64) -> AppResult<()> {
    if price <= 0.0 {
        Err(AppError::bad_request(
            "Product price must be greater than zero",
        ))
    } else {
        Ok(())
    }
}

fn validate_description(description: &str) -> AppResult<()> {
    if description.trim().is_empty() {
        Err(AppError::bad_request("Product description cannot be empty"))
    } else {
        Ok(())
    }
}
