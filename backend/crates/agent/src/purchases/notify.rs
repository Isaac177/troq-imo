use kernel::City;
use kernel::error::Result;
use kernel::outbox;
use serde_json::json;
use sqlx::{Postgres, Transaction};

pub const COMPLETED_EVENT: &str = "plan.credit_purchase_completed";
pub const FAILED_EVENT: &str = "plan.credit_purchase_failed";

pub fn grouped(value: i64) -> String {
    let digits = value.abs().to_string();
    let mut text = String::new();
    for (index, character) in digits.chars().enumerate() {
        if index > 0 && (digits.len() - index) % 3 == 0 {
            text.push('\u{00a0}');
        }
        text.push(character);
    }
    if value < 0 { format!("-{text}") } else { text }
}

pub struct Decided<'a> {
    pub purchase_id: &'a str,
    pub owner_id: &'a str,
    pub credits: i32,
    pub amount_cdf: i64,
    pub reason: Option<&'a str>,
    pub completed: bool,
}

pub async fn decision(tx: &mut Transaction<'_, Postgres>, city: City, decided: Decided<'_>) -> Result<()> {
    let user: Option<String> = sqlx::query_scalar(
        "SELECT m.user_id FROM owner_members m JOIN identity_users u ON u.id = m.user_id WHERE m.owner_id = $1 AND m.is_primary AND m.status = 'ACTIVE' AND u.status = 'ACTIVE' ORDER BY m.created_at, m.id LIMIT 1",
    )
    .bind(decided.owner_id)
    .fetch_optional(&mut **tx)
    .await?;
    let event = if decided.completed { COMPLETED_EVENT } else { FAILED_EVENT };
    let data = json!({
        "purchaseId": decided.purchase_id,
        "ownerId": decided.owner_id,
        "ownerUserId": user,
        "creditsText": grouped(i64::from(decided.credits)),
        "amountText": format!("{}\u{00a0}CDF", grouped(decided.amount_cdf)),
        "reasonCode": decided.reason,
    });
    outbox::enqueue(tx, city, "agent_credit_purchase", decided.purchase_id, event, data).await?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::grouped;

    #[test]
    fn groups_with_a_non_breaking_space() {
        assert_eq!(grouped(5), "5");
        assert_eq!(grouped(1234), "1\u{00a0}234");
        assert_eq!(grouped(250_000), "250\u{00a0}000");
        assert_eq!(grouped(1_234_567), "1\u{00a0}234\u{00a0}567");
    }
}
