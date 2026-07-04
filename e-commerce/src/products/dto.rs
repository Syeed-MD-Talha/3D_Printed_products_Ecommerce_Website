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

fn default_view() -> String {
    "summary".to_string()
}
