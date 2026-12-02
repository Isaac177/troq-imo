use std::time::Duration;

use kernel::Kernel;
use tokio::task::JoinSet;

use crate::schedule::every;
use crate::stop::Stop;

const SWEEP_INTERVAL: Duration = Duration::from_secs(3600);
const TASK_BATCH: usize = 100;
const DEFAULT_RETAIN_MONTHS: i32 = 12;
const MIN_RETAIN_MONTHS: i32 = 1;
const MAX_RETAIN_MONTHS: i32 = 120;
const RETAIN_ENV: &str = "APPLICATION_CV_RETAIN_MONTHS";

pub fn retention_months(raw: Option<&str>) -> i32 {
    raw.and_then(|value| value.trim().parse::<i32>().ok())
        .map_or(DEFAULT_RETAIN_MONTHS, |months| months.clamp(MIN_RETAIN_MONTHS, MAX_RETAIN_MONTHS))
}

pub fn spawn(tasks: &mut JoinSet<()>, kernel: &Kernel, stop: &Stop) {
    tasks.spawn(every(
        "application_reminder",
        SWEEP_INTERVAL,
        TASK_BATCH,
        kernel.clone(),
        stop.clone(),
        |kernel| async move { domain::applications::remind_stale(&kernel, TASK_BATCH as i64).await },
    ));
    let months = retention_months(std::env::var(RETAIN_ENV).ok().as_deref());
    tasks.spawn(every(
        "application_cv_retention",
        SWEEP_INTERVAL,
        TASK_BATCH,
        kernel.clone(),
        stop.clone(),
        move |kernel| async move { domain::applications::anonymise_cvs(&kernel, months, TASK_BATCH as i64).await },
    ));
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn retention_defaults_to_twelve_months_and_clamps() {
        assert_eq!(retention_months(None), 12);
        assert_eq!(retention_months(Some("6")), 6);
        assert_eq!(retention_months(Some("0")), 1);
        assert_eq!(retention_months(Some("abc")), 12);
        assert_eq!(retention_months(Some("9999")), 120);
    }
}
