use kernel::city::City;
use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgPool, Postgres, QueryBuilder};

use super::admin_view::{AdminOfferOwnerView, AdminOfferRow};
use super::category_scope::{push_scope, push_subtree, ModerationScope};
use super::types::AdminOfferQuery;
use super::validators::{clean_search, escape_like};

const FROM_SQL: &str = r#" FROM listings o
    LEFT JOIN assets p ON p.id = o.property_id
    LEFT JOIN categories c ON c.id = o.category_id
    JOIN owners h ON h.id = o.owner_id
    LEFT JOIN LATERAL (
        SELECT r.id, r.version, r.created_at FROM listing_revisions r
        WHERE r.listing_id = o.id AND r.status = 'PENDING' AND r.submitted_at IS NOT NULL LIMIT 1
    ) pending ON true
    WHERE o.city_id = "#;

const SELECT_SQL: &str = r#"SELECT o.id, o.record_number, o.city_id, o.owner_id, o.property_id, o.status,
    o.category_id, c.path AS category_path, o.listing_type,
    (SELECT ct.name FROM category_translations ct WHERE ct.category_id = o.category_id AND ct.locale = 'en') AS category_name_en,
    (SELECT ct.name FROM category_translations ct WHERE ct.category_id = o.category_id AND ct.locale = 'fr') AS category_name_fr,
    listing_title(o, 'en') AS title_en, listing_title(o, 'fr') AS title_fr,
    COALESCE((SELECT t.title FROM listing_translations t WHERE t.listing_id = o.id AND t.locale = o.source_locale),
             NULLIF(listing_title(o, 'en'), ''), listing_title(o, 'fr')) AS title,
    o.price_model, o.price_cdf, o.price_max_cdf, o.price_usd, o.price_max_usd, o.price_period, o.price_unit,
    COALESCE(p."nameEn", '') AS property_name_en, COALESCE(p."nameFr", '') AS property_name_fr,
    h.display_name AS owner_name, h.status AS owner_status,
    (SELECT COUNT(*) FROM listing_media m WHERE m.listing_id = o.id AND m.status = 'READY' AND m.processing_status <> 'FAILED') AS photo_count,
    (SELECT COUNT(*) FROM listing_reports r WHERE r.listing_id = o.id AND r.status = 'OPEN') AS open_reports,
    o.moderation_reason_code, o.moderation_flags, o.version, o.published_at, o.expires_at, o.created_at, o.updated_at,
    pending.id AS pending_revision_id, pending.version AS pending_revision_version,
    pending.created_at AS pending_revision_created_at"#;

pub async fn list(
    pool: &PgPool,
    city: City,
    query: &AdminOfferQuery,
    page: PageRequest,
    scope: &ModerationScope,
) -> Result<(Vec<AdminOfferRow>, i64)> {
    let search = clean_search(query.q.as_deref());
    let owner = clean_search(query.owner.as_deref());
    let mut total = QueryBuilder::<Postgres>::new(format!("SELECT COUNT(*){FROM_SQL}"));
    total.push_bind(city.code());
    push_filters(&mut total, query, search, owner, scope);
    let total: i64 = total.build_query_scalar().fetch_one(pool).await?;

    let mut items = QueryBuilder::<Postgres>::new(format!("{SELECT_SQL}{FROM_SQL}"));
    items.push_bind(city.code());
    push_filters(&mut items, query, search, owner, scope);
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
    scope: &ModerationScope,
) {
    push_scope(builder, "o.category_id", scope);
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
    if let Some(listing_type) = query.listing_type.as_deref() {
        builder
            .push(" AND o.listing_type = ")
            .push_bind(listing_type.to_string());
    }
    if let Some(category_id) = query.category_id.as_deref() {
        push_subtree(builder, "o.category_id", category_id);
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
            .push(" AND (listing_title(o, 'en') ILIKE ")
            .push_bind(pattern.clone())
            .push(" ESCAPE '\\' OR listing_title(o, 'fr') ILIKE ")
            .push_bind(pattern.clone())
            .push(" ESCAPE '\\' OR EXISTS (SELECT 1 FROM listing_translations lt WHERE lt.listing_id = o.id AND lt.title ILIKE ")
            .push_bind(pattern.clone())
            .push(" ESCAPE '\\') OR p.\"nameEn\" ILIKE ")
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

pub async fn summary(
    pool: &PgPool,
    city: City,
    scope: &ModerationScope,
) -> Result<(Vec<(String, String, i64)>, i64)> {
    let mut builder = QueryBuilder::<Postgres>::new(
        "SELECT COALESCE(o.listing_type, 'UNKNOWN'), o.status, COUNT(*) FROM listings o WHERE o.city_id = ",
    );
    builder.push_bind(city.code());
    push_scope(&mut builder, "o.category_id", scope);
    builder.push(" GROUP BY 1, 2 ORDER BY 1, 2");
    let rows = builder.build_query_as::<(String, String, i64)>().fetch_all(pool).await?;
    let mut open = QueryBuilder::<Postgres>::new(
        "SELECT COUNT(*) FROM listing_reports r JOIN listings o ON o.id = r.listing_id WHERE r.city_id = ",
    );
    open.push_bind(city.code()).push(" AND r.status = 'OPEN'");
    push_scope(&mut open, "o.category_id", scope);
    let open: i64 = open.build_query_scalar().fetch_one(pool).await?;
    Ok((rows, open))
}
