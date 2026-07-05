use crate::error::{AppError, AppResult};
use crate::products::{dto::CreateProductInput, dto::UpdateProductInput, model::Product};
use sqlx::{PgPool, Row};

pub async fn list_products(pool: &PgPool) -> AppResult<Vec<Product>> {
    let rows =
        sqlx::query("SELECT id, name, price, description, image_url FROM products ORDER BY id")
            .fetch_all(pool)
            .await
            .map_err(|_| AppError::internal("Failed to load products from the database"))?;

    Ok(rows
        .into_iter()
        .map(|row| Product {
            id: row.get("id"),
            name: row.get("name"),
            price: row.get("price"),
            description: row.get("description"),
            image_url: row.get("image_url"),
        })
        .collect())
}

pub async fn create_product(pool: &PgPool, payload: CreateProductInput) -> AppResult<Product> {
    let row = sqlx::query(
        "INSERT INTO products (name, price, description, image_url) VALUES ($1, $2, $3, $4) RETURNING id, name, price, description, image_url",
    )
    .bind(&payload.name)
    .bind(payload.price)
    .bind(&payload.description)
    .bind(&payload.image_url)
    .fetch_one(pool)
    .await
    .map_err(|_| AppError::internal("Failed to create product in the database"))?;

    Ok(Product {
        id: row.get("id"),
        name: row.get("name"),
        price: row.get("price"),
        description: row.get("description"),
        image_url: row.get("image_url"),
    })
}

pub async fn get_product(pool: &PgPool, id: i32) -> AppResult<Option<Product>> {
    let row =
        sqlx::query("SELECT id, name, price, description, image_url FROM products WHERE id = $1")
            .bind(id)
            .fetch_optional(pool)
            .await
            .map_err(|_| AppError::internal("Failed to fetch product from the database"))?;

    Ok(row.map(|row| Product {
        id: row.get("id"),
        name: row.get("name"),
        price: row.get("price"),
        description: row.get("description"),
        image_url: row.get("image_url"),
    }))
}

pub async fn update_product(
    pool: &PgPool,
    id: i32,
    payload: UpdateProductInput,
) -> AppResult<Option<Product>> {
    let row = sqlx::query(
        "UPDATE products
         SET name = COALESCE($1, name),
             price = COALESCE($2, price),
             description = COALESCE($3, description),
             image_url = COALESCE($4, image_url)
         WHERE id = $5
         RETURNING id, name, price, description, image_url",
    )
    .bind(payload.name)
    .bind(payload.price)
    .bind(payload.description)
    .bind(payload.image_url)
    .bind(id)
    .fetch_optional(pool)
    .await
    .map_err(|_| AppError::internal("Failed to update product in the database"))?;

    Ok(row.map(|row| Product {
        id: row.get("id"),
        name: row.get("name"),
        price: row.get("price"),
        description: row.get("description"),
        image_url: row.get("image_url"),
    }))
}

pub async fn delete_product(pool: &PgPool, id: i32) -> AppResult<bool> {
    let result = sqlx::query("DELETE FROM products WHERE id = $1")
        .bind(id)
        .execute(pool)
        .await
        .map_err(|_| AppError::internal("Failed to delete product from the database"))?;

    Ok(result.rows_affected() > 0)
}
