mod numbers;
#[cfg(test)]
mod tests;
mod value;
mod violation;

use serde_json::{Map, Value};

use crate::catalog::schema::EffectiveSchema;
use crate::catalog::vocab::Required;

pub use violation::{into_result, Violation};

pub fn validate_attributes(schema: &EffectiveSchema, attributes: &Map<String, Value>, publishing: bool) -> Vec<Violation> {
    let mut violations = Vec::new();
    let mut unknown: Vec<&String> = attributes.keys().filter(|key| schema.attribute(key).is_none()).collect();
    unknown.sort();
    violations.extend(unknown.into_iter().map(|key| Violation::unknown(key)));
    for spec in &schema.attributes {
        let present = attributes.get(&spec.key).filter(|item| !value::is_blank(item));
        let Some(current) = present else {
            if is_required(spec.required, publishing) && !parent_missing(spec.depends_on_key.as_deref(), attributes) {
                violations.push(Violation::required(&spec.key));
            }
            continue;
        };
        if let Some(violation) = value::check(spec, current, &schema.option_index, attributes) {
            violations.push(violation);
        }
    }
    violations
}

fn is_required(required: Required, publishing: bool) -> bool {
    match required {
        Required::Always => true,
        Required::OnPublish => publishing,
        Required::Never => false,
    }
}

fn parent_missing(depends_on: Option<&str>, attributes: &Map<String, Value>) -> bool {
    depends_on.is_some_and(|key| attributes.get(key).map_or(true, value::is_blank))
}
