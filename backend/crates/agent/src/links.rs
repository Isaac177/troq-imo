use crate::types::{AgentLinkView, AgentStepView};

pub fn route_for(record_type: &str, record_id: &str) -> Option<String> {
    match record_type {
        "property" => Some(format!("/properties/{record_id}")),
        "offer" => Some(format!("/posts/{record_id}")),
        _ => None,
    }
}

pub fn from_steps(steps: &[AgentStepView]) -> Vec<AgentLinkView> {
    let mut links: Vec<AgentLinkView> = Vec::new();
    for step in steps {
        let (Some(record_type), Some(record_id)) = (step.record_type.as_deref(), step.record_id.as_deref()) else { continue };
        if links.iter().any(|link| link.record_type == record_type && link.record_id == record_id) {
            continue;
        }
        if let Some(route) = route_for(record_type, record_id) {
            links.push(AgentLinkView { record_type: record_type.to_string(), record_id: record_id.to_string(), route });
        }
    }
    links
}

#[cfg(test)]
mod tests {
    use super::*;
    use chrono::Utc;

    fn step(record_type: &str, record_id: &str) -> AgentStepView {
        AgentStepView {
            position: 1,
            tool: "create_listing_draft".into(),
            status: "OK".into(),
            error_code: None,
            record_type: Some(record_type.into()),
            record_id: Some(record_id.into()),
            created_at: Utc::now(),
        }
    }

    #[test]
    fn links_are_unique_and_routed() {
        let links = from_steps(&[step("offer", "o1"), step("offer", "o1"), step("property", "p1"), step("other", "x")]);
        assert_eq!(links.len(), 2);
        assert_eq!(links[0].route, "/posts/o1");
        assert_eq!(links[1].route, "/properties/p1");
    }
}
