use domain::currency_rates::convert;
use domain::billing::topups::pay::{PayStatus, Payment};
use kernel::error::Result;
use kernel::ids::new_id;
use kernel::numbering::{self, NumberScope};
use kernel::City;
use sqlx::PgPool;

use super::notify::{self, Decided};
use super::queries;
use super::types::{CANCELLED, COMPLETED, FAILED, PENDING};

const AMOUNT_MISMATCH: &str = "amount_mismatch";
const REFERENCE_PREFIX: &str = "agent-buy-";

pub fn owns(reference: &str) -> bool {
    reference.starts_with(REFERENCE_PREFIX)
}

pub async fn settle(pool: &PgPool, payment: &Payment) -> Result<()> {
    if payment.status == PayStatus::Pending {
        return Ok(());
    }
    let mut tx = pool.begin().await?;
    let Some((owner_id, city, status, amount, credits, user_id, currency, charged)) = queries::lock_for_settlement(&mut tx, &payment.reference).await? else {
        tracing::warn!(reference = %payment.reference, "credit purchase callback for an unknown reference");
        return Ok(());
    };
    let paid = payment.status == PayStatus::Completed;
    let open = status == PENDING || (status == CANCELLED && paid);
    if !open {
        return Ok(());
    }
    let expected = convert::major(&currency, charged);
    let in_full = (payment.amount - expected).abs() < 0.005;
    let completed = paid && in_full;
    let reason: Option<&str> = if completed {
        None
    } else if paid {
        tracing::error!(reference = %payment.reference, paid = payment.amount, expected, "credit purchase amount mismatch, not credited");
        Some(AMOUNT_MISMATCH)
    } else {
        payment.reason.as_deref()
    };
    let next = if completed { COMPLETED } else { FAILED };
    let ledger_id = if completed { Some(new_id("agent-led")) } else { None };
    if let Some(id) = ledger_id.as_deref() {
        let number = numbering::issue(&mut tx, NumberScope::LedgerEntry, City::from_code(&city)?).await?;
        sqlx::query("INSERT INTO agent_credit_ledger (id, city_id, owner_id, reason, amount_cdf, credits, created_by, record_number) VALUES ($1, $2, $3, 'TOPUP', $4, $5, $6, $7)")
            .bind(id)
            .bind(&city)
            .bind(&owner_id)
            .bind(amount)
            .bind(credits)
            .bind(&user_id)
            .bind(number.value)
            .execute(&mut *tx)
            .await?;
    }
    sqlx::query(
        "UPDATE agent_credit_purchases SET status = $2, payment_ref = $3, reason = $4, ledger_id = $5, decided_at = now(), version = version + 1, updated_at = now() WHERE id = $1",
    )
    .bind(&payment.reference)
    .bind(next)
    .bind(&payment.deposit_id)
    .bind(reason)
    .bind(ledger_id.as_deref())
    .execute(&mut *tx)
    .await?;
    notify::decision(&mut tx, City::from_code(&city)?, Decided { purchase_id: &payment.reference, owner_id: &owner_id, credits, amount_cdf: amount, reason, completed }).await?;
    tx.commit().await?;
    Ok(())
}

pub async fn fail(pool: &PgPool, purchase_id: &str, reason: &str) -> Result<()> {
    let mut tx = pool.begin().await?;
    if let Some((owner_id, city, status, amount, credits, _, _, _)) = queries::lock_for_settlement(&mut tx, purchase_id).await? {
        if status == PENDING {
            sqlx::query("UPDATE agent_credit_purchases SET status = $2, reason = $3, decided_at = now(), version = version + 1, updated_at = now() WHERE id = $1")
                .bind(purchase_id)
                .bind(FAILED)
                .bind(reason)
                .execute(&mut *tx)
                .await?;
            notify::decision(&mut tx, City::from_code(&city)?, Decided { purchase_id, owner_id: &owner_id, credits, amount_cdf: amount, reason: Some(reason), completed: false }).await?;
        }
    }
    tx.commit().await?;
    Ok(())
}
