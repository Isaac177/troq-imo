use kernel::audit::{self, AuditEntry};
use kernel::auth::{Actor, Role};
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::{OFFERS_READ, PROPERTIES_READ};
use serde_json::json;

use crate::config::AgentConfig;
use crate::messages::*;
use crate::queries;
use crate::types::*;

pub fn role_code(role: Role) -> &'static str {
    match role {
        Role::Guest => "guest",
        Role::Owner => "owner",
        Role::Staff => "staff",
    }
}

pub fn role_from_code(code: &str) -> Role {
    match code {
        "staff" => Role::Staff,
        "guest" => Role::Guest,
        _ => Role::Owner,
    }
}

pub(crate) fn own_task(actor: &Actor, row: Option<TaskRow>) -> Result<TaskRow> {
    let row = row.ok_or_else(|| Error::not_found(AGENT_TASK_NOT_FOUND))?;
    if row.user_id != actor.user_id().as_str() || row.city_id != actor.city.code() {
        return Err(Error::not_found(AGENT_TASK_NOT_FOUND));
    }
    Ok(row)
}

fn clean_request(value: &str, has_attachments: bool, locale: &str) -> Result<String> {
    let text = value.trim();
    if text.is_empty() && has_attachments {
        return Ok(if locale == "fr" { PHOTOS_ONLY_REQUEST_FR } else { PHOTOS_ONLY_REQUEST_EN }.to_string());
    }
    if text.is_empty() {
        return Err(Error::bad_request(AGENT_REQUEST_REQUIRED));
    }
    if text.chars().count() > REQUEST_LIMIT {
        return Err(Error::bad_request(AGENT_REQUEST_TOO_LONG).with_params(json!({ "max": REQUEST_LIMIT })));
    }
    Ok(text.to_string())
}

pub async fn create(kernel: &Kernel, actor: &Actor, input: AgentCreateTaskInput) -> Result<AgentTaskView> {
    actor.ensure_writable()?;
    let config = AgentConfig::from_env();
    if !config.configured() {
        return Err(Error::conflict(AGENT_NOT_CONFIGURED));
    }
    let locale = if input.locale.as_deref() == Some("fr") { "fr" } else { "en" };
    let request = clean_request(&input.request, !input.attachments.is_empty(), locale)?;
    let pool = kernel.db.pool();
    if !actor.access.is_member_of(&input.owner_id) {
        return Err(Error::not_found(AGENT_TASK_NOT_FOUND));
    }
    actor.require_scoped(OFFERS_READ, Some(input.owner_id.as_str()), None)?;
    crate::credits::ensure_funded(pool, actor.city.code(), &input.owner_id).await?;
    if let Some(key) = input.idempotency_key.as_deref() {
        if let Some(existing) = queries::find_by_key(pool, &input.owner_id, key).await? {
            return Ok(own_task(actor, Some(existing))?.into_view());
        }
    }
    if let Some(property_id) = input.property_id.as_deref() {
        let property = domain::properties::property_for(pool, actor, property_id, PROPERTIES_READ).await?;
        if property.operator_id != input.owner_id {
            return Err(Error::not_found(AGENT_TASK_NOT_FOUND));
        }
    }
    if let Some(offer_id) = input.offer_id.as_deref() {
        domain::announcements::offer_detail(kernel, actor, &input.owner_id, offer_id).await?;
    }
    let task_id = new_id("agent-task");
    let stored = crate::attachments::store_all(&kernel.storage, actor.city, &input.attachments).await?;
    let mut tx = match pool.begin().await {
        Ok(tx) => tx,
        Err(error) => {
            crate::attachments::discard(&kernel.storage, &stored).await;
            return Err(error.into());
        }
    };
    let created = async {
    sqlx::query(
        "INSERT INTO agent_tasks (id, city_id, owner_id, user_id, user_role, status, request, locale, allow_submit, property_id, offer_id, idempotency_key)
         VALUES ($1, $2, $3, $4, $5, 'QUEUED', $6, $7, $8, $9, $10, $11)",
    )
    .bind(&task_id)
    .bind(actor.city.code())
    .bind(&input.owner_id)
    .bind(actor.user_id().as_str())
    .bind(role_code(actor.role()))
    .bind(&request)
    .bind(locale)
    .bind(input.allow_submit)
    .bind(input.property_id.as_deref())
    .bind(input.offer_id.as_deref())
    .bind(input.idempotency_key.as_deref())
    .execute(&mut *tx)
    .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "agent.task_create",
        resource_type: "agent_task",
        resource_id: &task_id,
        reason: None,
        change: json!({ "ownerId": input.owner_id, "propertyId": input.property_id, "offerId": input.offer_id }),
    })
    .await?;
    crate::attachments::insert_all(&mut tx, &task_id, &stored).await?;
    tx.commit().await?;
    Ok::<(), Error>(())
    }
    .await;
    if let Err(error) = created {
        crate::attachments::discard(&kernel.storage, &stored).await;
        return Err(error);
    }
    let row = queries::find(pool, &task_id).await?;
    Ok(own_task(actor, row)?.into_view())
}

pub async fn list(kernel: &Kernel, actor: &Actor, query: AgentTaskListQuery, page: PageRequest) -> Result<Page<AgentTaskView>> {
    let status = query.status.as_deref().map(str::trim).filter(|value| !value.is_empty());
    if let Some(value) = status {
        if !STATUSES.contains(&value) {
            return Err(Error::bad_request(AGENT_TASK_STATE_INVALID).with_params(json!({ "allowed": STATUSES })));
        }
    }
    let (rows, total) = queries::list(kernel.db.pool(), actor.city.code(), actor.user_id().as_str(), status, page).await?;
    Ok(Page::new(rows.into_iter().map(TaskRow::into_view).collect(), total, page))
}

pub async fn detail(kernel: &Kernel, actor: &Actor, task_id: &str) -> Result<AgentTaskDetailView> {
    let pool = kernel.db.pool();
    let row = own_task(actor, queries::find(pool, task_id).await?)?;
    let steps = queries::steps(pool, task_id).await?;
    let questions = queries::questions(pool, task_id).await?;
    let links = crate::links::from_steps(&steps);
    let observations = queries::observations(pool, task_id).await?;
    let attachments = queries::attachment_views(pool, task_id).await?;
    let evidence = queries::evidence_for_task(pool, task_id).await?;
    Ok(AgentTaskDetailView { task: row.into_view(), steps, questions, links, observations, attachments, evidence })
}

pub async fn answer(kernel: &Kernel, actor: &Actor, task_id: &str, input: AgentAnswerInput) -> Result<AgentTaskDetailView> {
    actor.ensure_writable()?;
    let answer = input.answer.trim();
    if answer.is_empty() || answer.chars().count() > ANSWER_LIMIT {
        return Err(Error::bad_request(AGENT_ANSWER_REQUIRED).with_params(json!({ "max": ANSWER_LIMIT })));
    }
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let task = own_task(actor, queries::lock(&mut tx, task_id).await?)?;
    if task.status != NEEDS_INFORMATION {
        return Err(Error::conflict(AGENT_TASK_STATE_INVALID).with_params(json!({ "status": task.status })));
    }
    let prompt: Option<String> = sqlx::query_scalar("SELECT prompt FROM agent_questions WHERE id = $1 AND task_id = $2 AND status = 'OPEN' FOR UPDATE")
        .bind(&input.question_id)
        .bind(task_id)
        .fetch_optional(&mut *tx)
        .await?;
    let prompt = prompt.ok_or_else(|| Error::not_found(AGENT_QUESTION_NOT_FOUND))?;
    sqlx::query("UPDATE agent_questions SET status = 'ANSWERED', answer = $2, answered_at = now() WHERE id = $1")
        .bind(&input.question_id)
        .bind(answer)
        .execute(&mut *tx)
        .await?;
    let content = json!({ "role": "user", "content": format!("Answer to \"{prompt}\": {answer}") });
    queries::append_message(&mut tx, task_id, "user", &content).await?;
    sqlx::query("UPDATE agent_tasks SET status = 'QUEUED', updated_at = now(), version = version + 1 WHERE id = $1")
        .bind(task_id)
        .execute(&mut *tx)
        .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "agent.task_answer",
        resource_type: "agent_task",
        resource_id: task_id,
        reason: None,
        change: json!({ "questionId": input.question_id }),
    })
    .await?;
    tx.commit().await?;
    detail(kernel, actor, task_id).await
}

pub async fn cancel(kernel: &Kernel, actor: &Actor, task_id: &str) -> Result<AgentTaskDetailView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let task = own_task(actor, queries::lock(&mut tx, task_id).await?)?;
    if !matches!(task.status.as_str(), QUEUED | WORKING | NEEDS_INFORMATION) {
        return Err(Error::conflict(AGENT_TASK_STATE_INVALID).with_params(json!({ "status": task.status })));
    }
    sqlx::query("UPDATE agent_tasks SET status = 'CANCELLED', updated_at = now(), version = version + 1 WHERE id = $1")
        .bind(task_id)
        .execute(&mut *tx)
        .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "agent.task_cancel",
        resource_type: "agent_task",
        resource_id: task_id,
        reason: None,
        change: json!({ "from": task.status }),
    })
    .await?;
    tx.commit().await?;
    detail(kernel, actor, task_id).await
}

pub async fn retry(kernel: &Kernel, actor: &Actor, task_id: &str) -> Result<AgentTaskDetailView> {
    actor.ensure_writable()?;
    let config = AgentConfig::from_env();
    if !config.configured() {
        return Err(Error::conflict(AGENT_NOT_CONFIGURED));
    }
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let task = own_task(actor, queries::lock(&mut tx, task_id).await?)?;
    if task.status != FAILED {
        return Err(Error::conflict(AGENT_TASK_STATE_INVALID).with_params(json!({ "status": task.status })));
    }
    if task.retry_count >= config.max_retries {
        return Err(Error::conflict(AGENT_RETRY_LIMIT).with_params(json!({ "max": config.max_retries })));
    }
    sqlx::query("UPDATE agent_tasks SET status = 'QUEUED', error_code = NULL, retry_count = retry_count + 1, updated_at = now(), version = version + 1 WHERE id = $1")
        .bind(task_id)
        .execute(&mut *tx)
        .await?;
    tx.commit().await?;
    detail(kernel, actor, task_id).await
}

pub async fn record_evidence(kernel: &Kernel, actor: &Actor, query: EvidenceQuery) -> Result<Vec<AgentEvidenceView>> {
    if !matches!(query.record_type.as_str(), "property" | "offer") {
        return Err(Error::bad_request(AGENT_TASK_STATE_INVALID).with_params(json!({ "allowed": ["property", "offer"] })));
    }
    queries::evidence_for_record(kernel.db.pool(), actor.city.code(), actor.user_id().as_str(), &query.record_type, &query.record_id).await
}

pub async fn confirm_evidence(kernel: &Kernel, actor: &Actor, evidence_id: &str) -> Result<AgentEvidenceAckView> {
    actor.ensure_writable()?;
    if !queries::confirm_evidence(kernel.db.pool(), actor.city.code(), actor.user_id().as_str(), evidence_id).await? {
        return Err(Error::not_found(AGENT_EVIDENCE_NOT_FOUND));
    }
    Ok(AgentEvidenceAckView { id: evidence_id.to_string(), status: "CONFIRMED".to_string() })
}

pub async fn reject_evidence(kernel: &Kernel, actor: &Actor, evidence_id: &str, input: AgentRejectInput) -> Result<AgentEvidenceAckView> {
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let row = queries::evidence_row(pool, actor.city.code(), actor.user_id().as_str(), evidence_id)
        .await?
        .ok_or_else(|| Error::not_found(AGENT_EVIDENCE_NOT_FOUND))?;
    if row.status != "PROPOSED" {
        return Err(Error::not_found(AGENT_EVIDENCE_NOT_FOUND));
    }
    let replacement = input.replacement.as_deref().map(str::trim).filter(|value| !value.is_empty());
    let status = if input.clear && row.record_type == "offer" {
        let current = domain::announcements::offer_detail(kernel, actor, &row.owner_id, &row.record_id).await?;
        let body = crate::replacement::clear_body(&row.field_path, current.version).ok_or_else(|| Error::bad_request(AGENT_REPLACEMENT_INVALID))?;
        let update: domain::announcements::UpdateOfferInput =
            serde_json::from_value(body).map_err(|_| Error::bad_request(AGENT_REPLACEMENT_INVALID))?;
        domain::announcements::update_offer(kernel, actor, &row.owner_id, &row.record_id, update).await?;
        "REJECTED"
    } else if crate::replacement::is_replaceable(&row.record_type, &row.field_path) {
        let value = replacement.ok_or_else(|| Error::bad_request(AGENT_REPLACEMENT_REQUIRED))?;
        let current = domain::announcements::offer_detail(kernel, actor, &row.owner_id, &row.record_id).await?;
        let body = crate::replacement::update_body(&row.field_path, value, current.version)
            .ok_or_else(|| Error::bad_request(AGENT_REPLACEMENT_INVALID))?;
        let update: domain::announcements::UpdateOfferInput =
            serde_json::from_value(body).map_err(|_| Error::bad_request(AGENT_REPLACEMENT_INVALID))?;
        domain::announcements::update_offer(kernel, actor, &row.owner_id, &row.record_id, update).await?;
        "REPLACED"
    } else {
        "REJECTED"
    };
    if !queries::resolve_evidence(pool, actor.user_id().as_str(), evidence_id, status, replacement).await? {
        return Err(Error::not_found(AGENT_EVIDENCE_NOT_FOUND));
    }
    Ok(AgentEvidenceAckView { id: evidence_id.to_string(), status: status.to_string() })
}
