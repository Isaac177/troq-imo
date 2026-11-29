use kernel::error::Result;
use sqlx::PgPool;

use crate::config::AgentConfig;

pub const CDF_KEY: &str = "cdf_per_credit";
pub const TOKENS_KEY: &str = "tokens_per_credit";
pub const MAX_CDF_PER_CREDIT: i64 = 1_000_000;
pub const MIN_TOKENS_PER_CREDIT: i64 = 50;
pub const MAX_TOKENS_PER_CREDIT: i64 = 100_000;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Pricing {
    pub cdf_per_credit: i64,
    pub tokens_per_credit: i64,
    pub cdf_from_setting: bool,
    pub tokens_from_setting: bool,
}

pub fn resolve(settings: &[(String, i64)], config: &AgentConfig) -> Pricing {
    let find = |key: &str| settings.iter().find(|(name, _)| name == key).map(|(_, value)| *value);
    let cdf = find(CDF_KEY).filter(|value| (1..=MAX_CDF_PER_CREDIT).contains(value));
    let tokens = find(TOKENS_KEY).filter(|value| (MIN_TOKENS_PER_CREDIT..=MAX_TOKENS_PER_CREDIT).contains(value));
    Pricing {
        cdf_per_credit: cdf.unwrap_or(config.cdf_per_credit),
        tokens_per_credit: tokens.unwrap_or(config.tokens_per_credit),
        cdf_from_setting: cdf.is_some(),
        tokens_from_setting: tokens.is_some(),
    }
}

pub async fn platform(pool: &PgPool) -> Result<Pricing> {
    let settings: Vec<(String, i64)> = sqlx::query_as("SELECT key, value FROM agent_settings").fetch_all(pool).await?;
    Ok(resolve(&settings, &AgentConfig::from_env()))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn config() -> AgentConfig {
        AgentConfig { api_key: None, model: String::new(), vision_model: String::new(), base_url: String::new(), max_steps: 1, max_retries: 1, timeout_secs: 1, tokens_per_credit: 500, cdf_per_credit: 50, task_tokens: 1, photo_retention_days: 1, history_retention_days: 1 }
    }

    #[test]
    fn falls_back_to_the_environment() {
        let found = resolve(&[], &config());
        assert_eq!((found.cdf_per_credit, found.tokens_per_credit), (50, 500));
        assert!(!found.cdf_from_setting && !found.tokens_from_setting);
    }

    #[test]
    fn settings_override_the_environment() {
        let found = resolve(&[(CDF_KEY.to_string(), 75), (TOKENS_KEY.to_string(), 1000)], &config());
        assert_eq!((found.cdf_per_credit, found.tokens_per_credit), (75, 1000));
        assert!(found.cdf_from_setting && found.tokens_from_setting);
    }

    #[test]
    fn out_of_range_settings_are_ignored() {
        let found = resolve(&[(CDF_KEY.to_string(), 0), (TOKENS_KEY.to_string(), 10)], &config());
        assert_eq!((found.cdf_per_credit, found.tokens_per_credit), (50, 500));
    }
}
