use axum::{
    extract::{Path, State},
    http::StatusCode,
    response::Json,
    routing::get,
    Router,
};
use serde::{Deserialize, Serialize};
use sqlx::{PgPool, Row};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct User {
    pub id: i32,
    pub name: String,
    pub email: String,
}

#[derive(Debug, Deserialize)]
pub struct CreateUserInput {
    pub name: String,
    pub email: String,
}

#[derive(Debug, Deserialize)]
pub struct UpdateUserInput {
    pub name: String,
    pub email: String,
}

pub fn routes(pool: PgPool) -> Router {
    // Share a single database pool across all user handlers.
    Router::new()
        .route("/users", get(list_users).post(create_user))
        .route("/users/{id}", get(get_user).put(update_user).delete(delete_user))
        .with_state(pool)
}

async fn list_users(State(pool): State<PgPool>) -> Result<Json<Vec<User>>, StatusCode> {
    // Read all users in a stable order so responses are predictable.
    let rows = sqlx::query("SELECT id, name, email FROM users ORDER BY id")
        .fetch_all(&pool)
        .await
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    let users = rows
        .into_iter()
        .map(|row| User {
            id: row.get("id"),
            name: row.get("name"),
            email: row.get("email"),
        })
        .collect();

    Ok(Json(users))
}

async fn create_user(
    State(pool): State<PgPool>,
    Json(payload): Json<CreateUserInput>,
) -> Result<(StatusCode, Json<User>), StatusCode> {
    // RETURNING lets us create the row and immediately send the generated ID back.
    let row = sqlx::query(
        "INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id, name, email",
    )
    .bind(&payload.name)
    .bind(&payload.email)
    .fetch_one(&pool)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    let user = User {
        id: row.get("id"),
        name: row.get("name"),
        email: row.get("email"),
    };

    Ok((StatusCode::CREATED, Json(user)))
}

async fn get_user(
    Path(id): Path<i32>,
    State(pool): State<PgPool>,
) -> Result<Json<User>, StatusCode> {
    // fetch_optional keeps the 404 case explicit instead of treating "not found" as an error.
    let row = sqlx::query("SELECT id, name, email FROM users WHERE id = $1")
        .bind(id)
        .fetch_optional(&pool)
        .await
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    match row {
        Some(row) => Ok(Json(User {
            id: row.get("id"),
            name: row.get("name"),
            email: row.get("email"),
        })),
        None => Err(StatusCode::NOT_FOUND),
    }
}

async fn update_user(
    Path(id): Path<i32>,
    State(pool): State<PgPool>,
    Json(payload): Json<UpdateUserInput>,
) -> Result<Json<User>, StatusCode> {
    // Update and return the modified row in a single round-trip.
    let row = sqlx::query(
        "UPDATE users SET name = $1, email = $2 WHERE id = $3 RETURNING id, name, email",
    )
    .bind(&payload.name)
    .bind(&payload.email)
    .bind(id)
    .fetch_optional(&pool)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    match row {
        Some(row) => Ok(Json(User {
            id: row.get("id"),
            name: row.get("name"),
            email: row.get("email"),
        })),
        None => Err(StatusCode::NOT_FOUND),
    }
}

async fn delete_user(Path(id): Path<i32>, State(pool): State<PgPool>) -> Result<StatusCode, StatusCode> {
    // Treat zero affected rows as a missing resource instead of a successful delete.
    let result = sqlx::query("DELETE FROM users WHERE id = $1")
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
