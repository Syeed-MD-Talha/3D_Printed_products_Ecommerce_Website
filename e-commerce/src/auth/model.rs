use crate::users::model::User;

#[derive(Debug, Clone)]
pub struct AuthSession {
    pub user: User,
    pub access_token: String,
    pub refresh_token: String,
}

#[derive(Debug, Clone)]
pub struct UserAuthRecord {
    pub id: i32,
    pub name: String,
    pub email: String,
    pub role: String,
    pub password_hash: String,
}

#[derive(Debug, Clone)]
pub struct RefreshTokenRecord {
    pub id: i32,
    pub refresh_token_hash: String,
}
