pub mod dto;
pub mod handler;
pub mod model;
pub mod repository;
pub mod service;

use axum::Router;
use sqlx::PgPool;

pub fn routes(pool: PgPool) -> Router {
    handler::routes(pool)
}
