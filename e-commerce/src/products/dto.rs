use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
pub struct ProductQuery {
    #[serde(default = "default_view")]
    pub view: String,
}

#[derive(Debug, Deserialize)]
pub struct CreateProductInput {
    pub name: String,
    pub price: f64,
    pub description: String,
    pub image_url: String,
    pub category: String,
}

#[derive(Debug, Deserialize, Default)]
pub struct UpdateProductInput {
    #[serde(default)]
    pub name: Option<String>,
    #[serde(default)]
    pub price: Option<f64>,
    #[serde(default)]
    pub description: Option<String>,
    #[serde(default)]
    pub image_url: Option<String>,
    #[serde(default)]
    pub category: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct ProductDetails {
    pub id: i32,
    pub name: String,
    pub price: f64,
    pub description: String,
    pub image_url: String,
    pub view: String,
    pub message: String,
}

#[derive(Debug, Serialize)]
pub struct FeaturedProduct {
    pub id: i32,
    pub name: String,
    pub price: f64,
    pub description: String,
    pub image_url: String,
    pub average_rating: f64,
    pub review_count: i64,
}

fn default_view() -> String {
    "summary".to_string()
}
