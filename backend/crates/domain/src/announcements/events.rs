use kernel::error::Result;
use serde_json::{json, Value};
use sqlx::{Postgres, Transaction};

pub async fn owner_user(
    tx: &mut Transaction<'_, Postgres>,
    owner_id: &str,
) -> Result<Option<String>> {
    Ok(sqlx::query_scalar(
        "SELECT m.user_id FROM owner_members m JOIN identity_users u ON u.id = m.user_id WHERE m.owner_id = $1 AND m.is_primary AND m.status = 'ACTIVE' AND u.status = 'ACTIVE' ORDER BY m.created_at, m.id LIMIT 1",
    )
    .bind(owner_id)
    .fetch_optional(&mut **tx)
    .await?)
}

pub fn offer_data(
    offer_id: &str,
    owner_id: &str,
    owner_user_id: Option<String>,
    title_en: &str,
    title_fr: &str,
) -> Value {
    json!({
        "offerId": offer_id,
        "ownerId": owner_id,
        "ownerUserId": owner_user_id,
        "offerTitle": title_en,
        "offerTitleFr": title_fr,
    })
}

pub fn decision_data(base: Value, reason_code: Option<&str>, guidance: Option<&str>) -> Value {
    let mut data = base;
    if let Some(object) = data.as_object_mut() {
        object.insert("reasonCode".to_string(), json!(reason_code));
        object.insert("guidance".to_string(), json!(guidance));
    }
    data
}

pub fn message_data(
    message_id: &str,
    offer_id: &str,
    thread_id: &str,
    owner_id: &str,
    owner_user_id: Option<String>,
    buyer_user_id: &str,
    sender_role: &str,
    body: &str,
    title_en: &str,
    title_fr: &str,
) -> Value {
    json!({
        "messageId": message_id,
        "offerId": offer_id,
        "threadId": thread_id,
        "ownerId": owner_id,
        "ownerUserId": owner_user_id,
        "buyerUserId": buyer_user_id,
        "senderRole": sender_role,
        "body": body,
        "offerTitle": title_en,
        "offerTitleFr": title_fr,
    })
}

pub fn report_data(
    offer_id: &str,
    report_id: &str,
    owner_id: &str,
    owner_user_id: Option<String>,
    reason_code: &str,
    title_en: &str,
    title_fr: &str,
) -> Value {
    json!({
        "offerId": offer_id,
        "reportId": report_id,
        "ownerId": owner_id,
        "ownerUserId": owner_user_id,
        "reasonCode": reason_code,
        "offerTitle": title_en,
        "offerTitleFr": title_fr,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn offer_payload_carries_both_titles_and_the_owner_user() {
        let data = offer_data("o1", "h1", Some("u1".into()), "Villa", "Villa FR");
        assert_eq!(data["offerId"], "o1");
        assert_eq!(data["ownerUserId"], "u1");
        assert_eq!(data["offerTitleFr"], "Villa FR");
    }

    #[test]
    fn decision_payload_keeps_reason_and_guidance() {
        let data = decision_data(
            offer_data("o1", "h1", None, "Villa", "Villa FR"),
            Some("DUPLICATE"),
            Some("See the other post."),
        );
        assert_eq!(data["reasonCode"], "DUPLICATE");
        assert_eq!(data["guidance"], "See the other post.");
        assert!(data["ownerUserId"].is_null());
    }
}
