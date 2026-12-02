use kernel::error::{Error, Result};
use kernel::paging::{Page, PageRequest};
use sqlx::PgPool;

use super::queries;
use super::types::PublicOptionQuery;
use crate::catalog::extract::search_pattern;
use crate::catalog::locale;
use crate::catalog::messages::OPTION_SET_NOT_FOUND;
use crate::catalog::schema::view::OptionView;

pub async fn list(
    pool: &PgPool,
    set_key: &str,
    query: PublicOptionQuery,
    page: PageRequest,
    accept: Option<&str>,
) -> Result<Page<OptionView>> {
    if !queries::set_exists(pool, set_key).await? {
        return Err(Error::not_found(OPTION_SET_NOT_FOUND));
    }
    let lang = locale::resolve(query.lang.as_deref(), accept);
    let pattern = search_pattern(query.q.as_deref());
    let (rows, total) = queries::public_options(pool, set_key, &lang, query.parent.as_deref(), pattern.as_deref(), page).await?;
    let items = rows
        .into_iter()
        .map(|row| OptionView { code: row.code, parent_code: row.parent_code, label: row.label, position: row.position, meta: row.meta })
        .collect();
    Ok(Page::new(items, total, page))
}
