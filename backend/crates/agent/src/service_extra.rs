use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use serde_json::json;

use crate::budget;
use crate::config::AgentConfig;
use crate::messages::*;
use crate::queries;
use crate::service;
use crate::types::*;

const BATCH_LIMIT: usize = 10;

pub async fn usage(kernel: &Kernel, actor: &Actor, query: AgentUsageQuery) -> Result<AgentUsageView> {
    if !actor.access.is_member_of(&query.owner_id) {
        return Err(Error::not_found(AGENT_TASK_NOT_FOUND));
    }
    budget::usage(kernel.db.pool(), &AgentConfig::from_env(), actor.city.code(), &query.owner_id).await
}

pub async fn forget(kernel: &Kernel, actor: &Actor, task_id: &str) -> Result<()> {
    actor.ensure_writable()?;
    let row = service::own_task(actor, queries::find(kernel.db.pool(), task_id).await?)?;
    if [QUEUED, WORKING, NEEDS_INFORMATION].contains(&row.status.as_str()) {
        return Err(Error::conflict(AGENT_TASK_BUSY));
    }
    crate::retention::forget_task(kernel, task_id).await
}

pub async fn create_batch(kernel: &Kernel, actor: &Actor, input: AgentBatchInput) -> Result<Vec<AgentTaskView>> {
    let mut ids: Vec<String> = Vec::new();
    for id in &input.property_ids {
        if !ids.contains(id) {
            ids.push(id.clone());
        }
    }
    if ids.is_empty() || ids.len() > BATCH_LIMIT {
        return Err(Error::bad_request(AGENT_BATCH_INVALID).with_params(json!({ "max": BATCH_LIMIT })));
    }
    let mut created = Vec::new();
    for (index, property_id) in ids.into_iter().enumerate() {
        let single = AgentCreateTaskInput {
            owner_id: input.owner_id.clone(),
            request: input.request.clone(),
            property_id: Some(property_id),
            offer_id: None,
            locale: input.locale.clone(),
            allow_submit: input.allow_submit,
            attachments: Vec::new(),
            idempotency_key: input.idempotency_key.as_ref().map(|key| format!("{key}-{index}")),
        };
        created.push(service::create(kernel, actor, single).await?);
    }
    Ok(created)
}
