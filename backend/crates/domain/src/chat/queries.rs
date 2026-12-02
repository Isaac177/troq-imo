use kernel::city::City;
use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgPool, Postgres, Transaction};

use super::access::{Side, Viewer};
use super::types::{ChatMessageView, ChatConversationView};

const NUMBER: &str = "'H' || CASE c.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(c.record_number::text, 5, '0')";
const RESERVATION_NUMBER: &str = "'R' || CASE r.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(r.record_number::text, 5, '0')";

const FILTERS: &str = r#"($5::text IS NULL OR q.kind = $5) AND ($6::text IS NULL OR q.status = $6) AND (NOT $7 OR q.unread_count > 0)
    AND ($8::text IS NULL OR q.user_name ILIKE $8 ESCAPE '\' OR q.owner_name ILIKE $8 ESCAPE '\' OR q.record_number ILIKE $8 ESCAPE '\' OR q.last_body ILIKE $8 ESCAPE '\')"#;

pub struct ListFilters {
    pub kind: Option<String>,
    pub status: Option<String>,
    pub unread: bool,
    pub search: Option<String>,
}

fn inner(scope: &str) -> String {
    format!(
        r#"SELECT c.id, {NUMBER} AS record_number, c.kind, c.status, c.subject_type, c.subject_id,
            CASE c.subject_type
                WHEN 'OFFER' THEN (SELECT listing_title(o, 'en') FROM listings o WHERE o.id = c.subject_id)
                WHEN 'RESERVATION' THEN (SELECT {RESERVATION_NUMBER} FROM stay_reservations r WHERE r.id = c.subject_id)
            END AS subject_title_en,
            CASE c.subject_type
                WHEN 'OFFER' THEN (SELECT listing_title(o, 'fr') FROM listings o WHERE o.id = c.subject_id)
                WHEN 'RESERVATION' THEN (SELECT {RESERVATION_NUMBER} FROM stay_reservations r WHERE r.id = c.subject_id)
            END AS subject_title_fr,
            c.user_id, COALESCE(NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), ''), u.email, u.phone) AS user_name,
            c.owner_id, h.display_name AS owner_name, c.assigned_staff_id, c.blocked_side,
            COALESCE(NULLIF(lm.body, ''), 'Photo') AS last_body, c.last_message_at AS last_at, lm.sender_side AS last_side,
            (SELECT COUNT(*) FROM chat_messages m WHERE m.conversation_id = c.id AND m.sender_side <> $2
                AND m.created_at > COALESCE((SELECT rd.last_read_at FROM chat_reads rd WHERE rd.conversation_id = c.id AND rd.user_id = $3), 'epoch'::timestamptz)) AS unread_count,
            c.created_at, u.avatar_key AS user_avatar_key, h.logo_key AS owner_logo_key
           FROM chat_conversations c
           LEFT JOIN identity_users u ON u.id = c.user_id
           LEFT JOIN owners h ON h.id = c.owner_id
           LEFT JOIN LATERAL (SELECT body, sender_side FROM chat_messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC, m.id DESC LIMIT 1) lm ON TRUE
           WHERE c.city_id = $1 AND {scope}"#
    )
}

pub async fn list(pool: &PgPool, viewer: &Viewer, filters: &ListFilters, page: PageRequest) -> Result<(Vec<ChatConversationView>, i64)> {
    let inner = inner(viewer.scope_sql());
    let total_sql = format!("SELECT COUNT(*) FROM ({inner}) q WHERE {FILTERS}");
    let items_sql = format!("SELECT q.* FROM ({inner}) q WHERE {FILTERS} ORDER BY q.last_at DESC, q.id LIMIT $9 OFFSET $10");
    let total = sqlx::query_scalar::<_, i64>(&total_sql)
        .bind(viewer.city.code())
        .bind(viewer.side.code())
        .bind(&viewer.me)
        .bind(viewer.scope_value())
        .bind(&filters.kind)
        .bind(&filters.status)
        .bind(filters.unread)
        .bind(&filters.search)
        .fetch_one(pool)
        .await?;
    let items = sqlx::query_as::<_, ChatConversationView>(&items_sql)
        .bind(viewer.city.code())
        .bind(viewer.side.code())
        .bind(&viewer.me)
        .bind(viewer.scope_value())
        .bind(&filters.kind)
        .bind(&filters.status)
        .bind(filters.unread)
        .bind(&filters.search)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    Ok((items, total))
}

pub async fn get(pool: &PgPool, viewer: &Viewer, id: &str) -> Result<Option<ChatConversationView>> {
    let sql = format!("SELECT q.* FROM ({}) q WHERE q.id = $5", inner(viewer.scope_sql()));
    Ok(sqlx::query_as::<_, ChatConversationView>(&sql)
        .bind(viewer.city.code())
        .bind(viewer.side.code())
        .bind(&viewer.me)
        .bind(viewer.scope_value())
        .bind(id)
        .fetch_optional(pool)
        .await?)
}

pub async fn unread_conversations(pool: &PgPool, viewer: &Viewer) -> Result<i64> {
    let sql = format!(
        "SELECT COUNT(*) FROM ({}) q WHERE q.unread_count > 0 AND q.status = 'OPEN'",
        inner(viewer.scope_sql())
    );
    Ok(sqlx::query_scalar::<_, i64>(&sql)
        .bind(viewer.city.code())
        .bind(viewer.side.code())
        .bind(&viewer.me)
        .bind(viewer.scope_value())
        .fetch_one(pool)
        .await?)
}

pub async fn messages(
    pool: &PgPool,
    conversation_id: &str,
    after_id: Option<&str>,
    page: PageRequest,
) -> Result<(Vec<ChatMessageView>, i64)> {
    let filter = "m.conversation_id = $1 AND ($2::text IS NULL OR (m.created_at, m.id) > (SELECT a.created_at, a.id FROM chat_messages a WHERE a.id = $2))";
    let total = sqlx::query_scalar::<_, i64>(&format!("SELECT COUNT(*) FROM chat_messages m WHERE {filter}"))
        .bind(conversation_id)
        .bind(after_id)
        .fetch_one(pool)
        .await?;
    let items = sqlx::query_as::<_, ChatMessageView>(&format!(
        "SELECT m.id, m.sender_side, NULLIF(trim(u.first_name), '') AS sender_name, m.body, m.kind, m.created_at, u.avatar_key AS sender_avatar_key, m.image_key
         FROM chat_messages m LEFT JOIN identity_users u ON u.id = m.sender_user_id
         WHERE {filter} ORDER BY m.created_at, m.id LIMIT $3 OFFSET $4"
    ))
    .bind(conversation_id)
    .bind(after_id)
    .bind(page.limit())
    .bind(page.offset())
    .fetch_all(pool)
    .await?;
    Ok((items, total))
}

pub async fn recent_sends(pool: &PgPool, user_id: &str) -> Result<i64> {
    Ok(sqlx::query_scalar("SELECT COUNT(*) FROM chat_messages WHERE sender_user_id = $1 AND created_at > now() - interval '1 minute'")
        .bind(user_id)
        .fetch_one(pool)
        .await?)
}

pub async fn insert_message(
    tx: &mut Transaction<'_, Postgres>,
    id: &str,
    conversation_id: &str,
    sender: &str,
    side: Side,
    body: &str,
    image_key: Option<&str>,
) -> Result<ChatMessageView> {
    let message = sqlx::query_as::<_, ChatMessageView>(
        "WITH inserted AS (INSERT INTO chat_messages (id, conversation_id, sender_user_id, sender_side, body, image_key) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, sender_side, body, kind, created_at, image_key)
         SELECT i.id, i.sender_side, NULLIF(trim(u.first_name), '') AS sender_name, i.body, i.kind, i.created_at, u.avatar_key AS sender_avatar_key, i.image_key FROM inserted i LEFT JOIN identity_users u ON u.id = $3",
    )
    .bind(id)
    .bind(conversation_id)
    .bind(sender)
    .bind(side.code())
    .bind(body)
    .bind(image_key)
    .fetch_one(&mut **tx)
    .await?;
    sqlx::query("UPDATE chat_conversations SET last_message_at = $2 WHERE id = $1")
        .bind(conversation_id)
        .bind(message.created_at)
        .execute(&mut **tx)
        .await?;
    sqlx::query("INSERT INTO chat_reads (conversation_id, user_id, last_read_at) VALUES ($1, $2, $3) ON CONFLICT (conversation_id, user_id) DO UPDATE SET last_read_at = EXCLUDED.last_read_at")
        .bind(conversation_id)
        .bind(sender)
        .bind(message.created_at)
        .execute(&mut **tx)
        .await?;
    Ok(message)
}

pub async fn owner_primary_user(tx: &mut Transaction<'_, Postgres>, owner_id: &str) -> Result<Option<String>> {
    Ok(sqlx::query_scalar(
        "SELECT m.user_id FROM owner_members m JOIN identity_users u ON u.id = m.user_id WHERE m.owner_id = $1 AND m.is_primary AND m.status = 'ACTIVE' AND u.status = 'ACTIVE' ORDER BY m.created_at, m.id LIMIT 1",
    )
    .bind(owner_id)
    .fetch_optional(&mut **tx)
    .await?)
}

pub async fn mark_read(pool: &PgPool, conversation_id: &str, user_id: &str) -> Result<()> {
    sqlx::query("INSERT INTO chat_reads (conversation_id, user_id, last_read_at) VALUES ($1, $2, now()) ON CONFLICT (conversation_id, user_id) DO UPDATE SET last_read_at = now()")
        .bind(conversation_id)
        .bind(user_id)
        .execute(pool)
        .await?;
    Ok(())
}

pub async fn assign_if_free(tx: &mut Transaction<'_, Postgres>, conversation_id: &str, staff_id: &str) -> Result<()> {
    sqlx::query("UPDATE chat_conversations SET assigned_staff_id = $2 WHERE id = $1 AND assigned_staff_id IS NULL")
        .bind(conversation_id)
        .bind(staff_id)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

pub async fn set_assignment(pool: &PgPool, conversation_id: &str, staff_id: Option<&str>) -> Result<()> {
    sqlx::query("UPDATE chat_conversations SET assigned_staff_id = $2 WHERE id = $1")
        .bind(conversation_id)
        .bind(staff_id)
        .execute(pool)
        .await?;
    Ok(())
}

pub async fn open_support_for_target(pool: &PgPool, conversation_id: &str) -> Result<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM chat_conversations a JOIN chat_conversations b ON b.id = $1 WHERE a.id <> b.id AND a.status = 'OPEN' AND a.kind IN ('SUPPORT', 'DIRECT') AND ((a.user_id IS NOT NULL AND a.user_id = b.user_id) OR (a.owner_id IS NOT NULL AND a.owner_id = b.owner_id)))",
    )
    .bind(conversation_id)
    .fetch_one(pool)
    .await?)
}

pub async fn set_status(pool: &PgPool, conversation_id: &str, status: &str) -> Result<()> {
    sqlx::query("UPDATE chat_conversations SET status = $2 WHERE id = $1")
        .bind(conversation_id)
        .bind(status)
        .execute(pool)
        .await?;
    Ok(())
}

pub async fn find_existing(pool: &PgPool, kind: &str, subject_id: Option<&str>, user_id: Option<&str>, owner_id: Option<&str>) -> Result<Option<String>> {
    Ok(sqlx::query_scalar(
        r#"SELECT id FROM chat_conversations
           WHERE (kind = 'POST' AND $1::text = 'POST' AND subject_id = $2 AND user_id = $3)
              OR (kind = 'RESERVATION' AND $1::text = 'RESERVATION' AND subject_id = $2)
              OR (kind IN ('SUPPORT', 'DIRECT') AND $1::text IN ('SUPPORT', 'DIRECT') AND status = 'OPEN'
                  AND (($3::text IS NOT NULL AND user_id = $3) OR ($4::text IS NOT NULL AND owner_id = $4)))
           LIMIT 1"#,
    )
    .bind(kind)
    .bind(subject_id)
    .bind(user_id)
    .bind(owner_id)
    .fetch_optional(pool)
    .await?)
}

pub struct NewConversation<'a> {
    pub id: &'a str,
    pub city: City,
    pub record_number: i64,
    pub kind: &'a str,
    pub subject_type: Option<&'a str>,
    pub subject_id: Option<&'a str>,
    pub user_id: Option<&'a str>,
    pub owner_id: Option<&'a str>,
    pub created_by: &'a str,
}

pub async fn insert_conversation(tx: &mut Transaction<'_, Postgres>, new: &NewConversation<'_>) -> Result<bool> {
    let result = sqlx::query(
        "INSERT INTO chat_conversations (id, city_id, record_number, kind, subject_type, subject_id, user_id, owner_id, created_by) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) ON CONFLICT DO NOTHING",
    )
    .bind(new.id)
    .bind(new.city.code())
    .bind(new.record_number)
    .bind(new.kind)
    .bind(new.subject_type)
    .bind(new.subject_id)
    .bind(new.user_id)
    .bind(new.owner_id)
    .bind(new.created_by)
    .execute(&mut **tx)
    .await?;
    Ok(result.rows_affected() == 1)
}

pub async fn offer_owner(pool: &PgPool, city: City, offer_id: &str) -> Result<Option<(String, String)>> {
    Ok(sqlx::query_as("SELECT owner_id, status FROM listings WHERE id = $1 AND city_id = $2")
        .bind(offer_id)
        .bind(city.code())
        .fetch_optional(pool)
        .await?)
}

pub async fn reservation_party(pool: &PgPool, city: City, reservation_id: &str) -> Result<Option<(Option<String>, String)>> {
    Ok(sqlx::query_as(r#"SELECT "guestUserId", "operatorId" FROM stay_reservations WHERE id = $1 AND city_id = $2"#)
        .bind(reservation_id)
        .bind(city.code())
        .fetch_optional(pool)
        .await?)
}

pub async fn user_exists(pool: &PgPool, user_id: &str) -> Result<bool> {
    Ok(sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM identity_users WHERE id = $1 AND status = 'ACTIVE')")
        .bind(user_id)
        .fetch_one(pool)
        .await?)
}

pub async fn owner_exists(pool: &PgPool, city: City, owner_id: &str) -> Result<bool> {
    Ok(sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM owners WHERE id = $1 AND city_id = $2 AND status = 'ACTIVE')")
        .bind(owner_id)
        .bind(city.code())
        .fetch_one(pool)
        .await?)
}

