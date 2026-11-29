use chrono::{DateTime, Utc};
use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgPool, Postgres, QueryBuilder};

use super::types_consumption::{AgentConsumptionDayView, AgentConsumptionOwnerView};

pub struct Totals {
    pub credits_sold: i64,
    pub credits_granted: i64,
    pub credits_removed: i64,
    pub cdf_charged: i64,
    pub credits_consumed: i64,
    pub tokens: i64,
    pub tasks: i64,
    pub failed_tasks: i64,
}

pub async fn totals(pool: &PgPool, city: &str) -> Result<Totals> {
    let (credits_sold, credits_granted, credits_removed, cdf_charged): (i64, i64, i64, i64) = sqlx::query_as(
        "SELECT COALESCE(SUM(credits) FILTER (WHERE reason = 'TOPUP'), 0)::bigint,
                COALESCE(SUM(credits) FILTER (WHERE reason = 'ADJUSTMENT' AND credits > 0), 0)::bigint,
                COALESCE(-SUM(credits) FILTER (WHERE reason = 'ADJUSTMENT' AND credits < 0), 0)::bigint,
                COALESCE(-SUM(amount_cdf) FILTER (WHERE reason = 'CHARGE'), 0)::bigint
         FROM agent_credit_ledger WHERE city_id = $1",
    )
    .bind(city)
    .fetch_one(pool)
    .await?;
    let (credits_consumed, tokens, tasks, failed_tasks): (i64, i64, i64, i64) = sqlx::query_as(
        "SELECT COALESCE(SUM(credits), 0)::bigint, COALESCE(SUM(input_tokens + output_tokens), 0)::bigint, COUNT(*)::bigint, COUNT(*) FILTER (WHERE status = 'FAILED')::bigint
         FROM agent_tasks WHERE city_id = $1",
    )
    .bind(city)
    .fetch_one(pool)
    .await?;
    Ok(Totals { credits_sold, credits_granted, credits_removed, cdf_charged, credits_consumed, tokens, tasks, failed_tasks })
}

pub async fn days(pool: &PgPool, city: &str, timezone: &str) -> Result<Vec<AgentConsumptionDayView>> {
    Ok(sqlx::query_as::<_, AgentConsumptionDayView>(
        "SELECT d.day AS day, COALESCE(t.credits, 0)::bigint AS credits, COALESCE(t.cost, 0)::bigint AS cdf_charged, COALESCE(t.tokens, 0)::bigint AS tokens, COALESCE(t.tasks, 0)::bigint AS tasks
         FROM (SELECT ((now() AT TIME ZONE $2::text)::date - n) AS day FROM generate_series(0, 29) AS n) d
         LEFT JOIN (
            SELECT (created_at AT TIME ZONE $2::text)::date AS day, SUM(credits) AS credits, SUM(cost_cdf) AS cost, SUM(input_tokens + output_tokens) AS tokens, COUNT(*) AS tasks
            FROM agent_tasks WHERE city_id = $1 AND created_at >= now() - interval '31 days' GROUP BY 1
         ) t ON t.day = d.day
         ORDER BY d.day",
    )
    .bind(city)
    .bind(timezone)
    .fetch_all(pool)
    .await?)
}

pub async fn month_start(pool: &PgPool, timezone: &str) -> Result<DateTime<Utc>> {
    Ok(sqlx::query_scalar("SELECT date_trunc('month', now() AT TIME ZONE $1::text) AT TIME ZONE $1::text").bind(timezone).fetch_one(pool).await?)
}

const OWNER_SELECT: &str = "SELECT o.id AS owner_id, o.display_name AS owner_name, COALESCE(ot.cdf_per_credit, ";
const OWNER_PRICED: &str = ")::bigint AS cdf_per_credit, COALESCE(ot.assistant_enabled, true) AS assistant_enabled,
    COALESCE(l.balance, 0)::bigint AS balance_cdf, COALESCE(l.bought, 0)::bigint AS credits_bought,
    COALESCE(t.credits, 0)::bigint AS credits_spent_month, COALESCE(t.cost, 0)::bigint AS cdf_spent_month,
    COALESCE(t.tasks, 0)::bigint AS tasks_month, COALESCE(t.tokens, 0)::bigint AS tokens_month,
    GREATEST(l.last_at, t.last_at) AS last_activity_at
    FROM owners o
    LEFT JOIN agent_owner_terms ot ON ot.owner_id = o.id
    LEFT JOIN (SELECT owner_id, SUM(amount_cdf) AS balance, SUM(credits) FILTER (WHERE reason = 'TOPUP') AS bought, MAX(created_at) FILTER (WHERE reason <> 'RESERVE') AS last_at
               FROM agent_credit_ledger WHERE city_id = ";
const OWNER_JOIN: &str = " GROUP BY owner_id) l ON l.owner_id = o.id
    LEFT JOIN (SELECT owner_id, SUM(credits) FILTER (WHERE created_at >= ";
const OWNER_TASKS: &str = ") AS credits, SUM(cost_cdf) FILTER (WHERE created_at >= ";
const OWNER_TASKS_TAIL: &str = ") AS cost, COUNT(*) FILTER (WHERE created_at >= ";
const OWNER_TOKENS: &str = ") AS tasks, SUM(input_tokens + output_tokens) FILTER (WHERE created_at >= ";
const OWNER_END: &str = ") AS tokens, MAX(updated_at) AS last_at FROM agent_tasks WHERE city_id = ";
const OWNER_WHERE: &str = " GROUP BY owner_id) t ON t.owner_id = o.id WHERE o.status = 'ACTIVE' AND o.city_id = ";

fn sort_column(key: &str) -> &'static str {
    match key {
        "name" => "owner_name",
        "balance" => "balance_cdf",
        "bought" => "credits_bought",
        "spent" => "credits_spent_month",
        "tasks" => "tasks_month",
        "tokens" => "tokens_month",
        _ => "last_activity_at",
    }
}

fn search(builder: &mut QueryBuilder<'_, Postgres>, term: Option<&str>) {
    if let Some(term) = term {
        let like = format!("%{}%", term.replace('%', "\\%").replace('_', "\\_"));
        builder.push(" AND o.display_name ILIKE ").push_bind(like);
    }
}

pub async fn owners(pool: &PgPool, city: &str, platform_price: i64, since: DateTime<Utc>, term: Option<&str>, sort: &str, descending: bool, page: PageRequest) -> Result<(Vec<AgentConsumptionOwnerView>, i64)> {
    let mut total = QueryBuilder::<Postgres>::new("SELECT COUNT(*) FROM owners o WHERE o.status = 'ACTIVE' AND o.city_id = ");
    total.push_bind(city.to_string());
    search(&mut total, term);
    let total: i64 = total.build_query_scalar().fetch_one(pool).await?;
    let mut items = QueryBuilder::<Postgres>::new(OWNER_SELECT);
    items.push_bind(platform_price).push(OWNER_PRICED).push_bind(city.to_string()).push(OWNER_JOIN).push_bind(since).push(OWNER_TASKS).push_bind(since).push(OWNER_TASKS_TAIL).push_bind(since).push(OWNER_TOKENS).push_bind(since);
    items.push(OWNER_END).push_bind(city.to_string()).push(OWNER_WHERE).push_bind(city.to_string());
    search(&mut items, term);
    items.push(" ORDER BY ").push(sort_column(sort)).push(if descending { " DESC" } else { " ASC" }).push(" NULLS LAST, o.id LIMIT ").push_bind(page.limit()).push(" OFFSET ").push_bind(page.offset());
    Ok((items.build_query_as::<AgentConsumptionOwnerView>().fetch_all(pool).await?, total))
}
