pub mod bootstrap;
pub mod cookies;
pub mod dto;
pub mod handler;
pub mod model;
pub mod repository;
pub mod security;
pub mod service;
pub mod token;

use axum::Router;
use sqlx::PgPool;

pub fn routes(pool: PgPool) -> Router {
    handler::routes(pool)
}
