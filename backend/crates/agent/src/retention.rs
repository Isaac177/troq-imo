use kernel::error::Result;
use kernel::kernel::Kernel;
use kernel::storage::Visibility;
use sqlx::PgPool;

use crate::config::AgentConfig;

const BATCH: i64 = 100;

async fn delete_attachments(kernel: &Kernel, rows: Vec<(String, String)>) -> Result<usize> {
    let pool = kernel.db.pool();
    let mut removed = 0;
    for (id, key) in rows {
        if kernel.storage.delete(Visibility::Private, &key).await.is_err() {
            continue;
        }
        sqlx::query("DELETE FROM agent_observations WHERE record_type = 'agent_attachment' AND record_id = $1").bind(&id).execute(pool).await?;
        sqlx::query("DELETE FROM agent_attachments WHERE id = $1").bind(&id).execute(pool).await?;
        removed += 1;
    }
    Ok(removed)
}

async fn old_photos(pool: &PgPool, days: i64) -> Result<Vec<(String, String)>> {
    Ok(sqlx::query_as(
        "SELECT a.id, a.storage_key FROM agent_attachments a JOIN agent_tasks t ON t.id = a.task_id
         WHERE t.created_at < now() - make_interval(days => $1::int) ORDER BY t.created_at LIMIT $2",
    )
    .bind(days)
    .bind(BATCH)
    .fetch_all(pool)
    .await?)
}

pub async fn forget_task(kernel: &Kernel, task_id: &str) -> Result<()> {
    let pool = kernel.db.pool();
    let photos: Vec<(String, String)> = sqlx::query_as("SELECT id, storage_key FROM agent_attachments WHERE task_id = $1").bind(task_id).fetch_all(pool).await?;
    delete_attachments(kernel, photos).await?;
    let mut tx = pool.begin().await?;
    for table in ["agent_messages", "agent_steps", "agent_questions", "agent_observations"] {
        sqlx::query(&format!("DELETE FROM {table} WHERE task_id = $1")).bind(task_id).execute(&mut *tx).await?;
    }
    sqlx::query("UPDATE agent_tasks SET request = '', summary = NULL, forgotten_at = now(), updated_at = now() WHERE id = $1").bind(task_id).execute(&mut *tx).await?;
    tx.commit().await?;
    Ok(())
}

pub async fn purge_expired(kernel: &Kernel) -> Result<usize> {
    let config = AgentConfig::from_env();
    let pool = kernel.db.pool();
    let photos = old_photos(pool, config.photo_retention_days).await?;
    let mut count = delete_attachments(kernel, photos).await?;
    let due: Vec<String> = sqlx::query_scalar(
        "SELECT id FROM agent_tasks WHERE forgotten_at IS NULL AND status IN ('COMPLETED', 'READY_FOR_REVIEW', 'FAILED', 'CANCELLED')
         AND created_at < now() - make_interval(days => $1::int) ORDER BY created_at LIMIT $2",
    )
    .bind(config.history_retention_days)
    .bind(BATCH)
    .fetch_all(pool)
    .await?;
    for id in due {
        forget_task(kernel, &id).await?;
        count += 1;
    }
    Ok(count)
}
