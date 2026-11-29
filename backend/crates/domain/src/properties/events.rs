use kernel::error::Result;
use sqlx::{Postgres, Transaction};

pub async fn owner_user(tx: &mut Transaction<'_, Postgres>, owner_id: &str) -> Result<Option<String>> {
    Ok(sqlx::query_scalar(
        "SELECT m.user_id FROM owner_members m JOIN identity_users u ON u.id = m.user_id WHERE m.owner_id = $1 AND m.is_primary AND m.status = 'ACTIVE' AND u.status = 'ACTIVE' ORDER BY m.created_at, m.id LIMIT 1",
    )
    .bind(owner_id)
    .fetch_optional(&mut **tx)
    .await?)
}
