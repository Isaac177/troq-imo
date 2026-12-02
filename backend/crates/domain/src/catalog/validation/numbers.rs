use serde_json::Value;

use super::violation::Violation;
use crate::catalog::schema::AttributeSpec;

pub const YEAR_MIN: f64 = 1900.0;
pub const YEAR_MAX: f64 = 2100.0;

pub fn as_integer(value: &Value) -> Option<i64> {
    if let Some(integer) = value.as_i64() {
        return Some(integer);
    }
    let float = value.as_f64()?;
    (float.is_finite() && float.fract() == 0.0 && float.abs() < 9.0e15).then_some(float as i64)
}

pub fn as_decimal(value: &Value) -> Option<f64> {
    value.as_f64().filter(|number| number.is_finite())
}

pub fn bounds(spec: &AttributeSpec, number: f64, default_min: Option<f64>, default_max: Option<f64>) -> Option<Violation> {
    if let Some(min) = spec.min.or(default_min).filter(|min| number < *min) {
        return Some(Violation::out_of_range(&spec.key, "min", Some(min)));
    }
    if let Some(max) = spec.max.or(default_max).filter(|max| number > *max) {
        return Some(Violation::out_of_range(&spec.key, "max", Some(max)));
    }
    None
}

pub fn step(spec: &AttributeSpec, number: f64) -> Option<Violation> {
    let step = spec.step?;
    let quotient = (number - spec.min.unwrap_or(0.0)) / step;
    ((quotient - quotient.round()).abs() > 1e-6).then(|| Violation::out_of_range(&spec.key, "step", Some(step)))
}
