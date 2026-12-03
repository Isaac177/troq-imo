use kernel::error::{Error, Result};
use serde_json::json;

use crate::catalog::messages::{
    CATEGORY_LISTING_TYPE_NOT_ALLOWED, CATEGORY_PHOTOS_OUT_OF_RANGE, CATEGORY_PRICE_MODEL_NOT_ALLOWED,
    CATEGORY_PRICE_PERIOD_NOT_ALLOWED, CATEGORY_SELLER_TYPE_NOT_ALLOWED, PRICE_RANGE_INVALID, PRICE_REQUIRED,
};
use crate::catalog::schema::CategoryRules;

#[derive(Debug, Clone, Copy)]
pub struct ListingRuleInput<'a> {
    pub listing_type: &'a str,
    pub price_model: &'a str,
    pub price_period: Option<&'a str>,
    pub photo_count: i32,
    pub seller_type: &'a str,
    pub publishing: bool,
}

pub fn check_listing(rules: &CategoryRules, input: &ListingRuleInput) -> Result<()> {
    if !rules.listing_types.iter().any(|allowed| allowed == input.listing_type) {
        return Err(Error::bad_request(CATEGORY_LISTING_TYPE_NOT_ALLOWED)
            .with_params(json!({ "listingType": input.listing_type, "allowed": rules.listing_types })));
    }
    if !rules.price_models.iter().any(|allowed| allowed == input.price_model) {
        return Err(Error::bad_request(CATEGORY_PRICE_MODEL_NOT_ALLOWED)
            .with_params(json!({ "priceModel": input.price_model, "allowed": rules.price_models })));
    }
    if let Some(period) = input.price_period {
        if !rules.price_periods.iter().any(|allowed| allowed == period) {
            return Err(Error::bad_request(CATEGORY_PRICE_PERIOD_NOT_ALLOWED)
                .with_params(json!({ "pricePeriod": period, "allowed": rules.price_periods })));
        }
    }
    let below_minimum = input.publishing && input.photo_count < rules.photos_min;
    if below_minimum || input.photo_count > rules.photos_max {
        return Err(Error::bad_request(CATEGORY_PHOTOS_OUT_OF_RANGE).with_params(json!({
            "count": input.photo_count, "min": rules.photos_min, "max": rules.photos_max
        })));
    }
    if !rules.seller_types.iter().any(|allowed| allowed == input.seller_type) {
        return Err(Error::bad_request(CATEGORY_SELLER_TYPE_NOT_ALLOWED)
            .with_params(json!({ "sellerType": input.seller_type, "allowed": rules.seller_types })));
    }
    Ok(())
}

pub fn check_price(price_model: &str, price_cdf: Option<i64>, price_max_cdf: Option<i64>) -> Result<()> {
    let invalid = |field: &str| Error::bad_request(PRICE_RANGE_INVALID).with_params(json!({ "field": field }));
    let required = |field: &str| Error::bad_request(PRICE_REQUIRED).with_params(json!({ "field": field }));
    if price_cdf.is_some_and(|amount| amount < 0) {
        return Err(invalid("priceCdf"));
    }
    if price_max_cdf.is_some_and(|amount| amount < 0) {
        return Err(invalid("priceMaxCdf"));
    }
    match price_model {
        "NEGOTIABLE" => {
            if price_max_cdf.is_some() {
                return Err(invalid("priceMaxCdf"));
            }
        }
        "FIXED" | "FROM" => {
            if price_cdf.is_none() {
                return Err(required("priceCdf"));
            }
            if price_max_cdf.is_some() {
                return Err(invalid("priceMaxCdf"));
            }
        }
        "RANGE" => {
            let (Some(low), Some(high)) = (price_cdf, price_max_cdf) else {
                return Err(required(if price_cdf.is_none() { "priceCdf" } else { "priceMaxCdf" }));
            };
            if low > high {
                return Err(invalid("priceMaxCdf"));
            }
        }
        _ => {
            if price_cdf.is_some_and(|amount| amount != 0) {
                return Err(invalid("priceCdf"));
            }
            if price_max_cdf.is_some() {
                return Err(invalid("priceMaxCdf"));
            }
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn rules() -> CategoryRules {
        CategoryRules {
            listing_types: vec!["SELL".into(), "WANTED".into()],
            price_models: vec!["FIXED".into(), "NEGOTIABLE".into()],
            price_periods: vec!["ONE_TIME".into()],
            expiry_days: 45,
            photos_min: 2,
            photos_max: 5,
            moderation_level: "STANDARD".into(),
            contact_mode: "REVEAL".into(),
            seller_types: vec!["INDIVIDUAL".into()],
            allows_wanted: true,
            vertical_modules: vec![],
        }
    }

    fn input<'a>() -> ListingRuleInput<'a> {
        ListingRuleInput {
            listing_type: "SELL",
            price_model: "FIXED",
            price_period: Some("ONE_TIME"),
            photo_count: 3,
            seller_type: "INDIVIDUAL",
            publishing: true,
        }
    }

    fn code(result: Result<()>) -> &'static str {
        result.unwrap_err().code().as_str()
    }

    #[test]
    fn a_listing_inside_the_rules_passes() {
        assert!(check_listing(&rules(), &input()).is_ok());
    }

    #[test]
    fn each_closed_list_is_enforced_with_its_own_code() {
        let mut bad = input();
        bad.listing_type = "HIRE";
        assert_eq!(code(check_listing(&rules(), &bad)), "CATEGORY_LISTING_TYPE_NOT_ALLOWED");
        let mut bad = input();
        bad.price_model = "FROM";
        assert_eq!(code(check_listing(&rules(), &bad)), "CATEGORY_PRICE_MODEL_NOT_ALLOWED");
        let mut bad = input();
        bad.price_period = Some("MONTH");
        assert_eq!(code(check_listing(&rules(), &bad)), "CATEGORY_PRICE_PERIOD_NOT_ALLOWED");
        let mut bad = input();
        bad.seller_type = "BUSINESS";
        assert_eq!(code(check_listing(&rules(), &bad)), "CATEGORY_SELLER_TYPE_NOT_ALLOWED");
    }

    #[test]
    fn photo_minimum_applies_only_when_publishing_and_maximum_always() {
        let mut few = input();
        few.photo_count = 1;
        assert_eq!(code(check_listing(&rules(), &few)), "CATEGORY_PHOTOS_OUT_OF_RANGE");
        few.publishing = false;
        assert!(check_listing(&rules(), &few).is_ok());
        let mut many = input();
        many.photo_count = 6;
        many.publishing = false;
        assert_eq!(code(check_listing(&rules(), &many)), "CATEGORY_PHOTOS_OUT_OF_RANGE");
    }

    #[test]
    fn a_missing_period_is_accepted() {
        let mut open = input();
        open.price_period = None;
        assert!(check_listing(&rules(), &open).is_ok());
    }

    #[test]
    fn priced_models_need_an_amount() {
        assert!(check_price("FIXED", Some(1000), None).is_ok());
        assert!(check_price("NEGOTIABLE", None, None).is_ok());
        assert_eq!(code(check_price("FROM", None, None)), "PRICE_REQUIRED");
        assert_eq!(code(check_price("FROM", Some(-1), None)), "PRICE_RANGE_INVALID");
        assert_eq!(code(check_price("FIXED", Some(10), Some(20))), "PRICE_RANGE_INVALID");
    }

    #[test]
    fn range_needs_both_ends_in_order() {
        assert!(check_price("RANGE", Some(10), Some(20)).is_ok());
        assert!(check_price("RANGE", Some(10), Some(10)).is_ok());
        assert_eq!(code(check_price("RANGE", Some(30), Some(20))), "PRICE_RANGE_INVALID");
        assert_eq!(code(check_price("RANGE", Some(30), None)), "PRICE_REQUIRED");
        assert_eq!(code(check_price("RANGE", None, Some(30))), "PRICE_REQUIRED");
    }

    #[test]
    fn unpriced_models_carry_no_amount() {
        assert!(check_price("ON_REQUEST", None, None).is_ok());
        assert!(check_price("FREE", Some(0), None).is_ok());
        assert_eq!(code(check_price("EXCHANGE", Some(500), None)), "PRICE_RANGE_INVALID");
        assert_eq!(code(check_price("ON_REQUEST", None, Some(5))), "PRICE_RANGE_INVALID");
    }
}
