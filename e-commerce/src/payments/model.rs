#[derive(Debug, Clone)]
pub struct Payment {
    pub id: i32,
    pub user_id: i32,
    pub status: String,
    pub trx_id: Option<String>,
}
