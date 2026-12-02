use kernel::city::City;
use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgPool, Postgres, QueryBuilder, Transaction};

use super::admin_view::AdminReportRow;
use super::category_scope::{push_scope, push_subtree, ModerationScope};
use super::types::AdminReportQuery;

pub struct NewReport<'a> {
    pub id: &'a str,
    pub city: City,
    pub offer_id: &'a str,
    pub reporter_user_id: &'a str,
    pub reason_code: &'a str,
    pub note: &'a str,
}

pub async fn insert(
    tx: &mut Transaction<'_, Postgres>,
    report: NewReport<'_>,
) -> std::result::Result<(), sqlx::Error> {
    sqlx::query(
        "INSERT INTO listing_reports (id, city_id, listing_id, reporter_user_id, reason_code, note) VALUES ($1, $2, $3, $4, $5, $6)",
    )
    .bind(report.id)
    .bind(report.city.code())
    .bind(report.offer_id)
    .bind(report.reporter_user_id)
    .bind(report.reason_code)
    .bind(report.note)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

const FROM_SQL: &str = r#" FROM listing_reports r
    JOIN listings o ON o.id = r.listing_id
    JOIN owners h ON h.id = o.owner_id
    JOIN identity_users u ON u.id = r.reporter_user_id
    WHERE r.city_id = "#;

const SELECT_SQL: &str = r#"SELECT r.id, r.listing_id, o.category_id, listing_title(o, 'en') AS offer_title_en, listing_title(o, 'fr') AS offer_title_fr,
    o.status AS offer_status, o.owner_id, h.display_name AS owner_name, r.reporter_user_id,
    COALESCE(NULLIF(trim(COALESCE(u.first_name, '') || ' ' || COALESCE(u.last_name, '')), ''), '') AS reporter_name,
    r.reason_code, r.note, r.status, r.resolution_note, r.resolved_by, r.resolved_at, r.created_at"#;

pub async fn list(
    pool: &PgPool,
    city: City,
    query: &AdminReportQuery,
    page: PageRequest,
    scope: &ModerationScope,
) -> Result<(Vec<AdminReportRow>, i64)> {
    let mut total = QueryBuilder::<Postgres>::new(format!("SELECT COUNT(*){FROM_SQL}"));
    total.push_bind(city.code());
    push_filters(&mut total, query, scope);
    let total: i64 = total.build_query_scalar().fetch_one(pool).await?;

    let mut items = QueryBuilder::<Postgres>::new(format!("{SELECT_SQL}{FROM_SQL}"));
    items.push_bind(city.code());
    push_filters(&mut items, query, scope);
    items
        .push(" ORDER BY r.created_at DESC, r.id LIMIT ")
        .push_bind(page.limit())
        .push(" OFFSET ")
        .push_bind(page.offset());
    let rows = items
        .build_query_as::<AdminReportRow>()
        .fetch_all(pool)
        .await?;
    Ok((rows, total))
}

fn push_filters(builder: &mut QueryBuilder<'_, Postgres>, query: &AdminReportQuery, scope: &ModerationScope) {
    push_scope(builder, "o.category_id", scope);
    if let Some(category_id) = query.category_id.as_deref() {
        push_subtree(builder, "o.category_id", category_id);
    }
    if let Some(status) = query.status.as_deref() {
        builder
            .push(" AND r.status = ")
            .push_bind(status.to_string());
    }
    if let Some(reason) = query.reason_code.as_deref() {
        builder
            .push(" AND r.reason_code = ")
            .push_bind(reason.to_string());
    }
}

pub async fn status_and_category(
    pool: &PgPool,
    city: City,
    report_id: &str,
) -> Result<Option<(String, Option<String>)>> {
    Ok(sqlx::query_as::<_, (String, Option<String>)>(
        "SELECT r.status, o.category_id FROM listing_reports r JOIN listings o ON o.id = r.listing_id WHERE r.id = $1 AND r.city_id = $2",
    )
    .bind(report_id)
    .bind(city.code())
    .fetch_optional(pool)
    .await?)
}

pub async fn resolve(
    tx: &mut Transaction<'_, Postgres>,
    report_id: &str,
    status: &str,
    resolution_note: &str,
    resolved_by: &str,
) -> Result<bool> {
    let result = sqlx::query(
        "UPDATE listing_reports SET status = $2, resolution_note = $3, resolved_by = $4, resolved_at = now() WHERE id = $1 AND status = 'OPEN'",
    )
    .bind(report_id)
    .bind(status)
    .bind(resolution_note)
    .bind(resolved_by)
    .execute(&mut **tx)
    .await?;
    Ok(result.rows_affected() == 1)
}
