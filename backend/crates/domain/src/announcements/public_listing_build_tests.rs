use super::owner_view::TranslationView;
use super::public_listing_build::{pick_text, public_location};

fn translation(locale: &str, title: &str) -> TranslationView {
    TranslationView {
        locale: locale.to_string(),
        title: title.to_string(),
        description: format!("{title} description"),
        origin: "SELLER".to_string(),
    }
}

#[test]
fn requested_language_wins_when_present() {
    let items = vec![translation("fr", "Villa"), translation("en", "House")];
    let picked = pick_text(&items, Some("fr"), "en", ("", ""));
    assert_eq!(picked.title, "House");
    assert_eq!(picked.language, "en");
    assert_eq!(picked.translated_from.as_deref(), Some("fr"));
}

#[test]
fn source_language_is_the_fallback() {
    let items = vec![translation("fr", "Villa")];
    let picked = pick_text(&items, Some("fr"), "sw", ("", ""));
    assert_eq!(picked.title, "Villa");
    assert_eq!(picked.translated_from, None);
}

#[test]
fn mirror_text_is_used_without_translations() {
    let picked = pick_text(&[], Some("fr"), "en", ("Titre", "Texte"));
    assert_eq!(picked.title, "Titre");
    assert_eq!(picked.language, "fr");
}

#[test]
fn location_precision_controls_what_is_exposed() {
    assert!(public_location(Some(-1.67), Some(29.22), Some("HIDDEN")).is_none());
    assert!(public_location(None, Some(29.22), None).is_none());
    let exact = public_location(Some(-1.678912), Some(29.221234), Some("EXACT")).unwrap();
    assert_eq!(exact.lat, -1.678912);
    let rough = public_location(Some(-1.678912), Some(29.221234), None).unwrap();
    assert_eq!(rough.lat, -1.679);
    assert_eq!(rough.lon, 29.221);
}
