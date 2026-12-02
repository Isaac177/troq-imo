use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::PgPool;

use super::types::{
    AdminApplicationItem, ApplicationEventView, ApplicationRow, GuestApplicationItem, OwnerApplicationItem, ResumeSummary,
    ResumeViewItem, SharingView, StatusCount,
};

const OWNER_FROM: &str = "job_applications a JOIN listings l ON l.id = a.listing_id JOIN identity_users u ON u.id = a.applicant_user_id";
const OWNER_FILTER: &str = "a.owner_id = $1 AND a.city_id = $2 AND ($3::text IS NULL OR a.listing_id = $3) AND ($4::text IS NULL OR concat_ws(' ', u.first_name, u.last_name, l.title_en, l.title_fr) ILIKE $4)";
const ADMIN_FROM: &str = "job_applications a JOIN listings l ON l.id = a.listing_id JOIN identity_users u ON u.id = a.applicant_user_id JOIN owners o ON o.id = a.owner_id";
const ADMIN_FILTER: &str = "a.city_id = $1 AND ($2::text IS NULL OR a.owner_id = $2) AND ($3::text IS NULL OR a.listing_id = $3) AND ($4::text IS NULL OR a.status = $4) AND ($5::text IS NULL OR concat_ws(' ', u.first_name, u.last_name, l.title_en, l.title_fr, o.display_name) ILIKE $5)";

pub struct OwnerFilters<'a> {
    pub owner_id: &'a str,
    pub city: &'a str,
    pub listing_id: Option<&'a str>,
    pub status: Option<&'a str>,
    pub search: Option<&'a str>,
}

pub async fn guest_list(
    pool: &PgPool,
    user_id: &str,
    city: &str,
    status: Option<&str>,
    page: PageRequest,
) -> Result<(Vec<GuestApplicationItem>, i64)> {
    let items = sqlx::query_as::<_, GuestApplicationItem>(
        r#"SELECT a.id, a.listing_id, l.title_en AS listing_title_en, l.title_fr AS listing_title_fr, o.display_name AS employer_name,
                  a.resume_listing_id, a.status, a.status_note, a.chat_conversation_id, a.created_at, a.status_changed_at
           FROM job_applications a JOIN listings l ON l.id = a.listing_id JOIN owners o ON o.id = a.owner_id
           WHERE a.applicant_user_id = $1 AND a.city_id = $2 AND ($3::text IS NULL OR a.status = $3)
           ORDER BY a.created_at DESC, a.id DESC LIMIT $4 OFFSET $5"#,
    )
    .bind(user_id)
    .bind(city)
    .bind(status)
    .bind(page.limit())
    .bind(page.offset())
    .fetch_all(pool)
    .await?;
    let total = sqlx::query_scalar(
        "SELECT COUNT(*) FROM job_applications a WHERE a.applicant_user_id = $1 AND a.city_id = $2 AND ($3::text IS NULL OR a.status = $3)",
    )
    .bind(user_id)
    .bind(city)
    .bind(status)
    .fetch_one(pool)
    .await?;
    Ok((items, total))
}

pub async fn owner_list(pool: &PgPool, f: &OwnerFilters<'_>, page: PageRequest) -> Result<(Vec<OwnerApplicationItem>, i64)> {
    let sql = format!(
        r#"SELECT a.id, a.listing_id, l.title_en AS listing_title_en, l.title_fr AS listing_title_fr, a.applicant_user_id,
                  btrim(concat_ws(' ', u.first_name, u.last_name)) AS applicant_name, a.resume_listing_id, a.status,
                  (a.cv_storage_key IS NOT NULL) AS has_cv, left(a.cover_message, 160) AS cover_preview,
                  a.chat_conversation_id, a.created_at, a.status_changed_at
           FROM {OWNER_FROM} WHERE {OWNER_FILTER} AND ($5::text IS NULL OR a.status = $5)
           ORDER BY a.created_at DESC, a.id DESC LIMIT $6 OFFSET $7"#
    );
    let items = sqlx::query_as::<_, OwnerApplicationItem>(&sql)
        .bind(f.owner_id)
        .bind(f.city)
        .bind(f.listing_id)
        .bind(f.search)
        .bind(f.status)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    let count = format!("SELECT COUNT(*) FROM {OWNER_FROM} WHERE {OWNER_FILTER} AND ($5::text IS NULL OR a.status = $5)");
    let total = sqlx::query_scalar(&count)
        .bind(f.owner_id)
        .bind(f.city)
        .bind(f.listing_id)
        .bind(f.search)
        .bind(f.status)
        .fetch_one(pool)
        .await?;
    Ok((items, total))
}

pub async fn owner_totals(pool: &PgPool, f: &OwnerFilters<'_>) -> Result<Vec<StatusCount>> {
    let sql = format!("SELECT a.status, COUNT(*) AS count FROM {OWNER_FROM} WHERE {OWNER_FILTER} GROUP BY a.status ORDER BY a.status");
    Ok(sqlx::query_as::<_, StatusCount>(&sql)
        .bind(f.owner_id)
        .bind(f.city)
        .bind(f.listing_id)
        .bind(f.search)
        .fetch_all(pool)
        .await?)
}

pub struct AdminFilters<'a> {
    pub city: &'a str,
    pub owner_id: Option<&'a str>,
    pub listing_id: Option<&'a str>,
    pub status: Option<&'a str>,
    pub search: Option<&'a str>,
}

pub async fn admin_list(pool: &PgPool, f: &AdminFilters<'_>, page: PageRequest) -> Result<(Vec<AdminApplicationItem>, i64)> {
    let sql = format!(
        r#"SELECT a.id, a.city_id, a.listing_id, l.title_en AS listing_title_en, l.title_fr AS listing_title_fr, a.owner_id,
                  o.display_name AS employer_name, a.applicant_user_id, btrim(concat_ws(' ', u.first_name, u.last_name)) AS applicant_name,
                  a.status, a.created_at, a.status_changed_at
           FROM {ADMIN_FROM} WHERE {ADMIN_FILTER} ORDER BY a.created_at DESC, a.id DESC LIMIT $6 OFFSET $7"#
    );
    let items = sqlx::query_as::<_, AdminApplicationItem>(&sql)
        .bind(f.city)
        .bind(f.owner_id)
        .bind(f.listing_id)
        .bind(f.status)
        .bind(f.search)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    let count = format!("SELECT COUNT(*) FROM {ADMIN_FROM} WHERE {ADMIN_FILTER}");
    let total = sqlx::query_scalar(&count)
        .bind(f.city)
        .bind(f.owner_id)
        .bind(f.listing_id)
        .bind(f.status)
        .bind(f.search)
        .fetch_one(pool)
        .await?;
    Ok((items, total))
}

pub async fn detail(pool: &PgPool, id: &str) -> Result<Option<ApplicationRow>> {
    Ok(sqlx::query_as::<_, ApplicationRow>(
        r#"SELECT a.id, a.city_id, a.listing_id, l.title_en AS listing_title_en, l.title_fr AS listing_title_fr, a.owner_id,
                  a.applicant_user_id, btrim(concat_ws(' ', u.first_name, u.last_name)) AS applicant_name, a.resume_listing_id,
                  a.cover_message, a.status, a.status_note, (a.cv_storage_key IS NOT NULL) AS has_cv, a.cv_file_name,
                  a.chat_conversation_id, a.created_at, a.status_changed_at
           FROM job_applications a JOIN listings l ON l.id = a.listing_id JOIN identity_users u ON u.id = a.applicant_user_id
           WHERE a.id = $1"#,
    )
    .bind(id)
    .fetch_optional(pool)
    .await?)
}

pub async fn events(pool: &PgPool, application_id: &str) -> Result<Vec<ApplicationEventView>> {
    Ok(sqlx::query_as::<_, ApplicationEventView>(
        "SELECT id, actor_side, from_status, to_status, note, created_at FROM job_application_events WHERE application_id = $1 ORDER BY created_at, id",
    )
    .bind(application_id)
    .fetch_all(pool)
    .await?)
}

pub async fn resume_summary(pool: &PgPool, listing_id: &str) -> Result<Option<ResumeSummary>> {
    let row: Option<(String, String, String, serde_json::Value)> = sqlx::query_as(
        r#"SELECT id, title_en, title_fr,
                  (SELECT COALESCE(jsonb_object_agg(key, value), '{}'::jsonb)
                   FROM jsonb_each(attributes)
                   WHERE key IN ('desired_position', 'industry', 'experience_years', 'education_level', 'languages', 'expected_salary', 'availability'))
           FROM listings WHERE id = $1 AND listing_type = 'RESUME'"#,
    )
    .bind(listing_id)
    .fetch_optional(pool)
    .await?;
    Ok(row.map(|(listing_id, title_en, title_fr, attributes)| ResumeSummary { listing_id, title_en, title_fr, attributes }))
}

pub async fn sharing(pool: &PgPool, listing_id: &str) -> Result<SharingView> {
    let row: Option<SharingView> = sqlx::query_as("SELECT listing_id, share_contact, share_cv FROM resume_sharing WHERE listing_id = $1")
        .bind(listing_id)
        .fetch_optional(pool)
        .await?;
    Ok(row.unwrap_or(SharingView { listing_id: listing_id.to_string(), share_contact: false, share_cv: false }))
}

pub async fn set_sharing(pool: &PgPool, listing_id: &str, user_id: &str, contact: bool, cv: bool) -> Result<()> {
    sqlx::query(
        r#"INSERT INTO resume_sharing (listing_id, share_contact, share_cv, updated_by) VALUES ($1, $2, $3, $4)
           ON CONFLICT (listing_id) DO UPDATE SET share_contact = EXCLUDED.share_contact, share_cv = EXCLUDED.share_cv,
               updated_by = EXCLUDED.updated_by, updated_at = now()"#,
    )
    .bind(listing_id)
    .bind(contact)
    .bind(cv)
    .bind(user_id)
    .execute(pool)
    .await?;
    Ok(())
}

pub async fn views(pool: &PgPool, listing_id: &str, page: PageRequest) -> Result<(Vec<ResumeViewItem>, i64)> {
    let items = sqlx::query_as::<_, ResumeViewItem>(
        r#"SELECT v.id, v.employer_owner_id, o.display_name AS employer_name, v.viewed_at
           FROM resume_views v JOIN owners o ON o.id = v.employer_owner_id
           WHERE v.resume_listing_id = $1 ORDER BY v.viewed_at DESC, v.id DESC LIMIT $2 OFFSET $3"#,
    )
    .bind(listing_id)
    .bind(page.limit())
    .bind(page.offset())
    .fetch_all(pool)
    .await?;
    let total = sqlx::query_scalar("SELECT COUNT(*) FROM resume_views WHERE resume_listing_id = $1")
        .bind(listing_id)
        .fetch_one(pool)
        .await?;
    Ok((items, total))
}

pub async fn record_view(pool: &PgPool, id: &str, city: &str, resume: &str, owner: &str, user: &str) -> Result<()> {
    sqlx::query(
        "INSERT INTO resume_views (id, city_id, resume_listing_id, employer_owner_id, viewer_user_id) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (resume_listing_id, employer_owner_id, viewed_on) DO NOTHING",
    )
    .bind(id)
    .bind(city)
    .bind(resume)
    .bind(owner)
    .bind(user)
    .execute(pool)
    .await?;
    Ok(())
}
