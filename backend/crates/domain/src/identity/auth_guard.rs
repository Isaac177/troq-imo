use kernel::error::Result;
use sqlx::PgPool;

use super::bot_challenge::{self, BotFields};
use super::throttle::{hit, Limit};

const OTP_IP: Limit = Limit { scope: "otp_ip", max: 20, window_secs: 3600 };
const OTP_CONTACT: Limit = Limit { scope: "otp_contact", max: 5, window_secs: 3600 };
const VERIFY_IP: Limit = Limit { scope: "verify_ip", max: 40, window_secs: 900 };
const RESET_IP: Limit = Limit { scope: "reset_ip", max: 15, window_secs: 3600 };
const REGISTER_IP: Limit = Limit { scope: "register_ip", max: 15, window_secs: 3600 };
const LOGIN_IP: Limit = Limit { scope: "login_ip", max: 40, window_secs: 900 };
const LOGIN_IDENTIFIER: Limit = Limit { scope: "login_identifier", max: 10, window_secs: 900 };

fn identifier(value: &str) -> String {
    if value.contains('@') {
        return value.trim().to_lowercase();
    }
    value.chars().filter(char::is_ascii_digit).collect()
}

pub async fn before_otp(pool: &PgPool, key: &[u8], ip: &str, contact: &str, bot: &BotFields) -> Result<()> {
    hit(pool, &OTP_IP, ip).await?;
    hit(pool, &OTP_CONTACT, &identifier(contact)).await?;
    bot_challenge::verify(pool, key, bot_challenge::enforced(), bot).await
}

pub async fn before_verify(pool: &PgPool, ip: &str) -> Result<()> {
    hit(pool, &VERIFY_IP, ip).await
}

pub async fn before_reset(pool: &PgPool, ip: &str) -> Result<()> {
    hit(pool, &RESET_IP, ip).await
}

pub async fn before_register(pool: &PgPool, key: &[u8], ip: &str, bot: &BotFields) -> Result<()> {
    hit(pool, &REGISTER_IP, ip).await?;
    bot_challenge::verify(pool, key, bot_challenge::enforced(), bot).await
}

pub async fn before_login(pool: &PgPool, ip: &str, login: &str) -> Result<()> {
    hit(pool, &LOGIN_IP, ip).await?;
    hit(pool, &LOGIN_IDENTIFIER, &identifier(login)).await
}
