use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use serde_json::json;

use crate::messages::*;
use crate::questions::{display_answer, AnswerItem, AskedQuestion};
use crate::queries;
use crate::service::{detail, own_task};
use crate::types::*;

pub async fn answer(kernel: &Kernel, actor: &Actor, task_id: &str, input: AgentAnswerInput) -> Result<AgentTaskDetailView> {
    actor.ensure_writable()?;
    let items = answer_items(input)?;
    let pool = kernel.db.pool();
    let mut tx = pool.begin().await?;
    let task = own_task(actor, queries::lock(&mut tx, task_id).await?)?;
    if task.status != NEEDS_INFORMATION {
        return Err(Error::conflict(AGENT_TASK_STATE_INVALID).with_params(json!({ "status": task.status })));
    }
    let mut accepted = Vec::with_capacity(items.len());
    for item in &items {
        let row: Option<(String, String, Option<String>, String)> = sqlx::query_as(
            "SELECT prompt, input_kind, unit, options::text FROM agent_questions WHERE id = $1 AND task_id = $2 AND status = 'OPEN' FOR UPDATE",
        )
        .bind(&item.question_id)
        .bind(task_id)
        .fetch_optional(&mut *tx)
        .await?;
        let (prompt, input_kind, unit, options) = row.ok_or_else(|| Error::not_found(AGENT_QUESTION_NOT_FOUND))?;
        let question = AskedQuestion {
            prompt: prompt.clone(),
            field: None,
            kind: input_kind,
            unit,
            options: serde_json::from_str(&options).unwrap_or_default(),
        };
        let answer = display_answer(&question, item, ANSWER_LIMIT).map_err(|code| Error::bad_request(code))?;
        accepted.push((item.question_id.clone(), prompt, answer));
    }
    for (question_id, prompt, answer) in &accepted {
        sqlx::query("UPDATE agent_questions SET status = 'ANSWERED', answer = $2, answered_at = now() WHERE id = $1")
            .bind(question_id)
            .bind(answer)
            .execute(&mut *tx)
            .await?;
        let content = json!({ "role": "user", "content": format!("Answer to \"{prompt}\": {answer}") });
        queries::append_message(&mut tx, task_id, "user", &content).await?;
    }
    let remaining: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM agent_questions WHERE task_id = $1 AND status = 'OPEN'")
        .bind(task_id)
        .fetch_one(&mut *tx)
        .await?;
    if remaining == 0 {
        sqlx::query("UPDATE agent_tasks SET status = 'QUEUED', updated_at = now(), version = version + 1 WHERE id = $1")
            .bind(task_id)
            .execute(&mut *tx)
            .await?;
    }
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "agent.task_answer",
        resource_type: "agent_task",
        resource_id: task_id,
        reason: None,
        change: json!({ "questionIds": items.iter().map(|item| item.question_id.as_str()).collect::<Vec<_>>() }),
    })
    .await?;
    tx.commit().await?;
    detail(kernel, actor, task_id).await
}

fn answer_items(input: AgentAnswerInput) -> Result<Vec<AnswerItem>> {
    if !input.answers.is_empty() {
        return Ok(input.answers);
    }
    if input.question_id.trim().is_empty() {
        return Err(Error::bad_request(AGENT_ANSWER_REQUIRED));
    }
    Ok(vec![AnswerItem { question_id: input.question_id, answer: input.answer, values: Vec::new() }])
}
