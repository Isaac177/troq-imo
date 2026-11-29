use chrono::{DateTime, Utc};
use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgConnection, PgPool, Postgres, QueryBuilder};

use super::types::AgentOwnerTermsView;

pub async fn latest_setting_change(pool: &PgPool) -> Result<Option<DateTime<Utc>>> {
    Ok(sqlx::query_scalar("SELECT MAX(updated_at) FROM agent_settings").fetch_one(pool).await?)
}

pub async fn save_setting(conn: &mut PgConnection, key: &str, value: i64, user_id: &str) -> Result<()> {
    sqlx::query(
        "INSERT INTO agent_settings (key, value, updated_by) VALUES ($1, $2, $3)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_by = EXCLUDED.updated_by, updated_at = now()",
    )
    .bind(key)
    .bind(value)
    .bind(user_id)
    .execute(conn)
    .await?;
    Ok(())
}

pub async fn owner_in_city(pool: &PgPool, owner_id: &str, city: &str) -> Result<Option<String>> {
    Ok(sqlx::query_scalar("SELECT display_name FROM owners WHERE id = $1 AND city_id = $2").bind(owner_id).bind(city).fetch_optional(pool).await?)
}

pub async fn owner_terms(conn: &mut PgConnection, owner_id: &str) -> Result<(Option<i32>, bool)> {
    let row: Option<(Option<i32>, bool)> = sqlx::query_as("SELECT cdf_per_credit, assistant_enabled FROM agent_owner_terms WHERE owner_id = $1").bind(owner_id).fetch_optional(conn).await?;
    Ok(row.unwrap_or((None, true)))
}

pub async fn save_owner_terms(conn: &mut PgConnection, owner_id: &str, price: Option<i32>, enabled: bool, user_id: &str) -> Result<()> {
    sqlx::query(
        "INSERT INTO agent_owner_terms (owner_id, cdf_per_credit, assistant_enabled, updated_by) VALUES ($1, $2, $3, $4)
         ON CONFLICT (owner_id) DO UPDATE SET cdf_per_credit = EXCLUDED.cdf_per_credit, assistant_enabled = EXCLUDED.assistant_enabled, updated_by = EXCLUDED.updated_by, updated_at = now()",
    )
    .bind(owner_id)
    .bind(price)
    .bind(enabled)
    .bind(user_id)
    .execute(conn)
    .await?;
    Ok(())
}

const TERMS_SELECT: &str = "SELECT o.id AS owner_id, o.display_name AS owner_name, t.cdf_per_credit AS own_price_cdf, COALESCE(t.assistant_enabled, true) AS assistant_enabled, \
    COALESCE((SELECT SUM(l.amount_cdf) FROM agent_credit_ledger l WHERE l.owner_id = o.id AND l.city_id = o.city_id), 0)::bigint AS balance_cdf \
    FROM owners o LEFT JOIN agent_owner_terms t ON t.owner_id = o.id WHERE o.status = 'ACTIVE' AND o.city_id = ";

fn search(builder: &mut QueryBuilder<'_, Postgres>, term: Option<&str>) {
    if let Some(term) = term {
        let like = format!("%{}%", term.replace('%', "\\%").replace('_', "\\_"));
        builder.push(" AND o.display_name ILIKE ").push_bind(like);
    }
}

pub async fn list_terms(pool: &PgPool, city: &str, term: Option<&str>, page: PageRequest) -> Result<(Vec<AgentOwnerTermsView>, i64)> {
    let mut total = QueryBuilder::<Postgres>::new("SELECT COUNT(*) FROM owners o WHERE o.status = 'ACTIVE' AND o.city_id = ");
    total.push_bind(city.to_string());
    search(&mut total, term);
    let total: i64 = total.build_query_scalar().fetch_one(pool).await?;
    let mut items = QueryBuilder::<Postgres>::new(TERMS_SELECT);
    items.push_bind(city.to_string());
    search(&mut items, term);
    items.push(" ORDER BY o.display_name, o.id LIMIT ").push_bind(page.limit()).push(" OFFSET ").push_bind(page.offset());
    Ok((items.build_query_as::<AgentOwnerTermsView>().fetch_all(pool).await?, total))
}
