use serde::Serialize;

#[derive(Debug, Serialize)]
pub struct OrderItemResponse {
    pub product_id: i32,
    pub name: String,
    pub price: f64,
    pub quantity: i32,
    pub image_url: Option<String>,
    pub line_total: f64,
}

#[derive(Debug, Serialize)]
pub struct OrderResponse {
    pub id: i32,
    pub status: String,
    pub trx_id: Option<String>,
    pub created_at: String,
    pub items: Vec<OrderItemResponse>,
    pub total: f64,
}
