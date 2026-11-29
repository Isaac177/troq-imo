use kernel::error::Result;
use kernel::paging::PageRequest;
use serde_json::Value;
use sqlx::{PgConnection, PgPool};

use crate::types::{AgentQuestionView, AgentStepView, TaskRow, COMPLETED, READY_FOR_REVIEW};

const TASK_COLUMNS: &str = "id, city_id, owner_id, user_id, user_role, status, request, locale, allow_submit, property_id, offer_id, summary, error_code, current_step, step_count, retry_count, model, provider, input_tokens, output_tokens, version, created_at, updated_at";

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
