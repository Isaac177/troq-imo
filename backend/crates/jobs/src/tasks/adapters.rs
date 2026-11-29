use domain::notifications::{self, NotificationsConfig};
use kernel::{Kernel, Result};

pub async fn expire_due_holds(kernel: &Kernel, batch: i64) -> Result<usize> {
    domain::reservations::expire_due_holds(kernel, batch).await
}

pub async fn anonymize_expired_guests(kernel: &Kernel, batch: i64) -> Result<usize> {
    domain::guests::anonymize_expired_guests(kernel, batch).await
}

pub async fn purge_search_events(kernel: &Kernel, batch: i64) -> Result<usize> {
    domain::guests::purge_search_events(kernel, batch).await
}

pub async fn expire_offers(kernel: &Kernel, batch: i64) -> Result<usize> {
    domain::announcements::expire_offers(kernel, batch).await
}

pub async fn remind_expiring_offers(kernel: &Kernel, batch: i64) -> Result<usize> {
    domain::announcements::remind_expiring(kernel, batch).await
}

pub async fn expire_plan_subscriptions(kernel: &Kernel, batch: i64) -> Result<usize> {
    domain::plans::expire_subscriptions(kernel, batch).await
}

pub async fn remind_plan_subscriptions(kernel: &Kernel, batch: i64) -> Result<usize> {
    domain::plans::remind_expiring_subscriptions(kernel, batch).await
}

pub async fn deliver_notifications(
    kernel: &Kernel,
    config: &NotificationsConfig,
    limit: usize,
) -> Result<usize> {
    let contacts = domain::identity::IdentityContacts::new(kernel.db.pool().clone());
    notifications::deliver_pending(kernel, config, Some(&contacts), limit).await
}

pub async fn purge_agent_data(kernel: &Kernel) -> Result<usize> {
    agent::purge_expired(kernel).await
}

pub async fn run_agent_tasks(kernel: &Kernel, batch: i64) -> Result<usize> {
    agent::run_due_tasks(kernel, batch).await
}
