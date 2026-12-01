use sqlx::{PgConnection, Postgres, Transaction};

use crate::city::City;
use crate::error::Result;

use super::format::format_number;
use super::scope::NumberScope;

pub struct IssuedNumber {
    pub value: i64,
    pub display: String,
}

pub async fn issue(tx: &mut Transaction<'_, Postgres>, scope: NumberScope, city: City) -> Result<IssuedNumber> {
    issue_on(&mut **tx, scope, city).await
}

pub async fn issue_on(conn: &mut PgConnection, scope: NumberScope, city: City) -> Result<IssuedNumber> {
    let value: i64 = sqlx::query_scalar(
        "INSERT INTO kernel_number_counters (scope, city_id, last_value)
         VALUES ($1, $2, 1)
         ON CONFLICT (scope, city_id)
         DO UPDATE SET last_value = kernel_number_counters.last_value + 1
         RETURNING last_value",
    )
    .bind(scope.code())
    .bind(city.code())
    .fetch_one(&mut *conn)
    .await?;
    Ok(IssuedNumber { value, display: format_number(scope, city, value) })
}
