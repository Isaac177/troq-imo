use kernel::city::City;
use kernel::error::{Error, Result};
use sqlx::PgPool;

use super::tree::{self, TreeInput};
use super::types::CategoryNode;
use super::queries;
use crate::catalog::messages::CATEGORY_NOT_FOUND;
use crate::catalog::schema::queries as schema_queries;

pub async fn tree(pool: &PgPool, city: City, lang: &str, parent_id: Option<&str>) -> Result<Vec<CategoryNode>> {
    let rows = queries::public_rows(pool, city.code()).await?;
    let ids: Vec<String> = rows.iter().map(|row| row.id.clone()).collect();
    let names = schema_queries::names(pool, &ids).await?;
    let short_names = queries::short_names(pool, &ids).await?;
    let counts = crate::announcements::search_core::category_own_counts(pool, city.code()).await?;
    let nodes = tree::build(&TreeInput { rows: &rows, names: &names, short_names: &short_names, counts: &counts, lang });
    match parent_id {
        None => Ok(nodes),
        Some(id) => tree::subtree(nodes, id).ok_or_else(|| Error::not_found(CATEGORY_NOT_FOUND)),
    }
}
