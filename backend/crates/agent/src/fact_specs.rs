use domain::catalog::schema::EffectiveSchema;
use domain::catalog::vocab::ValueType;

pub const PRICE: &str = "price";
pub const PRICE_MAX: &str = "price_max";
pub const REGION: &str = "region";

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum FactKind {
    Numeric,
    Choice,
    Boolean,
    Text,
    Date,
}

#[derive(Debug, Clone, PartialEq)]
pub struct PhotoPolicy {
    pub auto_accept: Option<f64>,
}

#[derive(Debug, Clone, PartialEq)]
pub struct FactSpec {
    pub key: String,
    pub kind: FactKind,
    pub photo: Option<PhotoPolicy>,
    pub sensitive: bool,
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct PhotoRow {
    pub attribute_key: String,
    pub auto_accept_confidence: Option<f32>,
}

impl FactSpec {
    pub fn owner_only(key: &str, kind: FactKind) -> Self {
        Self { key: key.to_string(), kind, photo: None, sensitive: false }
    }
}

pub fn kind_of(value_type: ValueType) -> FactKind {
    match value_type {
        ValueType::Integer
        | ValueType::Decimal
        | ValueType::Year
        | ValueType::MoneyCdf
        | ValueType::RangeInteger
        | ValueType::RangeMoneyCdf => FactKind::Numeric,
        ValueType::Choice | ValueType::MultiChoice => FactKind::Choice,
        ValueType::Boolean => FactKind::Boolean,
        ValueType::Date => FactKind::Date,
        ValueType::Text | ValueType::LongText | ValueType::Phone | ValueType::Url => FactKind::Text,
    }
}

pub fn core_facts() -> Vec<FactSpec> {
    vec![
        FactSpec::owner_only(PRICE, FactKind::Numeric),
        FactSpec::owner_only(PRICE_MAX, FactKind::Numeric),
        FactSpec::owner_only(REGION, FactKind::Text),
    ]
}

pub fn from_schema(schema: &EffectiveSchema, photo_rows: &[PhotoRow]) -> Vec<FactSpec> {
    let mut specs = core_facts();
    for attribute in schema.attributes.iter().filter(|attribute| attribute.fact) {
        let photo = photo_rows
            .iter()
            .find(|row| row.attribute_key == attribute.key)
            .filter(|_| !attribute.sensitive)
            .map(|row| PhotoPolicy { auto_accept: row.auto_accept_confidence.map(f64::from) });
        specs.push(FactSpec { key: attribute.key.clone(), kind: kind_of(attribute.value_type), photo, sensitive: attribute.sensitive });
    }
    specs
}

pub fn mask(value: &str) -> String {
    let chars: Vec<char> = value.chars().collect();
    if chars.len() <= 4 {
        return "****".to_string();
    }
    let tail: String = chars[chars.len() - 4..].iter().collect();
    format!("****{tail}")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn value_types_map_to_fact_kinds() {
        assert_eq!(kind_of(ValueType::Year), FactKind::Numeric);
        assert_eq!(kind_of(ValueType::RangeMoneyCdf), FactKind::Numeric);
        assert_eq!(kind_of(ValueType::MultiChoice), FactKind::Choice);
        assert_eq!(kind_of(ValueType::Phone), FactKind::Text);
        assert_eq!(kind_of(ValueType::Boolean), FactKind::Boolean);
    }

    #[test]
    fn core_facts_are_owner_only() {
        let facts = core_facts();
        assert_eq!(facts.iter().map(|fact| fact.key.as_str()).collect::<Vec<_>>(), vec![PRICE, PRICE_MAX, REGION]);
        assert!(facts.iter().all(|fact| fact.photo.is_none() && !fact.sensitive));
    }

    #[test]
    fn masking_keeps_only_the_last_four_characters() {
        assert_eq!(mask("356789012345678"), "****5678");
        assert_eq!(mask("1234"), "****");
    }
}
