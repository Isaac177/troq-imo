use serde::{Deserialize, Serialize};
use serde_json::Value;

#[derive(Debug, Deserialize)]
#[serde(tag = "type", rename_all = "lowercase")]
pub enum ClientMessage {
    Join { room: String },
    Leave { room: String },
    Ping,
}

#[derive(Debug, Serialize)]
#[serde(tag = "type", rename_all = "lowercase")]
pub enum ServerMessage<'a> {
    Ready { rooms: Vec<String> },
    Joined { room: &'a str },
    Left { room: &'a str },
    Denied { room: &'a str },
    Event { room: &'a str, event: &'a str, data: &'a Value },
    Resync,
    Pong,
}
