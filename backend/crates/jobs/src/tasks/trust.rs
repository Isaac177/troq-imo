use std::time::Duration;

use kernel::{Kernel, Result};
use tokio::task::JoinSet;

use crate::schedule::every;
use crate::stop::Stop;

const RECALCULATION_INTERVAL: Duration = Duration::from_secs(3600);
const TASK_BATCH: usize = 1;

pub fn spawn(tasks: &mut JoinSet<()>, kernel: &Kernel, stop: &Stop) {
    tasks.spawn(every(
        "seller_response_rate",
        RECALCULATION_INTERVAL,
        TASK_BATCH,
        kernel.clone(),
        stop.clone(),
        |kernel| async move { recalculate(&kernel).await },
    ));
}

async fn recalculate(kernel: &Kernel) -> Result<usize> {
    let touched: i64 = sqlx::query_scalar("SELECT seller_trust_recalculate_response()")
        .fetch_one(kernel.db.pool())
        .await?;
    Ok(touched.max(0) as usize)
}
