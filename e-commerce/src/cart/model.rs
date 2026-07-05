#[derive(Debug, Clone)]
pub struct CartItem {
    pub product_id: i32,
    pub name: String,
    pub price: f64,
    pub image_url: String,
    pub quantity: i32,
}
