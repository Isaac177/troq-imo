use std::time::Duration;

use kernel::{Kernel, Result};
use tokio::task::JoinSet;

use crate::schedule::every;
use crate::stop::Stop;

const PARTITION_INTERVAL: Duration = Duration::from_secs(86_400);
const PURGE_INTERVAL: Duration = Duration::from_secs(7 * 86_400);
const PARTITION_MONTHS_AHEAD: i32 = 3;
const DEFAULT_RETAIN_MONTHS: i32 = 13;
const MIN_RETAIN_MONTHS: i32 = 2;
const MAX_RETAIN_MONTHS: i32 = 120;
const TASK_BATCH: usize = 1000;
const RETAIN_ENV: &str = "ENGAGEMENT_RETAIN_MONTHS";

pub fn spawn(tasks: &mut JoinSet<()>, kernel: &Kernel, stop: &Stop) {
    tasks.spawn(every(
        "engagement_partitions",
        PARTITION_INTERVAL,
        TASK_BATCH,
        kernel.clone(),
        stop.clone(),
        |kernel| async move { ensure_partitions(&kernel).await },
    ));
    tasks.spawn(every(
        "engagement_purge",
        PURGE_INTERVAL,
        TASK_BATCH,
        kernel.clone(),
        stop.clone(),
        |kernel| async move { purge_events(&kernel).await },
    ));
}

pub fn retention_months(raw: Option<&str>) -> i32 {
    raw.and_then(|value| value.trim().parse::<i32>().ok())
        .map_or(DEFAULT_RETAIN_MONTHS, |months| months.clamp(MIN_RETAIN_MONTHS, MAX_RETAIN_MONTHS))
}

pub fn partition_name(year: i32, month: u32) -> String {
    format!("listing_engagement_events_p{year:04}{month:02}")
}

pub fn expected_partitions(year: i32, month: u32, months_ahead: i32) -> Vec<String> {
    (0..=months_ahead)
        .map(|offset| {
            let index = month as i32 - 1 + offset;
            partition_name(year + index.div_euclid(12), (index.rem_euclid(12) + 1) as u32)
        })
        .collect()
}

async fn ensure_partitions(kernel: &Kernel) -> Result<usize> {
    let pool = kernel.db.pool();
    let created = sqlx::query_scalar::<_, String>("SELECT ensure_engagement_partitions($1)")
        .bind(PARTITION_MONTHS_AHEAD)
        .fetch_all(pool)
        .await?;
    let (year, month) = sqlx::query_as::<_, (i32, i32)>(
        "SELECT EXTRACT(YEAR FROM current_date)::int, EXTRACT(MONTH FROM current_date)::int",
    )
    .fetch_one(pool)
    .await?;
    let expected = expected_partitions(year, month as u32, PARTITION_MONTHS_AHEAD);
    let missing = sqlx::query_scalar::<_, i64>(
        "SELECT COUNT(*) FROM unnest($1::text[]) AS n WHERE to_regclass(n) IS NULL",
    )
    .bind(&expected)
    .fetch_one(pool)
    .await?;
    if missing > 0 {
        tracing::warn!(missing, "engagement partitions are missing after the ensure run");
    }
    if !created.is_empty() {
        tracing::info!(created = ?created, "engagement partitions created");
    }
    Ok(created.len())
}

async fn purge_events(kernel: &Kernel) -> Result<usize> {
    let months = retention_months(std::env::var(RETAIN_ENV).ok().as_deref());
    let dropped = sqlx::query_scalar::<_, String>("SELECT purge_engagement_events($1)")
        .bind(months)
        .fetch_all(kernel.db.pool())
        .await?;
    if !dropped.is_empty() {
        tracing::info!(dropped = ?dropped, months, "engagement partitions purged");
    }
    Ok(dropped.len())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn partition_names_are_zero_padded() {
        assert_eq!(partition_name(2026, 3), "listing_engagement_events_p202603");
        assert_eq!(partition_name(2026, 12), "listing_engagement_events_p202612");
    }

    #[test]
    fn upcoming_partitions_roll_over_the_year() {
        assert_eq!(
            expected_partitions(2026, 11, 3),
            [
                "listing_engagement_events_p202611",
                "listing_engagement_events_p202612",
                "listing_engagement_events_p202701",
                "listing_engagement_events_p202702",
            ]
        );
    }

    #[test]
    fn retention_defaults_and_clamps() {
        assert_eq!(retention_months(None), 13);
        assert_eq!(retention_months(Some("abc")), 13);
        assert_eq!(retention_months(Some(" 6 ")), 6);
        assert_eq!(retention_months(Some("0")), 2);
        assert_eq!(retention_months(Some("9999")), 120);
    }
}
