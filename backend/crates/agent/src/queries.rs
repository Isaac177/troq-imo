use kernel::error::Result;
use kernel::paging::PageRequest;
use serde_json::Value;
use sqlx::{PgConnection, PgPool};

use crate::evidence::CheckedEvidence;
use crate::types::{
    AgentEvidenceView, AgentQuestionView, AgentStepView, AttachmentRow, AttachmentView, EvidenceRow, ObservationView, TaskRow, COMPLETED,
    READY_FOR_REVIEW,
};

const TASK_COLUMNS: &str = "id, city_id, owner_id, user_id, user_role, status, request, locale, allow_submit, property_id, offer_id, summary, error_code, current_step, step_count, retry_count, model, version, created_at, updated_at";

pub async fn find(pool: &PgPool, task_id: &str) -> Result<Option<TaskRow>> {
    let sql = format!("SELECT {TASK_COLUMNS} FROM agent_tasks WHERE id = $1");
    Ok(sqlx::query_as::<_, TaskRow>(&sql).bind(task_id).fetch_optional(pool).await?)
}

pub async fn lock(conn: &mut PgConnection, task_id: &str) -> Result<Option<TaskRow>> {
    let sql = format!("SELECT {TASK_COLUMNS} FROM agent_tasks WHERE id = $1 FOR UPDATE");
    Ok(sqlx::query_as::<_, TaskRow>(&sql).bind(task_id).fetch_optional(conn).await?)
}

pub async fn find_by_key(pool: &PgPool, owner_id: &str, key: &str) -> Result<Option<TaskRow>> {
    let sql = format!("SELECT {TASK_COLUMNS} FROM agent_tasks WHERE owner_id = $1 AND idempotency_key = $2");
    Ok(sqlx::query_as::<_, TaskRow>(&sql).bind(owner_id).bind(key).fetch_optional(pool).await?)
}

pub async fn list(pool: &PgPool, city: &str, user_id: &str, status: Option<&str>, page: PageRequest) -> Result<(Vec<TaskRow>, i64)> {
    let total: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM agent_tasks WHERE city_id = $1 AND user_id = $2 AND ($3::text IS NULL OR status = $3)",
    )
    .bind(city)
    .bind(user_id)
    .bind(status)
    .fetch_one(pool)
    .await?;
    let sql = format!(
        "SELECT {TASK_COLUMNS} FROM agent_tasks WHERE city_id = $1 AND user_id = $2 AND ($3::text IS NULL OR status = $3)
         ORDER BY updated_at DESC, id LIMIT $4 OFFSET $5"
    );
    let rows = sqlx::query_as::<_, TaskRow>(&sql)
        .bind(city)
        .bind(user_id)
        .bind(status)
        .bind(page.limit())
        .bind(page.offset())
        .fetch_all(pool)
        .await?;
    Ok((rows, total))
}

pub async fn steps(pool: &PgPool, task_id: &str) -> Result<Vec<AgentStepView>> {
    Ok(sqlx::query_as::<_, AgentStepView>(
        "SELECT position, tool, status, error_code, record_type, record_id, created_at FROM agent_steps WHERE task_id = $1 ORDER BY position",
    )
    .bind(task_id)
    .fetch_all(pool)
    .await?)
}

pub async fn questions(pool: &PgPool, task_id: &str) -> Result<Vec<AgentQuestionView>> {
    Ok(sqlx::query_as::<_, AgentQuestionView>(
        "SELECT id, field_path, prompt, status, answer, created_at, answered_at FROM agent_questions WHERE task_id = $1 ORDER BY created_at, id",
    )
    .bind(task_id)
    .fetch_all(pool)
    .await?)
}

pub async fn messages(pool: &PgPool, task_id: &str) -> Result<Vec<Value>> {
    let rows: Vec<(Value,)> = sqlx::query_as("SELECT content FROM agent_messages WHERE task_id = $1 ORDER BY position")
        .bind(task_id)
        .fetch_all(pool)
        .await?;
    Ok(rows.into_iter().map(|row| row.0).collect())
}

pub async fn append_message(conn: &mut PgConnection, task_id: &str, role: &str, content: &Value) -> Result<()> {
    sqlx::query(
        "INSERT INTO agent_messages (id, task_id, position, role, content)
         VALUES ($1, $2, COALESCE((SELECT MAX(position) FROM agent_messages WHERE task_id = $2), 0) + 1, $3, $4)",
    )
    .bind(kernel::ids::new_id("agent-msg"))
    .bind(task_id)
    .bind(role)
    .bind(content)
    .execute(conn)
    .await?;
    Ok(())
}

pub async fn claim(pool: &PgPool, limit: i64) -> Result<Vec<TaskRow>> {
    let sql = format!(
        "UPDATE agent_tasks SET status = 'WORKING', claimed_at = now(), updated_at = now(), version = version + 1
         WHERE id IN (SELECT id FROM agent_tasks WHERE status = 'QUEUED' ORDER BY created_at LIMIT $1 FOR UPDATE SKIP LOCKED)
         RETURNING {TASK_COLUMNS}"
    );
    Ok(sqlx::query_as::<_, TaskRow>(&sql).bind(limit).fetch_all(pool).await?)
}

pub async fn requeue_stale(pool: &PgPool, minutes: i32) -> Result<u64> {
    Ok(sqlx::query(
        "UPDATE agent_tasks SET status = 'QUEUED', updated_at = now(), version = version + 1
         WHERE status = 'WORKING' AND claimed_at < now() - make_interval(mins => $1)",
    )
    .bind(minutes)
    .execute(pool)
    .await?
    .rows_affected())
}

pub async fn status_of(pool: &PgPool, task_id: &str) -> Result<Option<String>> {
    Ok(sqlx::query_scalar("SELECT status FROM agent_tasks WHERE id = $1").bind(task_id).fetch_optional(pool).await?)
}

pub async fn record_step(
    pool: &PgPool,
    task_id: &str,
    position: i32,
    tool: &str,
    arguments: &Value,
    outcome: Option<&Value>,
    error_code: Option<&str>,
    record: Option<(&str, &str)>,
) -> Result<()> {
    sqlx::query(
        "INSERT INTO agent_steps (id, task_id, position, tool, arguments, outcome, status, error_code, record_type, record_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)",
    )
    .bind(kernel::ids::new_id("agent-step"))
    .bind(task_id)
    .bind(position)
    .bind(tool)
    .bind(arguments)
    .bind(outcome)
    .bind(if error_code.is_some() { "ERROR" } else { "OK" })
    .bind(error_code)
    .bind(record.map(|value| value.0))
    .bind(record.map(|value| value.1))
    .execute(pool)
    .await?;
    sqlx::query("UPDATE agent_tasks SET step_count = $2, current_step = $3, updated_at = now() WHERE id = $1")
        .bind(task_id)
        .bind(position)
        .bind(tool)
        .execute(pool)
        .await?;
    Ok(())
}

pub async fn add_question(pool: &PgPool, task_id: &str, field: Option<&str>, prompt: &str) -> Result<()> {
    sqlx::query("INSERT INTO agent_questions (id, task_id, field_path, prompt) VALUES ($1, $2, $3, $4)")
        .bind(kernel::ids::new_id("agent-question"))
        .bind(task_id)
        .bind(field)
        .bind(prompt)
        .execute(pool)
        .await?;
    Ok(())
}

pub async fn finish(pool: &PgPool, task_id: &str, status: &str, summary: Option<&str>, error_code: Option<&str>) -> Result<()> {
    sqlx::query(
        "UPDATE agent_tasks SET status = $2, summary = COALESCE($3, summary), error_code = $4, updated_at = now(), version = version + 1
         WHERE id = $1 AND status = 'WORKING'",
    )
    .bind(task_id)
    .bind(status)
    .bind(summary)
    .bind(error_code)
    .execute(pool)
    .await?;
    Ok(())
}

pub async fn add_usage(pool: &PgPool, task_id: &str, model: &str, input: i64, output: i64) -> Result<()> {
    sqlx::query(
        "UPDATE agent_tasks SET model = $2, provider = 'openrouter', input_tokens = input_tokens + $3, output_tokens = output_tokens + $4, updated_at = now() WHERE id = $1",
    )
    .bind(task_id)
    .bind(model)
    .bind(input)
    .bind(output)
    .execute(pool)
    .await?;
    Ok(())
}

pub async fn end_status(pool: &PgPool, task_id: &str) -> Result<&'static str> {
    let drafted: bool = sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM agent_steps WHERE task_id = $1 AND status = 'OK' AND record_id IS NOT NULL)")
        .bind(task_id)
        .fetch_one(pool)
        .await?;
    let submitted: bool = sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM agent_steps WHERE task_id = $1 AND status = 'OK' AND tool = 'submit_post')")
        .bind(task_id)
        .fetch_one(pool)
        .await?;
    Ok(if drafted && !submitted { READY_FOR_REVIEW } else { COMPLETED })
}

pub async fn save_observation(pool: &PgPool, task_id: &str, record_type: &str, record_id: &str, observation: &Value, model: &str) -> Result<()> {
    sqlx::query(
        "INSERT INTO agent_observations (id, task_id, record_type, record_id, observation, model)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (task_id, record_type, record_id) DO UPDATE SET observation = EXCLUDED.observation, model = EXCLUDED.model, created_at = now()",
    )
    .bind(kernel::ids::new_id("agent-obs"))
    .bind(task_id)
    .bind(record_type)
    .bind(record_id)
    .bind(observation)
    .bind(model)
    .execute(pool)
    .await?;
    Ok(())
}

pub async fn observations(pool: &PgPool, task_id: &str) -> Result<Vec<ObservationView>> {
    Ok(sqlx::query_as::<_, ObservationView>(
        "SELECT id, record_type, record_id, observation, created_at FROM agent_observations WHERE task_id = $1 ORDER BY created_at, id",
    )
    .bind(task_id)
    .fetch_all(pool)
    .await?)
}

pub async fn attachment_views(pool: &PgPool, task_id: &str) -> Result<Vec<AttachmentView>> {
    Ok(sqlx::query_as::<_, AttachmentView>(
        "SELECT id, file_name, attached_type, attached_id FROM agent_attachments WHERE task_id = $1 ORDER BY position",
    )
    .bind(task_id)
    .fetch_all(pool)
    .await?)
}

pub async fn attachment_rows(pool: &PgPool, task_id: &str) -> Result<Vec<AttachmentRow>> {
    Ok(sqlx::query_as::<_, AttachmentRow>(
        "SELECT id, file_name, mime_type, storage_key, attached_type, attached_id FROM agent_attachments WHERE task_id = $1 ORDER BY position",
    )
    .bind(task_id)
    .fetch_all(pool)
    .await?)
}

pub async fn mark_attached(pool: &PgPool, attachment_id: &str, record_type: &str, record_id: &str) -> Result<()> {
    sqlx::query("UPDATE agent_attachments SET attached_type = $2, attached_id = $3 WHERE id = $1")
        .bind(attachment_id)
        .bind(record_type)
        .bind(record_id)
        .execute(pool)
        .await?;
    Ok(())
}

pub async fn observation_for(pool: &PgPool, task_id: &str, record_id: &str) -> Result<Option<Value>> {
    Ok(sqlx::query_scalar("SELECT observation FROM agent_observations WHERE task_id = $1 AND record_id = $2")
        .bind(task_id)
        .bind(record_id)
        .fetch_optional(pool)
        .await?)
}

const EVIDENCE_COLUMNS: &str = "id, task_id, record_type, record_id, field_path, value, source, detail, media_ids, confidence, needs_confirmation, status, replacement, created_at";

pub async fn owner_text(pool: &PgPool, task: &TaskRow) -> Result<String> {
    let answers: Vec<String> = sqlx::query_scalar("SELECT answer FROM agent_questions WHERE task_id = $1 AND status = 'ANSWERED' AND answer IS NOT NULL ORDER BY created_at")
        .bind(&task.id)
        .fetch_all(pool)
        .await?;
    Ok(std::iter::once(task.request.clone()).chain(answers).collect::<Vec<_>>().join("\n"))
}

pub async fn known_media(pool: &PgPool, task_id: &str) -> Result<Vec<String>> {
    Ok(sqlx::query_scalar("SELECT record_id FROM agent_observations WHERE task_id = $1").bind(task_id).fetch_all(pool).await?)
}

pub async fn save_evidence(pool: &PgPool, task: &TaskRow, record_type: &str, record_id: &str, items: &[CheckedEvidence]) -> Result<()> {
    for item in items {
        sqlx::query(
            "INSERT INTO agent_evidence (id, task_id, owner_id, record_type, record_id, field_path, value, source, detail, media_ids, confidence, needs_confirmation)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
             ON CONFLICT (task_id, record_type, record_id, field_path) DO UPDATE SET
               value = EXCLUDED.value, source = EXCLUDED.source, detail = EXCLUDED.detail, media_ids = EXCLUDED.media_ids,
               confidence = EXCLUDED.confidence, needs_confirmation = EXCLUDED.needs_confirmation, status = 'PROPOSED', confirmed_by = NULL, confirmed_at = NULL",
        )
        .bind(kernel::ids::new_id("agent-evd"))
        .bind(&task.id)
        .bind(&task.owner_id)
        .bind(record_type)
        .bind(record_id)
        .bind(&item.field)
        .bind(&item.value)
        .bind(&item.source)
        .bind(&item.detail)
        .bind(serde_json::json!(item.media_ids))
        .bind(item.confidence.map(|value| value as f32))
        .bind(item.needs_confirmation)
        .execute(pool)
        .await?;
    }
    Ok(())
}

pub async fn evidence_for_task(pool: &PgPool, task_id: &str) -> Result<Vec<AgentEvidenceView>> {
    let sql = format!("SELECT {EVIDENCE_COLUMNS} FROM agent_evidence WHERE task_id = $1 ORDER BY created_at, field_path");
    Ok(sqlx::query_as::<_, AgentEvidenceView>(&sql).bind(task_id).fetch_all(pool).await?)
}

pub async fn evidence_for_record(pool: &PgPool, city: &str, user_id: &str, record_type: &str, record_id: &str) -> Result<Vec<AgentEvidenceView>> {
    let sql = format!(
        "SELECT e.id, e.task_id, e.record_type, e.record_id, e.field_path, e.value, e.source, e.detail, e.media_ids, e.confidence, e.needs_confirmation, e.status, e.replacement, e.created_at
         FROM agent_evidence e JOIN agent_tasks t ON t.id = e.task_id
         WHERE t.city_id = $1 AND t.user_id = $2 AND e.record_type = $3 AND e.record_id = $4 ORDER BY e.created_at, e.field_path"
    );
    Ok(sqlx::query_as::<_, AgentEvidenceView>(&sql).bind(city).bind(user_id).bind(record_type).bind(record_id).fetch_all(pool).await?)
}

pub async fn unconfirmed_count(pool: &PgPool, record_type: &str, record_id: &str) -> Result<i64> {
    Ok(sqlx::query_scalar("SELECT COUNT(*) FROM agent_evidence WHERE record_type = $1 AND record_id = $2 AND ((needs_confirmation AND status = 'PROPOSED') OR status = 'REJECTED')")
        .bind(record_type)
        .bind(record_id)
        .fetch_one(pool)
        .await?)
}

pub async fn confirm_evidence(pool: &PgPool, city: &str, user_id: &str, evidence_id: &str) -> Result<bool> {
    let result = sqlx::query(
        "UPDATE agent_evidence e SET status = 'CONFIRMED', confirmed_by = $3, confirmed_at = now()
         FROM agent_tasks t WHERE e.id = $4 AND t.id = e.task_id AND t.city_id = $1 AND t.user_id = $2 AND e.status = 'PROPOSED'",
    )
    .bind(city)
    .bind(user_id)
    .bind(user_id)
    .bind(evidence_id)
    .execute(pool)
    .await?;
    Ok(result.rows_affected() == 1)
}

pub async fn evidence_row(pool: &PgPool, city: &str, user_id: &str, evidence_id: &str) -> Result<Option<EvidenceRow>> {
    Ok(sqlx::query_as::<_, EvidenceRow>(
        "SELECT e.owner_id, e.record_type, e.record_id, e.field_path, e.status
         FROM agent_evidence e JOIN agent_tasks t ON t.id = e.task_id
         WHERE e.id = $3 AND t.city_id = $1 AND t.user_id = $2",
    )
    .bind(city)
    .bind(user_id)
    .bind(evidence_id)
    .fetch_optional(pool)
    .await?)
}

pub async fn resolve_evidence(pool: &PgPool, user_id: &str, evidence_id: &str, status: &str, replacement: Option<&str>) -> Result<bool> {
    let result = sqlx::query(
        "UPDATE agent_evidence SET status = $2, replacement = $3, confirmed_by = $4, confirmed_at = now() WHERE id = $1 AND status = 'PROPOSED'",
    )
    .bind(evidence_id)
    .bind(status)
    .bind(replacement)
    .bind(user_id)
    .execute(pool)
    .await?;
    Ok(result.rows_affected() == 1)
}
