use kernel::city::City;
use kernel::error::Result;
use kernel::Kernel;

use super::types::{EngagementRecorded, RecordEngagementInput};
use super::{queries, validators, writer};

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
    let Some(category_id) = queries::live_category(pool, city.code(), offer_id).await? else {
        return Ok(EngagementRecorded { recorded: 0 });
    };
    let recorded = writer::record(pool, city.code(), offer_id, category_id.as_deref(), &valid).await?;
    Ok(EngagementRecorded { recorded })
}
