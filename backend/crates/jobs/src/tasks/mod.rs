mod adapters;
mod applications;
mod engagement;
mod media;
mod search;
mod trust;

use std::sync::Arc;
use std::time::Duration;

use domain::notifications::NotificationsConfig;
use kernel::Kernel;
use tokio::task::JoinSet;

use crate::schedule::every;
use crate::stop::Stop;

const SWEEP_INTERVAL: Duration = Duration::from_secs(30);
const NOTIFICATION_INTERVAL: Duration = Duration::from_secs(5);
const NOTIFICATION_BATCH: usize = 50;
const HOLD_EXPIRY_BATCH: usize = 100;
const GUEST_RETENTION_BATCH: usize = 100;
const SEARCH_EVENT_PURGE_BATCH: usize = 1000;
const REGISTRATION_OTP_PURGE_BATCH: usize = 1000;
const INVITATION_EXPIRY_BATCH: usize = 100;
const ACCOUNT_RETENTION_INTERVAL: Duration = Duration::from_secs(3600);
const ACCOUNT_RETENTION_BATCH: usize = 200;
const OFFER_EXPIRY_INTERVAL: Duration = Duration::from_secs(3600);
const OFFER_EXPIRY_BATCH: usize = 100;
const OFFER_REMINDER_BATCH: usize = 100;
const PLAN_EXPIRY_BATCH: usize = 100;
const AGENT_INTERVAL: Duration = Duration::from_secs(3);
const AGENT_BATCH: usize = 2;

pub fn spawn(tasks: &mut JoinSet<()>, kernel: &Kernel, stop: &Stop) {
    engagement::spawn(tasks, kernel, stop);
    applications::spawn(tasks, kernel, stop);
    search::spawn(tasks, kernel, stop);
    media::spawn(tasks, kernel, stop);
    trust::spawn(tasks, kernel, stop);
    if kernel.config.product.nightly() {
        tasks.spawn(every(
            "hold_expiry",
            SWEEP_INTERVAL,
            HOLD_EXPIRY_BATCH,
            kernel.clone(),
            stop.clone(),
            |kernel| async move { adapters::expire_due_holds(&kernel, HOLD_EXPIRY_BATCH as i64).await },
        ));
    } else {
        tracing::info!("rent_nightly is not enabled: hold expiry is not started");
    }
    if kernel.config.product.nightly() {
        match kernel.config.guest_retention_days {
            Some(days) => {
                tracing::info!(days, "guest retention enabled");
                tasks.spawn(every(
                    "guest_retention",
                    SWEEP_INTERVAL,
                    GUEST_RETENTION_BATCH,
                    kernel.clone(),
                    stop.clone(),
                    |kernel| async move {
                        adapters::anonymize_expired_guests(&kernel, GUEST_RETENTION_BATCH as i64).await
                    },
                ));
            }
            None => tracing::warn!(
                "GUEST_RETENTION_DAYS is not set: guest data is kept, nothing is anonymized"
            ),
        }
    } else {
        tracing::info!("rent_nightly is not enabled: guest retention is not started");
    }
    tasks.spawn(every(
        "search_event_purge",
        SWEEP_INTERVAL,
        SEARCH_EVENT_PURGE_BATCH,
        kernel.clone(),
        stop.clone(),
        |kernel| async move {
            adapters::purge_search_events(&kernel, SEARCH_EVENT_PURGE_BATCH as i64).await
        },
    ));
    tasks.spawn(every(
        "registration_otp_purge",
        SWEEP_INTERVAL,
        REGISTRATION_OTP_PURGE_BATCH,
        kernel.clone(),
        stop.clone(),
        |kernel| async move {
            domain::identity::purge_expired_registration_challenges(
                kernel.db.pool(), REGISTRATION_OTP_PURGE_BATCH as i64,
            ).await.map(|count| count as usize)
        },
    ));
    tasks.spawn(every(
        "account_retention",
        ACCOUNT_RETENTION_INTERVAL,
        ACCOUNT_RETENTION_BATCH,
        kernel.clone(),
        stop.clone(),
        |kernel| async move {
            domain::identity::purge_deleted_accounts(
                kernel.db.pool(), ACCOUNT_RETENTION_BATCH as i64,
            ).await.map(|count| count as usize)
        },
    ));
    tasks.spawn(every(
        "invitation_expiry",
        SWEEP_INTERVAL,
        INVITATION_EXPIRY_BATCH,
        kernel.clone(),
        stop.clone(),
        |kernel| async move {
            domain::identity::expire_invitations(
                kernel.db.pool(), INVITATION_EXPIRY_BATCH as i64,
            ).await.map(|count| count as usize)
        },
    ));
    tasks.spawn(every(
        "offer_expiry",
        OFFER_EXPIRY_INTERVAL,
        OFFER_EXPIRY_BATCH,
        kernel.clone(),
        stop.clone(),
        |kernel| async move {
            adapters::expire_offers(&kernel, OFFER_EXPIRY_BATCH as i64).await
        },
    ));
    tasks.spawn(every(
        "offer_expiry_reminder",
        OFFER_EXPIRY_INTERVAL,
        OFFER_REMINDER_BATCH,
        kernel.clone(),
        stop.clone(),
        |kernel| async move {
            adapters::remind_expiring_offers(&kernel, OFFER_REMINDER_BATCH as i64).await
        },
    ));
    tasks.spawn(every(
        "plan_subscription_expiry",
        OFFER_EXPIRY_INTERVAL,
        PLAN_EXPIRY_BATCH,
        kernel.clone(),
        stop.clone(),
        |kernel| async move {
            adapters::expire_plan_subscriptions(&kernel, PLAN_EXPIRY_BATCH as i64).await
        },
    ));
    tasks.spawn(every(
        "plan_subscription_reminder",
        OFFER_EXPIRY_INTERVAL,
        PLAN_EXPIRY_BATCH,
        kernel.clone(),
        stop.clone(),
        |kernel| async move {
            adapters::remind_plan_subscriptions(&kernel, PLAN_EXPIRY_BATCH as i64).await
        },
    ));
    tasks.spawn(every(
        "agent_tasks",
        AGENT_INTERVAL,
        AGENT_BATCH,
        kernel.clone(),
        stop.clone(),
        |kernel| async move { adapters::run_agent_tasks(&kernel, AGENT_BATCH as i64).await },
    ));
    tasks.spawn(every(
        "agent_retention",
        OFFER_EXPIRY_INTERVAL,
        AGENT_BATCH,
        kernel.clone(),
        stop.clone(),
        |kernel| async move { adapters::purge_agent_data(&kernel).await },
    ));
    let config = Arc::new(NotificationsConfig::from_env());
    tasks.spawn(every(
        "notification_delivery",
        NOTIFICATION_INTERVAL,
        NOTIFICATION_BATCH,
        (kernel.clone(), config),
        stop.clone(),
        |(kernel, config)| async move {
            adapters::deliver_notifications(&kernel, &config, NOTIFICATION_BATCH).await
        },
    ));
}
