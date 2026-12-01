use chrono::Datelike;
use handlebars::Handlebars;
use serde_json::json;

const TEMPLATE: &str = include_str!("../templates/emails/notification.html");

pub struct NotificationMail<'a> {
    pub brand: &'a str,
    pub logo_url: &'a str,
    pub title_fr: &'a str,
    pub title_en: &'a str,
    pub body_fr: &'a str,
    pub body_en: &'a str,
    pub action_url: Option<&'a str>,
}

impl NotificationMail<'_> {
    pub fn subject(&self) -> String {
        format!("{} / {}", self.title_fr, self.title_en)
    }

    pub fn text(&self) -> String {
        let link = self.action_url.map(|url| format!("\n\n{url}")).unwrap_or_default();
        format!("{}\n\n{}{}", self.body_fr, self.body_en, link)
    }

    pub fn html(&self) -> String {
        let data = json!({
            "brand": self.brand,
            "logoUrl": self.logo_url,
            "titleFr": self.title_fr,
            "titleEn": self.title_en,
            "bodyFr": self.body_fr,
            "bodyEn": self.body_en,
            "actionUrl": self.action_url,
            "openFr": "Ouvrir",
            "openEn": "Open",
            "footerFr": "Ce message est automatique, merci de ne pas y répondre.",
            "footerEn": "This is an automated message, please do not reply.",
            "year": chrono::Utc::now().year(),
        });
        Handlebars::new().render_template(TEMPLATE, &data).unwrap_or_else(|_| self.text())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn mail() -> NotificationMail<'static> {
        NotificationMail {
            brand: "Mungini",
            logo_url: "https://app.example/brand/mungini-logo.png",
            title_fr: "Réservation acceptée",
            title_en: "Reservation accepted",
            body_fr: "Votre séjour <b>a été</b> accepté.",
            body_en: "Your stay was accepted.",
            action_url: Some("https://app.example/trips?reservation=r1&x=1"),
        }
    }

    #[test]
    fn subject_is_bilingual_and_text_has_both_bodies_and_the_link() {
        assert_eq!(mail().subject(), "Réservation acceptée / Reservation accepted");
        let text = mail().text();
        assert!(text.contains("Your stay was accepted."));
        assert!(text.contains("https://app.example/trips"));
    }

    #[test]
    fn html_escapes_content_shows_the_logo_and_links_the_action() {
        let html = mail().html();
        assert!(html.contains("&lt;b&gt;"));
        assert!(html.contains("reservation=r1&amp;x=1"));
        assert!(html.contains("mungini-logo.png"));
        assert!(html.contains("Ouvrir / Open"));
    }

    #[test]
    fn html_omits_the_button_without_an_action() {
        let mut plain = mail();
        plain.action_url = None;
        assert!(!plain.html().contains("Ouvrir / Open"));
    }
}
