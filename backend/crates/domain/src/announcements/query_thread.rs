use kernel::city::City;
use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgPool, Postgres, Transaction};

use super::owner_view::{OfferMessageView, OfferThreadRow};
use super::types;

#[derive(Debug, sqlx::FromRow)]
pub struct GuestOfferRow {
    pub owner_id: String,
    pub listing_type: String,
    pub status: String,
    pub title_en: String,
    pub title_fr: String,
    pub owner_status: String,
    pub property_status: String,
}

pub async fn guest_offer(
    pool: &PgPool,
    city: City,
    offer_id: &str,
) -> Result<Option<GuestOfferRow>> {
    Ok(sqlx::query_as::<_, GuestOfferRow>(
        r#"SELECT o.owner_id, COALESCE(o.listing_type, '') AS listing_type, o.status, listing_title(o, 'en') AS title_en, listing_title(o, 'fr') AS title_fr,
           h.status AS owner_status, COALESCE(p.status, 'ACTIVE') AS property_status
           FROM listings o JOIN owners h ON h.id = o.owner_id
           LEFT JOIN assets p ON p.id = o.property_id
           WHERE o.id = $1 AND o.city_id = $2"#,
    )
    .bind(offer_id)
    .bind(city.code())
    .fetch_optional(pool)
    .await?)
}

const THREAD_COLUMNS: &str = r#"SELECT t.id, t.listing_id, t.owner_id, t.buyer_user_id,
    COALESCE(NULLIF(trim(COALESCE(u.first_name, '') || ' ' || COALESCE(u.last_name, '')), ''), '') AS buyer_name,
    t.created_at, t.last_message_at,
    (SELECT COUNT(*) FROM listing_messages m WHERE m.thread_id = t.id) AS message_count,
    (SELECT COUNT(*) FROM listing_messages m WHERE m.thread_id = t.id AND m.sender_role = '{unread_role}' AND m.read_at IS NULL) AS unread_count
    FROM listing_threads t JOIN identity_users u ON u.id = t.buyer_user_id"#;

fn thread_sql(unread_role: &str) -> String {
    THREAD_COLUMNS.replace("{unread_role}", unread_role)
}

pub async fn threads_for_offer(
    pool: &PgPool,
    offer_id: &str,
    page: PageRequest,
) -> Result<(Vec<OfferThreadRow>, i64)> {
    let total: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM listing_threads WHERE listing_id = $1")
        .bind(offer_id)
        .fetch_one(pool)
        .await?;
    let sql = format!(
        "{} WHERE t.listing_id = $1 ORDER BY t.last_message_at DESC, t.id LIMIT $2 OFFSET $3",
        thread_sql("BUYER")
    );
    let rows = sqlx::query_as::<_, OfferThreadRow>(&sql)
        .bind(offer_id)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    Ok((rows, total))
}

pub async fn thread_for_buyer(
    pool: &PgPool,
    offer_id: &str,
    buyer_id: &str,
) -> Result<Option<OfferThreadRow>> {
    let sql = format!(
        "{} WHERE t.listing_id = $1 AND t.buyer_user_id = $2",
        thread_sql("OWNER")
    );
    Ok(sqlx::query_as::<_, OfferThreadRow>(&sql)
        .bind(offer_id)
        .bind(buyer_id)
        .fetch_optional(pool)
        .await?)
}

pub async fn find_thread(
    pool: &PgPool,
    offer_id: &str,
    thread_id: &str,
) -> Result<Option<OfferThreadRow>> {
    let sql = format!(
        "{} WHERE t.id = $1 AND t.listing_id = $2",
        thread_sql("BUYER")
    );
    Ok(sqlx::query_as::<_, OfferThreadRow>(&sql)
        .bind(thread_id)
        .bind(offer_id)
        .fetch_optional(pool)
        .await?)
}

pub struct NewThread<'a> {
    pub id: &'a str,
    pub city: City,
    pub offer_id: &'a str,
    pub owner_id: &'a str,
    pub buyer_user_id: &'a str,
}

pub async fn insert_thread(
    tx: &mut Transaction<'_, Postgres>,
    thread: NewThread<'_>,
) -> Result<()> {
    sqlx::query(
        "INSERT INTO listing_threads (id, city_id, listing_id, owner_id, buyer_user_id) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (listing_id, buyer_user_id) DO NOTHING",
    )
    .bind(thread.id)
    .bind(thread.city.code())
    .bind(thread.offer_id)
    .bind(thread.owner_id)
    .bind(thread.buyer_user_id)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

pub async fn messages(
    pool: &PgPool,
    thread_id: &str,
    page: PageRequest,
) -> Result<(Vec<OfferMessageView>, i64)> {
    let total: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM listing_messages WHERE thread_id = $1")
        .bind(thread_id)
        .fetch_one(pool)
        .await?;
    let rows = sqlx::query_as::<_, OfferMessageView>(
        "SELECT id, thread_id, sender_role, sender_user_id, body, created_at, read_at FROM listing_messages
         WHERE thread_id = $1 ORDER BY created_at, id LIMIT $2 OFFSET $3",
    )
    .bind(thread_id)
    .bind(page.limit())
    .bind(page.offset())
    .fetch_all(pool)
    .await?;
    Ok((rows, total))
}

pub async fn insert_message(
    tx: &mut Transaction<'_, Postgres>,
    thread_id: &str,
    role: &str,
    user_id: &str,
    body: &str,
) -> Result<OfferMessageView> {
    let message = sqlx::query_as::<_, OfferMessageView>(
        "INSERT INTO listing_messages (id, thread_id, sender_role, sender_user_id, body)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, thread_id, sender_role, sender_user_id, body, created_at, read_at",
    )
    .bind(kernel::ids::new_id("omsg"))
    .bind(thread_id)
    .bind(role)
    .bind(user_id)
    .bind(body)
    .fetch_one(&mut **tx)
    .await?;
    touch_thread(tx, thread_id).await?;
    Ok(message)
}

pub async fn touch_thread(tx: &mut Transaction<'_, Postgres>, thread_id: &str) -> Result<()> {
    sqlx::query("UPDATE listing_threads SET last_message_at = now() WHERE id = $1")
        .bind(thread_id)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

pub async fn mark_read(pool: &PgPool, thread_id: &str, role: &str) -> Result<()> {
    sqlx::query("UPDATE listing_messages SET read_at = now() WHERE thread_id = $1 AND sender_role = $2 AND read_at IS NULL")
        .bind(thread_id)
        .bind(role)
        .execute(pool)
        .await?;
    Ok(())
}

pub async fn reveal_count(pool: &PgPool, offer_id: &str) -> Result<i64> {
    let count: i64 =
        sqlx::query_scalar("SELECT COUNT(*) FROM listing_contact_reveals WHERE listing_id = $1")
            .bind(offer_id)
            .fetch_one(pool)
            .await?;
    Ok(count)
}

pub async fn insert_reveal(
    tx: &mut Transaction<'_, Postgres>,
    city: City,
    offer_id: &str,
    user_id: &str,
) -> Result<()> {
    sqlx::query("INSERT INTO listing_contact_reveals (id, city_id, listing_id, user_id) VALUES ($1, $2, $3, $4)")
        .bind(kernel::ids::new_id("reveal"))
        .bind(city.code())
        .bind(offer_id)
        .bind(user_id)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

pub async fn phone_hidden(pool: &PgPool, offer_id: &str) -> Result<bool> {
    Ok(sqlx::query_scalar("SELECT hide_phone FROM listings WHERE id = $1")
        .bind(offer_id)
        .fetch_optional(pool)
        .await?
        .unwrap_or(false))
}

pub async fn owner_whatsapp(pool: &PgPool, owner_id: &str) -> Result<Option<String>> {
    Ok(
        sqlx::query_scalar("SELECT whatsapp_number FROM owners WHERE id = $1")
            .bind(owner_id)
            .fetch_optional(pool)
            .await?
            .flatten(),
    )
}

pub fn is_public_offer(offer: &GuestOfferRow) -> bool {
    offer.status == types::LIVE
        && !offer.listing_type.is_empty()
        && offer.owner_status == "ACTIVE"
        && !matches!(offer.property_status.as_str(), "SUSPENDED" | "ARCHIVED")
}
