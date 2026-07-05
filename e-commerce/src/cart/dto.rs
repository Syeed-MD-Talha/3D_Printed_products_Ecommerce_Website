use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
pub struct AddCartItemInput {
    pub product_id: i32,
    #[serde(default)]
    pub quantity: Option<i32>,
}

#[derive(Debug, Deserialize)]
pub struct UpdateCartItemInput {
    pub quantity: i32,
}

#[derive(Debug, Serialize)]
pub struct CartItemResponse {
    pub product_id: i32,
    pub name: String,
    pub price: f64,
    pub image_url: String,
    pub quantity: i32,
    pub line_total: f64,
}

#[derive(Debug, Serialize)]
pub struct CartResponse {
    pub items: Vec<CartItemResponse>,
    pub total: f64,
}
