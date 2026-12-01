use kernel::auth::Actor;
use kernel::kernel::Kernel;
use kernel::permissions::names::CHAT_SUPPORT;

use crate::chat;

pub const STAFF: &str = "staff";
const OWNER: &str = "owner:";
const CONVERSATION: &str = "conversation:";

pub fn personal(actor: &Actor) -> String {
    format!("user:{}", actor.user_id().as_str())
}

pub async fn may_join(kernel: &Kernel, actor: &Actor, room: &str) -> bool {
    if room == STAFF {
        return actor.require_platform(CHAT_SUPPORT).is_ok();
    }
    if let Some(owner_id) = room.strip_prefix(OWNER) {
        return actor.access.is_member_of(owner_id);
    }
    if let Some(conversation_id) = room.strip_prefix(CONVERSATION) {
        return chat::can_view(kernel, actor, conversation_id).await;
    }
    false
}
