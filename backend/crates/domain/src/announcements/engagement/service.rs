use kernel::city::City;
use kernel::error::Result;
use kernel::Kernel;

use super::types::{EngagementRecorded, RecordEngagementInput};
use super::{queries, validators};

pub async fn record(
    kernel: &Kernel,
    city: City,
    offer_id: &str,
    user_agent: &str,
    input: RecordEngagementInput,
) -> Result<EngagementRecorded> {
    let valid = validators::validate(input)?;
    if validators::is_automated(user_agent) {
        return Ok(EngagementRecorded { recorded: 0 });
    }
    let pool = kernel.db.pool();
    if !queries::is_live(pool, city.code(), offer_id).await? {
        return Ok(EngagementRecorded { recorded: 0 });
    }
    let recorded = queries::upsert(pool, city.code(), offer_id, &valid).await?;
    Ok(EngagementRecorded { recorded })
}
