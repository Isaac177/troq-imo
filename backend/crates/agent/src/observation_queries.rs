use kernel::error::Result;
use serde_json::Value;
use sqlx::PgPool;

use crate::evidence::PhotoObservation;

pub async fn photo_observations(pool: &PgPool, task_id: &str) -> Result<Vec<PhotoObservation>> {
    let rows: Vec<(String, Value)> = sqlx::query_as("SELECT record_id, observation FROM agent_observations WHERE task_id = $1")
        .bind(task_id)
        .fetch_all(pool)
        .await?;
    let mut found = Vec::new();
    for (media_id, observation) in rows {
        let facts = observation.get("facts").and_then(Value::as_array).cloned().unwrap_or_default();
        for fact in facts {
            let Some(key) = fact.get("key").and_then(Value::as_str) else { continue };
            let value = crate::evidence::value_text(fact.get("value").unwrap_or(&Value::Null));
            if value.is_empty() {
                continue;
            }
            found.push(PhotoObservation { media_id: media_id.clone(), key: key.to_string(), value, confidence: fact.get("confidence").and_then(Value::as_f64) });
        }
    }
    Ok(found)
}

pub async fn set_task_category(pool: &PgPool, task_id: &str, category_id: &str) -> Result<()> {
    sqlx::query("UPDATE agent_tasks SET category_id = $2, updated_at = now() WHERE id = $1")
        .bind(task_id)
        .bind(category_id)
        .execute(pool)
        .await?;
    Ok(())
}
