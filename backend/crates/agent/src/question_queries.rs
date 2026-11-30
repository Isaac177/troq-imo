use kernel::error::Result;
use sqlx::PgPool;

use crate::questions::{AgentQuestionOption, AgentQuestionView, AskedQuestion};

pub async fn questions(pool: &PgPool, task_id: &str) -> Result<Vec<AgentQuestionView>> {
    let rows = sqlx::query_as::<_, AgentQuestionRow>(
        "SELECT id, field_path, prompt, status, answer, input_kind, unit, options::text AS options, created_at, answered_at FROM agent_questions WHERE task_id = $1 ORDER BY created_at, id",
    )
    .bind(task_id)
    .fetch_all(pool)
    .await?;
    Ok(rows.into_iter().map(AgentQuestionRow::into_view).collect())
}

pub async fn add_questions(pool: &PgPool, task_id: &str, questions: &[AskedQuestion]) -> Result<()> {
    for question in questions {
        let options = serde_json::to_string(&question.options).unwrap_or_else(|_| "[]".to_string());
        sqlx::query("INSERT INTO agent_questions (id, task_id, field_path, prompt, input_kind, unit, options) VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)")
            .bind(kernel::ids::new_id("agent-question"))
            .bind(task_id)
            .bind(question.field.as_deref())
            .bind(&question.prompt)
            .bind(&question.kind)
            .bind(question.unit.as_deref())
            .bind(options)
            .execute(pool)
            .await?;
    }
    Ok(())
}

#[derive(sqlx::FromRow)]
struct AgentQuestionRow {
    id: String,
    field_path: Option<String>,
    prompt: String,
    status: String,
    answer: Option<String>,
    input_kind: String,
    unit: Option<String>,
    options: String,
    created_at: chrono::DateTime<chrono::Utc>,
    answered_at: Option<chrono::DateTime<chrono::Utc>>,
}

impl AgentQuestionRow {
    fn into_view(self) -> AgentQuestionView {
        AgentQuestionView {
            id: self.id,
            field_path: self.field_path,
            prompt: self.prompt,
            status: self.status,
            answer: self.answer,
            input_kind: self.input_kind,
            unit: self.unit,
            options: serde_json::from_str::<Vec<AgentQuestionOption>>(&self.options).unwrap_or_default(),
            created_at: self.created_at,
            answered_at: self.answered_at,
        }
    }
}
