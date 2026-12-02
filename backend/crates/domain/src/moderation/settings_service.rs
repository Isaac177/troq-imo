use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::permissions::names::TRUST_MANAGE;
use serde_json::json;

use super::messages::{MODERATION_SETTING_INVALID, MODERATION_SETTING_NOT_FOUND};
use super::settings_types::{SettingInput, SettingView, SETTING_MAX};

pub async fn list(kernel: &Kernel, actor: &Actor) -> Result<Vec<SettingView>> {
    actor.require_platform(TRUST_MANAGE)?;
    Ok(sqlx::query_as::<_, SettingView>(
        "SELECT key, value_int AS value, updated_at FROM moderation_settings ORDER BY key",
    )
    .fetch_all(kernel.db.pool())
    .await?)
}

pub async fn update(kernel: &Kernel, actor: &Actor, key: &str, input: SettingInput) -> Result<SettingView> {
    actor.require_platform(TRUST_MANAGE)?;
    actor.ensure_writable()?;
    if !(0..=SETTING_MAX).contains(&input.value) {
        return Err(Error::bad_request(MODERATION_SETTING_INVALID).with_params(json!({ "max": SETTING_MAX })));
    }
    let mut tx = kernel.db.pool().begin().await?;
    let view = sqlx::query_as::<_, SettingView>(
        "UPDATE moderation_settings SET value_int = $2, updated_by = $3, updated_at = now() WHERE key = $1 RETURNING key, value_int AS value, updated_at",
    )
    .bind(key)
    .bind(input.value as i32)
    .bind(actor.user_id().as_str())
    .fetch_optional(&mut *tx)
    .await?
    .ok_or_else(|| Error::not_found(MODERATION_SETTING_NOT_FOUND))?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "moderation.setting",
        resource_type: "moderation_setting",
        resource_id: key,
        reason: None,
        change: json!({ "value": input.value }),
    })
    .await?;
    tx.commit().await?;
    Ok(view)
}
