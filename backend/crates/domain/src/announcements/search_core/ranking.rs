use std::collections::HashMap;
use std::sync::{Arc, Mutex, OnceLock};
use std::time::{Duration, Instant};

use kernel::error::Result;
use sqlx::{PgPool, Postgres, QueryBuilder};

use super::filter_sql::point_sql;
use super::types::SearchQuery;

const TTL: Duration = Duration::from_secs(30);

#[derive(Debug, Clone, PartialEq)]
pub struct RankingWeights {
    pub text: f64,
    pub similarity: f64,
    pub quality: f64,
    pub freshness: f64,
    pub promotion: f64,
    pub plan: f64,
    pub proximity: f64,
    pub half_life_days: f64,
    pub proximity_scale_km: f64,
}

impl Default for RankingWeights {
    fn default() -> Self {
        Self {
            text: 4.0,
            similarity: 1.0,
            quality: 1.5,
            freshness: 1.0,
            promotion: 2.0,
            plan: 0.5,
            proximity: 1.0,
            half_life_days: 14.0,
            proximity_scale_km: 10.0,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct InvalidSetting {
    pub key: String,
}

impl RankingWeights {
    pub fn from_settings(values: &HashMap<String, f64>) -> std::result::Result<Self, InvalidSetting> {
        let mut weights = Self::default();
        for (key, value) in values {
            let valid = value.is_finite() && *value >= 0.0;
            if !valid {
                return Err(InvalidSetting { key: key.clone() });
            }
            match key.as_str() {
                "weight_text" => weights.text = *value,
                "weight_similarity" => weights.similarity = *value,
                "weight_quality" => weights.quality = *value,
                "weight_freshness" => weights.freshness = *value,
                "weight_promotion" => weights.promotion = *value,
                "weight_plan" => weights.plan = *value,
                "weight_proximity" => weights.proximity = *value,
                "freshness_half_life_days" => weights.half_life_days = *value,
                "proximity_scale_km" => weights.proximity_scale_km = *value,
                _ => {}
            }
        }
        if weights.half_life_days < 1.0 {
            return Err(InvalidSetting { key: "freshness_half_life_days".to_string() });
        }
        if weights.proximity_scale_km <= 0.0 {
            return Err(InvalidSetting { key: "proximity_scale_km".to_string() });
        }
        Ok(weights)
    }
}

fn store() -> &'static Mutex<Option<(Instant, Arc<RankingWeights>)>> {
    static STORE: OnceLock<Mutex<Option<(Instant, Arc<RankingWeights>)>>> = OnceLock::new();
    STORE.get_or_init(|| Mutex::new(None))
}

pub fn invalidate() {
    if let Ok(mut guard) = store().lock() {
        *guard = None;
    }
}

pub async fn load(pool: &PgPool) -> Result<Arc<RankingWeights>> {
    if let Ok(guard) = store().lock() {
        if let Some((at, weights)) = guard.as_ref() {
            if at.elapsed() < TTL {
                return Ok(weights.clone());
            }
        }
    }
    let rows = sqlx::query_as::<_, (String, f64)>("SELECT key, value::float8 FROM listing_ranking_settings")
        .fetch_all(pool)
        .await?;
    let weights = match RankingWeights::from_settings(&rows.into_iter().collect()) {
        Ok(weights) => weights,
        Err(setting) => {
            tracing::warn!(key = %setting.key, "invalid listing ranking setting, using defaults");
            RankingWeights::default()
        }
    };
    let weights = Arc::new(weights);
    if let Ok(mut guard) = store().lock() {
        *guard = Some((Instant::now(), weights.clone()));
    }
    Ok(weights)
}

pub fn push_score(builder: &mut QueryBuilder<'_, Postgres>, query: &SearchQuery, weights: &RankingWeights) {
    builder.push("(");
    if let Some(terms) = query.terms.as_ref() {
        builder
            .push_bind(weights.text)
            .push("::float8 * listing_search_rank(ls.vec, ")
            .push_bind(terms.tokens.clone())
            .push(") + ")
            .push_bind(weights.similarity)
            .push("::float8 * listing_search_similarity(ls.terms, ")
            .push_bind(terms.tokens.clone())
            .push(") + ");
    }
    builder
        .push_bind(weights.quality)
        .push("::float8 * ls.quality_score + ")
        .push_bind(weights.freshness)
        .push("::float8 * exp(-GREATEST(extract(epoch FROM now() - COALESCE(ls.published_at, now())), 0) / 86400.0 / ")
        .push_bind(weights.half_life_days)
        .push("::float8) + ")
        .push_bind(weights.promotion)
        .push("::float8 * ls.promotion_score + ")
        .push_bind(weights.plan)
        .push("::float8 * ls.plan_weight");
    if let Some(geo) = query.geo {
        builder
            .push(" + ")
            .push_bind(weights.proximity)
            .push("::float8 * COALESCE(1.0 / (1.0 + ST_Distance(ls.location, ");
        point_sql(builder, geo);
        builder.push(") / 1000.0 / ").push_bind(weights.proximity_scale_km).push("::float8), 0)");
    }
    builder.push(")");
}

#[cfg(test)]
mod tests {
    use super::*;

    fn settings(items: &[(&str, f64)]) -> HashMap<String, f64> {
        items.iter().map(|(key, value)| (key.to_string(), *value)).collect()
    }

    #[test]
    fn empty_settings_give_defaults() {
        assert_eq!(RankingWeights::from_settings(&HashMap::new()).unwrap(), RankingWeights::default());
    }

    #[test]
    fn known_keys_override_and_unknown_keys_are_ignored() {
        let weights = RankingWeights::from_settings(&settings(&[("weight_text", 9.0), ("promotion_top", 1.0), ("freshness_half_life_days", 30.0)])).unwrap();
        assert_eq!(weights.text, 9.0);
        assert_eq!(weights.half_life_days, 30.0);
        assert_eq!(weights.quality, RankingWeights::default().quality);
    }

    #[test]
    fn negative_or_non_finite_values_are_rejected() {
        assert_eq!(RankingWeights::from_settings(&settings(&[("weight_text", -1.0)])).unwrap_err().key, "weight_text");
        assert!(RankingWeights::from_settings(&settings(&[("weight_plan", f64::NAN)])).is_err());
        assert!(RankingWeights::from_settings(&settings(&[("weight_plan", f64::INFINITY)])).is_err());
    }

    #[test]
    fn half_life_and_proximity_scale_must_be_usable() {
        assert!(RankingWeights::from_settings(&settings(&[("freshness_half_life_days", 0.0)])).is_err());
        assert!(RankingWeights::from_settings(&settings(&[("proximity_scale_km", 0.0)])).is_err());
    }
}
