use kernel::auth::Actor;
use kernel::error::Result;
use kernel::kernel::Kernel;

use crate::chat::access;
use crate::chat::service;
use crate::chat::types::StartConversation;

pub async fn open_candidate_thread(kernel: &Kernel, actor: &Actor, listing_id: &str, first_message: Option<&str>) -> Result<String> {
    let viewer = access::guest(actor);
    let input = StartConversation {
        kind: "POST".to_string(),
        subject_id: Some(listing_id.to_string()),
        user_id: None,
        owner_id: None,
        body: first_message.map(str::to_string),
    };
    Ok(service::start(kernel, actor, &viewer, input).await?.id)
}

pub async fn employer_send(kernel: &Kernel, actor: &Actor, owner_id: &str, conversation_id: &str, body: &str) -> Result<()> {
    let viewer = access::owner(actor, Some(owner_id))?;
    service::send(kernel, &viewer, conversation_id, body, None).await?;
    Ok(())
}
