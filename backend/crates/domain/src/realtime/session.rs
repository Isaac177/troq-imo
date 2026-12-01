use std::collections::HashSet;

use axum::extract::ws::{Message, WebSocket};
use futures::stream::SplitSink;
use futures::{SinkExt, StreamExt};
use kernel::auth::Actor;
use kernel::kernel::Kernel;
use tokio::sync::broadcast::error::RecvError;

use super::protocol::{ClientMessage, ServerMessage};
use super::rooms;

type Sink = SplitSink<WebSocket, Message>;

async fn send(sink: &mut Sink, message: &ServerMessage<'_>) -> bool {
    match serde_json::to_string(message) {
        Ok(text) => sink.send(Message::Text(text)).await.is_ok(),
        Err(_) => true,
    }
}

async fn handle(kernel: &Kernel, actor: &Actor, joined: &mut HashSet<String>, sink: &mut Sink, text: &str) -> bool {
    match serde_json::from_str::<ClientMessage>(text) {
        Ok(ClientMessage::Join { room }) => {
            if rooms::may_join(kernel, actor, &room).await {
                joined.insert(room.clone());
                send(sink, &ServerMessage::Joined { room: &room }).await
            } else {
                send(sink, &ServerMessage::Denied { room: &room }).await
            }
        }
        Ok(ClientMessage::Leave { room }) => {
            joined.remove(&room);
            send(sink, &ServerMessage::Left { room: &room }).await
        }
        Ok(ClientMessage::Ping) => send(sink, &ServerMessage::Pong).await,
        Err(_) => true,
    }
}

pub async fn run(kernel: Kernel, actor: Actor, socket: WebSocket) {
    let (mut sink, mut stream) = socket.split();
    let mut events = kernel.hub.subscribe();
    let personal = rooms::personal(&actor);
    let mut joined: HashSet<String> = HashSet::from([personal.clone()]);
    if !send(&mut sink, &ServerMessage::Ready { rooms: vec![personal] }).await {
        return;
    }
    loop {
        tokio::select! {
            frame = events.recv() => match frame {
                Ok(frame) => {
                    let Some(room) = frame.rooms.iter().find(|room| joined.contains(*room)) else { continue };
                    if !send(&mut sink, &ServerMessage::Event { room, event: &frame.event, data: &frame.data }).await {
                        break;
                    }
                }
                Err(RecvError::Lagged(_)) => {
                    if !send(&mut sink, &ServerMessage::Resync).await {
                        break;
                    }
                }
                Err(RecvError::Closed) => break,
            },
            incoming = stream.next() => match incoming {
                Some(Ok(Message::Text(text))) => {
                    if !handle(&kernel, &actor, &mut joined, &mut sink, &text).await {
                        break;
                    }
                }
                Some(Ok(Message::Close(_))) | Some(Err(_)) | None => break,
                Some(Ok(_)) => {}
            },
        }
    }
}
