use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgConnection, PgPool, Postgres, QueryBuilder};

use super::kinds::Kind;
use super::types::TrashRow;

const TRASH_CTE: &str = r#"WITH trash AS (
  SELECT 'owner'::text AS kind, o.id, o.display_name AS title, o.record_number::bigint AS record_number, o.city_id, o.status, o.deleted_at, o.deleted_by, o.deletion_reason
    FROM owners o WHERE o.deleted_at IS NOT NULL
  UNION ALL
  SELECT 'property', p.id, p."nameEn", p.record_number::bigint, p.city_id, p.status, p.deleted_at, p.deleted_by, p.deletion_reason
    FROM assets p WHERE p.deleted_at IS NOT NULL
  UNION ALL
  SELECT 'post', l.id, COALESCE(NULLIF(listing_title(l, 'en'), ''), NULLIF(listing_title(l, 'fr'), ''), l.id), l.record_number::bigint, l.city_id, l.status, l.deleted_at, l.deleted_by, l.deletion_reason
    FROM listings l WHERE l.deleted_at IS NOT NULL
) "#;

fn filters(builder: &mut QueryBuilder<'_, Postgres>, city: &str, kind: Option<Kind>, search: Option<&str>) {
    builder.push(" WHERE t.city_id = ").push_bind(city.to_owned());
    if let Some(kind) = kind {
        builder.push(" AND t.kind = ").push_bind(kind.code().to_owned());
    }
    if let Some(search) = search {
        let like = format!("%{}%", search.replace('\\', "\\\\").replace('%', "\\%").replace('_', "\\_"));
        builder.push(" AND t.title ILIKE ").push_bind(like).push(" ESCAPE '\\'");
    }
}

pub async fn list(pool: &PgPool, city: &str, kind: Option<Kind>, search: Option<&str>, page: PageRequest) -> Result<(Vec<TrashRow>, i64)> {
    let mut count = QueryBuilder::<Postgres>::new(format!("{TRASH_CTE}SELECT COUNT(*) FROM trash t"));
    filters(&mut count, city, kind, search);
    let total: i64 = count.build_query_scalar().fetch_one(pool).await?;
    let mut items = QueryBuilder::<Postgres>::new(format!(
        "{TRASH_CTE}SELECT t.kind, t.id, t.title, t.record_number, t.city_id, t.status, t.deleted_at, t.deleted_by, \
         NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS deleted_by_name, t.deletion_reason \
         FROM trash t LEFT JOIN identity_users u ON u.id = t.deleted_by"
    ));
    filters(&mut items, city, kind, search);
    items.push(" ORDER BY t.deleted_at DESC, t.id LIMIT ").push_bind(page.limit()).push(" OFFSET ").push_bind(page.offset());
    let rows = items.build_query_as::<TrashRow>().fetch_all(pool).await?;
    Ok((rows, total))
}

const SOFT_DELETE: [&str; 3] = [
    "UPDATE owners SET deleted_from_status = status, status = 'DELETED', deleted_at = now(), deleted_by = $2, deletion_reason = $3 \
     WHERE id = $1 AND city_id = $4 AND deleted_at IS NULL RETURNING deleted_from_status",
    "UPDATE assets SET deleted_from_status = status, status = 'ARCHIVED', deleted_at = now(), deleted_by = $2, deletion_reason = $3, version = version + 1, \"updatedAt\" = now() \
     WHERE id = $1 AND city_id = $4 AND deleted_at IS NULL RETURNING deleted_from_status",
    "UPDATE listings SET deleted_from_status = status, status = 'REMOVED', removed_at = COALESCE(removed_at, now()), deleted_at = now(), deleted_by = $2, deletion_reason = $3, version = version + 1, updated_at = now() \
     WHERE id = $1 AND city_id = $4 AND deleted_at IS NULL RETURNING deleted_from_status",
];

const RESTORE: [&str; 3] = [
    "UPDATE owners SET status = COALESCE(deleted_from_status, 'ACTIVE'), deleted_at = NULL, deleted_by = NULL, deletion_reason = NULL, deleted_from_status = NULL \
     WHERE id = $1 AND city_id = $2 AND deleted_at IS NOT NULL RETURNING status",
    "UPDATE assets SET status = COALESCE(deleted_from_status, 'DRAFT'), deleted_at = NULL, deleted_by = NULL, deletion_reason = NULL, deleted_from_status = NULL, version = version + 1, \"updatedAt\" = now() \
     WHERE id = $1 AND city_id = $2 AND deleted_at IS NOT NULL RETURNING status",
    "UPDATE listings SET status = COALESCE(deleted_from_status, 'DRAFT'), removed_at = CASE WHEN deleted_from_status = 'REMOVED' THEN removed_at ELSE NULL END, \
     deleted_at = NULL, deleted_by = NULL, deletion_reason = NULL, deleted_from_status = NULL, version = version + 1, updated_at = now() \
     WHERE id = $1 AND city_id = $2 AND deleted_at IS NOT NULL RETURNING status",
];

fn slot(kind: Kind) -> usize {
    match kind {
        Kind::Owner => 0,
        Kind::Property => 1,
        Kind::Post => 2,
    }
}

pub async fn soft_delete(conn: &mut PgConnection, kind: Kind, id: &str, city: &str, user_id: &str, reason: &str) -> Result<Option<String>> {
    let previous: Option<Option<String>> = sqlx::query_scalar(SOFT_DELETE[slot(kind)])
        .bind(id)
        .bind(user_id)
        .bind(reason)
        .bind(city)
        .fetch_optional(&mut *conn)
        .await?;
    if previous.is_some() && kind == Kind::Post {
        sqlx::query("UPDATE listing_attribute_index SET status = 'REMOVED' WHERE listing_id = $1").bind(id).execute(&mut *conn).await?;
    }
    Ok(previous.map(|value| value.unwrap_or_default()))
}

pub async fn restore(conn: &mut PgConnection, kind: Kind, id: &str, city: &str) -> Result<Option<String>> {
    let status: Option<String> = sqlx::query_scalar(RESTORE[slot(kind)]).bind(id).bind(city).fetch_optional(&mut *conn).await?;
    if let (Some(status), Kind::Post) = (&status, kind) {
        sqlx::query("UPDATE listing_attribute_index SET status = $2 WHERE listing_id = $1").bind(id).bind(status).execute(&mut *conn).await?;
    }
    Ok(status)
}

pub async fn is_deleted(conn: &mut PgConnection, kind: Kind, id: &str, city: &str) -> Result<Option<bool>> {
    let sql = format!("SELECT deleted_at IS NOT NULL FROM {} WHERE id = $1 AND city_id = $2", kind.table());
    Ok(sqlx::query_scalar(&sql).bind(id).bind(city).fetch_optional(&mut *conn).await?)
}
