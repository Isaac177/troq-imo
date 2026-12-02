use kernel::city::City;
use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::PgPool;

use super::owner_view::OfferOwnerRow;
use super::query_owner::{conflict_join, COLUMNS, JOINS};

pub async fn list(
    pool: &PgPool,
    city: City,
    owner_ids: &[String],
    page: PageRequest,
) -> Result<(Vec<OfferOwnerRow>, i64)> {
    let total: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM listings o WHERE o.city_id = $1 AND o.status = 'DRAFT' AND o.owner_id = ANY($2)",
    )
    .bind(city.code())
    .bind(owner_ids)
    .fetch_one(pool)
    .await?;
    let conflict = conflict_join();
    let sql = format!(
        "SELECT {COLUMNS} FROM listings o {JOINS}{conflict} \
         WHERE o.city_id = $1 AND o.status = 'DRAFT' AND o.owner_id = ANY($2) \
         ORDER BY o.updated_at DESC, o.id LIMIT $3 OFFSET $4"
    );
    let rows = sqlx::query_as::<_, OfferOwnerRow>(&sql)
        .bind(city.code())
        .bind(owner_ids)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    Ok((rows, total))
}
