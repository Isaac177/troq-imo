pub const CDF: &str = "CDF";
pub const USD: &str = "USD";
pub const RATE_SCALE: i64 = 10_000;
const MINOR_PER_MAJOR: i128 = 100;

pub fn scaled(cdf_per_unit: f64) -> Option<i64> {
    let value = (cdf_per_unit * RATE_SCALE as f64).round();
    if value.is_finite() && value >= 1.0 && value <= (1_000_000.0 * RATE_SCALE as f64) { Some(value as i64) } else { None }
}

pub fn unscaled(rate_scaled: i64) -> f64 {
    rate_scaled as f64 / RATE_SCALE as f64
}

pub fn minor_for_cdf(cdf: i64, rate_scaled: i64) -> i64 {
    let numerator = i128::from(cdf) * MINOR_PER_MAJOR * i128::from(RATE_SCALE);
    let divisor = i128::from(rate_scaled);
    let cents = (numerator + divisor - 1) / divisor;
    ((cents + MINOR_PER_MAJOR - 1) / MINOR_PER_MAJOR * MINOR_PER_MAJOR) as i64
}

pub fn cdf_for_minor(minor: i64, rate_scaled: i64) -> i64 {
    (i128::from(minor) * i128::from(rate_scaled) / (MINOR_PER_MAJOR * i128::from(RATE_SCALE))) as i64
}

pub fn major(currency: &str, minor: i64) -> f64 {
    if currency == CDF { minor as f64 } else { minor as f64 / MINOR_PER_MAJOR as f64 }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn cdf_converts_up_to_the_next_whole_unit() {
        let rate = scaled(2800.0).unwrap();
        assert_eq!(minor_for_cdf(28_000, rate), 1_000);
        assert_eq!(minor_for_cdf(28_001, rate), 1_100);
        assert_eq!(minor_for_cdf(1, rate), 100);
    }

    #[test]
    fn cents_convert_down_to_whole_francs() {
        let rate = scaled(2800.5).unwrap();
        assert_eq!(cdf_for_minor(1_000, rate), 28_005);
        assert_eq!(cdf_for_minor(1, rate), 28);
    }

    #[test]
    fn rates_must_be_positive_and_bounded() {
        assert!(scaled(0.0).is_none());
        assert!(scaled(-1.0).is_none());
        assert!(scaled(f64::NAN).is_none());
        assert!(scaled(2_000_000.0).is_none());
        assert_eq!(unscaled(scaled(2812.3456).unwrap()), 2812.3456);
    }

    #[test]
    fn major_units_follow_the_currency() {
        assert_eq!(major("CDF", 5000), 5000.0);
        assert_eq!(major("USD", 525), 5.25);
    }
}
