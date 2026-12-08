use kernel::{City, Kernel, Result};
use serde_json::Value;

use super::channels::email::{self, Attachment};
use super::channels::whatsapp;
use super::config::NotificationsConfig;
use super::contacts::ContactDirectory;
use super::deliveries::Delivery;
use super::deliver_notice::action_url;
use super::documents::{self, DocumentKind, Locale};
use super::links::deep_link;
use super::prefs::{self, Medium};

fn contact<'a>(snapshot: &'a Value, field: &str) -> Option<&'a str> {
    snapshot
        .get("guest")
        .and_then(|guest| guest.get(field))
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|value| !value.is_empty())
}

fn failure(error: impl std::fmt::Display) -> kernel::Error {
    kernel::Error::internal(error.to_string())
}

async fn whatsapp_consented(contacts: Option<&dyn ContactDirectory>, snapshot: &Value) -> Result<bool> {
    let Some(user_id) = snapshot.get("guestUserId").and_then(Value::as_str) else {
        return Ok(true);
    };
    let Some(directory) = contacts else {
        return Ok(false);
    };
    let ids = [user_id.to_string()];
    Ok(directory
        .contacts(&ids)
        .await?
        .into_iter()
        .any(|entry| entry.user_id == user_id && entry.whatsapp_notifications))
}

pub async fn run(kernel: &Kernel, config: &NotificationsConfig, contacts: Option<&dyn ContactDirectory>, delivery: &Delivery) -> Result<&'static str> {
    let kind = delivery
        .payload
        .get("document")
        .and_then(Value::as_str)
        .and_then(DocumentKind::parse)
        .ok_or_else(|| failure("document delivery without a known kind"))?;
    let snapshot = delivery.payload.get("snapshot").cloned().unwrap_or(Value::Null);
    let locale = Locale::parse(snapshot.get("language").and_then(Value::as_str));
    let city = City::from_code(&delivery.city)?;
    let mut email_address = contact(&snapshot, "contactEmail").filter(|value| whatsapp::has_deliverable_email(value)).map(str::to_owned);
    let mut phone_number = contact(&snapshot, "contactPhone").filter(|value| whatsapp::has_phone(value)).map(str::to_owned);
    if email_address.is_none() && phone_number.is_none() {
        if let (Some(directory), Some(user_id)) = (contacts, snapshot.get("guestUserId").and_then(Value::as_str)) {
            let ids = [user_id.to_string()];
            if let Some(found) = directory.contacts(&ids).await?.into_iter().find(|entry| entry.user_id == user_id) {
                email_address = whatsapp::has_deliverable_email(&found.email).then_some(found.email);
                phone_number = whatsapp::has_phone(&found.phone).then_some(found.phone);
            }
        }
    }
    if email_address.is_none() && phone_number.is_none() {
        return Ok("no contact");
    }
    let Some(issued) = documents::issue(kernel, config, kind, city, &snapshot, locale, &delivery.id).await? else {
        return Ok("already issued or not applicable");
    };
    let email_allowed = match snapshot.get("guestUserId").and_then(Value::as_str) {
        Some(user_id) => prefs::allows(kernel.db.pool(), user_id, kind.event_key(), Medium::Email).await?,
        None => true,
    };
    if let (Some(to), true) = (email_address.as_deref(), email_allowed) {
        let attachment = Attachment {
            filename: issued.generated.file_name.clone(),
            content: issued.generated.bytes.clone(),
            content_type: Some("application/pdf".to_string()),
        };
        email::send(config, to, &issued.subject, &issued.body, None, &[attachment]).await.map_err(failure)?;
        return Ok("emailed");
    }
    if let Some(phone) = phone_number.as_deref() {
        if !whatsapp_consented(contacts, &snapshot).await? {
            return Ok("no consent");
        }
        let reservation_id = snapshot.get("reservationId").and_then(Value::as_str);
        let link = action_url(config, "guest", &deep_link("guest", Some("reservation"), reservation_id));
        let text = whatsapp::compact(&config.product_name, &issued.subject, "", link.as_deref());
        whatsapp::send_message(config, phone, &text).await.map_err(failure)?;
        return Ok("whatsapp");
    }
    Ok(if email_address.is_some() { "no consent" } else { "no contact" })
}
