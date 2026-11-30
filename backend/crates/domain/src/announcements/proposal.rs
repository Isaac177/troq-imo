use kernel::error::Result;

use super::owner_view::OfferOwnerRow;
use super::validators;

#[derive(Debug, Default, Clone)]
pub struct OfferPatch {
    pub title_en: Option<String>,
    pub title_fr: Option<String>,
    pub description_en: Option<String>,
    pub description_fr: Option<String>,
    pub price: Option<String>,
    pub price_on_request: Option<bool>,
    pub area_sqm: Option<f64>,
    pub plot_area_sqm: Option<f64>,
    pub bedrooms: Option<i16>,
    pub bathrooms: Option<i16>,
    pub rooms: Option<i16>,
    pub document_type: Option<String>,
    pub clear_fields: Vec<String>,
}

#[derive(Debug, Clone)]
pub struct OfferContent {
    pub title_en: String,
    pub title_fr: String,
    pub description_en: String,
    pub description_fr: String,
    pub price_cdf: Option<i64>,
    pub price_on_request: bool,
    pub area_sqm: Option<f64>,
    pub plot_area_sqm: Option<f64>,
    pub bedrooms: Option<i16>,
    pub bathrooms: Option<i16>,
    pub rooms: Option<i16>,
    pub document_type: Option<String>,
}

impl OfferContent {
    pub fn from_row(row: &OfferOwnerRow) -> Self {
        Self {
            title_en: row.title_en.clone(),
            title_fr: row.title_fr.clone(),
            description_en: row.description_en.clone(),
            description_fr: row.description_fr.clone(),
            price_cdf: row.price_cdf,
            price_on_request: row.price_on_request,
            area_sqm: row.area_sqm,
            plot_area_sqm: row.plot_area_sqm,
            bedrooms: row.bedrooms,
            bathrooms: row.bathrooms,
            rooms: row.rooms,
            document_type: row.document_type.clone(),
        }
    }
}

fn cleared(fields: &[String], field: &str) -> bool {
    fields.iter().any(|item| item == field)
}

pub fn apply(current: OfferContent, patch: OfferPatch) -> Result<OfferContent> {
    validators::title(
        "titleEn",
        patch.title_en.as_deref().unwrap_or(&current.title_en),
        false,
    )
    .map(|_| ())?;
    validators::title(
        "titleFr",
        patch.title_fr.as_deref().unwrap_or(&current.title_fr),
        false,
    )
    .map(|_| ())?;
    validators::description(
        "descriptionEn",
        patch
            .description_en
            .as_deref()
            .unwrap_or(&current.description_en),
    )
    .map(|_| ())?;
    validators::description(
        "descriptionFr",
        patch
            .description_fr
            .as_deref()
            .unwrap_or(&current.description_fr),
    )
    .map(|_| ())?;
    validators::measure("areaSqm", patch.area_sqm)?;
    validators::measure("plotAreaSqm", patch.plot_area_sqm)?;
    validators::count("bedrooms", patch.bedrooms)?;
    validators::count("bathrooms", patch.bathrooms)?;
    validators::count("rooms", patch.rooms)?;
    let document_type = validators::document_type(patch.document_type.as_deref())?;
    super::clear_fields::validate(&patch.clear_fields)?;
    let price_on_request = patch.price_on_request.unwrap_or_else(|| {
        if patch.price.is_some() {
            false
        } else {
            current.price_on_request
        }
    });
    let price_cdf = if price_on_request {
        None
    } else {
        match patch.price {
            Some(value) => Some(validators::price(&value)?),
            None => current.price_cdf.or(Some(0)),
        }
    };
    Ok(OfferContent {
        title_en: patch.title_en.unwrap_or(current.title_en),
        title_fr: patch.title_fr.unwrap_or(current.title_fr),
        description_en: patch.description_en.unwrap_or(current.description_en),
        description_fr: patch.description_fr.unwrap_or(current.description_fr),
        price_cdf,
        price_on_request,
        area_sqm: if cleared(&patch.clear_fields, "areaSqm") {
            None
        } else {
            patch.area_sqm.or(current.area_sqm)
        },
        plot_area_sqm: if cleared(&patch.clear_fields, "plotAreaSqm") {
            None
        } else {
            patch.plot_area_sqm.or(current.plot_area_sqm)
        },
        bedrooms: if cleared(&patch.clear_fields, "bedrooms") {
            None
        } else {
            patch.bedrooms.or(current.bedrooms)
        },
        bathrooms: if cleared(&patch.clear_fields, "bathrooms") {
            None
        } else {
            patch.bathrooms.or(current.bathrooms)
        },
        rooms: if cleared(&patch.clear_fields, "rooms") {
            None
        } else {
            patch.rooms.or(current.rooms)
        },
        document_type: if cleared(&patch.clear_fields, "documentType") {
            None
        } else {
            document_type.or(current.document_type)
        },
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn content() -> OfferContent {
        OfferContent {
            title_en: "House".into(),
            title_fr: "Maison".into(),
            description_en: "A house".into(),
            description_fr: "Une maison".into(),
            price_cdf: Some(1000),
            price_on_request: false,
            area_sqm: Some(50.0),
            plot_area_sqm: None,
            bedrooms: Some(2),
            bathrooms: None,
            rooms: None,
            document_type: Some("LEASE".into()),
        }
    }

    #[test]
    fn price_on_request_clears_the_price() {
        let next = apply(
            content(),
            OfferPatch {
                price_on_request: Some(true),
                price: Some("5000".into()),
                ..OfferPatch::default()
            },
        )
        .unwrap();
        assert!(next.price_on_request);
        assert_eq!(next.price_cdf, None);
    }

    #[test]
    fn price_off_request_keeps_a_price() {
        let mut start = content();
        start.price_on_request = true;
        start.price_cdf = None;
        let next = apply(
            start,
            OfferPatch {
                price_on_request: Some(false),
                price: Some("7000".into()),
                ..OfferPatch::default()
            },
        )
        .unwrap();
        assert!(!next.price_on_request);
        assert_eq!(next.price_cdf, Some(7000));
    }

    #[test]
    fn clearing_a_field_keeps_other_fields() {
        let next = apply(
            content(),
            OfferPatch {
                clear_fields: vec!["bedrooms".into()],
                ..OfferPatch::default()
            },
        )
        .unwrap();
        assert_eq!(next.bedrooms, None);
        assert_eq!(next.area_sqm, Some(50.0));
    }
}
