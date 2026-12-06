use kernel::error::Result;
use serde_json::{json, Value};
use sqlx::PgConnection;

use super::types::PaymentRow;

pub async fn owner_user(conn: &mut PgConnection, owner_id: &str) -> Result<Option<String>> {
    Ok(sqlx::query_scalar(
        "SELECT m.user_id FROM owner_members m JOIN identity_users u ON u.id = m.user_id WHERE m.owner_id = $1 AND m.is_primary AND m.status = 'ACTIVE' AND u.status = 'ACTIVE' ORDER BY m.created_at, m.id LIMIT 1",
    )
    .bind(owner_id)
    .fetch_optional(conn)
    .await?)
}

pub fn payment_data(payment: &PaymentRow, owner_user_id: Option<String>, reason_code: Option<&str>) -> Value {
    json!({
        "paymentId": payment.id,
        "ownerId": payment.owner_id,
        "ownerUserId": owner_user_id,
        "ownerName": payment.owner_name,
        "planId": payment.plan_id,
        "planName": payment.plan_name_en,
        "planNameFr": payment.plan_name_fr,
        "amountCdf": payment.amount_cdf,
        "currency": payment.currency,
        "chargedAmount": payment.charged_amount,
        "reasonCode": reason_code,
    })
}
