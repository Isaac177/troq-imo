use std::collections::{HashMap, HashSet};
use std::sync::Arc;

use kernel::city::City;
use kernel::error::{Error, Result};
use sqlx::PgPool;

use super::chain::{self, ChainRow};
use super::resolve;
use super::types::{CategoryInfo, Crumb, EffectiveSchema, OptionIndex, OptionSpec};
use super::{cache, queries, queries_options};
use crate::catalog::category_amenities;
use crate::catalog::messages::CATEGORY_NOT_FOUND;

pub const INLINE_OPTION_LIMIT: usize = 200;
const AMENITY_SET: &str = "amenities";

pub async fn load_effective(pool: &PgPool, category_id: &str, city: City) -> Result<Arc<EffectiveSchema>> {
    let schema = load_unchecked(pool, category_id).await?;
    schema.ensure_available_in(city.code())?;
    Ok(schema)
}

pub async fn load_unchecked(pool: &PgPool, category_id: &str) -> Result<Arc<EffectiveSchema>> {
    let revision = queries::revision(pool).await?;
    if let Some(cached) = cache::get(category_id, revision) {
        return Ok(cached);
    }
    let schema = Arc::new(build(pool, category_id, revision).await?);
    cache::put(schema.clone());
    Ok(schema)
}

async fn build(pool: &PgPool, category_id: &str, revision: i64) -> Result<EffectiveSchema> {
    let chain = queries::chain(pool, category_id).await?;
    if chain.last().map(|row| row.id.as_str()) != Some(category_id) {
        return Err(Error::not_found(CATEGORY_NOT_FOUND));
    }
    let ids: Vec<String> = chain.iter().map(|row| row.id.clone()).collect();
    let rules = chain::effective_rules(&chain)?;
    let names = queries::names(pool, &ids).await?;
    let is_leaf = !queries::has_children(pool, category_id).await?;
    let cities = queries::enabled_cities(pool, category_id).await?;
    let mounts = queries::mounts(pool, &ids).await?;
    let definitions = queries::definitions(pool, &ids).await?;
    let attributes = resolve::resolve(&mounts, &definitions);
    let group_keys: Vec<String> = attributes
        .iter()
        .map(|spec| spec.group_key.clone())
        .collect::<HashSet<_>>()
        .into_iter()
        .collect();
    let groups = queries::groups(pool, &group_keys).await?;
    let set_keys: Vec<String> = attributes
        .iter()
        .filter_map(|spec| spec.option_set.clone())
        .collect::<HashSet<_>>()
        .into_iter()
        .collect();
    let amenity_filter = category_amenities::allowed_for(pool, &ids).await?;
    let (option_sets, option_index) = load_options(pool, &set_keys, amenity_filter).await?;
    let last = chain.last().cloned();
    let category = category_info(&chain, last, names, is_leaf, cities)?;
    Ok(EffectiveSchema { category, rules, groups, attributes, option_sets, option_index, revision })
}

fn category_info(
    chain: &[ChainRow],
    last: Option<ChainRow>,
    names: HashMap<String, HashMap<String, String>>,
    is_leaf: bool,
    cities: Vec<String>,
) -> Result<CategoryInfo> {
    let last = last.ok_or_else(|| Error::not_found(CATEGORY_NOT_FOUND))?;
    let breadcrumb = chain
        .iter()
        .map(|row| Crumb { id: row.id.clone(), slug: row.slug.clone(), names: names.get(&row.id).cloned().unwrap_or_default() })
        .collect();
    Ok(CategoryInfo {
        names: names.get(&last.id).cloned().unwrap_or_default(),
        id: last.id,
        slug: last.slug,
        path: last.path,
        level: last.level,
        icon: last.icon,
        breadcrumb,
        ancestor_ids: chain.iter().map(|row| row.id.clone()).collect(),
        is_leaf,
        active: chain::all_active(chain),
        cities,
    })
}

async fn load_options(
    pool: &PgPool,
    set_keys: &[String],
    amenity_filter: Option<HashSet<String>>,
) -> Result<(HashMap<String, Vec<OptionSpec>>, OptionIndex)> {
    let mut records = queries_options::records(pool, set_keys).await?;
    if let Some(allowed) = &amenity_filter {
        records.retain(|record| record.set_key != AMENITY_SET || allowed.contains(&record.code));
    }
    let mut index = OptionIndex::default();
    let mut sizes: HashMap<&str, usize> = HashMap::new();
    for record in &records {
        index.insert(&record.set_key, &record.code, record.parent_code.as_deref());
        *sizes.entry(record.set_key.as_str()).or_default() += 1;
    }
    for key in set_keys {
        index.ensure_set(key);
    }
    let inline: Vec<&queries_options::OptionRecord> = records
        .iter()
        .filter(|record| sizes.get(record.set_key.as_str()).is_some_and(|size| *size < INLINE_OPTION_LIMIT))
        .collect();
    let ids: Vec<String> = inline.iter().map(|record| record.id.clone()).collect();
    let mut labels = queries_options::labels(pool, &ids).await?;
    let mut sets: HashMap<String, Vec<OptionSpec>> = HashMap::new();
    for key in set_keys {
        if sizes.get(key.as_str()).copied().unwrap_or(0) < INLINE_OPTION_LIMIT {
            sets.entry(key.clone()).or_default();
        }
    }
    for record in inline {
        sets.entry(record.set_key.clone()).or_default().push(OptionSpec {
            code: record.code.clone(),
            parent_code: record.parent_code.clone(),
            position: record.position,
            meta: record.meta.clone(),
            labels: labels.remove(&record.id).unwrap_or_default(),
        });
    }
    Ok((sets, index))
}
