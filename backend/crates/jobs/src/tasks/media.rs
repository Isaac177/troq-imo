use std::time::Duration;

use kernel::Kernel;
use tokio::task::JoinSet;

use crate::schedule::every;
use crate::stop::Stop;

const MEDIA_INTERVAL: Duration = Duration::from_secs(30);
const TASK_BATCH: usize = 20;

pub fn spawn(tasks: &mut JoinSet<()>, kernel: &Kernel, stop: &Stop) {
    tasks.spawn(every(
        "listing_media_derivatives",
        MEDIA_INTERVAL,
        TASK_BATCH,
        kernel.clone(),
        stop.clone(),
        |kernel| async move { domain::announcements::process_pending_media(&kernel, TASK_BATCH as i64).await },
    ));
}
