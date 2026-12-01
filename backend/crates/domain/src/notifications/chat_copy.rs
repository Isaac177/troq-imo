use super::copy::{tpl, Template};

pub static CHAT_TEMPLATES: &[Template] = &[
    tpl(
        "chat.message.user",
        "New message",
        "{senderName} wrote to you: {preview}",
        "Nouveau message",
        "{senderName} vous a écrit : {preview}",
    ),
    tpl(
        "chat.message.owner",
        "New message",
        "{senderName} wrote to your business: {preview}",
        "Nouveau message",
        "{senderName} a écrit à votre activité : {preview}",
    ),
    tpl(
        "chat.message.staff",
        "New support message",
        "{senderName} wrote to support: {preview}",
        "Nouveau message au support",
        "{senderName} a écrit au support : {preview}",
    ),
];
