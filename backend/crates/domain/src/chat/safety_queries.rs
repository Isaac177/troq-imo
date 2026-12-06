use kernel::city::City;
use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::PgPool;

use super::safety_types::ChatReportView;
use super::types::ChatMessageView;

const REPORT_SELECT: &str = r#"SELECT r.id, r.conversation_id, c.kind, r.message_id, m.body AS message_body,
    COALESCE(NULLIF(trim(concat_ws(' ', ru.first_name, ru.last_name)), ''), ru.email, ru.phone) AS reporter_name,
    COALESCE(NULLIF(trim(concat_ws(' ', du.first_name, du.last_name)), ''), du.email, du.phone) AS reported_name,
    r.reporter_user_id, r.reported_user_id, r.reason_code, r.note, r.status, r.created_at, r.resolved_at
   FROM chat_reports r
   JOIN chat_conversations c ON c.id = r.conversation_id
   LEFT JOIN chat_messages m ON m.id = r.message_id
   LEFT JOIN identity_users ru ON ru.id = r.reporter_user_id
   LEFT JOIN identity_users du ON du.id = r.reported_user_id"#;

pub async fn set_block(pool: &PgPool, conversation_id: &str, side: Option<&str>) -> Result<()> {
    sqlx::query("UPDATE chat_conversations SET blocked_side = $2, blocked_at = CASE WHEN $2::text IS NULL THEN NULL ELSE now() END WHERE id = $1")
        .bind(conversation_id)
        .bind(side)
        .execute(pool)
        .await?;
    Ok(())
}

pub async fn message_sender(pool: &PgPool, conversation_id: &str, message_id: &str) -> Result<Option<(String, String)>> {
    Ok(sqlx::query_as("SELECT sender_user_id, sender_side FROM chat_messages WHERE id = $1 AND conversation_id = $2")
        .bind(message_id)
        .bind(conversation_id)
        .fetch_optional(pool)
        .await?)
}

pub struct NewReport<'a> {
    pub id: &'a str,
    pub city: City,
    pub conversation_id: &'a str,
    pub message_id: Option<&'a str>,
    pub reporter: &'a str,
    pub reported: Option<&'a str>,
    pub reason: &'a str,
    pub note: Option<&'a str>,
}

pub async fn insert_report(pool: &PgPool, new: &NewReport<'_>) -> Result<bool> {
    let result = sqlx::query(
        "INSERT INTO chat_reports (id, city_id, conversation_id, message_id, reporter_user_id, reported_user_id, reason_code, note) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT DO NOTHING",
    )
    .bind(new.id)
    .bind(new.city.code())
    .bind(new.conversation_id)
    .bind(new.message_id)
    .bind(new.reporter)
    .bind(new.reported)
    .bind(new.reason)
    .bind(new.note)
    .execute(pool)
    .await?;
    Ok(result.rows_affected() == 1)
}

pub async fn list_reports(pool: &PgPool, city: City, status: Option<&str>, page: PageRequest) -> Result<(Vec<ChatReportView>, i64)> {
    let total = sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM chat_reports r WHERE r.city_id = $1 AND ($2::text IS NULL OR r.status = $2)")
        .bind(city.code())
        .bind(status)
        .fetch_one(pool)
        .await?;
    let items = sqlx::query_as::<_, ChatReportView>(&format!(
        "{REPORT_SELECT} WHERE r.city_id = $1 AND ($2::text IS NULL OR r.status = $2) ORDER BY (r.status = 'OPEN') DESC, r.created_at DESC, r.id LIMIT $3 OFFSET $4"
    ))
    .bind(city.code())
    .bind(status)
    .bind(page.limit())
    .bind(page.offset())
    .fetch_all(pool)
    .await?;
    Ok((items, total))
}

pub async fn get_report(pool: &PgPool, city: City, id: &str) -> Result<Option<ChatReportView>> {
    Ok(sqlx::query_as::<_, ChatReportView>(&format!("{REPORT_SELECT} WHERE r.city_id = $1 AND r.id = $2"))
        .bind(city.code())
        .bind(id)
        .fetch_optional(pool)
        .await?)
}

pub async fn resolve_report(pool: &PgPool, id: &str, status: &str, staff: &str) -> Result<()> {
    sqlx::query("UPDATE chat_reports SET status = $2, resolved_by = $3, resolved_at = now() WHERE id = $1")
        .bind(id)
        .bind(status)
        .bind(staff)
        .execute(pool)
        .await?;
    Ok(())
}

pub async fn recent_messages(pool: &PgPool, conversation_id: &str, limit: i64) -> Result<Vec<ChatMessageView>> {
    let mut rows = sqlx::query_as::<_, ChatMessageView>(
        "SELECT m.id, m.sender_side, NULLIF(trim(u.first_name), '') AS sender_name, m.body, m.kind, m.created_at, u.avatar_key AS sender_avatar_key, m.image_key
         FROM chat_messages m LEFT JOIN identity_users u ON u.id = m.sender_user_id
         WHERE m.conversation_id = $1 ORDER BY m.created_at DESC, m.id DESC LIMIT $2",
    )
    .bind(conversation_id)
    .bind(limit)
    .fetch_all(pool)
    .await?;
    rows.reverse();
    Ok(rows)
}
