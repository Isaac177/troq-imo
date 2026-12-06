use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgPool, Postgres, QueryBuilder};

use super::range::DayRange;
use super::reports_types::{AdjustmentBucket, AgentMovementView, AgentPaymentsSummary, MovementRow, PaymentBucket, ProviderTotal};
use super::types::{CANCELLED, COMPLETED, FAILED, PENDING};

pub async fn summary(pool: &PgPool, city: &str, currency: &str, range: &DayRange) -> Result<AgentPaymentsSummary> {
    let mut statuses = QueryBuilder::<Postgres>::new(
        "SELECT p.status, COUNT(*)::bigint, COALESCE(SUM(p.charged_amount), 0)::bigint, COALESCE(SUM(p.credits), 0)::bigint FROM agent_credit_purchases p WHERE p.currency = ",
    );
    statuses.push_bind(currency.to_owned());
    statuses.push(" AND p.city_id = ").push_bind(city.to_owned());
    range.push(&mut statuses, "p.created_at");
    statuses.push(" GROUP BY p.status");
    let rows = statuses.build_query_as::<(String, i64, i64, i64)>().fetch_all(pool).await?;
    let bucket = |status: &str| {
        rows.iter().find(|row| row.0 == status).map(|row| PaymentBucket { count: row.1, amount: row.2, credits: row.3 }).unwrap_or_default()
    };

    let mut providers = QueryBuilder::<Postgres>::new(
        "SELECT p.provider, COUNT(*)::bigint, COALESCE(SUM(p.charged_amount), 0)::bigint FROM agent_credit_purchases p WHERE p.status = 'COMPLETED' AND p.currency = ",
    );
    providers.push_bind(currency.to_owned());
    providers.push(" AND p.city_id = ").push_bind(city.to_owned());
    range.push(&mut providers, "p.created_at");
    providers.push(" GROUP BY p.provider ORDER BY 3 DESC");
    let providers = providers
        .build_query_as::<(String, i64, i64)>()
        .fetch_all(pool)
        .await?
        .into_iter()
        .map(|(provider, count, amount_cdf)| ProviderTotal { provider, count, amount: amount_cdf })
        .collect();

    let mut adjustments = QueryBuilder::<Postgres>::new(
        "SELECT COUNT(*) FILTER (WHERE l.amount_cdf > 0)::bigint, COALESCE(SUM(l.credits) FILTER (WHERE l.amount_cdf > 0), 0)::bigint, COALESCE(SUM(l.amount_cdf) FILTER (WHERE l.amount_cdf > 0), 0)::bigint, \
         COUNT(*) FILTER (WHERE l.amount_cdf < 0)::bigint, COALESCE(-SUM(l.credits) FILTER (WHERE l.amount_cdf < 0), 0)::bigint, COALESCE(-SUM(l.amount_cdf) FILTER (WHERE l.amount_cdf < 0), 0)::bigint \
         FROM agent_credit_ledger l WHERE l.reason = 'ADJUSTMENT' AND l.city_id = ",
    );
    adjustments.push_bind(city.to_owned());
    range.push(&mut adjustments, "l.created_at");
    let moved = adjustments.build_query_as::<(i64, i64, i64, i64, i64, i64)>().fetch_one(pool).await?;

    let mut known = QueryBuilder::<Postgres>::new("SELECT DISTINCT p.currency FROM agent_credit_purchases p WHERE p.city_id = ");
    known.push_bind(city.to_owned());
    range.push(&mut known, "p.created_at");
    known.push(" ORDER BY 1");
    let mut currencies: Vec<String> = known.build_query_scalar().fetch_all(pool).await?;
    if !currencies.iter().any(|item| item == currency) {
        currencies.push(currency.to_owned());
    }

    Ok(AgentPaymentsSummary {
        currency: currency.to_owned(),
        currencies,
        pending: bucket(PENDING),
        completed: bucket(COMPLETED),
        failed: bucket(FAILED),
        cancelled: bucket(CANCELLED),
        providers,
        granted: AdjustmentBucket { count: moved.0, credits: moved.1, amount_cdf: moved.2 },
        removed: AdjustmentBucket { count: moved.3, credits: moved.4, amount_cdf: moved.5 },
    })
}

fn filters(builder: &mut QueryBuilder<'_, Postgres>, kind: Option<&str>, search: Option<&str>, range: &DayRange) {
    match kind {
        Some("TOPUP") => {
            builder.push(" AND l.reason = 'TOPUP'");
        }
        Some("GRANT") => {
            builder.push(" AND l.reason = 'ADJUSTMENT' AND l.amount_cdf > 0");
        }
        Some("REMOVE") => {
            builder.push(" AND l.reason = 'ADJUSTMENT' AND l.amount_cdf < 0");
        }
        _ => {}
    }
    if let Some(search) = search {
        let like = format!("%{}%", search.replace('%', "\\%").replace('_', "\\_"));
        builder.push(" AND (o.display_name ILIKE ").push_bind(like.clone()).push(" OR l.note ILIKE ").push_bind(like).push(")");
    }
    range.push(builder, "l.created_at");
}

const FROM_SQL: &str = " FROM agent_credit_ledger l JOIN owners o ON o.id = l.owner_id WHERE l.reason IN ('TOPUP', 'ADJUSTMENT') AND l.city_id = ";

pub async fn movements(pool: &PgPool, city: &str, kind: Option<&str>, search: Option<&str>, range: &DayRange, page: PageRequest) -> Result<(Vec<AgentMovementView>, i64)> {
    let mut count = QueryBuilder::<Postgres>::new(format!("SELECT COUNT(*){FROM_SQL}"));
    count.push_bind(city.to_owned());
    filters(&mut count, kind, search, range);
    let total: i64 = count.build_query_scalar().fetch_one(pool).await?;
    let mut items = QueryBuilder::<Postgres>::new(format!(
        "SELECT l.id, l.owner_id, o.display_name AS owner_name, l.reason, l.amount_cdf, l.credits, l.note, l.created_at, l.city_id, l.record_number{FROM_SQL}"
    ));
    items.push_bind(city.to_owned());
    filters(&mut items, kind, search, range);
    items.push(" ORDER BY l.created_at DESC, l.id LIMIT ").push_bind(page.limit()).push(" OFFSET ").push_bind(page.offset());
    let rows = items.build_query_as::<MovementRow>().fetch_all(pool).await?;
    Ok((rows.into_iter().map(AgentMovementView::from).collect(), total))
}
