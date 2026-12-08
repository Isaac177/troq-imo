fn guest(entity_type: &str, id: &str) -> String {
    match entity_type {
        "reservation" | "stay" if id.is_empty() => "/trips".to_string(),
        "reservation" | "stay" => format!("/trips/{id}"),
        "offer" => format!("/offers/{id}"),
        "chat" => format!("/messages?conversation={id}"),
        "application" => format!("/applications/{id}"),
        _ => "/notifications".to_string(),
    }
}

fn owner(entity_type: &str, id: &str) -> String {
    match entity_type {
        "reservation" => format!("/reservations?reservation={id}"),
        "property" => format!("/properties/{id}"),
        "offer" => format!("/posts/{id}"),
        "chat" => format!("/messages?conversation={id}"),
        "plan_payment" | "plan_subscription" => "/plan".to_string(),
        "case" => format!("/cases?case={id}"),
        "task" => format!("/tasks?task={id}"),
        "application" => format!("/applications?application={id}"),
        "owner" => "/team".to_string(),
        _ => "/".to_string(),
    }
}

fn admin(entity_type: &str, id: &str) -> String {
    match entity_type {
        "property" | "revision" => format!("/properties/{id}"),
        "case" => "/cases".to_string(),
        "reservation" => "/reservations".to_string(),
        "owner" => "/owners".to_string(),
        "offer" => format!("/posts/{id}"),
        "chat" => format!("/messages?conversation={id}"),
        "offer_report" => "/post-reports".to_string(),
        "plan_payment" => "/plan-payments".to_string(),
        _ => "/notifications".to_string(),
    }
}

pub fn deep_link(audience: &str, entity_type: Option<&str>, entity_id: Option<&str>) -> String {
    let entity_type = entity_type.unwrap_or_default();
    let id = entity_id.unwrap_or_default();
    match audience {
        "admin" => admin(entity_type, id),
        "owner" => owner(entity_type, id),
        _ => guest(entity_type, id),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn guest_reservation_links_to_the_trip_page() {
        assert_eq!(deep_link("guest", Some("reservation"), Some("r1")), "/trips/r1");
        assert_eq!(deep_link("guest", Some("reservation"), None), "/trips");
    }

    #[test]
    fn guest_offer_links_to_the_offer_page() {
        assert_eq!(deep_link("guest", Some("offer"), Some("o1")), "/offers/o1");
    }

    #[test]
    fn owner_links_by_entity() {
        assert_eq!(deep_link("owner", Some("property"), Some("p1")), "/properties/p1");
        assert_eq!(deep_link("owner", Some("offer"), Some("o1")), "/posts/o1");
        assert_eq!(deep_link("owner", Some("case"), Some("c1")), "/cases?case=c1");
        assert_eq!(deep_link("owner", None, None), "/");
    }

    #[test]
    fn admin_property_events_go_to_the_property() {
        assert_eq!(deep_link("admin", Some("revision"), Some("p1")), "/properties/p1");
    }

    #[test]
    fn admin_offer_events_go_to_the_post() {
        assert_eq!(deep_link("admin", Some("offer"), Some("o1")), "/posts/o1");
    }

    #[test]
    fn admin_offer_reports_go_to_the_report_queue() {
        assert_eq!(deep_link("admin", Some("offer_report"), Some("r1")), "/post-reports");
    }
}
