use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgConnection, PgPool, Postgres, QueryBuilder};

use super::range::DayRange;
use super::types::{AgentAdminPackView, AgentPurchaseRow, AgentPurchaseView};

const SELECT_SQL: &str = "SELECT p.id, p.owner_id, o.display_name AS owner_name, p.city_id, p.record_number, p.credits, p.cdf_per_credit, p.amount_cdf, p.currency, p.charged_amount, p.provider, p.phone, p.status, p.payment_ref, p.reason, p.decided_at, p.version, p.created_at";
const FROM_SQL: &str = " FROM agent_credit_purchases p JOIN owners o ON o.id = p.owner_id WHERE p.city_id = ";

pub async fn active_packs(pool: &PgPool) -> Result<Vec<i32>> {
    Ok(sqlx::query_scalar("SELECT credits FROM agent_credit_packs WHERE active ORDER BY sort_order, credits").fetch_all(pool).await?)
}

pub async fn all_packs(pool: &PgPool) -> Result<Vec<AgentAdminPackView>> {
    Ok(sqlx::query_as("SELECT credits, active, sort_order FROM agent_credit_packs ORDER BY sort_order, credits").fetch_all(pool).await?)
}

pub async fn pending_count(pool: &PgPool, owner_id: &str) -> Result<i64> {
    Ok(sqlx::query_scalar("SELECT COUNT(*) FROM agent_credit_purchases WHERE owner_id = $1 AND status = 'PENDING'").bind(owner_id).fetch_one(pool).await?)
}

pub async fn by_key(pool: &PgPool, owner_id: &str, key: &str) -> Result<Option<String>> {
    Ok(sqlx::query_scalar("SELECT id FROM agent_credit_purchases WHERE owner_id = $1 AND idempotency_key = $2").bind(owner_id).bind(key).fetch_optional(pool).await?)
}

pub async fn one(pool: &PgPool, id: &str) -> Result<Option<AgentPurchaseView>> {
    let sql = format!("{SELECT_SQL} FROM agent_credit_purchases p JOIN owners o ON o.id = p.owner_id WHERE p.id = $1");
    Ok(sqlx::query_as::<_, AgentPurchaseRow>(&sql).bind(id).fetch_optional(pool).await?.map(AgentPurchaseView::from))
}

pub async fn owner_of(pool: &PgPool, id: &str) -> Result<Option<(String, String)>> {
    Ok(sqlx::query_as("SELECT owner_id, city_id FROM agent_credit_purchases WHERE id = $1").bind(id).fetch_optional(pool).await?)
}

pub type SettlementRow = (String, String, String, i64, i32, String, String, i64);

pub async fn lock_for_settlement(conn: &mut PgConnection, id: &str) -> Result<Option<SettlementRow>> {
    Ok(sqlx::query_as("SELECT owner_id, city_id, status, amount_cdf, credits, user_id, currency, charged_amount FROM agent_credit_purchases WHERE id = $1 FOR UPDATE").bind(id).fetch_optional(conn).await?)
}

fn filters(builder: &mut QueryBuilder<'_, Postgres>, owner_id: Option<&str>, status: Option<&str>, search: Option<&str>, range: &DayRange) {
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
    range.push(builder, "p.created_at");
}

pub async fn list(pool: &PgPool, city: &str, owner_id: Option<&str>, status: Option<&str>, search: Option<&str>, range: &DayRange, page: PageRequest) -> Result<(Vec<AgentPurchaseView>, i64)> {
    let mut total = QueryBuilder::<Postgres>::new(format!("SELECT COUNT(*){FROM_SQL}"));
    total.push_bind(city.to_string());
    filters(&mut total, owner_id, status, search, range);
    let total: i64 = total.build_query_scalar().fetch_one(pool).await?;
    let mut items = QueryBuilder::<Postgres>::new(format!("{SELECT_SQL}{FROM_SQL}"));
    items.push_bind(city.to_string());
    filters(&mut items, owner_id, status, search, range);
    items.push(" ORDER BY CASE WHEN p.status = 'PENDING' THEN 0 ELSE 1 END, p.created_at DESC, p.id LIMIT ").push_bind(page.limit()).push(" OFFSET ").push_bind(page.offset());
    let rows = items.build_query_as::<AgentPurchaseRow>().fetch_all(pool).await?;
    Ok((rows.into_iter().map(AgentPurchaseView::from).collect(), total))
}
