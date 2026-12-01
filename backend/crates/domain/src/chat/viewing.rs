use kernel::auth::Actor;
use kernel::kernel::Kernel;

use super::access;
use super::queries;

pub async fn can_view(kernel: &Kernel, actor: &Actor, conversation_id: &str) -> bool {
    let mut viewers = vec![access::guest(actor)];
    for owner_id in actor.owner_ids() {
        if let Ok(viewer) = access::owner(actor, Some(owner_id.as_str())) {
            viewers.push(viewer);
        }
    }
    if let Ok(viewer) = access::staff(actor) {
        viewers.push(viewer);
    }
    for viewer in &viewers {
        if let Ok(Some(_)) = queries::get(kernel.db.pool(), viewer, conversation_id).await {
            return true;
        }
    }
    false
}
