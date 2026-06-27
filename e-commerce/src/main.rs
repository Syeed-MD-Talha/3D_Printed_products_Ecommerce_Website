mod auth;
mod error;
mod products;
mod users;

use axum::{Router, routing::get};
use sqlx::PgPool;

#[tokio::main]
async fn main() {
    // Prefer an explicit env var, but keep a local fallback so the app runs in development.
    let database_url = std::env::var("DATABASE_URL")
        .unwrap_or_else(|_| "postgres://postgres:talha12345@localhost:5432/ecommerce".to_string());

    let pool = PgPool::connect(&database_url)
        .await
        .expect("Failed to connect to PostgreSQL");

    // Apply database migrations before serving requests so the schema is ready on startup.
    sqlx::migrate!()
        .run(&pool)
        .await
        .expect("Failed to run migrations");

    let app = Router::new()
        .route("/", get(home))
        .merge(auth::routes(pool.clone()))
        .merge(products::routes(pool.clone()))
        .merge(users::routes(pool.clone()));

    // Try the primary port first, then fall back to an alternate local port if it is busy.
    let listener = match tokio::net::TcpListener::bind("0.0.0.0:3000").await {
        Ok(listener) => listener,
        Err(err) if err.kind() == std::io::ErrorKind::AddrInUse => {
            println!("Port 3000 is busy, trying 3001...");
            tokio::net::TcpListener::bind("127.0.0.1:3001")
                .await
                .expect("Failed to bind to fallback port")
        }
        Err(err) => panic!("Failed to bind listener: {err}"),
    };

    let addr = listener.local_addr().expect("Failed to get local address");
    println!("Server running on http://{addr}");

    axum::serve(listener, app).await.unwrap();
}

async fn home() -> &'static str {
    // Simple health-style landing response for the root path.
    "Hello Axum, I'm Syeed Mohammad Talha"
}
