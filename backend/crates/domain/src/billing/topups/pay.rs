use std::time::Duration;

use anyhow::{anyhow, Result};
use hmac::{Hmac, Mac};
use kernel::config::optional;
use serde::{Deserialize, Serialize};
use sha2::Sha256;

pub const SIGNATURE_HEADER: &str = "x-troq-signature";
const PAYMENTS_PATH: &str = "/api/payment/client/payments";
const SIGNATURE_PREFIX: &str = "sha256=";

#[derive(Clone)]
pub struct PayClient {
    api_key: String,
    webhook_secret: String,
    base_url: String,
    http: reqwest::Client,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PayRequest {
    pub reference: String,
    pub amount: f64,
    pub phone: String,
    pub provider: String,
    pub description: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub currency: Option<String>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum PayStatus {
    Pending,
    Completed,
    Failed,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Payment {
    pub deposit_id: String,
    pub reference: String,
    pub amount: f64,
    #[serde(default)]
    pub currency: Option<String>,
    pub status: PayStatus,
    pub reason: Option<String>,
}

#[derive(Deserialize)]
struct Envelope {
    success: bool,
    data: Option<Payment>,
    error: Option<ErrorBody>,
}

#[derive(Deserialize)]
struct ErrorBody {
    code: String,
    message: String,
}

impl PayClient {
    pub fn from_env() -> Option<Self> {
        let http = reqwest::Client::builder().timeout(Duration::from_secs(15)).build().ok()?;
        Some(Self {
            api_key: optional("TROQ_PAY_API_KEY")?,
            webhook_secret: optional("TROQ_PAY_WEBHOOK_SECRET")?,
            base_url: optional("TROQ_PAY_BASE_URL")?.trim_end_matches('/').to_owned(),
            http,
        })
    }

    pub async fn pay(&self, request: &PayRequest) -> Result<Payment> {
        let call = self.http.post(format!("{}{PAYMENTS_PATH}", self.base_url)).header("x-api-key", &self.api_key).json(request);
        decode(call.send().await?).await
    }

    pub async fn status(&self, reference: &str) -> Result<Payment> {
        let url = format!("{}{PAYMENTS_PATH}/{}", self.base_url, encode_segment(reference));
        decode(self.http.get(url).header("x-api-key", &self.api_key).send().await?).await
    }

    pub fn parse_callback(&self, raw_body: &[u8], signature: Option<&str>) -> Result<Payment> {
        let valid = signature.is_some_and(|header| verify(&self.webhook_secret, raw_body, header));
        if !valid {
            return Err(anyhow!("invalid callback signature"));
        }
        Ok(serde_json::from_slice(raw_body)?)
    }
}

async fn decode(response: reqwest::Response) -> Result<Payment> {
    let status = response.status().as_u16();
    let raw = response.bytes().await?;
    let envelope: Envelope = serde_json::from_slice(&raw).map_err(|_| anyhow!("unreadable payment response with status {status}"))?;
    match (envelope.success, envelope.data, envelope.error) {
        (true, Some(payment), _) => Ok(payment),
        (_, _, Some(error)) => Err(anyhow!("payment api {status} {}: {}", error.code, error.message)),
        _ => Err(anyhow!("payment api {status} without data")),
    }
}

fn encode_segment(value: &str) -> String {
    value
        .bytes()
        .map(|byte| match byte {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => (byte as char).to_string(),
            other => format!("%{other:02X}"),
        })
        .collect()
}

fn mac(secret: &str) -> Hmac<Sha256> {
    Hmac::<Sha256>::new_from_slice(secret.as_bytes()).expect("hmac accepts any key length")
}

pub fn sign(secret: &str, body: &[u8]) -> String {
    let mut mac = mac(secret);
    mac.update(body);
    format!("{SIGNATURE_PREFIX}{}", hex::encode(mac.finalize().into_bytes()))
}

pub fn verify(secret: &str, body: &[u8], header: &str) -> bool {
    let Some(encoded) = header.trim().strip_prefix(SIGNATURE_PREFIX) else {
        return false;
    };
    let Ok(expected) = hex::decode(encoded) else {
        return false;
    };
    let mut mac = mac(secret);
    mac.update(body);
    mac.verify_slice(&expected).is_ok()
}

#[cfg(test)]
mod tests {
    use super::*;

    const BODY: &[u8] = br#"{"reference":"inv-1","depositId":"dep-1","status":"COMPLETED"}"#;

    #[test]
    fn signature_matches_the_pay_sdk_vector() {
        assert_eq!(sign("whsec_test", BODY), "sha256=f0e5751af31e72859f9c2c89ba3407547e5a41ca1cf59a0eee1ee2750c1687b6");
    }

    #[test]
    fn only_the_exact_body_and_secret_verify() {
        let header = sign("whsec_test", BODY);
        assert!(verify("whsec_test", BODY, &header));
        assert!(!verify("whsec_test", b"{}", &header));
        assert!(!verify("other", BODY, &header));
        assert!(!verify("whsec_test", BODY, "sha256=zz"));
        assert!(!verify("whsec_test", BODY, ""));
    }

    #[test]
    fn references_are_encoded_for_paths() {
        assert_eq!(encode_segment("credit/1 2"), "credit%2F1%202");
    }

    #[test]
    fn callbacks_parse_into_payments() {
        let client = PayClient {
            api_key: "k".into(),
            webhook_secret: "whsec_test".into(),
            base_url: "https://pay.test".into(),
            http: reqwest::Client::new(),
        };
        let body = br#"{"depositId":"dep-1","reference":"credit-1","amount":1000.0,"currency":"CDF","status":"FAILED","reason":"declined","metadata":{},"sentAt":"2026-11-25T10:01:01+00:00"}"#;
        let payment = client.parse_callback(body, Some(&sign("whsec_test", body))).unwrap();
        assert_eq!(payment.status, PayStatus::Failed);
        assert!(client.parse_callback(body, None).is_err());
    }
}
