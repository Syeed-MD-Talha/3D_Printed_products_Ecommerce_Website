use crate::error::{AppError, AppResult};
use crate::products::{
    dto::{CreateProductInput, FeaturedProduct, UpdateProductInput},
    model::Product,
};
use sqlx::{PgPool, Row};

pub async fn list_products(pool: &PgPool) -> AppResult<Vec<Product>> {
    let rows =
        sqlx::query("SELECT id, name, price, description, image_url, category FROM products ORDER BY id")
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
            category: row.get("category"),
        })
        .collect())
}

pub async fn create_product(pool: &PgPool, payload: CreateProductInput) -> AppResult<Product> {
    let row = sqlx::query(
        "INSERT INTO products (name, price, description, image_url, category) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, price, description, image_url, category",
    )
    .bind(&payload.name)
    .bind(payload.price)
    .bind(&payload.description)
    .bind(&payload.image_url)
    .bind(&payload.category)
    .fetch_one(pool)
    .await
    .map_err(|_| AppError::internal("Failed to create product in the database"))?;

    Ok(Product {
        id: row.get("id"),
        name: row.get("name"),
        price: row.get("price"),
        description: row.get("description"),
        image_url: row.get("image_url"),
        category: row.get("category"),
    })
}

pub async fn get_product(pool: &PgPool, id: i32) -> AppResult<Option<Product>> {
    let row =
        sqlx::query("SELECT id, name, price, description, image_url, category FROM products WHERE id = $1")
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
        category: row.get("category"),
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
             image_url = COALESCE($4, image_url),
             category = COALESCE($5, category)
         WHERE id = $6
         RETURNING id, name, price, description, image_url, category",
    )
    .bind(payload.name)
    .bind(payload.price)
    .bind(payload.description)
    .bind(payload.image_url)
    .bind(payload.category)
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
        category: row.get("category"),
    }))
}

pub async fn list_featured_products(pool: &PgPool) -> AppResult<Vec<FeaturedProduct>> {
    let rows = sqlx::query(
        "SELECT p.id, p.name, p.price, p.description, p.image_url,
                COALESCE(AVG(r.rating)::FLOAT8, 0) as average_rating,
                COUNT(r.id) as review_count
         FROM products p
         LEFT JOIN product_reviews r ON r.product_id = p.id
         GROUP BY p.id
         ORDER BY AVG(r.rating) DESC NULLS LAST, COUNT(r.id) DESC
         LIMIT 6",
    )
    .fetch_all(pool)
    .await
    .map_err(|_| AppError::internal("Failed to load featured products"))?;

    Ok(rows
        .into_iter()
        .map(|row| FeaturedProduct {
            id: row.get("id"),
            name: row.get("name"),
            price: row.get("price"),
            description: row.get("description"),
            image_url: row.get("image_url"),
            average_rating: {
                let avg: f64 = row.get("average_rating");
                (avg * 10.0).round() / 10.0
            },
            review_count: row.get("review_count"),
        })
        .collect())
}

pub async fn delete_product(pool: &PgPool, id: i32) -> AppResult<bool> {
    let result = sqlx::query("DELETE FROM products WHERE id = $1")
        .bind(id)
        .execute(pool)
        .await
        .map_err(|_| AppError::internal("Failed to delete product from the database"))?;

    Ok(result.rows_affected() > 0)
}
