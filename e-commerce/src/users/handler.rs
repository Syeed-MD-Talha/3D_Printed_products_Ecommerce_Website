use crate::error::AppError;
use crate::auth::{cookies::ACCESS_TOKEN_COOKIE, service as auth_service};
use crate::users::{
    dto::{CreateUserInput, UpdateUserInput},
    model::User,
    service,
};
use axum::{
    extract::State,
    extract::Path,
    Router,
    http::StatusCode,
    response::Json,
    routing::get,
};
use axum_extra::extract::cookie::CookieJar;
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
    jar: CookieJar,
    Json(payload): Json<UpdateUserInput>,
) -> Result<Json<User>, AppError> {
    let actor = current_actor(&pool, jar).await?;
    Ok(Json(service::update_user(&pool, actor, id, payload).await?))
}

async fn delete_user(
    Path(id): Path<i32>,
    State(pool): State<PgPool>,
    jar: CookieJar,
) -> Result<StatusCode, AppError> {
    let actor = current_actor(&pool, jar).await?;
    service::delete_user(&pool, actor, id).await?;
    Ok(StatusCode::NO_CONTENT)
}

async fn current_actor(pool: &PgPool, jar: CookieJar) -> Result<User, AppError> {
    let token = jar
        .get(ACCESS_TOKEN_COOKIE)
        .map(|cookie| cookie.value().to_string())
        .ok_or_else(|| AppError::unauthorized("Authentication required"))?;

    auth_service::current_user(pool, token).await
}
