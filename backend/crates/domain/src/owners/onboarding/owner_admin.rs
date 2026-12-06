use chrono::{DateTime, Utc};
use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::outbox;
use kernel::permissions::names::OWNERS_REVIEW_APPLICATIONS;
use kernel::Page;
use serde_json::json;
use sqlx::{PgPool, Postgres, QueryBuilder};

use crate::owners::messages;
use super::admin::request;
use super::types::{
    reason, AdminOwnerView, ApplicationFilter, OwnerStatusInput, REINSTATE_REASONS, SUSPEND_REASONS,
};

pub async fn list_owners(pool: &PgPool, actor: &Actor, filter: ApplicationFilter) -> Result<Page<AdminOwnerView>> {
    actor.require_platform(OWNERS_REVIEW_APPLICATIONS)?;
    let request = request(&filter)?;
    let status = filter.status.as_deref().map(str::trim).filter(|value| !value.is_empty());
    let search = filter.search.as_deref().map(|value| format!("%{}%", value.trim()));
    let mut count = QueryBuilder::<Postgres>::new("SELECT COUNT(*) FROM owners h WHERE h.city_id = ");
    count.push_bind(actor.city.code());
    push_owner_filters(&mut count, status, search.as_deref());
    let total: i64 = count.build_query_scalar().fetch_one(pool).await?;
    let mut query = QueryBuilder::<Postgres>::new(
        r#"SELECT h.id, h.city_id, h.display_name, h.kind, h.status, h.created_at, h.guest_contact_phone, h.guest_contact_email,
           (SELECT COUNT(*) FROM owner_members m WHERE m.owner_id = h.id AND m.status = 'ACTIVE'),
           (SELECT COUNT(*) FROM assets p WHERE p."operatorId" = h.id AND p.city_id = h.city_id),
           'O' || CASE h.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(h.record_number::text, 5, '0') AS record_number
           FROM owners h WHERE h.city_id = "#,
    );
    query.push_bind(actor.city.code());
    push_owner_filters(&mut query, status, search.as_deref());
    query.push(" ORDER BY h.display_name, h.id LIMIT ").push_bind(request.limit());
    query.push(" OFFSET ").push_bind(request.offset());
    let rows = query
        .build_query_as::<(String, String, String, String, String, DateTime<Utc>, String, String, i64, i64, String)>()
        .fetch_all(pool)
        .await?;
    let items = rows
        .into_iter()
        .map(|row| AdminOwnerView {
            id: row.0,
            city_id: row.1,
            display_name: row.2,
            kind: row.3,
            status: row.4,
            created_at: row.5,
            guest_contact_phone: row.6,
            guest_contact_email: row.7,
            member_count: row.8,
            property_count: row.9,
            record_number: row.10,
            logo_url: None,
        })
        .collect();
    Ok(Page::new(items, total, request))
}

fn push_owner_filters(builder: &mut QueryBuilder<'_, Postgres>, status: Option<&str>, search: Option<&str>) {
    if let Some(status) = status {
        builder.push(" AND h.status = ").push_bind(status.to_string());
    }
    if let Some(search) = search {
        builder
            .push(" AND (h.display_name ILIKE ")
            .push_bind(search.to_string())
            .push(" OR h.guest_contact_email ILIKE ")
            .push_bind(search.to_string())
            .push(")");
    }
}

pub async fn change_owner_status(pool: &PgPool, actor: &Actor, owner_id: &str, input: OwnerStatusInput) -> Result<String> {
    actor.require_platform(OWNERS_REVIEW_APPLICATIONS)?;
    let suspend = match input.action.trim().to_ascii_uppercase().as_str() {
        "SUSPEND" => true,
        "REINSTATE" => false,
        _ => return Err(Error::bad_request(messages::OWNER_STATUS_INVALID)),
    };
    let reason_code = reason(&input.reason_code, if suspend { SUSPEND_REASONS } else { REINSTATE_REASONS })
        .ok_or_else(|| Error::bad_request(messages::REASON_INVALID))?;
    let mut tx = pool.begin().await?;
    let status: Option<String> = sqlx::query_scalar(
        "SELECT status FROM owners WHERE id = $1 AND city_id = $2 FOR UPDATE",
    )
    .bind(owner_id)
    .bind(actor.city.code())
    .fetch_optional(&mut *tx)
    .await?;
    let expected = if suspend { "ACTIVE" } else { "SUSPENDED" };
    if status.as_deref() != Some(expected) {
        return Err(Error::conflict(messages::OWNER_STATUS_INVALID).with_params(json!({ "status": status })));
    }
    let next = if suspend { "SUSPENDED" } else { "ACTIVE" };
    sqlx::query("UPDATE owners SET status = $2 WHERE id = $1").bind(owner_id).bind(next).execute(&mut *tx).await?;
    sqlx::query("INSERT INTO owner_status_history (id, owner_id, status, reason_code, actor_user_id) VALUES ($1, $2, $3, $4, $5)")
        .bind(new_id("ownerstatus"))
        .bind(owner_id)
        .bind(next)
        .bind(reason_code)
        .bind(actor.user_id().as_str())
        .execute(&mut *tx)
        .await?;
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "owner.status.changed",
        resource_type: "owner",
        resource_id: owner_id,
        reason: Some(reason_code),
        change: json!({ "status": next }),
    })
    .await?;
    outbox::enqueue(&mut tx, actor.city, "owner", owner_id, "owner.status.changed", json!({ "ownerId": owner_id, "status": next })).await?;
    tx.commit().await?;
    Ok(next.to_string())
}
