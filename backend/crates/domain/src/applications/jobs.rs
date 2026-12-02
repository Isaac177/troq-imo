use kernel::city::City;
use kernel::error::Result;
use kernel::kernel::Kernel;
use kernel::outbox;

use super::cv;
use super::events;
use super::queries_apply as q;
use super::types::REMINDER_AFTER_DAYS;

#[derive(sqlx::FromRow)]
struct StaleRow {
    id: String,
    city_id: String,
    listing_id: String,
    owner_id: String,
    applicant_name: String,
    title_en: String,
    title_fr: String,
}

pub async fn remind_stale(kernel: &Kernel, batch: i64) -> Result<usize> {
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let rows = sqlx::query_as::<_, StaleRow>(
        r#"SELECT a.id, a.city_id, a.listing_id, a.owner_id, btrim(concat_ws(' ', u.first_name, u.last_name)) AS applicant_name,
                  l.title_en, l.title_fr
           FROM job_applications a JOIN listings l ON l.id = a.listing_id JOIN identity_users u ON u.id = a.applicant_user_id
           WHERE a.status = 'SUBMITTED' AND a.reminder_sent_at IS NULL AND a.created_at <= now() - make_interval(days => $1)
           ORDER BY a.created_at, a.id LIMIT $2 FOR UPDATE OF a SKIP LOCKED"#,
    )
    .bind(REMINDER_AFTER_DAYS)
    .bind(batch)
    .fetch_all(&mut *tx)
    .await?;
    let mut sent = 0;
    for row in rows {
        sqlx::query("UPDATE job_applications SET reminder_sent_at = now() WHERE id = $1")
            .bind(&row.id)
            .execute(&mut *tx)
            .await?;
        let owner_user = q::owner_primary_user(pool, &row.owner_id).await?;
        let data = events::submitted(&row.id, &row.listing_id, &row.owner_id, owner_user.as_deref(), &row.applicant_name, &row.title_en, &row.title_fr);
        outbox::enqueue(&mut tx, City::from_code(&row.city_id)?, "application", &row.id, events::REMINDER, data).await?;
        sent += 1;
    }
    tx.commit().await?;
    Ok(sent)
}

pub async fn anonymise_cvs(kernel: &Kernel, retain_months: i32, batch: i64) -> Result<usize> {
    let pool = kernel.db.pool();
    let rows: Vec<(String, String)> = sqlx::query_as(
        r#"SELECT id, cv_storage_key FROM job_applications
           WHERE cv_storage_key IS NOT NULL AND created_at <= now() - make_interval(months => $1)
           ORDER BY created_at, id LIMIT $2"#,
    )
    .bind(retain_months)
    .bind(batch)
    .fetch_all(pool)
    .await?;
    let mut done = 0;
    for (id, key) in rows {
        cv::remove(kernel, &key).await;
        sqlx::query(
            "UPDATE job_applications SET cv_storage_key = NULL, cv_file_name = NULL, cv_mime_type = NULL, cv_anonymised_at = now(), updated_at = now() WHERE id = $1 AND cv_storage_key = $2",
        )
        .bind(&id)
        .bind(&key)
        .execute(pool)
        .await?;
        done += 1;
    }
    Ok(done)
}
