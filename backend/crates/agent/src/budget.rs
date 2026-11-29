use kernel::error::Result;
use sqlx::PgPool;

use crate::config::AgentConfig;
use crate::credits;
use crate::types::AgentUsageView;

pub async fn task_tokens(pool: &PgPool, task_id: &str) -> Result<i64> {
    Ok(sqlx::query_scalar("SELECT (input_tokens + output_tokens)::bigint FROM agent_tasks WHERE id = $1").bind(task_id).fetch_one(pool).await?)
}

pub async fn usage(pool: &PgPool, config: &AgentConfig, city: &str, owner_id: &str) -> Result<AgentUsageView> {
    let terms = credits::terms(pool, owner_id).await;
    let enabled = terms.is_ok();
    let platform = crate::pricing::platform(pool).await?;
    let terms = terms.unwrap_or(credits::Terms { tokens_per_credit: platform.tokens_per_credit, cdf_per_credit: platform.cdf_per_credit });
    let balance = credits::balance(pool, city, owner_id).await?;
    Ok(AgentUsageView {
        balance_cdf: balance,
        purchased_cdf: credits::purchased(pool, city, owner_id).await?,
        cdf_per_credit: terms.cdf_per_credit,
        tokens_per_credit: terms.tokens_per_credit,
        credits: (balance.max(0)) / terms.cdf_per_credit.max(1),
        enabled,
        task_token_limit: config.task_tokens,
    })
}
