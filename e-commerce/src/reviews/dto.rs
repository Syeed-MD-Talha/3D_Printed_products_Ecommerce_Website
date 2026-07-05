use serde::{Deserialize, Serialize};

use crate::reviews::model::Review;

#[derive(Debug, Deserialize)]
pub struct CreateReviewInput {
    pub rating: i32,
    pub comment: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct ProductReviewsResponse {
    pub average_rating: f64,
    pub total_reviews: i64,
    pub reviews: Vec<Review>,
}

#[derive(Debug, Serialize)]
pub struct ReviewStats {
    pub total_reviews: i64,
}
