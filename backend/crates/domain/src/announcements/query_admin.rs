use kernel::city::City;
use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgPool, Postgres, QueryBuilder};

use super::admin_view::{AdminOfferOwnerView, AdminOfferRow};
use super::types::AdminOfferQuery;
use super::validators::{clean_search, escape_like};

const FROM_SQL: &str = r#" FROM offers o
    LEFT JOIN stay_properties p ON p.id = o.property_id
    JOIN owners h ON h.id = o.owner_id
    LEFT JOIN LATERAL (
        SELECT r.id, r.version, r.created_at FROM offer_revisions r
        WHERE r.offer_id = o.id AND r.status = 'PENDING' AND r.submitted_at IS NOT NULL LIMIT 1
    ) pending ON true
    WHERE o.city_id = "#;

const SELECT_SQL: &str = r#"SELECT o.id, o.record_number, o.city_id, o.owner_id, o.property_id, o.offer_kind, o.status,
    o.title_en, o.title_fr, o.price_cdf, o.price_on_request, o.price_period,
    COALESCE(p."nameEn", '') AS property_name_en, COALESCE(p."nameFr", '') AS property_name_fr,
    COALESCE(o.property_type, p.property_type) AS property_type,
    COALESCE(NULLIF(o.neighborhood, ''), p.neighborhood, '') AS neighborhood,
    h.display_name AS owner_name, h.status AS owner_status,
    (SELECT COUNT(*) FROM offer_media m WHERE m.offer_id = o.id AND m.status = 'READY') AS photo_count,
    (SELECT COUNT(*) FROM offer_reports r WHERE r.offer_id = o.id AND r.status = 'OPEN') AS open_reports,
    o.moderation_reason_code, o.version, o.published_at, o.expires_at, o.created_at, o.updated_at,
    pending.id AS pending_revision_id, pending.version AS pending_revision_version,
    pending.created_at AS pending_revision_created_at"#;

pub async fn list(
    pool: &PgPool,
    city: City,
    query: &AdminOfferQuery,
    page: PageRequest,
) -> Result<(Vec<AdminOfferRow>, i64)> {
    let search = clean_search(query.q.as_deref());
    let owner = clean_search(query.owner.as_deref());
    let mut total = QueryBuilder::<Postgres>::new(format!("SELECT COUNT(*){FROM_SQL}"));
    total.push_bind(city.code());
    push_filters(&mut total, query, search, owner);
    let total: i64 = total.build_query_scalar().fetch_one(pool).await?;

    let mut items = QueryBuilder::<Postgres>::new(format!("{SELECT_SQL}{FROM_SQL}"));
    items.push_bind(city.code());
    push_filters(&mut items, query, search, owner);
    items
        .push(" ORDER BY CASE WHEN o.status = 'PENDING' THEN 0 ELSE 1 END, o.updated_at DESC, o.id LIMIT ")
        .push_bind(page.limit())
        .push(" OFFSET ")
        .push_bind(page.offset());
    let rows = items
        .build_query_as::<AdminOfferRow>()
        .fetch_all(pool)
        .await?;
    Ok((rows, total))
}

fn push_filters(
    builder: &mut QueryBuilder<'_, Postgres>,
    query: &AdminOfferQuery,
    search: Option<&str>,
    owner: Option<&str>,
) {
    if let Some(status) = query.status.as_deref() {
        builder
            .push(" AND (o.status = ")
            .push_bind(status.to_string())
            .push(" OR (pending.id IS NOT NULL AND ")
            .push_bind(status.to_string())
            .push(" = 'PENDING'))");
    }
    if let Some(property_id) = query.property_id.as_deref() {
        builder
            .push(" AND o.property_id = ")
            .push_bind(property_id.to_string());
    }
    if let Some(kind) = query.offer_kind.as_deref() {
        builder
            .push(" AND o.offer_kind = ")
            .push_bind(kind.to_string());
    }
    if let Some(text) = owner {
        let pattern = format!("%{}%", escape_like(text));
        builder
            .push(" AND (h.id = ")
            .push_bind(text.to_string())
            .push(" OR h.display_name ILIKE ")
            .push_bind(pattern)
            .push(" ESCAPE '\\')");
    }
    if let Some(text) = search {
        let pattern = format!("%{}%", escape_like(text));
        builder
            .push(" AND (o.title_en ILIKE ")
            .push_bind(pattern.clone())
            .push(" ESCAPE '\\' OR o.title_fr ILIKE ")
            .push_bind(pattern.clone())
            .push(" ESCAPE '\\' OR p.\"nameEn\" ILIKE ")
            .push_bind(pattern.clone())
            .push(" ESCAPE '\\' OR p.\"nameFr\" ILIKE ")
            .push_bind(pattern)
            .push(" ESCAPE '\\')");
    }
}

pub async fn owner(pool: &PgPool, owner_id: &str) -> Result<Option<AdminOfferOwnerView>> {
    let row: Option<(String, String, String, String, Option<String>)> = sqlx::query_as(
        r#"SELECT h.id, h.display_name, h.status, h.city_id,
           (SELECT m.user_id FROM owner_members m JOIN identity_users u ON u.id = m.user_id
             WHERE m.owner_id = h.id AND m.is_primary AND m.status = 'ACTIVE' AND u.status = 'ACTIVE'
             ORDER BY m.created_at, m.id LIMIT 1)
           FROM owners h WHERE h.id = $1"#,
    )
    .bind(owner_id)
    .fetch_optional(pool)
    .await?;
    Ok(row.map(
        |(id, display_name, status, city, primary_user_id)| AdminOfferOwnerView {
            id,
            display_name,
            status,
            city,
            primary_user_id,
        },
    ))
}

pub async fn summary(pool: &PgPool, city: City) -> Result<(Vec<(String, String, i64)>, i64)> {
    let rows = sqlx::query_as::<_, (String, String, i64)>(
        "SELECT offer_kind, status, COUNT(*) FROM offers WHERE city_id = $1 GROUP BY offer_kind, status ORDER BY offer_kind, status",
    )
    .bind(city.code())
    .fetch_all(pool)
    .await?;
    let open: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM offer_reports WHERE city_id = $1 AND status = 'OPEN'",
    )
    .bind(city.code())
    .fetch_one(pool)
    .await?;
    Ok((rows, open))
}
