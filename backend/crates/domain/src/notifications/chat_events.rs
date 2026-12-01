use kernel::permissions::names::CHAT_SUPPORT;
use serde_json::Value;

use super::catalog as events;
use super::event_data::{preview, text};
use super::notice::Notice;

const STAFF_PERMISSIONS: &[&str] = &[CHAT_SUPPORT];

fn base(notice: Notice, data: &Value) -> Notice {
    notice
        .param("senderName", text(data, "senderName"))
        .param("preview", preview(text(data, "body")))
        .entity("chat", text(data, "conversationId"))
        .dedupe(format!("chat.message:{}", text(data, "conversationId")))
}

fn to_user(data: &Value, key: &'static str, recipient: &str) -> Vec<Notice> {
    if recipient.is_empty() {
        return Vec::new();
    }
    vec![base(Notice::user(key, recipient), data)]
}

fn to_staff(data: &Value) -> Vec<Notice> {
    vec![base(Notice::platform_team_for(events::CHAT_MESSAGE_STAFF, STAFF_PERMISSIONS), data)]
}

pub fn chat_notices(event: &str, data: &Value) -> Vec<Notice> {
    if event != "chat.message_sent" {
        return Vec::new();
    }
    let has_owner = !text(data, "ownerId").is_empty();
    let has_user = !text(data, "userId").is_empty();
    let shared = has_owner && has_user;
    match text(data, "senderSide") {
        "USER" if shared => to_user(data, events::CHAT_MESSAGE_OWNER, text(data, "ownerUserId")),
        "OWNER" if shared => to_user(data, events::CHAT_MESSAGE_USER, text(data, "userId")),
        "USER" | "OWNER" => to_staff(data),
        "STAFF" if has_user => to_user(data, events::CHAT_MESSAGE_USER, text(data, "userId")),
        "STAFF" => to_user(data, events::CHAT_MESSAGE_OWNER, text(data, "ownerUserId")),
        _ => Vec::new(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn buyer_messages_reach_the_owner_and_owner_replies_reach_the_buyer() {
        let data = json!({ "conversationId": "c1", "ownerId": "o1", "ownerUserId": "u-owner", "userId": "u-buyer", "senderSide": "USER", "body": "hello" });
        assert_eq!(chat_notices("chat.message_sent", &data).len(), 1);
        let reply = json!({ "conversationId": "c1", "ownerId": "o1", "ownerUserId": "u-owner", "userId": "u-buyer", "senderSide": "OWNER", "body": "hi" });
        assert_eq!(chat_notices("chat.message_sent", &reply)[0].event, events::CHAT_MESSAGE_USER);
    }

    #[test]
    fn support_threads_notify_staff_and_staff_replies_reach_the_other_side() {
        let from_user = json!({ "conversationId": "c2", "userId": "u1", "senderSide": "USER", "body": "help" });
        assert_eq!(chat_notices("chat.message_sent", &from_user)[0].event, events::CHAT_MESSAGE_STAFF);
        let from_staff = json!({ "conversationId": "c2", "ownerId": "o1", "ownerUserId": "u-owner", "senderSide": "STAFF", "body": "done" });
        assert_eq!(chat_notices("chat.message_sent", &from_staff)[0].event, events::CHAT_MESSAGE_OWNER);
        assert!(chat_notices("chat.other", &from_staff).is_empty());
    }
}
