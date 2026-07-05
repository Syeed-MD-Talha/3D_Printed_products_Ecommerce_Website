mod auth;
mod cart;
mod email;
mod error;
mod orders;
mod payments;
mod products;
mod reviews;
mod users;

use axum::{Router, routing::get};
use sqlx::PgPool;
use tower_http::services::ServeDir;

#[tokio::main]
async fn main() {
    // Initialize logging/tracing so application events are visible.
    tracing_subscriber::fmt::init();

    // Load environment variables from a .env file if one exists.
    let _ = dotenvy::dotenv();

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

    auth::bootstrap::bootstrap_admin(&pool)
        .await
        .expect("Failed to bootstrap admin user");

    // Ensure the uploads directory exists before mounting the static server so
    // ServeDir never errors out on a cold start before the first product
    // image is uploaded. Log (but don't crash) if we can't create it; the
    // service layer will surface a clearer error on the first upload attempt.
    if let Err(err) = std::fs::create_dir_all("uploads") {
        tracing::warn!("could not create uploads/ directory: {err}");
    }

    let app = Router::new()
        .route("/", get(home))
        .route("/health", get(home))
        // Serve product images written to ./uploads/* under the /uploads/* URL
        // space. `tower-http`'s `fs` feature is enabled in Cargo.toml and
        // ServeDir infers Content-Type from the file extension.
        .nest_service("/uploads", ServeDir::new("uploads"))
        .merge(auth::routes(pool.clone()))
        .merge(cart::routes(pool.clone()))
        .merge(orders::routes(pool.clone()))
        .merge(payments::routes(pool.clone()))
        .merge(products::routes(pool.clone()))
        .merge(reviews::routes(pool.clone()))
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
