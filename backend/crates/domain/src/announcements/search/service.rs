use kernel::city::City;
use kernel::error::Result;
use kernel::kernel::Kernel;

use super::query;
use super::tokens::SearchTerms;
use super::types::{OfferSuggestions, SuggestNeighborhood, SuggestOffer, SuggestType};

pub async fn suggest(kernel: &Kernel, city: City, raw: Option<String>) -> Result<OfferSuggestions> {
    let Some(terms) = SearchTerms::parse(raw.as_deref()) else {
        return Ok(OfferSuggestions { offers: Vec::new(), neighborhoods: Vec::new(), property_types: Vec::new() });
    };
    let pool = kernel.db.pool();
    let (offers, neighborhoods, property_types) = futures::try_join!(
        query::offers(pool, city, &terms),
        query::neighborhoods(pool, city, &terms),
        query::property_types(pool, city, &terms)
    )?;
    Ok(OfferSuggestions {
        offers: offers
            .into_iter()
            .map(|(id, title_en, title_fr, neighborhood)| SuggestOffer { id, title_en, title_fr, neighborhood })
            .collect(),
        neighborhoods: neighborhoods.into_iter().map(|(value, count)| SuggestNeighborhood { value, count }).collect(),
        property_types: property_types
            .into_iter()
            .map(|(code, name_en, name_fr, count)| SuggestType { code, name_en, name_fr, count })
            .collect(),
    })
}
