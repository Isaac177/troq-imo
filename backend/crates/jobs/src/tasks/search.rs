use std::time::Duration;

use kernel::{Kernel, Result};
use tokio::task::JoinSet;

use crate::schedule::every;
use crate::stop::Stop;

const MAINTENANCE_INTERVAL: Duration = Duration::from_secs(300);
const TASK_BATCH: usize = 1;

pub fn spawn(tasks: &mut JoinSet<()>, kernel: &Kernel, stop: &Stop) {
    tasks.spawn(every(
        "listing_search_maintenance",
        MAINTENANCE_INTERVAL,
        TASK_BATCH,
        kernel.clone(),
        stop.clone(),
        |kernel| async move { maintain(&kernel).await },
    ));
}

async fn maintain(kernel: &Kernel) -> Result<usize> {
    let steps: Vec<(String, i64)> = sqlx::query_as("SELECT step, affected FROM listing_search_maintenance()")
        .fetch_all(kernel.db.pool())
        .await?;
    let affected: i64 = steps.iter().map(|(_, count)| count).sum();
    Ok(affected.max(0) as usize)
}
