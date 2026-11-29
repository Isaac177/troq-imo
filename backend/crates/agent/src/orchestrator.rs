use kernel::auth::{Actor, CityAccess, CurrentUser};
use kernel::city::City;
use kernel::ids::UserId;
use kernel::kernel::Kernel;
use serde_json::{json, Value};

use crate::config::AgentConfig;
use crate::messages::{ACCESS_LOST, OUTPUT_INVALID, STEP_LIMIT, TASK_BUDGET};
use crate::prompt;
use crate::provider;
use crate::queries;
use crate::service::role_from_code;
use crate::tools::{self, Ending, ToolContext};
use crate::types::{CANCELLED, FAILED, NEEDS_INFORMATION, TaskRow};

async fn rebuild_actor(kernel: &Kernel, task: &TaskRow) -> Result<Actor, &'static str> {
    let user_id = UserId::new(task.user_id.clone());
    let access = kernel.directory.access_for(&user_id).await.map_err(|_| ACCESS_LOST)?;
    if !access.is_member_of(&task.owner_id) {
        return Err(ACCESS_LOST);
    }
    let city = City::from_code(&task.city_id).map_err(|_| ACCESS_LOST)?;
    Ok(Actor {
        user: CurrentUser {
            user_id,
            role: role_from_code(&task.user_role),
            issued_at: 0,
            auth_city: None,
            city_access_mode: None,
        },
        city,
        request_id: format!("agent-{}", task.id),
        city_access: CityAccess::Full,
        access,
    })
}

async fn load_messages(kernel: &Kernel, task: &TaskRow) -> kernel::Result<Vec<Value>> {
    let pool = kernel.db.pool();
    let mut stored = queries::messages(pool, &task.id).await?;
    if stored.is_empty() {
        let mut tx = pool.begin().await?;
        let first = json!({ "role": "user", "content": prompt::first_message(task) });
        queries::append_message(&mut tx, &task.id, "user", &first).await?;
        tx.commit().await?;
        stored.push(first);
    }
    let mut messages = vec![json!({ "role": "system", "content": prompt::system_prompt(task) })];
    messages.extend(stored);
    Ok(messages)
}

async fn persist(kernel: &Kernel, task_id: &str, role: &str, message: &Value) -> kernel::Result<()> {
    let mut tx = kernel.db.pool().begin().await?;
    queries::append_message(&mut tx, task_id, role, message).await?;
    tx.commit().await?;
    Ok(())
}

async fn cancelled(kernel: &Kernel, task_id: &str) -> bool {
    matches!(queries::status_of(kernel.db.pool(), task_id).await, Ok(Some(status)) if status == CANCELLED)
}

pub async fn run_task(kernel: &Kernel, client: &reqwest::Client, config: &AgentConfig, task: TaskRow) {
    let pool = kernel.db.pool();
    let outcome = drive(kernel, client, config, &task).await;
    let result = match outcome {
        Ok(()) => Ok(()),
        Err(code) => queries::finish(pool, &task.id, FAILED, None, Some(code)).await,
    };
    if let Err(error) = result {
        tracing::error!(task = %task.id, error = %error, "agent task could not be closed");
    }
}

async fn drive(kernel: &Kernel, client: &reqwest::Client, config: &AgentConfig, task: &TaskRow) -> Result<(), &'static str> {
    let pool = kernel.db.pool();
    let mut messages = load_messages(kernel, task).await.map_err(|_| OUTPUT_INVALID)?;
    let definitions = tools::definitions();
    let mut position = task.step_count;
    for _ in 0..config.max_steps {
        if cancelled(kernel, &task.id).await {
            return Ok(());
        }
        let completion = crate::credits::metered(pool, task, || provider::complete(client, config, &messages, &definitions)).await?;
        if crate::budget::task_tokens(pool, &task.id).await.map_err(|_| OUTPUT_INVALID)? >= config.task_tokens {
            return Err(TASK_BUDGET);
        }
        let assistant = completion.assistant_message();
        persist(kernel, &task.id, "assistant", &assistant).await.map_err(|_| OUTPUT_INVALID)?;
        messages.push(assistant);
        if completion.tool_calls.is_empty() {
            let summary = completion.content.unwrap_or_default();
            let status = queries::end_status(pool, &task.id).await.map_err(|_| OUTPUT_INVALID)?;
            return queries::finish(pool, &task.id, status, Some(summary.as_str()), None).await.map_err(|_| OUTPUT_INVALID);
        }
        for call in &completion.tool_calls {
            let actor = rebuild_actor(kernel, task).await?;
            let arguments: Value = serde_json::from_str(&call.arguments).unwrap_or(Value::Null);
            position += 1;
            let ctx = ToolContext { kernel, actor: &actor, task, client };
            let result = if arguments.is_object() { tools::dispatch(&ctx, &call.name, &arguments).await } else { Err("AGENT_TOOL_ARGUMENTS_INVALID".to_string()) };
            let (content, ending) = match result {
                Ok(outcome) => {
                    let record = outcome.record.as_ref().map(|(kind, id)| (kind.as_str(), id.as_str()));
                    queries::record_step(pool, &task.id, position, &call.name, &arguments, Some(&outcome.output), None, record).await.map_err(|_| OUTPUT_INVALID)?;
                    (outcome.output, outcome.ending)
                }
                Err(failure) => {
                    let (code, detail) = failure.split_once(':').map_or((failure.as_str(), ""), |(code, detail)| (code, detail));
                    queries::record_step(pool, &task.id, position, &call.name, &arguments, None, Some(code), None).await.map_err(|_| OUTPUT_INVALID)?;
                    (json!({ "error": code, "detail": detail }), None)
                }
            };
            let reply = json!({ "role": "tool", "tool_call_id": call.id, "content": content.to_string() });
            persist(kernel, &task.id, "tool", &reply).await.map_err(|_| OUTPUT_INVALID)?;
            messages.push(reply);
            match ending {
                Some(Ending::Finish(summary)) => {
                    let status = queries::end_status(pool, &task.id).await.map_err(|_| OUTPUT_INVALID)?;
                    return queries::finish(pool, &task.id, status, Some(summary.as_str()), None).await.map_err(|_| OUTPUT_INVALID);
                }
                Some(Ending::Ask { prompt, field }) => {
                    queries::add_question(pool, &task.id, field.as_deref(), &prompt).await.map_err(|_| OUTPUT_INVALID)?;
                    return queries::finish(pool, &task.id, NEEDS_INFORMATION, None, None).await.map_err(|_| OUTPUT_INVALID);
                }
                None => {}
            }
        }
    }
    Err(STEP_LIMIT)
}

pub async fn run_due(kernel: &Kernel, batch: i64) -> kernel::Result<usize> {
    let config = AgentConfig::from_env();
    if !config.configured() {
        return Ok(0);
    }
    let pool = kernel.db.pool();
    queries::requeue_stale(pool, 15).await?;
    let tasks = queries::claim(pool, batch).await?;
    let count = tasks.len();
    let client = reqwest::Client::new();
    for task in tasks {
        run_task(kernel, &client, &config, task).await;
    }
    Ok(count)
}
