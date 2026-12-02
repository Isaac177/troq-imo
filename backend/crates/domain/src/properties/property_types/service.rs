use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::PROPERTIES_MODERATE;
use serde_json::json;
use sqlx::{PgConnection, PgPool};

use super::field_rules::validate_values;
use super::messages::{
    PROPERTY_TYPE_FIELD_NOT_ALLOWED, PROPERTY_TYPE_INACTIVE, PROPERTY_TYPE_UNKNOWN,
};
use super::queries;
use super::types::{
    PropertyTypeFields, PropertyTypeListQuery, PropertyTypePublicView, PropertyTypeView,
};
use super::validation::status_filter;

pub use super::writes::{create, update};

pub async fn catalog(pool: &PgPool, page: PageRequest) -> Result<Page<PropertyTypePublicView>> {
    queries::catalog(pool, page).await
}

pub async fn list(
    pool: &PgPool,
    actor: &Actor,
    query: &PropertyTypeListQuery,
    page: PageRequest,
) -> Result<Page<PropertyTypeView>> {
    actor.require_platform(PROPERTIES_MODERATE)?;
    let active = status_filter(query.status.as_deref())?;
    queries::list(pool, query, active, page).await
}

pub async fn document_types(pool: &PgPool) -> Result<Vec<super::types::DocumentTypeView>> {
    queries::document_types(pool).await
}

pub async fn options(pool: &PgPool) -> Result<Vec<PropertyTypePublicView>> {
    queries::options(pool).await
}

pub async fn ensure_declared_on(
    conn: &mut PgConnection,
    fields: &PropertyTypeFields,
) -> Result<()> {
    let Some(code) = fields.property_type.as_deref() else {
        return Ok(());
    };
    let record = queries::record_for_key_share_on(&mut *conn, code)
        .await?
        .ok_or_else(|| {
            Error::bad_request(PROPERTY_TYPE_UNKNOWN).with_params(json!({ "code": code }))
        })?;
    if !record.active {
        return Err(Error::bad_request(PROPERTY_TYPE_INACTIVE).with_params(json!({ "code": code })));
    }
    for field in fields.declared() {
        if !record.fields.iter().any(|known| known == field) {
            return Err(field_not_allowed(field));
        }
    }
    validate_values(fields.clone(), &record.required_fields)?;
    Ok(())
}

fn field_not_allowed(field: &str) -> Error {
    Error::bad_request(PROPERTY_TYPE_FIELD_NOT_ALLOWED).with_params(json!({ "field": field }))
}
