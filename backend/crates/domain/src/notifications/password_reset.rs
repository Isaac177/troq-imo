use kernel::Result;

use super::config::NotificationsConfig;
use super::registration_otp::{deliver, RegistrationChannel};

pub async fn send_password_reset_otp(
    config: &NotificationsConfig,
    channel: RegistrationChannel,
    destination: &str,
    language: &str,
    code: &str,
) -> Result<()> {
    let template = &super::copy::PASSWORD_RESET_OTP;
    let subject = super::render::pick(language, template.title_en, template.title_fr);
    let body = super::render::pick(language, template.body_en, template.body_fr).replace("{code}", code);
    deliver(config, channel, destination, subject, &body, code).await
}

pub async fn send_password_changed(
    config: &NotificationsConfig,
    channel: RegistrationChannel,
    destination: &str,
    language: &str,
) -> Result<()> {
    let template = &super::copy::PASSWORD_CHANGED;
    let subject = super::render::pick(language, template.title_en, template.title_fr);
    let body = super::render::pick(language, template.body_en, template.body_fr);
    deliver(config, channel, destination, subject, body, "").await
}
