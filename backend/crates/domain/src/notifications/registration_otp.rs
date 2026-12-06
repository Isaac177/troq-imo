use kernel::error::ErrorCode;
use kernel::{Error, Result};

use super::channels::{email, whatsapp};
use super::config::NotificationsConfig;

const CHANNEL_UNAVAILABLE: ErrorCode = ErrorCode::new("REGISTRATION_OTP_CHANNEL_UNAVAILABLE");

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RegistrationChannel {
    Email,
    Whatsapp,
}

pub(super) async fn deliver(
    config: &NotificationsConfig,
    channel: RegistrationChannel,
    destination: &str,
    subject: &str,
    body: &str,
    code: &str,
) -> Result<()> {
    let send = async {
        match channel {
            RegistrationChannel::Email => {
                if config.resend_api_key.is_empty() {
                    if std::env::var("APP_ENV").as_deref() == Ok("production") {
                        tracing::error!(channel = "email", "OTP email provider is not configured");
                        return Err(Error::conflict(CHANNEL_UNAVAILABLE));
                    }
                    tracing::warn!(destination = %destination, code = %code, "email provider not configured, OTP logged for local testing");
                    return Ok(());
                }
                email::send(config, destination, subject, body, None, &[]).await.map_err(|error| {
                    tracing::error!(channel = "email", %error, "OTP delivery failed");
                    Error::conflict(CHANNEL_UNAVAILABLE)
                })
            }
            RegistrationChannel::Whatsapp => {
                if config.whatsapp_access_token.is_empty() && std::env::var("APP_ENV").as_deref() != Ok("production") {
                    tracing::warn!(destination = %destination, code = %code, "WhatsApp provider not configured, OTP logged for local testing");
                    return Ok(());
                }
                whatsapp::send_message(config, destination, body).await.map_err(|error| {
                    tracing::error!(channel = "whatsapp", %error, "OTP delivery failed");
                    Error::conflict(CHANNEL_UNAVAILABLE)
                })
            }
        }
    };
    tokio::time::timeout(std::time::Duration::from_secs(8), send)
        .await.map_err(|_| {
            tracing::error!("OTP delivery timed out");
            Error::conflict(CHANNEL_UNAVAILABLE)
        })?
}

pub async fn send_registration_otp(
    config: &NotificationsConfig,
    channel: RegistrationChannel,
    destination: &str,
    language: &str,
    code: &str,
) -> Result<()> {
    let template = &super::copy::REGISTRATION_OTP;
    let subject = super::render::pick(language, template.title_en, template.title_fr);
    let body = super::render::pick(language, template.body_en, template.body_fr).replace("{code}", code);
    deliver(config, channel, destination, subject, &body, code).await
}
