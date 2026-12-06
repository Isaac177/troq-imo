use kernel::auth::Actor;
use kernel::ids::new_id;
use kernel::{Error, Page, PageRequest, Result};

use crate::currency_rates::{convert, quote};
use super::pay::{PayClient, PayRequest, Payment};
use super::queries::{self, NewTopup};
use super::settle::settle;
use super::types::{TopupInput, TopupRow, TopupView, FAILED, PENDING, PENDING_LIMIT, REFERENCE_PREFIX};
use super::validators;
use crate::billing::messages::{TOPUP_NOT_FOUND, TOPUP_PENDING_LIMIT, TOPUP_PROVIDER_FAILED, TOPUP_UNAVAILABLE};
use crate::billing::scope;
use sqlx::PgPool;

async fn authorize(pool: &PgPool, actor: &Actor, owner_id: &str) -> Result<()> {
    scope::authorize_owner_read(pool, actor, owner_id).await
}

fn pay_currency(currency: &str) -> Option<String> {
    (currency != convert::CDF).then(|| currency.to_owned())
}

fn client() -> Result<PayClient> {
    PayClient::from_env().ok_or_else(|| Error::conflict(TOPUP_UNAVAILABLE))
}

async fn view(pool: &PgPool, id: &str) -> Result<TopupView> {
    queries::get(pool, id).await?.map(TopupView::from).ok_or_else(|| Error::not_found(TOPUP_NOT_FOUND))
}

pub async fn start(pool: &PgPool, actor: &Actor, input: TopupInput) -> Result<TopupView> {
    actor.ensure_writable()?;
    authorize(pool, actor, &input.owner_id).await?;
    let pay = client()?;
    let currency = quote::parse(input.currency.as_deref())?;
    let amount = validators::amount(input.amount)?;
    let charge = quote::from_cdf(pool, amount, &currency).await?;
    let provider = validators::provider(&input.provider)?;
    let phone = validators::phone(&input.phone)?;
    if queries::pending_count(pool, &input.owner_id).await? >= PENDING_LIMIT {
        return Err(Error::conflict(TOPUP_PENDING_LIMIT));
    }
    let id = new_id("credit-topup");
    let reference = format!("{REFERENCE_PREFIX}{id}");
    queries::insert(
        pool,
        NewTopup {
            id: &id,
            city: actor.city.code(),
            owner_id: &input.owner_id,
            reference: &reference,
            amount,
            currency: &charge.currency,
            charged_amount: charge.amount,
            rate_scaled: charge.rate_scaled,
            provider,
            phone: &phone,
            user_id: actor.user_id().as_str(),
        },
    )
    .await?;
    let request = PayRequest {
        reference: reference.clone(),
        amount: convert::major(&charge.currency, charge.amount),
        phone: phone.trim_start_matches('+').to_owned(),
        provider: provider.to_owned(),
        description: "Mungini credit".to_owned(),
        currency: pay_currency(&charge.currency),
    };
    match pay.pay(&request).await {
        Ok(payment) => {
            apply(pool, &payment).await?;
        }
        Err(error) => {
            tracing::warn!(%reference, %error, "top-up payment request failed");
            fail(pool, &reference, "provider_error").await?;
            return Err(Error::conflict(TOPUP_PROVIDER_FAILED));
        }
    }
    view(pool, &id).await
}

async fn fail(pool: &PgPool, reference: &str, reason: &str) -> Result<()> {
    let mut tx = pool.begin().await?;
    if let Some(row) = queries::lock_by_reference(&mut tx, reference).await? {
        if row.state == PENDING {
            queries::finish(&mut tx, &row.id, FAILED, None, Some(reason)).await?;
        }
    }
    tx.commit().await?;
    Ok(())
}

pub async fn apply(pool: &PgPool, payment: &Payment) -> Result<()> {
    settle(pool, payment).await.map(|_| ())
}

pub async fn refresh(pool: &PgPool, actor: &Actor, owner_id: &str, id: &str) -> Result<TopupView> {
    authorize(pool, actor, owner_id).await?;
    let row: TopupRow = queries::get(pool, id).await?.filter(|row| row.owner_id == owner_id).ok_or_else(|| Error::not_found(TOPUP_NOT_FOUND))?;
    if row.state == PENDING {
        if let Some(pay) = PayClient::from_env() {
            match pay.status(&row.reference).await {
                Ok(payment) => apply(pool, &payment).await?,
                Err(error) => tracing::warn!(reference = %row.reference, %error, "top-up status check failed"),
            }
        }
    }
    view(pool, id).await
}

pub async fn list(pool: &PgPool, actor: &Actor, owner_id: &str, page: PageRequest) -> Result<Page<TopupView>> {
    authorize(pool, actor, owner_id).await?;
    let page = page.validated()?;
    let (rows, total) = queries::list(pool, owner_id, page).await?;
    Ok(Page::new(rows.into_iter().map(TopupView::from).collect(), total, page))
}
