use std::time::Duration;

use serde_json::{json, Value};

use super::{Completion, ToolCall};
use crate::config::AgentConfig;
use crate::messages::{OUTPUT_INVALID, PROVIDER_UNAVAILABLE};

pub async fn complete(
    client: &reqwest::Client,
    config: &AgentConfig,
    messages: &[Value],
    tools: &[Value],
) -> Result<Completion, &'static str> {
    let Some(key) = config.api_key.as_deref() else { return Err(PROVIDER_UNAVAILABLE) };
    let mut body = json!({
        "model": config.model,
        "messages": messages,
        "temperature": 0.2,
    });
    if !tools.is_empty() {
        body["tools"] = json!(tools);
        body["tool_choice"] = json!("auto");
    }
    let response = client
        .post(format!("{}/chat/completions", config.base_url.trim_end_matches('/')))
        .bearer_auth(key)
        .timeout(Duration::from_secs(config.timeout_secs))
        .json(&body)
        .send()
        .await
        .map_err(|error| {
            tracing::warn!(error = %error, "agent provider request failed");
            PROVIDER_UNAVAILABLE
        })?;
    if !response.status().is_success() {
        tracing::warn!(status = %response.status(), "agent provider returned an error");
        return Err(PROVIDER_UNAVAILABLE);
    }
    let value: Value = response.json().await.map_err(|_| OUTPUT_INVALID)?;
    parse(&value)
}

pub fn parse(value: &Value) -> Result<Completion, &'static str> {
    let message = value.pointer("/choices/0/message").ok_or(OUTPUT_INVALID)?;
    let content = message.get("content").and_then(Value::as_str).map(str::to_string).filter(|text| !text.trim().is_empty());
    let mut tool_calls = Vec::new();
    if let Some(calls) = message.get("tool_calls").and_then(Value::as_array) {
        for call in calls {
            let id = call.get("id").and_then(Value::as_str).ok_or(OUTPUT_INVALID)?;
            let name = call.pointer("/function/name").and_then(Value::as_str).ok_or(OUTPUT_INVALID)?;
            let arguments = call.pointer("/function/arguments").and_then(Value::as_str).unwrap_or("{}");
            tool_calls.push(ToolCall { id: id.to_string(), name: name.to_string(), arguments: arguments.to_string() });
        }
    }
    Ok(Completion {
        content,
        tool_calls,
        model: value.get("model").and_then(Value::as_str).unwrap_or_default().to_string(),
        input_tokens: value.pointer("/usage/prompt_tokens").and_then(Value::as_i64).unwrap_or(0),
        output_tokens: value.pointer("/usage/completion_tokens").and_then(Value::as_i64).unwrap_or(0),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_tool_calls_and_usage() {
        let value = json!({
            "model": "m",
            "choices": [{ "message": { "content": null, "tool_calls": [{ "id": "c1", "type": "function", "function": { "name": "get_creation_context", "arguments": "{}" } }] } }],
            "usage": { "prompt_tokens": 10, "completion_tokens": 3 }
        });
        let completion = parse(&value).unwrap();
        assert_eq!(completion.tool_calls.len(), 1);
        assert_eq!(completion.tool_calls[0].name, "get_creation_context");
        assert_eq!(completion.input_tokens, 10);
        assert!(completion.content.is_none());
    }

    #[test]
    fn rejects_a_response_without_a_message() {
        assert_eq!(parse(&json!({ "choices": [] })).unwrap_err(), OUTPUT_INVALID);
    }
}
