use chrono::NaiveDateTime;

#[derive(Debug, Clone)]
pub struct OrderPayment {
    pub id: i32,
    pub status: String,
    pub trx_id: Option<String>,
    pub created_at: NaiveDateTime,
}

#[derive(Debug, Clone)]
pub struct OrderItem {
    pub product_id: i32,
    pub name: String,
    pub price: f64,
    pub quantity: i32,
    pub image_url: Option<String>,
}
