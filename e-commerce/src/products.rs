use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    response::Json,
    routing::get,
    Router,
};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use sqlx::{PgPool, Row};

#[derive(Debug, Deserialize)]
pub struct ProductQuery {
    #[serde(default = "default_view")]
    pub view: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct Product {
    pub id: i32,
    pub name: String,
    pub price: f64,
    pub description: String,
}

#[derive(Debug, Deserialize)]
struct CreateProductInput {
    pub name: String,
    pub price: f64,
    pub description: String,
}

#[derive(Debug, Deserialize, Default)]
struct UpdateProductInput {
    #[serde(default)]
    pub name: Option<String>,
    #[serde(default)]
    pub price: Option<f64>,
    #[serde(default)]
    pub description: Option<String>,
}

fn default_view() -> String {
    "summary".to_string()
}

pub fn routes(pool: PgPool) -> Router {
    Router::new()
        .route("/products", get(list_products).post(create_product))
        .route(
            "/products/{id}",
            get(get_product).put(update_product).delete(delete_product),
        )
        .with_state(pool)
}

async fn list_products(State(pool): State<PgPool>) -> Result<Json<Vec<Product>>, StatusCode> {
    let rows = sqlx::query("SELECT id, name, price, description FROM products ORDER BY id")
        .fetch_all(&pool)
        .await
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    let products = rows
        .into_iter()
        .map(|row| Product {
            id: row.get("id"),
            name: row.get("name"),
            price: row.get("price"),
            description: row.get("description"),
        })
        .collect();

    Ok(Json(products))
}

async fn create_product(
    State(pool): State<PgPool>,
    Json(payload): Json<CreateProductInput>,
) -> Result<(StatusCode, Json<Product>), StatusCode> {
    let row = sqlx::query(
        "INSERT INTO products (name, price, description) VALUES ($1, $2, $3) RETURNING id, name, price, description",
    )
    .bind(&payload.name)
    .bind(payload.price)
    .bind(&payload.description)
    .fetch_one(&pool)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    let product = Product {
        id: row.get("id"),
        name: row.get("name"),
        price: row.get("price"),
        description: row.get("description"),
    };

    Ok((StatusCode::CREATED, Json(product)))
}

async fn get_product(
    Path(id): Path<i32>,
    Query(query): Query<ProductQuery>,
    State(pool): State<PgPool>,
) -> Result<Json<Value>, StatusCode> {
    let row = sqlx::query("SELECT id, name, price, description FROM products WHERE id = $1")
        .bind(id)
        .fetch_optional(&pool)
        .await
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    match row {
        Some(row) => Ok(Json(json!({
            "id": row.get::<i32, _>("id"),
            "name": row.get::<String, _>("name"),
            "price": row.get::<f64, _>("price"),
            "description": row.get::<String, _>("description"),
            "view": query.view,
            "message": format!("Retrieved product {}", row.get::<i32, _>("id"))
        }))),
        None => Err(StatusCode::NOT_FOUND),
    }
}

async fn update_product(
    Path(id): Path<i32>,
    State(pool): State<PgPool>,
    Json(payload): Json<UpdateProductInput>,
) -> Result<Json<Product>, StatusCode> {
    let row = sqlx::query(
        "UPDATE products
         SET name = COALESCE($1, name),
             price = COALESCE($2, price),
             description = COALESCE($3, description)
         WHERE id = $4
         RETURNING id, name, price, description",
    )
    .bind(payload.name)
    .bind(payload.price)
    .bind(payload.description)
    .bind(id)
    .fetch_optional(&pool)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    match row {
        Some(row) => Ok(Json(Product {
            id: row.get("id"),
            name: row.get("name"),
            price: row.get("price"),
            description: row.get("description"),
        })),
        None => Err(StatusCode::NOT_FOUND),
    }
}

async fn delete_product(Path(id): Path<i32>, State(pool): State<PgPool>) -> Result<StatusCode, StatusCode> {
    let result = sqlx::query("DELETE FROM products WHERE id = $1")
        .bind(id)
        .execute(&pool)
        .await
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    if result.rows_affected() == 0 {
        Err(StatusCode::NOT_FOUND)
    } else {
        Ok(StatusCode::NO_CONTENT)
    }
}
