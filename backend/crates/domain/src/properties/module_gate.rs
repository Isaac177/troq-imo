use kernel::error::{Error, ErrorCode, Result};
use sqlx::PgPool;

pub const ASSET_MODULE_UNAVAILABLE: ErrorCode = ErrorCode::new("ASSET_MODULE_UNAVAILABLE");
pub const RESERVATIONS: &str = "RESERVATIONS";

pub async fn require(pool: &PgPool, property_id: &str, module: &str) -> Result<()> {
    let enabled: bool = sqlx::query_scalar("SELECT asset_has_module($1, $2)")
        .bind(property_id)
        .bind(module)
        .fetch_one(pool)
        .await?;
    if enabled {
        Ok(())
    } else {
        Err(Error::conflict(ASSET_MODULE_UNAVAILABLE).with_params(serde_json::json!({ "module": module })))
    }
}
