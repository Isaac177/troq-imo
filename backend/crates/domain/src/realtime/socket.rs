use axum::extract::ws::WebSocketUpgrade;
use axum::extract::State;
use axum::response::Response;
use kernel::auth::Actor;
use kernel::kernel::KernelState;

use super::session;

pub async fn connect<S>(State(state): State<S>, actor: Actor, upgrade: WebSocketUpgrade) -> Response
where
    S: KernelState + Clone + Send + Sync + 'static,
{
    let kernel = state.kernel().clone();
    upgrade.on_upgrade(move |socket| session::run(kernel, actor, socket))
}
