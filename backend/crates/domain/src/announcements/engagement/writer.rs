use kernel::error::Result;
use sqlx::PgPool;

use super::aggregate::{plan, SessionState};
use super::queries::{self, EventContext};
use super::types::ValidEngagement;

pub async fn record(pool: &PgPool, city: &str, listing_id: &str, category_id: Option<&str>, input: &ValidEngagement) -> Result<u32> {
    let mut transaction = pool.begin().await?;
    let connection = &mut *transaction;
    let clock = queries::clock(connection, city).await?;
    queries::lock_session(connection, listing_id, &input.session_id, clock.day).await?;
    let rows = queries::session_rows(connection, listing_id, &input.session_id, clock.day).await?;
    let mut work = plan(&SessionState::from_rows(&rows), &input.rows, input.source, input.device);
    let context = EventContext {
        city,
        listing_id,
        session_id: &input.session_id,
        visitor_id: &input.visitor_id,
        source: input.source,
        device: input.device,
        day: clock.day,
    };
    for write in &work.writes {
        if write.inserted {
            let seen = queries::visitor_seen(connection, listing_id, clock.day, write.event_type, &input.visitor_id).await?;
            if !seen {
                if let Some(delta) = work.deltas.iter_mut().find(|delta| delta.event_type == write.event_type) {
                    delta.unique_visitors = 1;
                }
            }
        }
        queries::upsert_event(connection, &context, write).await?;
    }
    for delta in &work.deltas {
        queries::upsert_daily(connection, &context, category_id, delta).await?;
    }
    if work.writes.iter().any(|write| write.inserted && write.event_type == "VIEW") {
        queries::bump_hour(connection, &context, clock.hour).await?;
    }
    transaction.commit().await?;
    Ok(input.rows.len() as u32)
}
