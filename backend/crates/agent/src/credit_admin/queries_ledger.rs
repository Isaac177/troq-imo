use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::PgPool;

use super::types_consumption::{AgentConsumptionTaskView, AgentLedgerRow, AgentLedgerRowView};

pub async fn ledger(pool: &PgPool, city: &str, owner_id: &str, page: PageRequest) -> Result<(Vec<AgentLedgerRowView>, i64)> {
    let total: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM agent_credit_ledger WHERE city_id = $1 AND owner_id = $2 AND reason <> 'RESERVE'").bind(city).bind(owner_id).fetch_one(pool).await?;
    let rows = sqlx::query_as::<_, AgentLedgerRow>(
        "SELECT id, reason, amount_cdf, credits, note, task_id, created_at, city_id, record_number FROM agent_credit_ledger
         WHERE city_id = $1 AND owner_id = $2 AND reason <> 'RESERVE' ORDER BY created_at DESC, id LIMIT $3 OFFSET $4",
    )
    .bind(city)
    .bind(owner_id)
    .bind(page.limit())
    .bind(page.offset())
    .fetch_all(pool)
    .await?;
    Ok((rows.into_iter().map(AgentLedgerRowView::from).collect(), total))
}

pub async fn tasks(pool: &PgPool, city: &str, owner_id: &str, page: PageRequest) -> Result<(Vec<AgentConsumptionTaskView>, i64)> {
    let total: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM agent_tasks WHERE city_id = $1 AND owner_id = $2").bind(city).bind(owner_id).fetch_one(pool).await?;
    let rows = sqlx::query_as::<_, AgentConsumptionTaskView>(
        "SELECT id, status, model, credits, cost_cdf, input_tokens, output_tokens, step_count, error_code, created_at FROM agent_tasks
         WHERE city_id = $1 AND owner_id = $2 ORDER BY created_at DESC, id LIMIT $3 OFFSET $4",
    )
    .bind(city)
    .bind(owner_id)
    .bind(page.limit())
    .bind(page.offset())
    .fetch_all(pool)
    .await?;
    Ok((rows, total))
}
