use crate::error::AppError;
use crate::users::{
    dto::{CreateUserInput, UpdateUserInput},
    model::User,
    service,
};
use axum::{
    Router,
    extract::{Path, State},
    http::StatusCode,
    response::Json,
    routing::get,
};
use sqlx::PgPool;

pub fn routes(pool: PgPool) -> Router {
    Router::new()
        .route("/users", get(list_users).post(create_user))
        .route(
            "/users/{id}",
            get(get_user).put(update_user).delete(delete_user),
        )
        .with_state(pool)
}

async fn list_users(State(pool): State<PgPool>) -> Result<Json<Vec<User>>, AppError> {
    Ok(Json(service::list_users(&pool).await?))
}

async fn create_user(
    State(pool): State<PgPool>,
    Json(payload): Json<CreateUserInput>,
) -> Result<(StatusCode, Json<User>), AppError> {
    // keep create responses explicit and typed
    let user = service::create_user(&pool, payload).await?;
    Ok((StatusCode::CREATED, Json(user)))
}

async fn get_user(Path(id): Path<i32>, State(pool): State<PgPool>) -> Result<Json<User>, AppError> {
    Ok(Json(service::get_user(&pool, id).await?))
}

async fn update_user(
    Path(id): Path<i32>,
    State(pool): State<PgPool>,
    Json(payload): Json<UpdateUserInput>,
) -> Result<Json<User>, AppError> {
    Ok(Json(service::update_user(&pool, id, payload).await?))
}

async fn delete_user(
    Path(id): Path<i32>,
    State(pool): State<PgPool>,
) -> Result<StatusCode, AppError> {
    service::delete_user(&pool, id).await?;
    Ok(StatusCode::NO_CONTENT)
}
