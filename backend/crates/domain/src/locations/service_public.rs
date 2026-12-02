use kernel::error::Result;
use kernel::City;
use sqlx::PgPool;

use super::language::pick;
use super::region_queries;
use super::resolve::{active_city, resolve_region};
use super::types::{BoundsView, PublicCityView, PublicRegionQuery, PublicRegionView, RegionRecord};
use super::validators;

pub fn cities(language: &str) -> Vec<PublicCityView> {
    City::all()
        .into_iter()
        .map(|city| PublicCityView {
            code: city.code().to_string(),
            name: pick(language, city.name(), city.name_fr()).to_string(),
            name_en: city.name().to_string(),
            name_fr: city.name_fr().to_string(),
            country_code: city.country_code().to_string(),
            timezone: city.timezone().to_string(),
            default_language: city.default_language().to_string(),
            center_lat: city.center().map(|center| center.0),
            center_lon: city.center().map(|center| center.1),
            bounds: city.bounds().map(|bounds| BoundsView {
                south: bounds.south,
                west: bounds.west,
                north: bounds.north,
                east: bounds.east,
            }),
        })
        .collect()
}

pub async fn regions(pool: &PgPool, query: &PublicRegionQuery, language: &str) -> Result<Vec<PublicRegionView>> {
    let city = active_city(query.city.as_deref())?;
    let level = validators::optional_level(query.level.as_deref())?;
    let parent = match query.parent.as_deref().map(str::trim).filter(|value| !value.is_empty()) {
        Some(parent_id) => Some(resolve_region(pool, city, parent_id).await?.id),
        None => None,
    };
    let rows = region_queries::list_public(pool, city.code(), parent.as_deref(), level).await?;
    Ok(rows.into_iter().map(|row| public_view(row, language)).collect())
}

fn public_view(row: RegionRecord, language: &str) -> PublicRegionView {
    PublicRegionView {
        name: pick(language, &row.name_en, &row.name_fr).to_string(),
        id: row.id,
        city_code: row.city_code,
        parent_id: row.parent_id,
        level: row.level,
        slug: row.slug,
        name_en: row.name_en,
        name_fr: row.name_fr,
        position: row.position,
        centroid_lat: row.centroid_lat,
        centroid_lon: row.centroid_lon,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn city_list_names_follow_the_language() {
        let french = cities("fr");
        let goma = french.iter().find(|city| city.code == "GOMA").unwrap();
        assert_eq!(goma.name, goma.name_fr);
        assert!(!french.is_empty());
    }

    #[test]
    fn region_names_follow_the_language() {
        let row = RegionRecord {
            id: "region-goma-lakeshore".into(),
            city_code: "GOMA".into(),
            parent_id: None,
            level: "NEIGHBORHOOD".into(),
            slug: "lakeshore".into(),
            name_en: "Lakeshore".into(),
            name_fr: "Bord du lac".into(),
            position: 1,
            active: true,
            centroid_lat: None,
            centroid_lon: None,
            aliases: vec![],
        };
        assert_eq!(public_view(row, "fr").name, "Bord du lac");
    }
}
