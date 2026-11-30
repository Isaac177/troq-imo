use kernel::error::{Error, Result};
use serde_json::json;
use sqlx::PgPool;

use super::features::StandaloneFeatures;
use super::messages::{OFFER_INVALID_KIND, OFFER_PROPERTY_TYPE_UNKNOWN};
use super::query_owner;
use super::standalone_queries;
use crate::properties::amenities::ensure_known;

pub async fn ensure_catalog(
    pool: &PgPool,
    features: &StandaloneFeatures,
    kind: &str,
    strict_kind: bool,
) -> Result<()> {
    ensure_known(pool, &features.amenities).await?;
    let Some(property_type) = features.property_type.as_deref() else {
        return Ok(());
    };
    if !standalone_queries::property_type_active(pool, property_type).await? {
        return Err(Error::bad_request(OFFER_PROPERTY_TYPE_UNKNOWN)
            .with_params(json!({ "propertyType": property_type })));
    }
    if strict_kind && !query_owner::kind_allowed_for_type(pool, Some(property_type), kind).await? {
        return Err(Error::bad_request(OFFER_INVALID_KIND)
            .with_params(json!({ "kind": kind, "propertyType": property_type })));
    }
    Ok(())
}
