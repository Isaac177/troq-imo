use std::collections::HashMap;

use kernel::kernel::Kernel;

use super::service::url;

async fn urls(kernel: &Kernel, sql: &str, ids: &[String]) -> HashMap<String, String> {
    if ids.is_empty() {
        return HashMap::new();
    }
    let rows: Vec<(String, String)> = sqlx::query_as(sql).bind(ids).fetch_all(kernel.db.pool()).await.unwrap_or_default();
    let mut found = HashMap::new();
    for (id, key) in rows {
        if let Some(link) = url(&kernel.storage, Some(&key)).await {
            found.insert(id, link);
        }
    }
    found
}

pub async fn owner_logos(kernel: &Kernel, owner_ids: &[String]) -> HashMap<String, String> {
    urls(kernel, "SELECT id, logo_key FROM owners WHERE id = ANY($1) AND logo_key IS NOT NULL", owner_ids).await
}

pub async fn user_avatars(kernel: &Kernel, user_ids: &[String]) -> HashMap<String, String> {
    urls(kernel, "SELECT id, avatar_key FROM identity_users WHERE id = ANY($1) AND avatar_key IS NOT NULL", user_ids).await
}
