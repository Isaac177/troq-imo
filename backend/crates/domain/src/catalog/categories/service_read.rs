use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::CATEGORIES_READ;
use sqlx::PgPool;

use super::queries;
use super::queries_list::{self, ListFilter, ListRow};
use super::row::CategoryRow;
use super::types::{AdminCategoryDetail, AdminCategoryItem, AdminCategoryQuery};
use super::validators;
use crate::catalog::extract::{paging, search_pattern};
use crate::catalog::locale::{self, pick_or_empty};
use crate::catalog::messages::CATEGORY_NOT_FOUND;
use crate::catalog::schema::chain::effective_rules;
use crate::catalog::schema::queries as schema_queries;
use crate::catalog::schema::view::RulesView;
use crate::catalog::vocab::{contains, CATEGORY_STATUSES};

fn item(row: ListRow, names: &std::collections::HashMap<String, std::collections::HashMap<String, String>>, lang: &str) -> AdminCategoryItem {
    AdminCategoryItem {
        name: names.get(&row.id).map(|values| pick_or_empty(values, lang)).unwrap_or_default(),
        id: row.id,
        parent_id: row.parent_id,
        slug: row.slug,
        path: row.path,
        level: row.level,
        icon: row.icon,
        position: row.position,
        status: row.status,
        version: row.version,
        child_count: row.child_count,
        cities: row.cities,
        image_url: None,
    }
}

pub async fn items(pool: &PgPool, status: Option<&str>, pattern: Option<&str>, id: Option<&str>, lang: &str) -> Result<Vec<AdminCategoryItem>> {
    let filter = ListFilter { status, pattern, id, ..ListFilter::default() };
    named(pool, &filter, i64::MAX, 0, lang).await
}

async fn named(pool: &PgPool, filter: &ListFilter<'_>, limit: i64, offset: i64, lang: &str) -> Result<Vec<AdminCategoryItem>> {
    let rows = queries_list::list(pool, filter, limit, offset).await?;
    let ids: Vec<String> = rows.iter().map(|row| row.id.clone()).collect();
    let names = schema_queries::names(pool, &ids).await?;
    Ok(rows.into_iter().map(|row| item(row, &names, lang)).collect())
}

pub async fn list(pool: &PgPool, actor: &Actor, query: AdminCategoryQuery, accept: Option<&str>) -> Result<Page<AdminCategoryItem>> {
    actor.require_platform(CATEGORIES_READ)?;
    if query.status.as_deref().is_some_and(|status| !contains(CATEGORY_STATUSES, status)) {
        return Err(validators::invalid("status"));
    }
    let lang = locale::resolve(query.lang.as_deref(), accept);
    let pattern = search_pattern(query.q.as_deref());
    let request: PageRequest = paging(query.page, query.page_size)?;
    let filter = ListFilter {
        status: query.status.as_deref(),
        pattern: pattern.as_deref(),
        id: None,
        parent_id: query.parent_id.as_deref(),
        roots_only: query.roots.unwrap_or(false),
    };
    let total = queries_list::count(pool, &filter).await?;
    let rows = named(pool, &filter, request.limit(), request.offset(), &lang).await?;
    Ok(Page::new(rows, total, request))
}

pub async fn detail_view(pool: &PgPool, id: &str, lang: &str) -> Result<AdminCategoryDetail> {
    let mut conn = pool.acquire().await?;
    let row: CategoryRow = queries::find(&mut conn, id, false).await?.ok_or_else(|| Error::not_found(CATEGORY_NOT_FOUND))?;
    let chain: Vec<_> = match &row.parent_id {
        Some(parent) => queries::chain_rows(&mut conn, parent).await?.iter().map(CategoryRow::chain_row).collect(),
        None => Vec::new(),
    };
    drop(conn);
    let mut full = chain;
    full.push(row.chain_row());
    let item = items(pool, None, None, Some(id), lang).await?.into_iter().next().ok_or_else(|| Error::not_found(CATEGORY_NOT_FOUND))?;
    Ok(AdminCategoryDetail {
        item,
        translations: queries::translations(pool, id).await?,
        own_rules: row.own_rules(),
        effective_rules: RulesView::from_rules(&effective_rules(&full)?),
    })
}

pub async fn detail(pool: &PgPool, actor: &Actor, id: &str, lang: Option<&str>, accept: Option<&str>) -> Result<AdminCategoryDetail> {
    actor.require_platform(CATEGORIES_READ)?;
    detail_view(pool, id, &locale::resolve(lang, accept)).await
}
