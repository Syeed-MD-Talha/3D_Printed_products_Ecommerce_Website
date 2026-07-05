use crate::error::{AppError, AppResult};
use crate::products::{
    dto::{CreateProductInput, FeaturedProduct, ProductDetails, ProductQuery, UpdateProductInput},
    model::Product,
    repository,
};
use crate::users::model::User;
use base64::{Engine as _, engine::general_purpose::STANDARD as BASE64_STANDARD};
use sqlx::PgPool;
use uuid::Uuid;

/// Max size (in bytes) we will accept for a decoded data-URL image upload.
/// Matches the Axum body-limit layer on the routers so a single image can
/// never exceed what the request could carry.
const MAX_IMAGE_BYTES: usize = 32 * 1024 * 1024;

pub async fn list_products(pool: &PgPool) -> AppResult<Vec<Product>> {
    repository::list_products(pool).await
}

pub async fn list_featured_products(pool: &PgPool) -> AppResult<Vec<FeaturedProduct>> {
    repository::list_featured_products(pool).await
}

pub async fn create_product(
    pool: &PgPool,
    actor: User,
    payload: CreateProductInput,
) -> AppResult<Product> {
    ensure_admin(&actor)?;
    let image_url = normalize_image_url(&payload.image_url)?;
    validate_product_fields(
        Some(&payload.name),
        Some(payload.price),
        Some(&payload.description),
        Some(&image_url),
        Some(&payload.category),
    )?;
    repository::create_product(
        pool,
        CreateProductInput {
            image_url,
            ..payload
        },
    )
    .await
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
        image_url: product.image_url,
        view: query.view,
        message: format!("Retrieved product {}", product.id),
    })
}

pub async fn update_product(
    pool: &PgPool,
    actor: User,
    id: i32,
    payload: UpdateProductInput,
) -> AppResult<Product> {
    ensure_admin(&actor)?;

    if let Some(name) = payload.name.as_deref() {
        validate_name(name)?;
    }
    if let Some(price) = payload.price {
        validate_price(price)?;
    }
    if let Some(description) = payload.description.as_deref() {
        validate_description(description)?;
    }
    if let Some(category) = payload.category.as_deref() {
        validate_category(category)?;
    }
    let payload = if let Some(image_url) = payload.image_url.as_deref() {
        // `normalize_image_url` already trims and rejects empty values, so an
        // extra `validate_image_url` call here would be redundant.
        let normalized_image_url = normalize_image_url(image_url)?;
        UpdateProductInput {
            image_url: Some(normalized_image_url),
            ..payload
        }
    } else {
        payload
    };

    let existing = repository::get_product(pool, id).await?;
    let updated = repository::update_product(pool, id, payload)
        .await?
        .ok_or_else(|| AppError::not_found(format!("Product with id {} was not found", id)))?;

    // Best-effort cleanup so the uploads/ directory doesn't grow forever when
    // an admin replaces a product image. Failures are ignored because the
    // database update has already succeeded.
    if let Some(previous) = existing {
        if previous.image_url != updated.image_url {
            remove_uploaded_file(&previous.image_url);
        }
    }

    Ok(updated)
}

pub async fn delete_product(pool: &PgPool, actor: User, id: i32) -> AppResult<()> {
    ensure_admin(&actor)?;
    let existing = repository::get_product(pool, id).await?;

    if !repository::delete_product(pool, id).await? {
        return Err(AppError::not_found(format!(
            "Product with id {} was not found",
            id
        )));
    }

    if let Some(previous) = existing {
        remove_uploaded_file(&previous.image_url);
    }

    Ok(())
}

/// Best-effort delete of a previously uploaded image file. Only files served
/// from `/uploads/...` are eligible; external URLs and data URLs are left
/// alone so we never touch assets we don't own.
fn remove_uploaded_file(image_url: &str) {
    if let Some(filename) = image_url.strip_prefix("/uploads/") {
        let path = format!("uploads/{}", filename);
        let _ = std::fs::remove_file(&path);
    }
}

/// Persist a base64 data-URL upload to disk under `uploads/<uuid>.<ext>` and
/// return the public path (`/uploads/<uuid>.<ext>`). Anything that is not a
/// data URL is returned unchanged so admins can still pass regular image
/// URLs.
fn normalize_image_url(image_url: &str) -> AppResult<String> {
    let trimmed = image_url.trim();
    if trimmed.is_empty() {
        return Err(AppError::bad_request("Product image URL cannot be empty"));
    }

    if trimmed.starts_with("data:image/") {
        save_data_url(trimmed)
    } else {
        Ok(trimmed.to_string())
    }
}

fn save_data_url(image_data: &str) -> AppResult<String> {
    let (metadata, encoded_bytes) = image_data
        .split_once(',')
        .ok_or_else(|| AppError::bad_request("Invalid image upload"))?;

    let mime_type = metadata
        .trim_start_matches("data:")
        .split(';')
        .next()
        .unwrap_or("application/octet-stream");

    let extension = match mime_type {
        "image/jpeg" => "jpg",
        "image/png" => "png",
        "image/webp" => "webp",
        "image/gif" => "gif",
        "image/svg+xml" => "svg",
        _ => "bin",
    };

    let bytes = BASE64_STANDARD
        .decode(encoded_bytes)
        .map_err(|_| AppError::bad_request("Invalid base64 image upload"))?;

    if bytes.len() > MAX_IMAGE_BYTES {
        return Err(AppError::bad_request("Uploaded image is too large"));
    }

    let filename = format!("{}.{}", Uuid::new_v4(), extension);
    let path = format!("uploads/{}", filename);
    std::fs::create_dir_all("uploads")
        .map_err(|_| AppError::internal("Failed to create uploads directory"))?;
    std::fs::write(&path, bytes)
        .map_err(|_| AppError::internal("Failed to save uploaded image"))?;

    Ok(format!("/uploads/{}", filename))
}

fn validate_product_fields(
    name: Option<&str>,
    price: Option<f64>,
    description: Option<&str>,
    image_url: Option<&str>,
    category: Option<&str>,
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

    if let Some(image_url) = image_url {
        validate_image_url(image_url)?;
    }

    if let Some(category) = category {
        validate_category(category)?;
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

fn validate_category(category: &str) -> AppResult<()> {
    if category.trim().is_empty() {
        Err(AppError::bad_request("Product category cannot be empty"))
    } else {
        Ok(())
    }
}

fn validate_image_url(image_url: &str) -> AppResult<()> {
    if image_url.trim().is_empty() {
        Err(AppError::bad_request("Product image URL cannot be empty"))
    } else {
        Ok(())
    }
}

fn ensure_admin(actor: &User) -> AppResult<()> {
    if actor.role == "admin" {
        Ok(())
    } else {
        Err(AppError::forbidden("Admin permission required"))
    }
}
