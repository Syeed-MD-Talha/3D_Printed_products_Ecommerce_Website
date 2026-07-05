use lettre::{
    AsyncSmtpTransport, AsyncTransport, Message,
    message::{Mailbox, header},
    transport::smtp::authentication::Credentials,
};
use std::env;
use tracing;

pub struct OtpEmail {
    pub to: String,
    pub otp: String,
    pub name: String,
}

pub async fn send_otp_email(email: OtpEmail) -> Result<(), String> {
    let smtp_host = env::var("SMTP_HOST").unwrap_or_default();
    let smtp_port = env::var("SMTP_PORT").unwrap_or_else(|_| "587".to_string());
    let smtp_user = env::var("SMTP_USER").unwrap_or_default();
    let smtp_password = env::var("SMTP_PASSWORD")
        .unwrap_or_default()
        .replace(" ", "");
    let from_email = env::var("FROM_EMAIL").unwrap_or_else(|_| smtp_user.clone());
    let from_name = env::var("FROM_NAME").unwrap_or_else(|_| "3D Craft BD".to_string());

    // If no SMTP is configured, log the OTP for development instead of failing.
    if smtp_host.is_empty() || smtp_user.is_empty() || smtp_password.is_empty() {
        tracing::info!(
            "SMTP not configured. OTP for {}: {}. Provide SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD env vars to send real emails.",
            email.to,
            email.otp
        );
        return Ok(());
    }

    let from: Mailbox = format!("{} <{}>", from_name, from_email)
        .parse()
        .map_err(|e| format!("Invalid from address: {e}"))?;

    let to: Mailbox = email.to.parse().map_err(|e| format!("Invalid to address: {e}"))?;

    let message = Message::builder()
        .from(from)
        .to(to)
        .subject("Your 3D Craft BD verification code")
        .header(header::ContentType::TEXT_PLAIN)
        .body(format!(
            "Hi {},\n\nYour verification code is: {}\n\nThis code will expire in 10 minutes.\n\nIf you did not request this, please ignore this email.\n\n3D Craft BD",
            email.name, email.otp
        ))
        .map_err(|e| format!("Failed to build email: {e}"))?;

    let creds = Credentials::new(smtp_user.clone(), smtp_password);

    let port = smtp_port.parse().map_err(|_| "Invalid SMTP port")?;

    tracing::info!(
        "Sending OTP email to {} via {}:{}",
        email.to,
        smtp_host,
        smtp_port
    );

    let mailer = if port == 465 {
        AsyncSmtpTransport::<lettre::Tokio1Executor>::relay(&smtp_host)
            .map_err(|e| format!("Invalid SMTP host: {e}"))?
            .port(port)
            .credentials(creds)
            .build()
    } else {
        AsyncSmtpTransport::<lettre::Tokio1Executor>::starttls_relay(&smtp_host)
            .map_err(|e| format!("Invalid SMTP host: {e}"))?
            .port(port)
            .credentials(creds)
            .build()
    };

    match mailer.send(message).await {
        Ok(response) => {
            tracing::info!("Email accepted by SMTP server: {:?}", response);
            Ok(())
        }
        Err(e) => {
            tracing::error!("Failed to send email: {e}");
            Err(format!("Failed to send email: {e}"))
        }
    }
}
