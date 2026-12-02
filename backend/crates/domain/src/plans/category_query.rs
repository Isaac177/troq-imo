use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgConnection, PgPool};

use super::category_types::{LimitRow, UsageCategoryRow};
use super::category_weights::LimitRule;

const LIMIT_COLUMNS: &str = r#"SELECT l.category_id, c.path,
    (SELECT t.name FROM category_translations t WHERE t.category_id = c.id AND t.locale = 'en') AS name_en,
    (SELECT t.name FROM category_translations t WHERE t.category_id = c.id AND t.locale = 'fr') AS name_fr,
    (l.weight * 100)::int4 AS weight_hundredths, l.active_limit
    FROM plan_category_limits l JOIN categories c ON c.id = l.category_id"#;

pub async fn rules(conn: &mut PgConnection, plan_id: &str) -> Result<Vec<LimitRule>> {
    let rows = sqlx::query_as::<_, LimitRow>(&format!("{LIMIT_COLUMNS} WHERE l.plan_id = $1 ORDER BY c.path"))
        .bind(plan_id)
        .fetch_all(conn)
        .await?;
    Ok(rows.into_iter().map(rule_of).collect())
}

pub fn rule_of(row: LimitRow) -> LimitRule {
    LimitRule {
        category_id: row.category_id,
        path: row.path,
        weight: i64::from(row.weight_hundredths),
        active_limit: row.active_limit,
    }
}

pub async fn list(pool: &PgPool, plan_id: &str, page: PageRequest) -> Result<(Vec<LimitRow>, i64)> {
    let total: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM plan_category_limits WHERE plan_id = $1")
        .bind(plan_id)
        .fetch_one(pool)
        .await?;
    let rows = sqlx::query_as::<_, LimitRow>(&format!("{LIMIT_COLUMNS} WHERE l.plan_id = $1 ORDER BY c.path LIMIT $2 OFFSET $3"))
        .bind(plan_id)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    Ok((rows, total))
}

pub async fn list_all(pool: &PgPool, plan_id: &str) -> Result<Vec<LimitRow>> {
    Ok(sqlx::query_as::<_, LimitRow>(&format!("{LIMIT_COLUMNS} WHERE l.plan_id = $1 ORDER BY c.path"))
        .bind(plan_id)
        .fetch_all(pool)
        .await?)
}

pub async fn active_paths(conn: &mut PgConnection, owner_id: &str, exclude_listing: Option<&str>) -> Result<Vec<Option<String>>> {
    Ok(sqlx::query_scalar::<_, Option<String>>(
        r#"SELECT c.path FROM listings l LEFT JOIN categories c ON c.id = l.category_id
           WHERE l.owner_id = $1 AND l.status IN ('PENDING', 'LIVE', 'PAUSED') AND ($2::text IS NULL OR l.id <> $2)"#,
    )
    .bind(owner_id)
    .bind(exclude_listing)
    .fetch_all(conn)
    .await?)
}

pub async fn listing_category(conn: &mut PgConnection, listing_id: &str) -> Result<Option<(String, String)>> {
    Ok(sqlx::query_as::<_, (String, String)>(
        "SELECT c.id, c.path FROM listings l JOIN categories c ON c.id = l.category_id WHERE l.id = $1",
    )
    .bind(listing_id)
    .fetch_optional(conn)
    .await?)
}

pub async fn active_by_category(conn: &mut PgConnection, owner_id: &str) -> Result<Vec<UsageCategoryRow>> {
    Ok(sqlx::query_as::<_, UsageCategoryRow>(
        r#"SELECT c.id AS category_id, c.path,
               (SELECT t.name FROM category_translations t WHERE t.category_id = c.id AND t.locale = 'en') AS name_en,
               (SELECT t.name FROM category_translations t WHERE t.category_id = c.id AND t.locale = 'fr') AS name_fr,
               COUNT(*) AS listings
           FROM listings l JOIN categories c ON c.id = l.category_id
           WHERE l.owner_id = $1 AND l.status IN ('PENDING', 'LIVE', 'PAUSED')
           GROUP BY c.id, c.path ORDER BY c.path"#,
    )
    .bind(owner_id)
    .fetch_all(conn)
    .await?)
}

pub async fn existing_categories(conn: &mut PgConnection, ids: &[String]) -> Result<Vec<String>> {
    Ok(sqlx::query_scalar::<_, String>("SELECT id FROM categories WHERE id = ANY($1) AND status <> 'RETIRED'")
        .bind(ids)
        .fetch_all(conn)
        .await?)
}

pub async fn replace(conn: &mut PgConnection, plan_id: &str, items: &[(String, i32, Option<i32>)]) -> Result<()> {
    sqlx::query("DELETE FROM plan_category_limits WHERE plan_id = $1").bind(plan_id).execute(&mut *conn).await?;
    for (category_id, hundredths, active_limit) in items {
        sqlx::query(
            "INSERT INTO plan_category_limits (id, plan_id, category_id, active_limit, weight) VALUES ($1, $2, $3, $4, ($5::int4 / 100.0)::numeric(6, 2))",
        )
        .bind(kernel::ids::new_id("plcl"))
        .bind(plan_id)
        .bind(category_id)
        .bind(active_limit)
        .bind(hundredths)
        .execute(&mut *conn)
        .await?;
    }
    sqlx::query("UPDATE plans SET version = version + 1, updated_at = now() WHERE id = $1")
        .bind(plan_id)
        .execute(&mut *conn)
        .await?;
    Ok(())
}
