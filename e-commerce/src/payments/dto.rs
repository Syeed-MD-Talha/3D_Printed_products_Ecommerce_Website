use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
pub struct CreatePaymentInput {}

#[derive(Debug, Serialize)]
pub struct CreatePaymentResponse {
    pub payment_id: String,
    pub bkash_url: String,
}

#[derive(Debug, Deserialize)]
pub struct CallbackQuery {
    #[serde(rename = "paymentID")]
    pub payment_id: String,
    pub status: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct BkashConfigResponse {
    pub enabled: bool,
    pub message: String,
}
