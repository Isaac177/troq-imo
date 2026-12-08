use kernel::Result;

use super::config::NotificationsConfig;
use super::copy::{PASSWORD_CHANGED, PASSWORD_RESET_OTP};
use super::registration_otp::{deliver, template_for, RegistrationChannel};
use super::render::pick;
use super::whatsapp_copy::{PASSWORD_CHANGED_WHATSAPP, PASSWORD_RESET_OTP_WHATSAPP};

pub async fn send_password_reset_otp(
    config: &NotificationsConfig,
    channel: RegistrationChannel,
    destination: &str,
    language: &str,
    code: &str,
) -> Result<()> {
    let template = template_for(channel, &PASSWORD_RESET_OTP, &PASSWORD_RESET_OTP_WHATSAPP);
    let subject = pick(language, template.title_en, template.title_fr);
    let body = pick(language, template.body_en, template.body_fr).replace("{code}", code);
    deliver(config, channel, destination, subject, &body, code).await
}

pub async fn send_password_changed(
    config: &NotificationsConfig,
    channel: RegistrationChannel,
    destination: &str,
    language: &str,
) -> Result<()> {
    let template = template_for(channel, &PASSWORD_CHANGED, &PASSWORD_CHANGED_WHATSAPP);
    let subject = pick(language, template.title_en, template.title_fr);
    let body = pick(language, template.body_en, template.body_fr);
    deliver(config, channel, destination, subject, body, "").await
}
