use argon2::password_hash::rand_core::OsRng;
use argon2::password_hash::{PasswordHasher, SaltString};
use argon2::Argon2;
use kernel::error::{codes, Error, Result};
use serde::Deserialize;
use sqlx::{PgPool, Postgres, Transaction};
use utoipa::ToSchema;

use super::messages::{CONTACT_EXISTS, CONTACT_INVALID, OTP_INVALID, PASSWORD_INVALID};
use super::password_login;
use super::registration_otp::{self, RegistrationChannel};

const MAX_PASSWORD_BYTES: usize = 1024;

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ContactOtpInput {
    pub channel: String,
    pub contact: String,
    pub language: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ContactChangeInput {
    pub channel: String,
    pub contact: String,
    pub proof: String,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PasswordChangeInput {
    pub current_password: String,
    pub new_password: String,
}

fn channel(value: &str) -> Result<RegistrationChannel> {
    registration_otp::parse_channel(value).ok_or_else(|| Error::bad_request(CONTACT_INVALID))
}

fn language(value: Option<&str>) -> &str {
    match value.map(|text| text.trim().to_ascii_lowercase()).as_deref() {
        Some("fr") => "fr",
        _ => "en",
    }
}

async fn contact_taken(tx: &mut Transaction<'_, Postgres>, channel: RegistrationChannel, contact: &str, user_id: &str) -> Result<bool> {
    let taken: bool = sqlx::query_scalar(
        r#"SELECT EXISTS (SELECT 1 FROM identity_users WHERE id <> $3 AND (
            ($1 = 'email' AND lower(email) = $2) OR
            ($1 = 'whatsapp' AND regexp_replace(COALESCE(phone, ''), '\D', '', 'g') = $2)))"#,
    )
    .bind(match channel {
        RegistrationChannel::Email => "email",
        RegistrationChannel::Whatsapp => "whatsapp",
    })
    .bind(contact)
    .bind(user_id)
    .fetch_one(&mut **tx)
    .await?;
    Ok(taken)
}

pub async fn issue_contact_otp(pool: &PgPool, config: &kernel::config::Config, notifications: &crate::notifications::NotificationsConfig, user_id: &str, input: ContactOtpInput) -> Result<()> {
    let channel = channel(&input.channel)?;
    let contact = registration_otp::destination(channel, &input.contact)?;
    let mut tx = pool.begin().await?;
    if contact_taken(&mut tx, channel, &contact, user_id).await? {
        return Err(Error::conflict(CONTACT_EXISTS));
    }
    tx.commit().await?;
    registration_otp::issue_registration_otp(pool, notifications, config.otp_signing_key.as_bytes(), channel, &contact, language(input.language.as_deref())).await
}

pub async fn change_contact(pool: &PgPool, config: &kernel::config::Config, user_id: &str, input: ContactChangeInput) -> Result<()> {
    let channel = channel(&input.channel)?;
    let contact = registration_otp::destination(channel, &input.contact)?;
    let mut tx = pool.begin().await?;
    sqlx::query("SELECT pg_advisory_xact_lock(hashtext('identity_user_contact'))")
        .execute(&mut *tx)
        .await?;
    if contact_taken(&mut tx, channel, &contact, user_id).await? {
        return Err(Error::conflict(CONTACT_EXISTS));
    }
    let verified = registration_otp::consume_verification(&mut tx, config.otp_signing_key.as_bytes(), channel, &contact, &input.proof).await?;
    if !verified {
        return Err(Error::bad_request(OTP_INVALID));
    }
    let updated = match channel {
        RegistrationChannel::Email => sqlx::query("UPDATE identity_users SET email = $2, email_verified_at = now(), updated_at = now() WHERE id = $1 AND status = 'ACTIVE'")
            .bind(user_id)
            .bind(&contact)
            .execute(&mut *tx)
            .await?,
        RegistrationChannel::Whatsapp => sqlx::query("UPDATE identity_users SET phone = $2, phone_verified_at = now(), updated_at = now() WHERE id = $1 AND status = 'ACTIVE'")
            .bind(user_id)
            .bind(&contact)
            .execute(&mut *tx)
            .await?,
    };
    if updated.rows_affected() == 0 {
        return Err(Error::unauthorized(codes::AUTH_REQUIRED));
    }
    tx.commit().await?;
    Ok(())
}

fn hash_password(password: &str) -> Result<String> {
    let salt = SaltString::generate(&mut OsRng);
    Argon2::default()
        .hash_password(password.as_bytes(), &salt)
        .map(|hash| hash.to_string())
        .map_err(|error| Error::internal(error.to_string()))
}

pub async fn change_password(pool: &PgPool, user_id: &str, input: PasswordChangeInput) -> Result<()> {
    let current = input.current_password.trim().to_string();
    let next = input.new_password.trim().to_string();
    if current.is_empty() || next.is_empty() || next.len() > MAX_PASSWORD_BYTES {
        return Err(Error::bad_request(codes::MALFORMED_REQUEST));
    }
    let row: Option<(Option<String>,)> = sqlx::query_as("SELECT password_hash FROM identity_users WHERE id = $1 AND status = 'ACTIVE'")
        .bind(user_id)
        .fetch_optional(pool)
        .await?;
    let Some((Some(hash),)) = row else {
        return Err(Error::unauthorized(codes::AUTH_REQUIRED));
    };
    let valid = tokio::task::spawn_blocking(move || password_login::verify(&current, &hash))
        .await
        .map_err(|error| Error::internal(error.to_string()))?;
    if !valid {
        return Err(Error::bad_request(PASSWORD_INVALID));
    }
    let hash = hash_password(&next)?;
    let updated = sqlx::query("UPDATE identity_users SET password_hash = $2, updated_at = now() WHERE id = $1 AND status = 'ACTIVE'")
        .bind(user_id)
        .bind(hash)
        .execute(pool)
        .await?;
    if updated.rows_affected() == 0 {
        return Err(Error::unauthorized(codes::AUTH_REQUIRED));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn contact_channels_are_limited_to_email_and_whatsapp() {
        assert!(matches!(channel("email"), Ok(RegistrationChannel::Email)));
        assert!(matches!(channel("WHATSAPP"), Ok(RegistrationChannel::Whatsapp)));
        assert!(channel("sms").is_err());
    }

    #[test]
    fn password_hashes_are_argon2() {
        let hash = hash_password("secret-value").unwrap();
        assert!(password_login::verify("secret-value", &hash));
        assert!(!password_login::verify("other", &hash));
    }
}
