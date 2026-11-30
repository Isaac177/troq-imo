use kernel::error::{Error, Result};
use sqlx::{Postgres, Transaction};

use crate::properties::property_types::messages::PROPERTY_DOCUMENT_TYPE_INVALID;

pub async fn ensure_active(tx: &mut Transaction<'_, Postgres>, code: Option<&str>) -> Result<()> {
    let Some(code) = code else {
        return Ok(());
    };
    let active: bool = sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM property_document_types WHERE code = $1 AND active)",
    )
    .bind(code)
    .fetch_one(&mut **tx)
    .await?;
    if active {
        Ok(())
    } else {
        Err(Error::bad_request(PROPERTY_DOCUMENT_TYPE_INVALID))
    }
}
