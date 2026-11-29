use kernel::config::optional;

const DEFAULT_MODEL: &str = "anthropic/claude-haiku-5.5";
const DEFAULT_BASE_URL: &str = "https://openrouter.ai/api/v1";

#[derive(Debug, Clone)]
pub struct AgentConfig {
    pub api_key: Option<String>,
    pub model: String,
    pub vision_model: String,
    pub base_url: String,
    pub max_steps: i32,
    pub max_retries: i32,
    pub timeout_secs: u64,
}

impl AgentConfig {
    pub fn from_env() -> Self {
        let model = optional("OPENROUTER_MODEL").unwrap_or_else(|| DEFAULT_MODEL.to_string());
        Self {
            api_key: optional("OPENROUTER_API_KEY"),
            vision_model: optional("OPENROUTER_VISION_MODEL").unwrap_or_else(|| model.clone()),
            model,
            base_url: optional("OPENROUTER_BASE_URL").unwrap_or_else(|| DEFAULT_BASE_URL.to_string()),
            max_steps: number("AGENT_MAX_STEPS", 12),
            max_retries: number("AGENT_MAX_RETRIES", 3),
            timeout_secs: number("AGENT_TIMEOUT_SECS", 60) as u64,
        }
    }

    pub fn for_vision(&self) -> Self {
        Self { model: self.vision_model.clone(), ..self.clone() }
    }

    pub fn configured(&self) -> bool {
        self.api_key.is_some()
    }
}

fn number(key: &str, default: i32) -> i32 {
    optional(key).and_then(|value| value.parse::<i32>().ok()).filter(|value| *value > 0).unwrap_or(default)
}
