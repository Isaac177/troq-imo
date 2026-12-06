use kernel::error::{Error, Result};
use kernel::ids::new_id;
use rand::{rngs::OsRng, Rng, RngCore};
use sqlx::PgPool;

use crate::notifications::{self, NotificationsConfig, RegistrationChannel};

use super::account::hash_password;
use super::messages::{OTP_INVALID, PASSWORD_RESET_INVALID, PASSWORD_WEAK};
use super::registration_otp::{channel_name, destination, digest, valid_digest, OTP_TTL_SECONDS};

const PROOF_TTL_SECONDS: f64 = 300.0;
const RESEND_AFTER: &str = "1 minute";
const MAX_PASSWORD_BYTES: usize = 128;
const MIN_PASSWORD_BYTES: usize = 8;

fn delivery_contact(channel: RegistrationChannel, contact: &str) -> String {
    match channel {
        RegistrationChannel::Email => contact.to_string(),
        RegistrationChannel::Whatsapp => format!("+{contact}"),
    }
}

fn strong(password: &str) -> bool {
    (MIN_PASSWORD_BYTES..=MAX_PASSWORD_BYTES).contains(&password.len())
        && password.chars().any(|c| c.is_alphabetic())
        && password.chars().any(|c| c.is_ascii_digit())
}

async fn find_user(pool: &PgPool, channel: RegistrationChannel, contact: &str) -> Result<Option<String>> {
    let accounts: Vec<String> = sqlx::query_scalar(
        r#"SELECT id FROM identity_users WHERE status = 'ACTIVE' AND password_hash IS NOT NULL AND
           (($1 = 'email' AND lower(email) = $2) OR ($1 = 'whatsapp' AND regexp_replace(COALESCE(phone, ''), '\D', '', 'g') = $2))
           ORDER BY id LIMIT 2"#,
    ).bind(channel_name(channel)).bind(contact).fetch_all(pool).await?;
    Ok(if accounts.len() == 1 { accounts.into_iter().next() } else { None })
}

pub async fn issue_reset_otp(
    pool: &PgPool,
    config: &NotificationsConfig,
    key: &[u8],
    channel: RegistrationChannel,
    contact: &str,
    language: &str,
) -> Result<()> {
    let contact = destination(channel, contact)?;
    let Some(user_id) = find_user(pool, channel, &contact).await? else { return Ok(()); };
    let code = OsRng.gen_range(100_000..1_000_000).to_string();
    let hash = digest(key, "reset-code", channel, &contact, &code)?;
    let id = new_id("rst");
    let stored: Option<String> = sqlx::query_scalar(&format!(
        "INSERT INTO identity_password_reset_otp (id, user_id, channel, destination, code_digest, expires_at) VALUES ($1, $2, $3, $4, $5, now() + $6::double precision * interval '1 second') \
         ON CONFLICT (channel, destination) DO UPDATE SET id = EXCLUDED.id, user_id = EXCLUDED.user_id, code_digest = EXCLUDED.code_digest, attempts = 0, issued_at = now(), expires_at = EXCLUDED.expires_at, proof_digest = NULL, verified_until = NULL \
         WHERE identity_password_reset_otp.issued_at <= now() - interval '{RESEND_AFTER}' RETURNING id",
    ))
    .bind(&id).bind(&user_id).bind(channel_name(channel)).bind(&contact).bind(hash).bind(OTP_TTL_SECONDS as f64)
    .fetch_optional(pool).await?;
    if stored.is_none() { return Ok(()); }
    if let Err(error) = notifications::send_password_reset_otp(config, channel, &delivery_contact(channel, &contact), language, &code).await {
        sqlx::query("DELETE FROM identity_password_reset_otp WHERE id = $1 AND proof_digest IS NULL").bind(&id).execute(pool).await?;
        return Err(error);
    }
    Ok(())
}

pub async fn verify_reset_otp(pool: &PgPool, key: &[u8], channel: RegistrationChannel, contact: &str, code: &str) -> Result<String> {
    let contact = destination(channel, contact)?;
    if code.len() != 6 || !code.chars().all(|c| c.is_ascii_digit()) { return Err(Error::bad_request(OTP_INVALID)); }
    let mut tx = pool.begin().await?;
    let row: Option<(String, Vec<u8>, i32, bool)> = sqlx::query_as(
        "SELECT id, code_digest, attempts, expires_at > now() AND proof_digest IS NULL FROM identity_password_reset_otp WHERE channel = $1 AND destination = $2 FOR UPDATE",
    ).bind(channel_name(channel)).bind(&contact).fetch_optional(&mut *tx).await?;
    let Some((id, hash, attempts, usable)) = row else { return Err(Error::bad_request(OTP_INVALID)); };
    if !usable || attempts >= 5 { return Err(Error::bad_request(OTP_INVALID)); }
    if !valid_digest(key, "reset-code", channel, &contact, code, &hash)? {
        sqlx::query("UPDATE identity_password_reset_otp SET attempts = attempts + 1 WHERE id = $1").bind(&id).execute(&mut *tx).await?;
        tx.commit().await?;
        return Err(Error::bad_request(OTP_INVALID));
    }
    let mut proof = [0u8; 32];
    OsRng.fill_bytes(&mut proof);
    let proof = hex::encode(proof);
    let proof_hash = digest(key, "reset-proof", channel, &contact, &proof)?;
    sqlx::query("UPDATE identity_password_reset_otp SET proof_digest = $2, verified_until = now() + $3::double precision * interval '1 second' WHERE id = $1")
        .bind(&id).bind(proof_hash).bind(PROOF_TTL_SECONDS).execute(&mut *tx).await?;
    tx.commit().await?;
    Ok(proof)
}

pub struct ResetAttempt<'a> {
    pub channel: RegistrationChannel,
    pub contact: &'a str,
    pub proof: &'a str,
    pub password: &'a str,
    pub language: &'a str,
}

pub async fn reset_password(pool: &PgPool, config: &NotificationsConfig, key: &[u8], attempt: ResetAttempt<'_>) -> Result<()> {
    let ResetAttempt { channel, contact, proof, password, language } = attempt;
    let password = password.trim();
    if !strong(password) { return Err(Error::bad_request(PASSWORD_WEAK)); }
    let contact = destination(channel, contact)?;
    if proof.len() != 64 || !proof.chars().all(|c| c.is_ascii_hexdigit()) { return Err(Error::bad_request(PASSWORD_RESET_INVALID)); }
    let proof_hash = digest(key, "reset-proof", channel, &contact, proof)?;
    let mut tx = pool.begin().await?;
    let user_id: Option<String> = sqlx::query_scalar(
        "DELETE FROM identity_password_reset_otp WHERE channel = $1 AND destination = $2 AND proof_digest = $3 AND verified_until > now() RETURNING user_id",
    ).bind(channel_name(channel)).bind(&contact).bind(proof_hash).fetch_optional(&mut *tx).await?;
    let Some(user_id) = user_id else { return Err(Error::bad_request(PASSWORD_RESET_INVALID)); };
    let hash = hash_password(password)?;
    let updated = sqlx::query(
        "UPDATE identity_users SET password_hash = $2, revoked_before = GREATEST(COALESCE(revoked_before, 0), FLOOR(EXTRACT(EPOCH FROM now()))::bigint + 1) WHERE id = $1 AND status = 'ACTIVE'",
    ).bind(&user_id).bind(hash).execute(&mut *tx).await?;
    if updated.rows_affected() == 0 { return Err(Error::bad_request(PASSWORD_RESET_INVALID)); }
    sqlx::query("UPDATE identity_refresh_sessions SET revoked_at = COALESCE(revoked_at, now()) WHERE user_id = $1").bind(&user_id).execute(&mut *tx).await?;
    sqlx::query("DELETE FROM identity_login_attempts WHERE user_id = $1").bind(&user_id).execute(&mut *tx).await?;
    tx.commit().await?;
    let _ = notifications::send_password_changed(config, channel, &delivery_contact(channel, &contact), language).await;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn passwords_need_length_a_letter_and_a_digit() {
        assert!(strong("abcdefg1"));
        assert!(!strong("abcdefgh"));
        assert!(!strong("12345678"));
        assert!(!strong("abc12"));
        assert!(!strong(&"a1".repeat(70)));
    }

    #[test]
    fn whatsapp_delivery_contacts_get_a_plus_prefix() {
        assert_eq!(delivery_contact(RegistrationChannel::Whatsapp, "243810000001"), "+243810000001");
        assert_eq!(delivery_contact(RegistrationChannel::Email, "a@example.com"), "a@example.com");
    }
}
