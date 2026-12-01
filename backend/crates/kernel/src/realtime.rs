use std::sync::Arc;
use std::time::Duration;

use serde::{Deserialize, Serialize};
use serde_json::Value;
use sqlx::postgres::PgListener;
use sqlx::PgPool;
use tokio::sync::broadcast;

pub const CHANNEL: &str = "realtime";
const BUFFER: usize = 1024;
const RETRY: Duration = Duration::from_secs(3);

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Frame {
    pub rooms: Vec<String>,
    pub event: String,
    #[serde(default)]
    pub data: Value,
}

#[derive(Clone)]
pub struct Hub {
    sender: broadcast::Sender<Arc<Frame>>,
}

impl Default for Hub {
    fn default() -> Self {
        Self::new()
    }
}

impl Hub {
    pub fn new() -> Self {
        let (sender, _) = broadcast::channel(BUFFER);
        Self { sender }
    }

    pub fn subscribe(&self) -> broadcast::Receiver<Arc<Frame>> {
        self.sender.subscribe()
    }

    pub fn deliver(&self, frame: Frame) {
        let _ = self.sender.send(Arc::new(frame));
    }
}

pub async fn publish(pool: &PgPool, frame: &Frame) -> crate::Result<()> {
    let payload = serde_json::to_string(frame).unwrap_or_default();
    sqlx::query("SELECT pg_notify($1, $2)").bind(CHANNEL).bind(payload).execute(pool).await?;
    Ok(())
}

pub async fn listen(pool: PgPool, hub: Hub) {
    loop {
        match PgListener::connect_with(&pool).await {
            Ok(mut listener) => {
                if let Err(error) = listener.listen(CHANNEL).await {
                    tracing::warn!(%error, "realtime listen failed");
                } else {
                    relay(&mut listener, &hub).await;
                }
            }
            Err(error) => tracing::warn!(%error, "realtime connect failed"),
        }
        tokio::time::sleep(RETRY).await;
    }
}

async fn relay(listener: &mut PgListener, hub: &Hub) {
    loop {
        match listener.recv().await {
            Ok(notification) => match serde_json::from_str::<Frame>(notification.payload()) {
                Ok(frame) => hub.deliver(frame),
                Err(error) => tracing::warn!(%error, "realtime payload ignored"),
            },
            Err(error) => {
                tracing::warn!(%error, "realtime listener lost");
                return;
            }
        }
    }
}
