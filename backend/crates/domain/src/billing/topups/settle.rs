use kernel::{City, Result};
use sqlx::PgPool;

use crate::currency_rates::convert;
use super::pay::{PayStatus, Payment};
use super::queries;
use super::types::{COMPLETED, FAILED, PENDING};
use crate::billing::credits::ledger::{self, EntryType, NewEntry};

const MOBILE_MONEY_REASON: &str = "MOBILE_MONEY_RECEIVED";
const AMOUNT_MISMATCH: &str = "amount_mismatch";

pub enum Settled {
    Applied,
    AlreadyFinal,
    Unknown,
}

pub async fn settle(pool: &PgPool, payment: &Payment) -> Result<Settled> {
    if payment.status == PayStatus::Pending {
        return Ok(Settled::AlreadyFinal);
    }
    let mut tx = pool.begin().await?;
    let Some(row) = queries::lock_by_reference(&mut tx, &payment.reference).await? else {
        return Ok(Settled::Unknown);
    };
    if row.state != PENDING {
        return Ok(Settled::AlreadyFinal);
    }
    let expected = convert::major(&row.currency, row.charged_amount);
    let paid_in_full = (payment.amount - expected).abs() < 0.005;
    match (payment.status, paid_in_full) {
        (PayStatus::Completed, true) => {
            let city = City::from_code(&row.city_id)?;
            ledger::apply(
                &mut tx,
                NewEntry {
                    city,
                    owner_id: &row.owner_id,
                    entry_type: EntryType::Topup,
                    amount_minor: row.amount * 100,
                    reservation_id: None,
                    reason_code: Some(MOBILE_MONEY_REASON),
                    payment_ref: Some(payment.deposit_id.as_str()),
                    note: None,
                    created_by: Some(row.requested_by.as_str()),
                },
            )
            .await?;
            queries::finish(&mut tx, &row.id, COMPLETED, Some(&payment.deposit_id), None).await?;
        }
        (PayStatus::Completed, false) => {
            tracing::error!(reference = %payment.reference, paid = payment.amount, expected, "top-up amount mismatch, not credited");
            queries::finish(&mut tx, &row.id, FAILED, Some(&payment.deposit_id), Some(AMOUNT_MISMATCH)).await?;
        }
        _ => {
            queries::finish(&mut tx, &row.id, FAILED, Some(&payment.deposit_id), payment.reason.as_deref()).await?;
        }
    }
    tx.commit().await?;
    Ok(Settled::Applied)
}
