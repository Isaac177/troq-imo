use super::kind::MediaKind;

pub fn audit_action(kind: MediaKind, event: &str) -> &'static str {
    match (kind, event) {
        (MediaKind::Property, "media_added") => "property.media_added",
        (MediaKind::Property, "media_updated") => "property.media_updated",
        (MediaKind::Property, _) => "property.media_removed",
        (MediaKind::Template, "media_added") => "accommodation_template.media_added",
        (MediaKind::Template, "media_updated") => "accommodation_template.media_updated",
        (MediaKind::Template, _) => "accommodation_template.media_removed",
    }
}
