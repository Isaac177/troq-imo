use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgConnection, PgPool, Postgres, QueryBuilder};

use super::types::{AgentAdminPackView, AgentPurchaseView};

const SELECT_SQL: &str = "SELECT p.id, p.owner_id, o.display_name AS owner_name, p.credits, p.cdf_per_credit, p.amount_cdf, p.provider, p.phone, p.status, p.payment_ref, p.reason, p.decided_at, p.version, p.created_at";
const FROM_SQL: &str = " FROM agent_credit_purchases p JOIN owners o ON o.id = p.owner_id WHERE p.city_id = ";

pub async fn active_packs(pool: &PgPool) -> Result<Vec<i32>> {
    Ok(sqlx::query_scalar("SELECT credits FROM agent_credit_packs WHERE active ORDER BY sort_order, credits").fetch_all(pool).await?)
}

pub async fn all_packs(pool: &PgPool) -> Result<Vec<AgentAdminPackView>> {
    Ok(sqlx::query_as("SELECT credits, active, sort_order FROM agent_credit_packs ORDER BY sort_order, credits").fetch_all(pool).await?)
}

pub async fn set_pack(pool: &PgPool, credits: i32, active: bool) -> Result<Option<AgentAdminPackView>> {
    Ok(sqlx::query_as("UPDATE agent_credit_packs SET active = $2, updated_at = now() WHERE credits = $1 RETURNING credits, active, sort_order").bind(credits).bind(active).fetch_optional(pool).await?)
}

pub async fn pending_count(pool: &PgPool, owner_id: &str) -> Result<i64> {
    Ok(sqlx::query_scalar("SELECT COUNT(*) FROM agent_credit_purchases WHERE owner_id = $1 AND status = 'PENDING'").bind(owner_id).fetch_one(pool).await?)
}

pub async fn by_key(pool: &PgPool, owner_id: &str, key: &str) -> Result<Option<String>> {
    Ok(sqlx::query_scalar("SELECT id FROM agent_credit_purchases WHERE owner_id = $1 AND idempotency_key = $2").bind(owner_id).bind(key).fetch_optional(pool).await?)
}

pub async fn one(pool: &PgPool, id: &str) -> Result<Option<AgentPurchaseView>> {
    let sql = format!("{SELECT_SQL} FROM agent_credit_purchases p JOIN owners o ON o.id = p.owner_id WHERE p.id = $1");
    Ok(sqlx::query_as::<_, AgentPurchaseView>(&sql).bind(id).fetch_optional(pool).await?)
}

pub async fn owner_of(pool: &PgPool, id: &str) -> Result<Option<(String, String)>> {
    Ok(sqlx::query_as("SELECT owner_id, city_id FROM agent_credit_purchases WHERE id = $1").bind(id).fetch_optional(pool).await?)
}

pub async fn lock(conn: &mut PgConnection, id: &str) -> Result<Option<(String, String, String, i64, i32)>> {
    Ok(sqlx::query_as("SELECT owner_id, city_id, status, amount_cdf, version FROM agent_credit_purchases WHERE id = $1 FOR UPDATE").bind(id).fetch_optional(conn).await?)
}

fn filters(builder: &mut QueryBuilder<'_, Postgres>, owner_id: Option<&str>, status: Option<&str>, search: Option<&str>) {
    if let Some(owner_id) = owner_id {
        builder.push(" AND p.owner_id = ").push_bind(owner_id.to_string());
    }
    if let Some(status) = status {
        builder.push(" AND p.status = ").push_bind(status.to_string());
    }
    if let Some(search) = search {
        let like = format!("%{}%", search.replace('%', "\\%").replace('_', "\\_"));
        builder.push(" AND (o.display_name ILIKE ").push_bind(like.clone()).push(" OR p.phone ILIKE ").push_bind(like.clone()).push(" OR p.payment_ref ILIKE ").push_bind(like).push(")");
    }
}

pub async fn list(pool: &PgPool, city: &str, owner_id: Option<&str>, status: Option<&str>, search: Option<&str>, page: PageRequest) -> Result<(Vec<AgentPurchaseView>, i64)> {
    let mut total = QueryBuilder::<Postgres>::new(format!("SELECT COUNT(*){FROM_SQL}"));
    total.push_bind(city.to_string());
    filters(&mut total, owner_id, status, search);
    let total: i64 = total.build_query_scalar().fetch_one(pool).await?;
    let mut items = QueryBuilder::<Postgres>::new(format!("{SELECT_SQL}{FROM_SQL}"));
    items.push_bind(city.to_string());
    filters(&mut items, owner_id, status, search);
    items.push(" ORDER BY CASE WHEN p.status = 'PENDING' THEN 0 ELSE 1 END, p.created_at DESC, p.id LIMIT ").push_bind(page.limit()).push(" OFFSET ").push_bind(page.offset());
    let rows = items.build_query_as::<AgentPurchaseView>().fetch_all(pool).await?;
    Ok((rows, total))
}
