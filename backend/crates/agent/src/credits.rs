use std::future::Future;

use kernel::city::City;
use kernel::error::{Error, Result as KernelResult};
use kernel::ids::new_id;
use kernel::numbering::{self, NumberScope};
use sqlx::PgPool;

use crate::messages::{AGENT_BUDGET_REACHED, AGENT_DISABLED, BUDGET, OUTPUT_INVALID};
use crate::provider::Completion;
use crate::types::TaskRow;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Terms {
    pub tokens_per_credit: i64,
    pub cdf_per_credit: i64,
}

pub fn credits_for(tokens: i64, tokens_per_credit: i64) -> i64 {
    let per = tokens_per_credit.max(1);
    ((tokens.max(0) + per - 1) / per).max(1)
}

pub async fn terms(pool: &PgPool, owner_id: &str) -> KernelResult<Terms> {
    let platform = crate::pricing::platform(pool).await?;
    let row: Option<(Option<i32>, bool)> = sqlx::query_as("SELECT cdf_per_credit, assistant_enabled FROM agent_owner_terms WHERE owner_id = $1").bind(owner_id).fetch_optional(pool).await?;
    let (own_price, enabled) = row.unwrap_or((None, true));
    if !enabled {
        return Err(Error::conflict(AGENT_DISABLED));
    }
    Ok(Terms { tokens_per_credit: platform.tokens_per_credit, cdf_per_credit: own_price.map_or(platform.cdf_per_credit, |price| i64::from(price)) })
}

pub async fn balance(pool: &PgPool, city: &str, owner_id: &str) -> KernelResult<i64> {
    Ok(sqlx::query_scalar("SELECT COALESCE(SUM(amount_cdf), 0)::bigint FROM agent_credit_ledger WHERE city_id = $1 AND owner_id = $2").bind(city).bind(owner_id).fetch_one(pool).await?)
}

pub async fn purchased(pool: &PgPool, city: &str, owner_id: &str) -> KernelResult<i64> {
    Ok(sqlx::query_scalar("SELECT COALESCE(SUM(amount_cdf), 0)::bigint FROM agent_credit_ledger WHERE city_id = $1 AND owner_id = $2 AND reason IN ('TOPUP', 'ADJUSTMENT') AND amount_cdf > 0")
        .bind(city)
        .bind(owner_id)
        .fetch_one(pool)
        .await?)
}

pub async fn ensure_funded(pool: &PgPool, city: &str, owner_id: &str) -> KernelResult<()> {
    let terms = terms(pool, owner_id).await?;
    if balance(pool, city, owner_id).await? < terms.cdf_per_credit {
        return Err(Error::conflict(AGENT_BUDGET_REACHED));
    }
    Ok(())
}

async fn reserve(pool: &PgPool, task: &TaskRow, terms: Terms) -> Result<String, &'static str> {
    let mut tx = pool.begin().await.map_err(|_| OUTPUT_INVALID)?;
    sqlx::query("SELECT pg_advisory_xact_lock(hashtext($1))").bind(format!("{}:{}", task.city_id, task.owner_id)).execute(&mut *tx).await.map_err(|_| OUTPUT_INVALID)?;
    let balance: i64 = sqlx::query_scalar("SELECT COALESCE(SUM(amount_cdf), 0)::bigint FROM agent_credit_ledger WHERE city_id = $1 AND owner_id = $2")
        .bind(&task.city_id)
        .bind(&task.owner_id)
        .fetch_one(&mut *tx)
        .await
        .map_err(|_| OUTPUT_INVALID)?;
    if balance < terms.cdf_per_credit {
        return Err(BUDGET);
    }
    let city = City::from_code(&task.city_id).map_err(|_| OUTPUT_INVALID)?;
    let number = numbering::issue(&mut tx, NumberScope::LedgerEntry, city).await.map_err(|_| OUTPUT_INVALID)?;
    let id = new_id("agent-led");
    sqlx::query("INSERT INTO agent_credit_ledger (id, city_id, owner_id, reason, amount_cdf, task_id, record_number) VALUES ($1, $2, $3, 'RESERVE', $4, $5, $6)")
        .bind(&id)
        .bind(&task.city_id)
        .bind(&task.owner_id)
        .bind(-terms.cdf_per_credit)
        .bind(&task.id)
        .bind(number.value)
        .execute(&mut *tx)
        .await
        .map_err(|_| OUTPUT_INVALID)?;
    tx.commit().await.map_err(|_| OUTPUT_INVALID)?;
    Ok(id)
}

async fn release(pool: &PgPool, reserve_id: &str) {
    if let Err(error) = sqlx::query("DELETE FROM agent_credit_ledger WHERE id = $1").bind(reserve_id).execute(pool).await {
        tracing::error!(error = %error, "agent credit reserve could not be released");
    }
}

async fn settle(pool: &PgPool, task: &TaskRow, terms: Terms, reserve_id: &str, completion: &Completion) -> Result<(), &'static str> {
    let credits = credits_for(completion.input_tokens + completion.output_tokens, terms.tokens_per_credit);
    let cost = credits * terms.cdf_per_credit;
    let mut tx = pool.begin().await.map_err(|_| OUTPUT_INVALID)?;
    let number: i64 = sqlx::query_scalar("DELETE FROM agent_credit_ledger WHERE id = $1 RETURNING record_number")
        .bind(reserve_id)
        .fetch_one(&mut *tx)
        .await
        .map_err(|_| OUTPUT_INVALID)?;
    sqlx::query("INSERT INTO agent_credit_ledger (id, city_id, owner_id, reason, amount_cdf, task_id, credits, record_number) VALUES ($1, $2, $3, 'CHARGE', $4, $5, $6, $7)")
        .bind(new_id("agent-led"))
        .bind(&task.city_id)
        .bind(&task.owner_id)
        .bind(-cost)
        .bind(&task.id)
        .bind(credits as i32)
        .bind(number)
        .execute(&mut *tx)
        .await
        .map_err(|_| OUTPUT_INVALID)?;
    sqlx::query(
        "UPDATE agent_tasks SET model = $2, provider = 'openrouter', input_tokens = input_tokens + $3, output_tokens = output_tokens + $4,
         credits = credits + $5, cost_cdf = cost_cdf + $6, updated_at = now() WHERE id = $1",
    )
    .bind(&task.id)
    .bind(&completion.model)
    .bind(completion.input_tokens)
    .bind(completion.output_tokens)
    .bind(credits as i32)
    .bind(cost)
    .execute(&mut *tx)
    .await
    .map_err(|_| OUTPUT_INVALID)?;
    tx.commit().await.map_err(|_| OUTPUT_INVALID)
}

pub async fn metered<F, Fut>(pool: &PgPool, task: &TaskRow, call: F) -> Result<Completion, &'static str>
where
    F: FnOnce() -> Fut,
    Fut: Future<Output = Result<Completion, &'static str>>,
{
    let terms = terms(pool, &task.owner_id).await.map_err(|_| BUDGET)?;
    let reserve_id = reserve(pool, task, terms).await?;
    match call().await {
        Ok(completion) => {
            settle(pool, task, terms, &reserve_id, &completion).await?;
            Ok(completion)
        }
        Err(code) => {
            release(pool, &reserve_id).await;
            Err(code)
        }
    }
}

#[cfg(test)]
mod tests {
    use super::credits_for;

    #[test]
    fn rounds_up_with_a_minimum_of_one() {
        assert_eq!(credits_for(0, 500), 1);
        assert_eq!(credits_for(1, 500), 1);
        assert_eq!(credits_for(500, 500), 1);
        assert_eq!(credits_for(501, 500), 2);
        assert_eq!(credits_for(1000, 500), 2);
        assert_eq!(credits_for(1001, 500), 3);
    }

    #[test]
    fn prices_501_tokens_at_100_cdf() {
        assert_eq!(credits_for(501, 500) * 50, 100);
    }
}
