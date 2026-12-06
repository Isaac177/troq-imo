use kernel::city::City;
use kernel::error::Result;
use kernel::paging::PageRequest;
use sqlx::{PgConnection, PgPool, Postgres, QueryBuilder};

use super::types::PaymentRow;

const SELECT_SQL: &str = r#"SELECT y.id, y.owner_id, o.display_name AS owner_name, y.plan_id, p.code AS plan_code,
    p.name_en AS plan_name_en, p.name_fr AS plan_name_fr, y.amount_cdf, y.currency, y.charged_amount, y.rate_scaled, y.status, y.payment_ref, y.note,
    y.reason_code, y.decided_at, y.version, y.created_at, y.city_id, y.record_number"#;
const FROM_SQL: &str = " FROM plan_payments y JOIN owners o ON o.id = y.owner_id JOIN plans p ON p.id = y.plan_id WHERE y.city_id = ";

fn push_filters(builder: &mut QueryBuilder<'_, Postgres>, owner_id: Option<&str>, status: Option<&str>, search: Option<&str>) {
    if let Some(owner_id) = owner_id {
        builder.push(" AND y.owner_id = ").push_bind(owner_id.to_string());
    }
    if let Some(status) = status {
        builder.push(" AND y.status = ").push_bind(status.to_string());
    }
    if let Some(search) = search {
        let like = format!("%{}%", search.replace('%', "\\%").replace('_', "\\_"));
        builder
            .push(" AND (o.display_name ILIKE ")
            .push_bind(like.clone())
            .push(" OR y.payment_ref ILIKE ")
            .push_bind(like)
            .push(")");
    }
}

pub async fn list(
    pool: &PgPool,
    city: City,
    owner_id: Option<&str>,
    status: Option<&str>,
    search: Option<&str>,
    page: PageRequest,
) -> Result<(Vec<PaymentRow>, i64)> {
    let mut total = QueryBuilder::<Postgres>::new(format!("SELECT COUNT(*){FROM_SQL}"));
    total.push_bind(city.code());
    push_filters(&mut total, owner_id, status, search);
    let total: i64 = total.build_query_scalar().fetch_one(pool).await?;
    let mut items = QueryBuilder::<Postgres>::new(format!("{SELECT_SQL}{FROM_SQL}"));
    items.push_bind(city.code());
    push_filters(&mut items, owner_id, status, search);
    items
        .push(" ORDER BY CASE WHEN y.status = 'PENDING' THEN 0 ELSE 1 END, y.created_at DESC, y.id LIMIT ")
        .push_bind(page.limit())
        .push(" OFFSET ")
        .push_bind(page.offset());
    let rows = items.build_query_as::<PaymentRow>().fetch_all(pool).await?;
    Ok((rows, total))
}

pub async fn find(pool: &PgPool, payment_id: &str) -> Result<Option<PaymentRow>> {
    Ok(sqlx::query_as::<_, PaymentRow>(&format!(
        "{SELECT_SQL} FROM plan_payments y JOIN owners o ON o.id = y.owner_id JOIN plans p ON p.id = y.plan_id WHERE y.id = $1"
    ))
    .bind(payment_id)
    .fetch_optional(pool)
    .await?)
}

pub async fn pending_for_owner(pool: &PgPool, owner_id: &str) -> Result<Option<PaymentRow>> {
    Ok(sqlx::query_as::<_, PaymentRow>(&format!(
        "{SELECT_SQL} FROM plan_payments y JOIN owners o ON o.id = y.owner_id JOIN plans p ON p.id = y.plan_id WHERE y.owner_id = $1 AND y.status = 'PENDING'"
    ))
    .bind(owner_id)
    .fetch_optional(pool)
    .await?)
}

pub async fn lock(conn: &mut PgConnection, payment_id: &str) -> Result<Option<PaymentRow>> {
    Ok(sqlx::query_as::<_, PaymentRow>(&format!(
        "{SELECT_SQL} FROM plan_payments y JOIN owners o ON o.id = y.owner_id JOIN plans p ON p.id = y.plan_id WHERE y.id = $1 FOR UPDATE OF y"
    ))
    .bind(payment_id)
    .fetch_optional(conn)
    .await?)
}
