mod attach;
mod attach_property;
mod inherited;
mod moderation;
mod context;
mod description_length;
mod definitions;
pub(crate) mod photos;
mod read;
mod write;

use kernel::auth::Actor;
use kernel::kernel::Kernel;
use serde_json::{json, Value};

use crate::types::TaskRow;

pub use definitions::definitions;

pub struct ToolContext<'a> {
    pub kernel: &'a Kernel,
    pub actor: &'a Actor,
    pub task: &'a TaskRow,
    pub client: &'a reqwest::Client,
}

pub enum Ending {
    Finish(String),
    Ask(Vec<crate::questions::AskedQuestion>),
}

pub struct ToolOutcome {
    pub output: Value,
    pub record: Option<(String, String)>,
    pub ending: Option<Ending>,
}

impl ToolOutcome {
    pub fn data(output: Value) -> Self {
        Self { output, record: None, ending: None }
    }

    pub fn record(output: Value, record_type: &str, record_id: &str) -> Self {
        Self { output, record: Some((record_type.to_string(), record_id.to_string())), ending: None }
    }
}

pub async fn dispatch(ctx: &ToolContext<'_>, name: &str, arguments: &Value) -> Result<ToolOutcome, String> {
    match name {
        "get_creation_context" => read::creation_context(ctx).await,
        "find_properties" => read::find_properties(ctx, arguments).await,
        "get_property" => read::get_property(ctx, arguments).await,
        "get_property_posts" => read::get_property_posts(ctx, arguments).await,
        "get_property_type_catalog" => read::property_type_catalog(ctx).await,
        "get_post_readiness" => read::post_readiness(ctx, arguments).await,
        "get_moderation_feedback" => moderation::feedback(ctx, arguments).await,
        "analyze_photos" => photos::analyze(ctx, arguments).await,
        "attach_photos" => attach::attach_photos(ctx, arguments).await,
        "create_property_draft" => write::create_property(ctx, arguments).await,
        "create_post_draft" => write::create_post(ctx, arguments).await,
        "update_post_draft" => write::update_post(ctx, arguments).await,
        "submit_post" => write::submit_post(ctx, arguments).await,
        "ask_owner" => {
            let questions = crate::questions::parse_ask(arguments).map_err(str::to_string)?;
            Ok(ToolOutcome { output: json!({ "asked": questions.len() }), record: None, ending: Some(Ending::Ask(questions)) })
        }
        "finish" => {
            let summary = text(arguments, "summary").ok_or("AGENT_TOOL_ARGUMENTS_INVALID")?;
            Ok(ToolOutcome { output: json!({ "finished": true }), record: None, ending: Some(Ending::Finish(summary)) })
        }
        _ => Err("AGENT_TOOL_UNKNOWN".to_string()),
    }
}

pub fn text(arguments: &Value, key: &str) -> Option<String> {
    arguments.get(key).and_then(Value::as_str).map(str::trim).filter(|value| !value.is_empty()).map(str::to_string)
}

pub fn number(arguments: &Value, key: &str) -> Option<i64> {
    arguments.get(key).and_then(Value::as_i64)
}
