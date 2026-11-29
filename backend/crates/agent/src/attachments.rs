use base64::Engine;
use domain::properties::media::{check_image, delete_image, upload_image, ImageFolder};
use kernel::city::City;
use kernel::error::{Error, Result};
use kernel::files::clean_file_name;
use kernel::ids::new_id;
use kernel::storage::Storage;
use serde_json::json;
use sqlx::{Postgres, Transaction};

use crate::messages::{AGENT_ATTACHMENT_INVALID, AGENT_ATTACHMENT_LIMIT};
use crate::types::{AgentAttachmentInput, ATTACHMENT_LIMIT};

pub struct StoredAttachment {
    pub id: String,
    pub file_name: String,
    pub mime_type: String,
    pub size_bytes: i32,
    pub storage_key: String,
}

pub async fn store_all(storage: &Storage, city: City, inputs: &[AgentAttachmentInput]) -> Result<Vec<StoredAttachment>> {
    if inputs.len() > ATTACHMENT_LIMIT {
        return Err(Error::bad_request(AGENT_ATTACHMENT_LIMIT).with_params(json!({ "max": ATTACHMENT_LIMIT })));
    }
    let mut stored: Vec<StoredAttachment> = Vec::new();
    for input in inputs {
        match store_one(storage, city, input).await {
            Ok(item) => stored.push(item),
            Err(error) => {
                discard(storage, &stored).await;
                return Err(error);
            }
        }
    }
    Ok(stored)
}

async fn store_one(storage: &Storage, city: City, input: &AgentAttachmentInput) -> Result<StoredAttachment> {
    let invalid = || Error::bad_request(AGENT_ATTACHMENT_INVALID);
    let file_name = clean_file_name(&input.file_name).map_err(|_| invalid())?;
    let content = base64::engine::general_purpose::STANDARD.decode(input.content_base64.trim()).map_err(|_| invalid())?;
    let image_type = check_image(&input.mime_type, &content).map_err(|_| invalid())?;
    let id = new_id("agent-att");
    let storage_key = upload_image(storage, city, ImageFolder::Agent, &id, image_type, &content)
        .await
        .map_err(|error| Error::internal(error.to_string()))?;
    Ok(StoredAttachment { id, file_name, mime_type: input.mime_type.clone(), size_bytes: content.len() as i32, storage_key })
}

pub async fn discard(storage: &Storage, items: &[StoredAttachment]) {
    for item in items {
        let _ = delete_image(storage, &item.storage_key).await;
    }
}

pub async fn insert_all(tx: &mut Transaction<'_, Postgres>, task_id: &str, items: &[StoredAttachment]) -> Result<()> {
    for (index, item) in items.iter().enumerate() {
        sqlx::query(
            "INSERT INTO agent_attachments (id, task_id, position, file_name, mime_type, size_bytes, storage_key) VALUES ($1, $2, $3, $4, $5, $6, $7)",
        )
        .bind(&item.id)
        .bind(task_id)
        .bind(index as i32 + 1)
        .bind(&item.file_name)
        .bind(&item.mime_type)
        .bind(item.size_bytes)
        .bind(&item.storage_key)
        .execute(&mut **tx)
        .await?;
    }
    Ok(())
}
