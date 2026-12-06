use std::collections::{HashMap, HashSet};
use std::sync::Arc;

use futures::future::try_join_all;
use kernel::error::Result;
use sqlx::PgPool;

use super::facet_buckets;
use super::facet_extras;
use super::facet_sql::{self, FacetRow};
use super::filter_sql::Skip;
use super::lang::pick;
use super::option_labels::{self, LabelMap};
use super::types::{AttributeCondition, FacetBucket, FacetFilter, FacetOption, FacetResponse, SearchQuery};
use super::facet_cache;
use crate::catalog::schema::AttributeSpec;
use crate::catalog::vocab::{Filterable, ValueType};

fn selected_codes(query: &SearchQuery, key: &str) -> Vec<String> {
    match query.attribute(key).map(|filter| &filter.condition) {
        Some(AttributeCondition::AnyOf(values)) | Some(AttributeCondition::AllOf(values)) => values.clone(),
        _ => Vec::new(),
    }
}

fn label_of(spec: &AttributeSpec, lang: &str) -> String {
    let texts: HashMap<String, String> = spec.labels.iter().map(|(locale, label)| (locale.clone(), label.label.clone())).collect();
    pick(&texts, lang).unwrap_or_else(|| spec.key.clone())
}

fn positions(spec: &AttributeSpec, query: &SearchQuery) -> HashMap<String, i32> {
    let (Some(set), Some(schema)) = (spec.option_set.as_ref(), query.schema.as_ref()) else { return HashMap::new() };
    schema
        .option_sets
        .get(set)
        .map(|options| options.iter().map(|option| (option.code.clone(), option.position)).collect())
        .unwrap_or_default()
}

fn options_for(spec: &AttributeSpec, query: &SearchQuery, rows: &[&FacetRow], labels: &LabelMap) -> Vec<FacetOption> {
    let set = spec.option_set.clone().unwrap_or_default();
    let mut counts: Vec<(String, i64)> = Vec::new();
    for row in rows {
        match spec.filterable {
            Filterable::Boolean => {
                if row.value_bool == Some(true) {
                    counts.push(("true".to_string(), row.total));
                }
            }
            _ => {
                if let Some(code) = row.value_text.clone().or_else(|| row.value_number.map(|number| format!("{number}"))) {
                    counts.push((code, row.total));
                }
            }
        }
    }
    for code in selected_codes(query, &spec.key) {
        if !counts.iter().any(|(existing, _)| existing == &code) {
            counts.push((code, 0));
        }
    }
    let order = positions(spec, query);
    counts.sort_by(|a, b| match (order.get(&a.0), order.get(&b.0)) {
        (Some(left), Some(right)) => left.cmp(right).then_with(|| a.0.cmp(&b.0)),
        _ => b.1.cmp(&a.1).then_with(|| a.0.cmp(&b.0)),
    });
    counts
        .into_iter()
        .map(|(code, count)| FacetOption { label: labels.get(&(set.clone(), code.clone())).cloned().unwrap_or_else(|| code.clone()), code, count })
        .collect()
}

fn numeric_options(spec: &AttributeSpec) -> bool {
    matches!(spec.filterable, Filterable::Equals | Filterable::Multi)
        && (spec.value_type.is_numeric() || spec.value_type == ValueType::Date)
}

fn range_for(rows: &[&FacetRow]) -> (Option<f64>, Option<f64>) {
    let low = rows.iter().filter_map(|row| row.low).fold(None, |acc: Option<f64>, value| Some(acc.map_or(value, |current| current.min(value))));
    let high = rows.iter().filter_map(|row| row.high).fold(None, |acc: Option<f64>, value| Some(acc.map_or(value, |current| current.max(value))));
    (low, high)
}

fn filter_for(spec: &AttributeSpec, query: &SearchQuery, rows: &[&FacetRow], labels: &LabelMap, buckets: Vec<FacetBucket>) -> FacetFilter {
    let (min, max) = if spec.filterable == Filterable::Range { range_for(rows) } else { (None, None) };
    let options = if spec.filterable == Filterable::Range { Vec::new() } else { options_for(spec, query, rows, labels) };
    FacetFilter {
        key: spec.key.clone(),
        widget: spec.filterable.as_str().to_string(),
        label: label_of(spec, &query.lang),
        options,
        min,
        max,
        step: spec.step,
        unit: spec.unit.clone(),
        value_type: spec.value_type.as_str().to_string(),
        buckets,
    }
}

fn wanted_labels(query: &SearchQuery, specs: &[&AttributeSpec], rows: &[FacetRow], by_key: &HashMap<String, String>) -> HashSet<(String, String)> {
    let mut wanted = HashSet::new();
    for spec in specs {
        if !matches!(spec.value_type, ValueType::Choice | ValueType::MultiChoice) {
            continue;
        }
        let Some(set) = by_key.get(&spec.key) else { continue };
        for code in selected_codes(query, &spec.key) {
            wanted.insert((set.clone(), code));
        }
        for row in rows.iter().filter(|row| row.attribute_key == spec.key) {
            if let Some(code) = row.value_text.as_ref() {
                wanted.insert((set.clone(), code.clone()));
            }
        }
    }
    wanted
}

pub async fn compute(pool: &PgPool, query: &SearchQuery) -> Result<Arc<FacetResponse>> {
    let key = facet_cache::key(query);
    if let Some(cached) = facet_cache::get(&key) {
        return Ok(cached);
    }
    let mut specs: Vec<&AttributeSpec> = query
        .schema
        .as_ref()
        .map(|schema| schema.attributes.iter().filter(|spec| spec.filterable != Filterable::None && !spec.sensitive).collect())
        .unwrap_or_default();
    specs.sort_by_key(|spec| (spec.filter_position.unwrap_or(i32::MAX), spec.position));

    let (active, idle): (Vec<&AttributeSpec>, Vec<&AttributeSpec>) = specs.iter().copied().partition(|spec| query.attribute(&spec.key).is_some());
    let idle_keys: Vec<String> = idle.iter().map(|spec| spec.key.clone()).collect();
    let numeric_keys: Vec<String> = specs.iter().filter(|spec| numeric_options(spec)).map(|spec| spec.key.clone()).collect();
    let (idle_rows, active_rows, price) = futures::try_join!(
        facet_sql::attribute_rows(pool, query, &idle_keys, &numeric_keys, Skip::Nothing),
        try_join_all(active.iter().map(|spec| {
            let keys = vec![spec.key.clone()];
            let numeric = numeric_keys.clone();
            async move { facet_sql::attribute_rows(pool, query, &keys, &numeric, Skip::Attribute(&spec.key)).await }
        })),
        facet_sql::price_range(pool, query)
    )?;
    let mut rows = idle_rows;
    rows.extend(active_rows.into_iter().flatten());

    let sets: HashMap<String, String> = specs.iter().filter_map(|spec| spec.option_set.clone().map(|set| (spec.key.clone(), set))).collect();
    let labels = option_labels::resolve(pool, &query.lang, &wanted_labels(query, &specs, &rows, &sets)).await?;

    let price_buckets = match price {
        (Some(low), Some(high)) => facet_buckets::price(pool, query, low, high).await?,
        _ => Vec::new(),
    };
    let mut filters: Vec<FacetFilter> = Vec::new();
    if price.0.is_some() || query.price_min.is_some() || query.price_max.is_some() {
        filters.push(FacetFilter {
            key: "price".to_string(),
            widget: Filterable::Range.as_str().to_string(),
            label: String::new(),
            options: Vec::new(),
            min: price.0,
            max: price.1,
            step: None,
            unit: None,
            value_type: if query.usd { "MONEY_USD" } else { "MONEY_CDF" }.to_string(),
            buckets: price_buckets,
        });
    }
    for spec in &specs {
        let own: Vec<&FacetRow> = rows.iter().filter(|row| row.attribute_key == spec.key).collect();
        if own.is_empty() && query.attribute(&spec.key).is_none() {
            continue;
        }
        let buckets = match (facet_buckets::wanted(spec), range_for(&own)) {
            (true, (Some(low), Some(high))) => facet_buckets::attribute(pool, query, &spec.key, low, high).await?,
            _ => Vec::new(),
        };
        filters.push(filter_for(spec, query, &own, &labels, buckets));
    }
    filters.extend(facet_extras::compute(pool, query).await?);
    let response = Arc::new(FacetResponse { filters });
    facet_cache::put(key, response.clone());
    Ok(response)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn row(key: &str, text: Option<&str>, flag: Option<bool>, total: i64, low: Option<f64>, high: Option<f64>) -> FacetRow {
        FacetRow { attribute_key: key.to_string(), value_text: text.map(str::to_string), value_bool: flag, value_number: None, total, low, high }
    }

    #[test]
    fn range_folds_minimum_and_maximum_over_rows() {
        let first = row("bedrooms", None, None, 4, Some(1.0), Some(3.0));
        let second = row("bedrooms", None, None, 2, Some(2.0), Some(6.0));
        assert_eq!(range_for(&[&first, &second]), (Some(1.0), Some(6.0)));
        assert_eq!(range_for(&[]), (None, None));
    }
}
