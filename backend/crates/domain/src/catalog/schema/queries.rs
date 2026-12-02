use std::collections::HashMap;

use kernel::error::Result;
use serde_json::Value;
use sqlx::{FromRow, PgPool};

use super::chain::ChainRow;
use super::resolve::{DefinitionRow, MountRow, Overrides};
use super::types::{GroupSpec, Label};
use crate::catalog::vocab::{Filterable, Required, ValueType};

pub async fn revision(pool: &PgPool) -> Result<i64> {
    let revision = sqlx::query_scalar::<_, i64>("SELECT revision FROM catalog_state").fetch_one(pool).await?;
    Ok(revision)
}

pub async fn chain(pool: &PgPool, category_id: &str) -> Result<Vec<ChainRow>> {
    let rows = sqlx::query_as::<_, ChainRow>(
        r#"SELECT a.id, a.slug, a.path, a.level, a.icon, a.status, a.listing_types, a.price_models,
                  a.price_periods, a.expiry_days, a.photos_min, a.photos_max, a.moderation_level,
                  a.contact_mode, a.seller_types, a.allows_wanted, a.vertical_modules
           FROM categories c
           JOIN categories a ON a.path = c.path OR c.path LIKE a.path || '/%'
           WHERE c.id = $1
           ORDER BY a.level"#,
    )
    .bind(category_id)
    .fetch_all(pool)
    .await?;
    Ok(rows)
}

pub async fn names(pool: &PgPool, ids: &[String]) -> Result<HashMap<String, HashMap<String, String>>> {
    let rows = sqlx::query_as::<_, (String, String, String)>(
        "SELECT category_id, locale, name FROM category_translations WHERE category_id = ANY($1)",
    )
    .bind(ids)
    .fetch_all(pool)
    .await?;
    let mut names: HashMap<String, HashMap<String, String>> = HashMap::new();
    for (id, locale, name) in rows {
        names.entry(id).or_default().insert(locale, name);
    }
    Ok(names)
}

pub async fn has_children(pool: &PgPool, category_id: &str) -> Result<bool> {
    let found = sqlx::query_scalar::<_, bool>(
        "SELECT EXISTS (SELECT 1 FROM categories WHERE parent_id = $1 AND status <> 'RETIRED')",
    )
    .bind(category_id)
    .fetch_one(pool)
    .await?;
    Ok(found)
}

pub async fn enabled_cities(pool: &PgPool, category_id: &str) -> Result<Vec<String>> {
    let cities = sqlx::query_scalar::<_, String>(
        "SELECT city_code FROM category_cities WHERE category_id = $1 AND enabled ORDER BY city_code",
    )
    .bind(category_id)
    .fetch_all(pool)
    .await?;
    Ok(cities)
}

#[derive(FromRow)]
struct MountRecord {
    depth: i16,
    attribute_key: Option<String>,
    group_key: Option<String>,
    position: i32,
    required: String,
    show_on_card: bool,
    card_position: Option<i16>,
    show_on_detail: bool,
    filter_position: Option<i32>,
    excluded: bool,
    overrides: Value,
}

pub async fn mounts(pool: &PgPool, ids: &[String]) -> Result<Vec<MountRow>> {
    let rows = sqlx::query_as::<_, MountRecord>(
        r#"SELECT c.level AS depth, ad.key AS attribute_key, ca.group_key, ca.position, ca.required,
                  ca.show_on_card, ca.card_position, ca.show_on_detail, ca.filter_position,
                  ca.excluded, ca.overrides
           FROM category_attributes ca
           JOIN categories c ON c.id = ca.category_id
           LEFT JOIN attribute_definitions ad ON ad.id = ca.attribute_id
           WHERE ca.category_id = ANY($1)"#,
    )
    .bind(ids)
    .fetch_all(pool)
    .await?;
    Ok(rows
        .into_iter()
        .map(|row| MountRow {
            depth: row.depth,
            attribute_key: row.attribute_key,
            group_key: row.group_key,
            position: row.position,
            required: Required::parse(&row.required).unwrap_or(Required::Never),
            show_on_card: row.show_on_card,
            card_position: row.card_position,
            show_on_detail: row.show_on_detail,
            filter_position: row.filter_position,
            excluded: row.excluded,
            overrides: Overrides::from_json(&row.overrides),
        })
        .collect())
}

#[derive(FromRow)]
struct DefinitionRecord {
    id: String,
    key: String,
    group_key: String,
    value_type: String,
    unit: Option<String>,
    option_set: Option<String>,
    depends_on_key: Option<String>,
    min_value: Option<f64>,
    max_value: Option<f64>,
    step_value: Option<f64>,
    max_length: Option<i32>,
    pattern: Option<String>,
    filterable: String,
    searchable_weight: i16,
    sortable: bool,
    sensitive: bool,
    fact: bool,
    ai_hint: Option<String>,
    position: i32,
    version: i32,
}

fn filterable(value: &str) -> Filterable {
    Filterable::parse(value).unwrap_or(Filterable::None)
}

pub async fn definitions(pool: &PgPool, ids: &[String]) -> Result<HashMap<String, DefinitionRow>> {
    let rows = sqlx::query_as::<_, DefinitionRecord>(
        r#"SELECT ad.id, ad.key, ad.group_key, ad.value_type, ad.unit, os.key AS option_set,
                  ad.depends_on_key, ad.min_value, ad.max_value, ad.step_value, ad.max_length,
                  ad.pattern, ad.filterable, ad.searchable_weight, ad.sortable, ad.sensitive,
                  ad.fact, ad.ai_hint, ad.position, ad.version
           FROM attribute_definitions ad
           LEFT JOIN option_sets os ON os.id = ad.option_set_id
           WHERE ad.status = 'ACTIVE' AND (
               ad.id IN (SELECT attribute_id FROM category_attributes WHERE category_id = ANY($1) AND attribute_id IS NOT NULL)
               OR ad.group_key IN (SELECT group_key FROM category_attributes WHERE category_id = ANY($1) AND group_key IS NOT NULL)
           )"#,
    )
    .bind(ids)
    .fetch_all(pool)
    .await?;
    let labels = attribute_labels(pool, &rows.iter().map(|row| row.id.clone()).collect::<Vec<_>>()).await?;
    Ok(rows
        .into_iter()
        .filter_map(|row| {
            let value_type = ValueType::parse(&row.value_type)?;
            let definition = DefinitionRow {
                key: row.key.clone(),
                group_key: row.group_key,
                value_type,
                unit: row.unit,
                option_set: row.option_set,
                depends_on_key: row.depends_on_key,
                min: row.min_value,
                max: row.max_value,
                step: row.step_value,
                max_length: row.max_length,
                pattern: row.pattern,
                filterable: filterable(&row.filterable),
                searchable_weight: row.searchable_weight,
                sortable: row.sortable,
                sensitive: row.sensitive,
                fact: row.fact,
                ai_hint: row.ai_hint,
                position: row.position,
                version: row.version,
                labels: labels.get(&row.id).cloned().unwrap_or_default(),
            };
            Some((row.key, definition))
        })
        .collect())
}

async fn attribute_labels(pool: &PgPool, ids: &[String]) -> Result<HashMap<String, HashMap<String, Label>>> {
    let rows = sqlx::query_as::<_, (String, String, String, Option<String>)>(
        "SELECT attribute_id, locale, label, help FROM attribute_translations WHERE attribute_id = ANY($1)",
    )
    .bind(ids)
    .fetch_all(pool)
    .await?;
    let mut labels: HashMap<String, HashMap<String, Label>> = HashMap::new();
    for (id, locale, label, help) in rows {
        labels.entry(id).or_default().insert(locale, Label { label, help });
    }
    Ok(labels)
}

pub async fn groups(pool: &PgPool, keys: &[String]) -> Result<Vec<GroupSpec>> {
    let rows = sqlx::query_as::<_, (String, i32, String, String)>(
        r#"SELECT g.key, g.position, t.locale, t.label
           FROM attribute_groups g
           JOIN attribute_group_translations t ON t.group_id = g.id
           WHERE g.key = ANY($1) AND g.status = 'ACTIVE'"#,
    )
    .bind(keys)
    .fetch_all(pool)
    .await?;
    let mut groups: HashMap<String, GroupSpec> = HashMap::new();
    for (key, position, locale, label) in rows {
        groups
            .entry(key.clone())
            .or_insert_with(|| GroupSpec { key, position, labels: HashMap::new() })
            .labels
            .insert(locale, label);
    }
    let mut ordered: Vec<GroupSpec> = groups.into_values().collect();
    ordered.sort_by(|a, b| (a.position, &a.key).cmp(&(b.position, &b.key)));
    Ok(ordered)
}
