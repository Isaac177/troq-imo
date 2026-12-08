use kernel::{Error, Kernel, Result};
use serde_json::Value;
use sqlx::PgPool;

use super::channels::email_html::NotificationMail;
use super::channels::{email, push, whatsapp};
use super::prefs::{self, Medium};
use super::config::NotificationsConfig;
use super::contacts::ContactDirectory;
use super::deliveries::Delivery;
use super::render::pick;

fn text<'a>(payload: &'a Value, key: &str) -> &'a str {
    payload.get(key).and_then(Value::as_str).unwrap_or_default()
}

fn failure(error: impl std::fmt::Display) -> Error {
    Error::internal(error.to_string())
}

pub fn action_url(config: &NotificationsConfig, audience: &str, deep_link: &str) -> Option<String> {
    if !deep_link.starts_with('/') || deep_link.starts_with("//") {
        return None;
    }
    config.public_base(audience).map(|base| format!("{base}{deep_link}"))
}

pub async fn still_wanted(pool: &PgPool, delivery: &Delivery, medium: Medium) -> Result<bool> {
    let (Some(user_id), Some(notification_id)) = (delivery.user_id.as_deref(), delivery.notification_id.as_deref()) else {
        return Ok(true);
    };
    let event_key = sqlx::query_scalar::<_, Option<String>>("SELECT event_key FROM notifications WHERE id = $1")
        .bind(notification_id)
        .fetch_optional(pool)
        .await?
        .flatten();
    match event_key {
        Some(key) => prefs::allows(pool, user_id, &key, medium).await,
        None => Ok(false),
    }
}

pub async fn run_push(kernel: &Kernel, config: &NotificationsConfig, delivery: &Delivery, language: &str) -> Result<()> {
    let (Some(user_id), Some(notification_id)) = (delivery.user_id.as_deref(), delivery.notification_id.as_deref()) else {
        return Ok(());
    };
    let payload = &delivery.payload;
    let event_key = sqlx::query_scalar::<_, Option<String>>("SELECT event_key FROM notifications WHERE id = $1")
        .bind(notification_id)
        .fetch_optional(kernel.db.pool())
        .await?
        .flatten();
    let message = push::PushMessage {
        notification_id,
        user_id,
        title: pick(language, text(payload, "titleEn"), text(payload, "titleFr")),
        body: pick(language, text(payload, "bodyEn"), text(payload, "bodyFr")),
        event_key: event_key.as_deref(),
        deep_link: Some(text(payload, "deepLink")).filter(|value| !value.is_empty()),
        audience: text(payload, "audience"),
    };
    push::deliver(kernel.db.pool(), config, &message).await?;
    Ok(())
}

pub async fn run_email(
    config: &NotificationsConfig,
    delivery: &Delivery,
    directory: &dyn ContactDirectory,
) -> Result<&'static str> {
    let Some(user_id) = delivery.user_id.clone() else {
        return Ok("no user");
    };
    let Some(contact) = directory
        .contacts(std::slice::from_ref(&user_id))
        .await?
        .into_iter()
        .find(|found| found.user_id == user_id)
    else {
        return Ok("no contact");
    };
    let payload = &delivery.payload;
    let url = action_url(config, text(payload, "audience"), text(payload, "deepLink"));
    if !whatsapp::has_deliverable_email(&contact.email) {
        return Ok("no email address");
    }
    let logo = config.logo_url();
    let mail = NotificationMail {
        brand: &config.product_name,
        logo_url: &logo,
        title_fr: text(payload, "titleFr"),
        title_en: text(payload, "titleEn"),
        body_fr: text(payload, "bodyFr"),
        body_en: text(payload, "bodyEn"),
        action_url: url.as_deref(),
    };
    email::send(config, &contact.email, &mail.subject(), &mail.text(), Some(&mail.html()), &[]).await.map_err(failure)?;
    Ok("emailed")
}

pub async fn run_whatsapp(
    config: &NotificationsConfig,
    delivery: &Delivery,
    contacts: Option<&dyn ContactDirectory>,
) -> Result<&'static str> {
    let Some(user_id) = delivery.user_id.clone() else {
        return Ok("no user");
    };
    let Some(directory) = contacts else {
        return Ok("no contact directory");
    };
    let Some(contact) = directory
        .contacts(std::slice::from_ref(&user_id))
        .await?
        .into_iter()
        .find(|found| found.user_id == user_id)
    else {
        return Ok("no contact");
    };
    if !contact.whatsapp_notifications {
        return Ok("no consent");
    }
    if !whatsapp::has_phone(&contact.phone) {
        return Ok("no contact");
    }
    let payload = &delivery.payload;
    let language = contact.language.as_str();
    let title = pick(language, text(payload, "titleEn"), text(payload, "titleFr"));
    let body = pick(language, text(payload, "bodyEn"), text(payload, "bodyFr"));
    let link = action_url(config, text(payload, "audience"), text(payload, "deepLink"));
    let message = whatsapp::compact(&config.product_name, title, body, link.as_deref());
    whatsapp::send_message(config, &contact.phone, &message).await.map_err(failure)?;
    Ok("whatsapp")
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::notifications::contacts::Contact;

    struct EmptyDirectory;

    impl ContactDirectory for EmptyDirectory {
        fn contacts<'a>(&'a self, _user_ids: &'a [String]) -> futures::future::BoxFuture<'a, Result<Vec<Contact>>> {
            Box::pin(async { Ok(Vec::new()) })
        }
    }

    struct FixedDirectory(Contact);

    impl ContactDirectory for FixedDirectory {
        fn contacts<'a>(&'a self, _user_ids: &'a [String]) -> futures::future::BoxFuture<'a, Result<Vec<Contact>>> {
            let contact = self.0.clone();
            Box::pin(async move { Ok(vec![contact]) })
        }
    }

    fn whatsapp_delivery() -> Delivery {
        Delivery {
            id: "seed-delivery-whatsapp".into(),
            city: "GOMA".into(),
            channel: "WHATSAPP".into(),
            user_id: Some("seed-user".into()),
            notification_id: None,
            payload: serde_json::json!({}),
            attempts: 0,
        }
    }

    fn whatsapp_contact(phone: &str, enabled: bool) -> Contact {
        Contact {
            user_id: "seed-user".into(),
            email: String::new(),
            phone: phone.into(),
            language: "en".into(),
            whatsapp_notifications: enabled,
        }
    }

    #[tokio::test]
    async fn opted_out_users_get_no_whatsapp() {
        let directory = FixedDirectory(whatsapp_contact("+243800000101", false));
        let outcome = run_whatsapp(&NotificationsConfig::from_env(), &whatsapp_delivery(), Some(&directory)).await.unwrap();
        assert_eq!(outcome, "no consent");
    }

    #[tokio::test]
    async fn users_without_a_phone_get_no_whatsapp() {
        let directory = FixedDirectory(whatsapp_contact("", true));
        let outcome = run_whatsapp(&NotificationsConfig::from_env(), &whatsapp_delivery(), Some(&directory)).await.unwrap();
        assert_eq!(outcome, "no contact");
    }

    #[tokio::test]
    async fn whatsapp_needs_a_contact_directory() {
        let outcome = run_whatsapp(&NotificationsConfig::from_env(), &whatsapp_delivery(), None).await.unwrap();
        assert_eq!(outcome, "no contact directory");
    }

    #[tokio::test]
    async fn missing_identity_contact_is_reported_for_retry() {
        let delivery = Delivery {
            id: "seed-delivery".into(),
            city: "GOMA".into(),
            channel: "EMAIL".into(),
            user_id: Some("seed-user".into()),
            notification_id: None,
            payload: serde_json::json!({}),
            attempts: 0,
        };
        assert_eq!(run_email(&NotificationsConfig::from_env(), &delivery, &EmptyDirectory).await.unwrap(), "no contact");
    }

    #[test]
    fn action_url_joins_the_base_and_rejects_foreign_links() {
        let mut config = NotificationsConfig::from_env();
        config.owner_base_url = "https://owner.example/".into();
        assert_eq!(
            action_url(&config, "owner", "/reservations?reservation=r1").as_deref(),
            Some("https://owner.example/reservations?reservation=r1")
        );
        assert!(action_url(&config, "owner", "").is_none());
        assert!(action_url(&config, "owner", "//evil.example").is_none());
    }
}
