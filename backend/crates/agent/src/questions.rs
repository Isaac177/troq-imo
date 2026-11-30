use chrono::{DateTime, Utc};
use kernel::error::ErrorCode;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use utoipa::ToSchema;

use crate::messages::{AGENT_ANSWER_INVALID, AGENT_ANSWER_REQUIRED};

pub const KIND_TEXT: &str = "TEXT";
pub const KIND_NUMBER: &str = "NUMBER";
pub const KIND_SINGLE: &str = "SINGLE";
pub const KIND_MULTI: &str = "MULTI";
const KINDS: [&str; 4] = [KIND_TEXT, KIND_NUMBER, KIND_SINGLE, KIND_MULTI];
const MAX_QUESTIONS: usize = 5;
const MAX_OPTIONS: usize = 12;

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentQuestionOption {
    pub value: String,
    pub label: String,
}

#[derive(Debug, Clone, PartialEq)]
pub struct AskedQuestion {
    pub prompt: String,
    pub field: Option<String>,
    pub kind: String,
    pub unit: Option<String>,
    pub options: Vec<AgentQuestionOption>,
}

#[derive(Debug, Clone, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AnswerItem {
    pub question_id: String,
    #[serde(default)]
    pub answer: String,
    #[serde(default)]
    pub values: Vec<String>,
}

fn text_of(value: &Value, key: &str) -> Option<String> {
    value.get(key).and_then(Value::as_str).map(str::trim).filter(|item| !item.is_empty()).map(str::to_string)
}

fn parse_options(value: &Value) -> Result<Vec<AgentQuestionOption>, &'static str> {
    let items = value.get("options").and_then(Value::as_array).cloned().unwrap_or_default();
    let options: Vec<AgentQuestionOption> = items
        .iter()
        .map(|item| -> Result<AgentQuestionOption, &'static str> {
            let value = text_of(item, "value").ok_or("AGENT_TOOL_ARGUMENTS_INVALID")?;
            let label = text_of(item, "label").unwrap_or_else(|| value.clone());
            Ok(AgentQuestionOption { value, label })
        })
        .collect::<Result<_, &'static str>>()?;
    if options.len() > MAX_OPTIONS {
        return Err("AGENT_TOOL_ARGUMENTS_INVALID");
    }
    Ok(options)
}

fn parse_one(value: &Value) -> Result<AskedQuestion, &'static str> {
    let prompt = text_of(value, "prompt").ok_or("AGENT_TOOL_ARGUMENTS_INVALID")?;
    let kind = text_of(value, "kind").map(|item| item.to_uppercase()).unwrap_or_else(|| KIND_TEXT.to_string());
    if !KINDS.contains(&kind.as_str()) {
        return Err("AGENT_TOOL_ARGUMENTS_INVALID");
    }
    let options = parse_options(value)?;
    if (kind == KIND_SINGLE || kind == KIND_MULTI) && options.len() < 2 {
        return Err("AGENT_TOOL_ARGUMENTS_INVALID");
    }
    Ok(AskedQuestion {
        prompt,
        field: text_of(value, "field"),
        kind,
        unit: text_of(value, "unit").map(|item| item.chars().take(16).collect()),
        options,
    })
}

pub fn parse_ask(arguments: &Value) -> Result<Vec<AskedQuestion>, &'static str> {
    if let Some(items) = arguments.get("questions").and_then(Value::as_array) {
        if items.is_empty() || items.len() > MAX_QUESTIONS {
            return Err("AGENT_TOOL_ARGUMENTS_INVALID");
        }
        return items.iter().map(parse_one).collect();
    }
    Ok(vec![parse_one(arguments)?])
}

fn number_text(raw: &str) -> Option<String> {
    let cleaned: String = raw.chars().filter(|character| !character.is_whitespace() && *character != '\u{202f}').collect();
    let normalized = cleaned.replace(',', ".");
    let number: f64 = normalized.parse().ok()?;
    if !number.is_finite() || number < 0.0 {
        return None;
    }
    if number.fract() == 0.0 {
        Some(format!("{}", number as i64))
    } else {
        Some(normalized)
    }
}

fn label_of(options: &[AgentQuestionOption], value: &str) -> Option<String> {
    options.iter().find(|option| option.value == value).map(|option| option.label.clone())
}

pub fn display_answer(question: &AskedQuestion, item: &AnswerItem, limit: usize) -> Result<String, ErrorCode> {
    match question.kind.as_str() {
        KIND_NUMBER => {
            if item.answer.trim().is_empty() {
                return Err(AGENT_ANSWER_REQUIRED);
            }
            let number = number_text(item.answer.trim()).ok_or(AGENT_ANSWER_INVALID)?;
            Ok(match &question.unit {
                Some(unit) => format!("{number} {unit}"),
                None => number,
            })
        }
        KIND_SINGLE => {
            let value = item.values.first().map(String::as_str).unwrap_or(item.answer.trim());
            if value.is_empty() {
                return Err(AGENT_ANSWER_REQUIRED);
            }
            label_of(&question.options, value).ok_or(AGENT_ANSWER_INVALID)
        }
        KIND_MULTI => {
            let labels: Vec<String> = item
                .values
                .iter()
                .map(|value| label_of(&question.options, value).ok_or(AGENT_ANSWER_INVALID))
                .collect::<Result<_, ErrorCode>>()?;
            if labels.is_empty() {
                return Err(AGENT_ANSWER_REQUIRED);
            }
            Ok(labels.join(", "))
        }
        _ => {
            let text = item.answer.trim();
            if text.is_empty() {
                return Err(AGENT_ANSWER_REQUIRED);
            }
            if text.chars().count() > limit {
                return Err(AGENT_ANSWER_INVALID);
            }
            Ok(text.to_string())
        }
    }
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AgentQuestionView {
    pub id: String,
    pub field_path: Option<String>,
    pub prompt: String,
    pub status: String,
    pub answer: Option<String>,
    pub input_kind: String,
    pub unit: Option<String>,
    pub options: Vec<crate::questions::AgentQuestionOption>,
    pub created_at: DateTime<Utc>,
    pub answered_at: Option<DateTime<Utc>>,
}
