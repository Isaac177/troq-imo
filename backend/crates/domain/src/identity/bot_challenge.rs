use chrono::Utc;
use hmac::{Hmac, Mac};
use kernel::error::{Error, Result};
use rand::{rngs::OsRng, RngCore};
use sha2::{Digest, Sha256};
use sqlx::PgPool;

use super::messages::BOT_CHECK_FAILED;

type ChallengeMac = Hmac<Sha256>;

pub const DIFFICULTY_BITS: u32 = 14;
const MAX_AGE_SECS: i64 = 900;
const MAX_SOLUTION_CHARS: usize = 64;

pub struct Challenge {
    pub token: String,
    pub difficulty: u32,
}

#[derive(Default)]
pub struct BotFields {
    pub token: Option<String>,
    pub solution: Option<String>,
    pub honeypot: Option<String>,
}

fn failed() -> Error {
    Error::bad_request(BOT_CHECK_FAILED)
}

fn mac(key: &[u8], payload: &str) -> Result<ChallengeMac> {
    if key.len() < 32 {
        return Err(Error::internal("OTP signing key must be at least 32 bytes"));
    }
    let mut mac = ChallengeMac::new_from_slice(key).map_err(|_| Error::internal("invalid OTP signing key"))?;
    mac.update(b"challenge|");
    mac.update(payload.as_bytes());
    Ok(mac)
}

pub fn enforced() -> bool {
    std::env::var("AUTH_BOT_GUARD").as_deref() == Ok("enforce")
}

pub fn issue(key: &[u8]) -> Result<Challenge> {
    let mut nonce = [0u8; 12];
    OsRng.fill_bytes(&mut nonce);
    let payload = format!("{}.{}", Utc::now().timestamp(), hex::encode(nonce));
    let signature = hex::encode(mac(key, &payload)?.finalize().into_bytes());
    Ok(Challenge { token: format!("{payload}.{signature}"), difficulty: DIFFICULTY_BITS })
}

fn issued_at(key: &[u8], token: &str) -> Result<i64> {
    let mut parts = token.split('.');
    let (Some(stamp), Some(nonce), Some(signature), None) = (parts.next(), parts.next(), parts.next(), parts.next()) else {
        return Err(failed());
    };
    let signature = hex::decode(signature).map_err(|_| failed())?;
    mac(key, &format!("{stamp}.{nonce}"))?.verify_slice(&signature).map_err(|_| failed())?;
    stamp.parse::<i64>().map_err(|_| failed())
}

fn leading_zero_bits(hash: &[u8]) -> u32 {
    let mut bits = 0;
    for byte in hash {
        if *byte == 0 {
            bits += 8;
        } else {
            bits += byte.leading_zeros();
            break;
        }
    }
    bits
}

fn solved(token: &str, solution: &str) -> bool {
    leading_zero_bits(&Sha256::digest(format!("{token}:{solution}").as_bytes())) >= DIFFICULTY_BITS
}

pub async fn verify(pool: &PgPool, key: &[u8], enforce: bool, fields: &BotFields) -> Result<()> {
    if fields.honeypot.as_deref().is_some_and(|value| !value.trim().is_empty()) {
        return Err(failed());
    }
    let (Some(token), Some(solution)) = (fields.token.as_deref(), fields.solution.as_deref()) else {
        return if enforce { Err(failed()) } else { Ok(()) };
    };
    if solution.chars().count() > MAX_SOLUTION_CHARS || token.len() > 256 {
        return Err(failed());
    }
    let age = Utc::now().timestamp() - issued_at(key, token)?;
    if !(0..=MAX_AGE_SECS).contains(&age) || !solved(token, solution) {
        return Err(failed());
    }
    let inserted = sqlx::query("INSERT INTO identity_used_challenges (token_digest) VALUES ($1) ON CONFLICT DO NOTHING")
        .bind(hex::encode(Sha256::digest(token.as_bytes())))
        .execute(pool)
        .await?
        .rows_affected();
    if inserted == 0 {
        return Err(failed());
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    const KEY: &[u8] = b"test-otp-key-32-bytes-at-least-long";

    fn solve(token: &str) -> String {
        (0u64..).map(|n| n.to_string()).find(|candidate| solved(token, candidate)).unwrap()
    }

    #[test]
    fn issued_tokens_verify_and_tampering_is_rejected() {
        let challenge = issue(KEY).unwrap();
        assert!(issued_at(KEY, &challenge.token).is_ok());
        assert!(issued_at(b"another-key-that-is-32-bytes-long!", &challenge.token).is_err());
        let tampered = challenge.token.replacen('.', "9.", 1);
        assert!(issued_at(KEY, &tampered).is_err());
    }

    #[test]
    fn solutions_need_the_required_leading_zero_bits() {
        let challenge = issue(KEY).unwrap();
        let solution = solve(&challenge.token);
        assert!(solved(&challenge.token, &solution));
        assert_eq!(leading_zero_bits(&[0, 0, 0xff]), 16);
        assert_eq!(leading_zero_bits(&[0x0f]), 4);
    }

    static MIGRATOR: sqlx::migrate::Migrator = sqlx::migrate!("../../migrations");

    #[sqlx::test(migrator = "MIGRATOR")]
    async fn a_solved_challenge_works_once_and_honeypots_fail(pool: PgPool) {
        let challenge = issue(KEY).unwrap();
        let fields = BotFields { token: Some(challenge.token.clone()), solution: Some(solve(&challenge.token)), honeypot: None };
        assert!(verify(&pool, KEY, true, &fields).await.is_ok());
        assert!(verify(&pool, KEY, true, &fields).await.is_err());
        let trap = BotFields { honeypot: Some("http://spam".into()), ..BotFields::default() };
        assert!(verify(&pool, KEY, false, &trap).await.is_err());
        assert!(verify(&pool, KEY, false, &BotFields::default()).await.is_ok());
        assert!(verify(&pool, KEY, true, &BotFields::default()).await.is_err());
    }
}
