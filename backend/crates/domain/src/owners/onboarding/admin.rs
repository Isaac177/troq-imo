use chrono::{DateTime, Utc};
use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{codes, Error, Result};
use kernel::ids::new_id;
use kernel::outbox;
use kernel::paging::PageRequest;
use kernel::permissions::names::OWNERS_REVIEW_APPLICATIONS;
use kernel::Page;
use serde_json::json;
use sqlx::{PgPool, Postgres, QueryBuilder};

use crate::owners::messages;
use super::types::{
    reason, AdminApplicationView, ApplicationFilter, OwnerDecisionInput, OwnerDocumentView, APPROVE_REASONS,
    DOCUMENT_REJECT_REASONS, REJECT_REASONS,
};
use super::{applications, documents};

type AdminRow = (
    String,
    String,
    Option<String>,
    Option<String>,
    String,
    String,
    String,
    String,
    String,
    Option<String>,
    Option<DateTime<Utc>>,
    Option<DateTime<Utc>>,
    Option<String>,
    DateTime<Utc>,
    String,
);

pub(super) fn request(filter: &ApplicationFilter) -> Result<PageRequest> {
    PageRequest {
        page: filter.page.unwrap_or(1),
        page_size: filter.page_size.unwrap_or(20),
    }
    .validated()
}

pub async fn list_applications(
    pool: &PgPool,
    actor: &Actor,
    filter: ApplicationFilter,
) -> Result<Page<AdminApplicationView>> {
    actor.require_platform(OWNERS_REVIEW_APPLICATIONS)?;
    let request = request(&filter)?;
    let status = filter.status.as_deref().map(str::trim).filter(|value| !value.is_empty());
    let search = filter.search.as_deref().map(|value| format!("%{}%", value.trim())).filter(|value| value != "%%");
    let mut count = QueryBuilder::<Postgres>::new(
        "SELECT COUNT(*) FROM owner_applications a JOIN identity_users u ON u.id = a.applicant_user_id WHERE a.city_id = ",
    );
    count.push_bind(actor.city.code());
    push_filters(&mut count, status, search.as_deref());
    let total: i64 = count.build_query_scalar().fetch_one(pool).await?;
    let mut query = QueryBuilder::<Postgres>::new(
        r#"SELECT a.id, a.applicant_user_id, u.first_name, u.last_name, COALESCE(u.email, u.phone, ''), a.city_id, a.display_name, a.kind, a.status, a.reason_code, a.submitted_at, a.decided_at, a.owner_id, a.created_at, 'J' || CASE a.city_id WHEN 'GOMA' THEN 'G' ELSE 'K' END || lpad(a.record_number::text, 5, '0') AS record_number FROM owner_applications a JOIN identity_users u ON u.id = a.applicant_user_id WHERE a.city_id = "#,
    );
    query.push_bind(actor.city.code());
    push_filters(&mut query, status, search.as_deref());
    query.push(" ORDER BY a.created_at DESC, a.id LIMIT ").push_bind(request.limit());
    query.push(" OFFSET ").push_bind(request.offset());
    let rows = query.build_query_as::<AdminRow>().fetch_all(pool).await?;
    let items = rows
        .into_iter()
        .map(|row| {
            let name = [row.2.clone().unwrap_or_default(), row.3.clone().unwrap_or_default()]
                .into_iter()
                .filter(|part| !part.is_empty())
                .collect::<Vec<_>>()
                .join(" ");
            AdminApplicationView {
                id: row.0,
                record_number: row.14,
                applicant_user_id: row.1,
                applicant_name: (!name.is_empty()).then_some(name),
                applicant_email: (!row.4.is_empty()).then_some(row.4),
                city_id: row.5,
                display_name: row.6,
                kind: row.7,
                status: row.8,
                reason_code: row.9,
                submitted_at: row.10,
                decided_at: row.11,
                owner_id: row.12,
                created_at: row.13,
                applicant_avatar_url: None,
            }
        })
        .collect();
    Ok(Page::new(items, total, request))
}

fn push_filters(builder: &mut QueryBuilder<'_, Postgres>, status: Option<&str>, search: Option<&str>) {
    if let Some(status) = status {
        builder.push(" AND a.status = ").push_bind(status.to_string());
    }
    if let Some(search) = search {
        builder
            .push(" AND (a.display_name ILIKE ")
            .push_bind(search.to_string())
            .push(" OR COALESCE(u.email, '') ILIKE ")
            .push_bind(search.to_string())
            .push(" OR COALESCE(u.phone, '') ILIKE ")
            .push_bind(search.to_string())
            .push(")");
    }
}

pub async fn application_detail(pool: &PgPool, actor: &Actor, id: &str) -> Result<super::types::ApplicationView> {
    actor.require_platform(OWNERS_REVIEW_APPLICATIONS)?;
    let exists: bool = sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM owner_applications WHERE id = $1 AND city_id = $2)",
    )
    .bind(id)
    .bind(actor.city.code())
    .fetch_one(pool)
    .await?;
    if !exists {
        return Err(Error::not_found(codes::NOT_FOUND));
    }
    applications::review_view(pool, id).await
}

pub async fn decide(pool: &PgPool, actor: &Actor, id: &str, input: OwnerDecisionInput) -> Result<super::types::ApplicationView> {
    actor.require_platform(OWNERS_REVIEW_APPLICATIONS)?;
    let approve = match input.decision.trim().to_ascii_uppercase().as_str() {
        "APPROVE" => true,
        "REJECT" => false,
        _ => return Err(Error::bad_request(messages::APPLICATION_STATE)),
    };
    let allowed = if approve { APPROVE_REASONS } else { REJECT_REASONS };
    let reason_code = reason(&input.reason_code, allowed).ok_or_else(|| Error::bad_request(messages::REASON_INVALID))?;
    let mut tx = pool.begin().await?;
    let row = sqlx::query_as::<_, (String, String, String, String, Option<String>)>(
        "SELECT applicant_user_id, display_name, kind, status, owner_id FROM owner_applications WHERE id = $1 AND city_id = $2 FOR UPDATE",
    )
    .bind(id)
    .bind(actor.city.code())
    .fetch_optional(&mut *tx)
    .await?
    .ok_or_else(|| Error::not_found(codes::NOT_FOUND))?;
    if row.3 != "PENDING_REVIEW" {
        return Err(Error::conflict(messages::APPLICATION_STATE).with_params(json!({ "status": row.3 })));
    }
    let owner_id = if approve {
        pending_documents(&mut tx, id).await?;
        let owner_id = new_id("owner");
        let issued = kernel::numbering::issue(&mut tx, kernel::numbering::NumberScope::Owner, actor.city).await?;
        sqlx::query("INSERT INTO owners (id, city_id, display_name, kind, status, record_number) VALUES ($1, $2, $3, $4, 'ACTIVE', $5)")
            .bind(&owner_id)
            .bind(actor.city.code())
            .bind(&row.1)
            .bind(&row.2)
            .bind(issued.value)
            .execute(&mut *tx)
            .await?;
        sqlx::query("INSERT INTO owner_members (id, owner_id, user_id, is_primary, status) VALUES ($1, $2, $3, true, 'ACTIVE')")
            .bind(new_id("member"))
            .bind(&owner_id)
            .bind(&row.0)
            .execute(&mut *tx)
            .await?;
        sqlx::query("UPDATE identity_users SET role = 'owner' WHERE id = $1 AND role = 'guest'")
            .bind(&row.0)
            .execute(&mut *tx)
            .await?;
        sqlx::query("UPDATE owner_applications SET status = 'APPROVED', reason_code = $2, decided_by = $3, decided_at = now(), owner_id = $4, updated_at = now() WHERE id = $1")
            .bind(id)
            .bind(reason_code)
            .bind(actor.user_id().as_str())
            .bind(&owner_id)
            .execute(&mut *tx)
            .await?;
        outbox::enqueue(&mut tx, actor.city, "owner", &owner_id, "owner.created", json!({ "ownerId": owner_id, "applicationId": id })).await?;
        Some(owner_id)
    } else {
        sqlx::query("UPDATE owner_applications SET status = 'REJECTED', reason_code = $2, decided_by = $3, decided_at = now(), updated_at = now() WHERE id = $1")
            .bind(id)
            .bind(reason_code)
            .bind(actor.user_id().as_str())
            .execute(&mut *tx)
            .await?;
        None
    };
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: if approve { "owner.application.approved" } else { "owner.application.rejected" },
        resource_type: "owner_application",
        resource_id: id,
        reason: Some(reason_code),
        change: json!({ "decision": input.decision, "ownerId": owner_id }),
    })
    .await?;
    outbox::enqueue(&mut tx, actor.city, "owner_application", id, if approve { "owner.application.approved" } else { "owner.application.rejected" }, json!({ "applicationId": id })).await?;
    tx.commit().await?;
    applications::review_view(pool, id).await
}

async fn pending_documents(tx: &mut sqlx::Transaction<'_, Postgres>, id: &str) -> Result<()> {
    let open: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM owner_application_documents WHERE application_id = $1 AND status <> 'VERIFIED'",
    )
    .bind(id)
    .fetch_one(&mut **tx)
    .await?;
    if open > 0 {
        return Err(Error::conflict(messages::DOCUMENT_REQUIRED).with_params(json!({ "pending": open })));
    }
    Ok(())
}

pub async fn review_document(
    pool: &PgPool,
    actor: &Actor,
    application_id: &str,
    document_id: &str,
    input: DocumentReview,
) -> Result<OwnerDocumentView> {
    actor.require_platform(OWNERS_REVIEW_APPLICATIONS)?;
    let verified = match input.status.trim().to_ascii_uppercase().as_str() {
        "VERIFIED" => true,
        "REJECTED" => false,
        _ => return Err(Error::bad_request(messages::REASON_INVALID)),
    };
    let reason_code = if verified {
        None
    } else {
        Some(reason(&input.reason_code.unwrap_or_default(), DOCUMENT_REJECT_REASONS).ok_or_else(|| Error::bad_request(messages::REASON_INVALID))?)
    };
    let mut tx = pool.begin().await?;
    let updated = sqlx::query(
        "UPDATE owner_application_documents d SET status = $3, reason_code = $4, reviewed_by = $5, reviewed_at = now() FROM owner_applications a WHERE d.id = $1 AND d.application_id = $2 AND a.id = d.application_id AND a.city_id = $6 AND a.status = 'PENDING_REVIEW'",
    )
    .bind(document_id)
    .bind(application_id)
    .bind(if verified { "VERIFIED" } else { "REJECTED" })
    .bind(reason_code)
    .bind(actor.user_id().as_str())
    .bind(actor.city.code())
    .execute(&mut *tx)
    .await?;
    if updated.rows_affected() == 0 {
        return Err(Error::not_found(codes::NOT_FOUND));
    }
    audit::record(&mut tx, &actor.audit(), AuditEntry {
        action: "owner.application.document_reviewed",
        resource_type: "owner_application_document",
        resource_id: document_id,
        reason: reason_code,
        change: json!({ "applicationId": application_id }),
    })
    .await?;
    tx.commit().await?;
    let rows = documents::list_for(pool, application_id).await?;
    rows.into_iter().find(|row| row.id == document_id).ok_or_else(|| Error::not_found(codes::NOT_FOUND))
}

#[derive(Debug, serde::Deserialize, utoipa::ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct DocumentReview {
    pub status: String,
    pub reason_code: Option<String>,
}
