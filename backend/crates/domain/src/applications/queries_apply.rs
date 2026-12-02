use sqlx::{PgPool, Postgres, Transaction};

use kernel::error::Result;

#[derive(Debug, sqlx::FromRow)]
pub struct VacancyRow {
    pub id: String,
    pub city_id: String,
    pub owner_id: String,
    pub status: String,
    pub listing_type: Option<String>,
    pub title_en: String,
    pub title_fr: String,
    pub apply_method: Option<String>,
    pub deadline_passed: bool,
    pub modules: Option<Vec<String>>,
}

#[derive(Debug, sqlx::FromRow)]
pub struct ApplicantRow {
    pub verified: bool,
    pub name: String,
}

#[derive(Debug, sqlx::FromRow)]
pub struct ResumeRow {
    pub owner_id: String,
    pub status: String,
    pub listing_type: Option<String>,
}

pub async fn vacancy(pool: &PgPool, listing_id: &str) -> Result<Option<VacancyRow>> {
    Ok(sqlx::query_as::<_, VacancyRow>(
        r#"WITH RECURSIVE chain AS (
               SELECT c.id, c.parent_id, c.vertical_modules, 0 AS depth
               FROM categories c WHERE c.id = (SELECT category_id FROM listings WHERE id = $1)
               UNION ALL
               SELECT p.id, p.parent_id, p.vertical_modules, chain.depth + 1
               FROM categories p JOIN chain ON chain.parent_id = p.id
           )
           SELECT l.id, l.city_id, l.owner_id, l.status, l.listing_type, l.title_en, l.title_fr,
                  l.attributes ->> 'apply_method' AS apply_method,
                  COALESCE(
                      CASE WHEN l.attributes ->> 'application_deadline' ~ '^\d{4}-\d{2}-\d{2}$'
                           THEN (l.attributes ->> 'application_deadline')::date < (now() AT TIME ZONE ci.timezone)::date
                      END, false) AS deadline_passed,
                  (SELECT vertical_modules FROM chain WHERE vertical_modules IS NOT NULL ORDER BY depth LIMIT 1) AS modules
           FROM listings l JOIN cities ci ON ci.code = l.city_id
           WHERE l.id = $1"#,
    )
    .bind(listing_id)
    .fetch_optional(pool)
    .await?)
}

pub async fn applicant(pool: &PgPool, user_id: &str) -> Result<Option<ApplicantRow>> {
    Ok(sqlx::query_as::<_, ApplicantRow>(
        r#"SELECT (email_verified_at IS NOT NULL OR phone_verified_at IS NOT NULL) AS verified,
                  btrim(concat_ws(' ', first_name, last_name)) AS name
           FROM identity_users WHERE id = $1 AND status = 'ACTIVE'"#,
    )
    .bind(user_id)
    .fetch_optional(pool)
    .await?)
}

pub async fn resume(pool: &PgPool, listing_id: &str) -> Result<Option<ResumeRow>> {
    Ok(sqlx::query_as::<_, ResumeRow>("SELECT owner_id, status, listing_type FROM listings WHERE id = $1")
        .bind(listing_id)
        .fetch_optional(pool)
        .await?)
}

pub async fn sent_last_day(pool: &PgPool, user_id: &str) -> Result<i64> {
    Ok(sqlx::query_scalar(
        "SELECT COUNT(*) FROM job_applications WHERE applicant_user_id = $1 AND created_at > now() - interval '24 hours'",
    )
    .bind(user_id)
    .fetch_one(pool)
    .await?)
}

pub struct NewApplication<'a> {
    pub id: &'a str,
    pub city: &'a str,
    pub listing_id: &'a str,
    pub owner_id: &'a str,
    pub applicant: &'a str,
    pub resume_listing_id: Option<&'a str>,
    pub cover: &'a str,
    pub cv_key: Option<&'a str>,
    pub cv_name: Option<&'a str>,
    pub cv_mime: Option<&'a str>,
}

pub async fn insert(tx: &mut Transaction<'_, Postgres>, new: &NewApplication<'_>) -> Result<bool> {
    let done = sqlx::query(
        r#"INSERT INTO job_applications
           (id, city_id, listing_id, owner_id, applicant_user_id, resume_listing_id, cover_message, cv_storage_key, cv_file_name, cv_mime_type)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (listing_id, applicant_user_id) DO NOTHING"#,
    )
    .bind(new.id)
    .bind(new.city)
    .bind(new.listing_id)
    .bind(new.owner_id)
    .bind(new.applicant)
    .bind(new.resume_listing_id)
    .bind(new.cover)
    .bind(new.cv_key)
    .bind(new.cv_name)
    .bind(new.cv_mime)
    .execute(&mut **tx)
    .await?;
    Ok(done.rows_affected() == 1)
}

pub async fn add_event(
    tx: &mut Transaction<'_, Postgres>,
    id: &str,
    application_id: &str,
    actor: Option<&str>,
    side: &str,
    from: Option<&str>,
    to: &str,
    note: Option<&str>,
) -> Result<()> {
    sqlx::query(
        "INSERT INTO job_application_events (id, application_id, actor_user_id, actor_side, from_status, to_status, note) VALUES ($1, $2, $3, $4, $5, $6, $7)",
    )
    .bind(id)
    .bind(application_id)
    .bind(actor)
    .bind(side)
    .bind(from)
    .bind(to)
    .bind(note)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

pub async fn set_chat(pool: &PgPool, application_id: &str, conversation_id: &str) -> Result<()> {
    sqlx::query("UPDATE job_applications SET chat_conversation_id = $2, updated_at = now() WHERE id = $1")
        .bind(application_id)
        .bind(conversation_id)
        .execute(pool)
        .await?;
    Ok(())
}

#[derive(Debug, sqlx::FromRow)]
pub struct LockedApplication {
    pub id: String,
    pub city_id: String,
    pub listing_id: String,
    pub owner_id: String,
    pub applicant_user_id: String,
    pub status: String,
    pub chat_conversation_id: Option<String>,
    pub cv_storage_key: Option<String>,
    pub cv_file_name: Option<String>,
    pub listing_title_en: String,
    pub listing_title_fr: String,
}

pub async fn lock(tx: &mut Transaction<'_, Postgres>, id: &str) -> Result<Option<LockedApplication>> {
    Ok(sqlx::query_as::<_, LockedApplication>(
        r#"SELECT a.id, a.city_id, a.listing_id, a.owner_id, a.applicant_user_id, a.status, a.chat_conversation_id,
                  a.cv_storage_key, a.cv_file_name, l.title_en AS listing_title_en, l.title_fr AS listing_title_fr
           FROM job_applications a JOIN listings l ON l.id = a.listing_id
           WHERE a.id = $1 FOR UPDATE OF a"#,
    )
    .bind(id)
    .fetch_optional(&mut **tx)
    .await?)
}

pub async fn find(pool: &PgPool, id: &str) -> Result<Option<LockedApplication>> {
    Ok(sqlx::query_as::<_, LockedApplication>(
        r#"SELECT a.id, a.city_id, a.listing_id, a.owner_id, a.applicant_user_id, a.status, a.chat_conversation_id,
                  a.cv_storage_key, a.cv_file_name, l.title_en AS listing_title_en, l.title_fr AS listing_title_fr
           FROM job_applications a JOIN listings l ON l.id = a.listing_id
           WHERE a.id = $1"#,
    )
    .bind(id)
    .fetch_optional(pool)
    .await?)
}

pub async fn set_status(tx: &mut Transaction<'_, Postgres>, id: &str, status: &str, note: Option<&str>) -> Result<()> {
    sqlx::query(
        "UPDATE job_applications SET status = $2, status_note = $3, status_changed_at = now(), updated_at = now() WHERE id = $1",
    )
    .bind(id)
    .bind(status)
    .bind(note)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

pub async fn owner_state(pool: &PgPool, owner_id: &str) -> Result<Option<(String, String)>> {
    Ok(sqlx::query_as("SELECT status, city_id FROM owners WHERE id = $1").bind(owner_id).fetch_optional(pool).await?)
}

pub async fn owner_primary_user(pool: &PgPool, owner_id: &str) -> Result<Option<String>> {
    Ok(sqlx::query_scalar(
        "SELECT m.user_id FROM owner_members m JOIN identity_users u ON u.id = m.user_id WHERE m.owner_id = $1 AND m.is_primary AND m.status = 'ACTIVE' AND u.status = 'ACTIVE' ORDER BY m.created_at, m.id LIMIT 1",
    )
    .bind(owner_id)
    .fetch_optional(pool)
    .await?)
}
