use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::LOCATIONS_WRITE;
use kernel::City;
use serde_json::json;
use sqlx::PgPool;

use super::city_queries;
use super::messages::{CITY_CODE_TAKEN, CITY_FIELD_INVALID, CITY_LAST_ACTIVE, CITY_NOT_FOUND};
use super::region_queries;
use super::types::{AdminCityQuery, AdminCityView, CityRecord, CreateCityInput, RegionRecord, UpdateCityInput};
use super::validators;
use kernel::ids::new_id;

fn is_loaded(record: &CityRecord) -> bool {
    City::every().into_iter().any(|city| {
        city.code() == record.code
            && city.is_active() == record.active
            && city.timezone() == record.timezone
            && city.name() == record.name_en
            && city.name_fr() == record.name_fr
    })
}

fn view(record: &CityRecord) -> AdminCityView {
    record.admin_view(is_loaded(record))
}

pub async fn list(pool: &PgPool, actor: &Actor, query: &AdminCityQuery, page: PageRequest) -> Result<Page<AdminCityView>> {
    actor.require_platform(LOCATIONS_WRITE)?;
    let pattern = city_queries::search_pattern(query.q.as_deref());
    let (rows, total) = city_queries::list(pool, pattern.as_deref(), query.active, page).await?;
    Ok(Page::new(rows.iter().map(view).collect(), total, page))
}

pub async fn get(pool: &PgPool, actor: &Actor, code: &str) -> Result<AdminCityView> {
    actor.require_platform(LOCATIONS_WRITE)?;
    let record = city_queries::find(pool, &code.trim().to_ascii_uppercase())
        .await?
        .ok_or_else(|| Error::not_found(CITY_NOT_FOUND))?;
    Ok(view(&record))
}

pub async fn create(kernel: &Kernel, actor: &Actor, input: CreateCityInput) -> Result<AdminCityView> {
    actor.require_platform(LOCATIONS_WRITE)?;
    actor.ensure_writable()?;
    let center = validators::coordinates(CITY_FIELD_INVALID, input.center_lat, input.center_lon)?;
    let bounds = validators::bounds(input.bounds)?;
    let record = CityRecord {
        code: validators::city_code(&input.code)?,
        country_code: validators::country_code(&input.country_code)?,
        name_en: validators::name(CITY_FIELD_INVALID, "nameEn", &input.name_en)?,
        name_fr: validators::name(CITY_FIELD_INVALID, "nameFr", &input.name_fr)?,
        timezone: validators::timezone(&input.timezone)?,
        default_language: validators::language(input.default_language.as_deref().unwrap_or("fr"))?,
        active: input.active.unwrap_or(true),
        launched_at: None,
        center_lat: center.map(|value| value.0),
        center_lon: center.map(|value| value.1),
        bounds_south: bounds.map(|value| value.south),
        bounds_west: bounds.map(|value| value.west),
        bounds_north: bounds.map(|value| value.north),
        bounds_east: bounds.map(|value| value.east),
        position: input.position.unwrap_or(0),
    };
    let mut tx = kernel.db.pool().begin().await?;
    city_queries::insert(&mut tx, &record, CITY_CODE_TAKEN).await?;
    region_queries::insert(&mut tx, &root_region(&record), super::messages::REGION_SLUG_TAKEN).await?;
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: "city.create",
            resource_type: "city",
            resource_id: &record.code,
            reason: None,
            change: json!({ "code": record.code, "timezone": record.timezone, "active": record.active }),
        },
    )
    .await?;
    tx.commit().await?;
    let stored = city_queries::find(kernel.db.pool(), &record.code)
        .await?
        .ok_or_else(|| Error::not_found(CITY_NOT_FOUND))?;
    Ok(view(&stored))
}

fn root_region(city: &CityRecord) -> RegionRecord {
    let slug = city.code.to_ascii_lowercase();
    RegionRecord {
        id: new_id("region"),
        city_code: city.code.clone(),
        parent_id: None,
        level: validators::LEVEL_CITY.to_string(),
        slug,
        name_en: city.name_en.clone(),
        name_fr: city.name_fr.clone(),
        position: 0,
        active: true,
        centroid_lat: city.center_lat,
        centroid_lon: city.center_lon,
        aliases: Vec::new(),
    }
}

pub async fn update(kernel: &Kernel, actor: &Actor, code: &str, input: UpdateCityInput) -> Result<AdminCityView> {
    actor.require_platform(LOCATIONS_WRITE)?;
    actor.ensure_writable()?;
    let mut tx = kernel.db.pool().begin().await?;
    let mut record = city_queries::lock(&mut tx, &code.trim().to_ascii_uppercase())
        .await?
        .ok_or_else(|| Error::not_found(CITY_NOT_FOUND))?;
    let was_active = record.active;
    let before = json!({ "nameEn": record.name_en, "nameFr": record.name_fr, "timezone": record.timezone, "active": record.active });
    apply(&mut record, input)?;
    if !record.active && was_active && city_queries::count_active(&mut tx).await? <= 1 {
        return Err(Error::conflict(CITY_LAST_ACTIVE));
    }
    city_queries::save(&mut tx, &record).await?;
    region_queries::sync_city_root(&mut tx, &record.code, &record.name_en, &record.name_fr).await?;
    let after = json!({ "nameEn": record.name_en, "nameFr": record.name_fr, "timezone": record.timezone, "active": record.active });
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: "city.update",
            resource_type: "city",
            resource_id: &record.code,
            reason: None,
            change: json!({ "before": before, "after": after }),
        },
    )
    .await?;
    tx.commit().await?;
    let stored = city_queries::find(kernel.db.pool(), &record.code)
        .await?
        .ok_or_else(|| Error::not_found(CITY_NOT_FOUND))?;
    Ok(view(&stored))
}

pub fn apply(record: &mut CityRecord, input: UpdateCityInput) -> Result<()> {
    if let Some(value) = input.name_en.as_deref() {
        record.name_en = validators::name(CITY_FIELD_INVALID, "nameEn", value)?;
    }
    if let Some(value) = input.name_fr.as_deref() {
        record.name_fr = validators::name(CITY_FIELD_INVALID, "nameFr", value)?;
    }
    if let Some(value) = input.timezone.as_deref() {
        record.timezone = validators::timezone(value)?;
    }
    if let Some(value) = input.default_language.as_deref() {
        record.default_language = validators::language(value)?;
    }
    if let Some(active) = input.active {
        record.active = active;
    }
    if let Some((lat, lon)) = validators::coordinates(CITY_FIELD_INVALID, input.center_lat, input.center_lon)? {
        record.center_lat = Some(lat);
        record.center_lon = Some(lon);
    }
    if let Some(bounds) = validators::bounds(input.bounds)? {
        record.bounds_south = Some(bounds.south);
        record.bounds_west = Some(bounds.west);
        record.bounds_north = Some(bounds.north);
        record.bounds_east = Some(bounds.east);
    }
    if let Some(position) = input.position {
        record.position = position;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn record() -> CityRecord {
        CityRecord {
            code: "GOMA".into(),
            country_code: "CD".into(),
            name_en: "Goma".into(),
            name_fr: "Goma".into(),
            timezone: "Africa/Lubumbashi".into(),
            default_language: "fr".into(),
            active: true,
            launched_at: None,
            center_lat: None,
            center_lon: None,
            bounds_south: None,
            bounds_west: None,
            bounds_north: None,
            bounds_east: None,
            position: 1,
        }
    }

    fn empty_update() -> UpdateCityInput {
        UpdateCityInput {
            name_en: None,
            name_fr: None,
            timezone: None,
            default_language: None,
            active: None,
            center_lat: None,
            center_lon: None,
            bounds: None,
            position: None,
        }
    }

    #[test]
    fn empty_update_changes_nothing() {
        let mut city = record();
        apply(&mut city, empty_update()).unwrap();
        assert_eq!(city.name_en, "Goma");
        assert!(city.active);
    }

    #[test]
    fn update_sets_names_zone_and_center() {
        let mut city = record();
        let input = UpdateCityInput {
            name_fr: Some("Goma ville".into()),
            timezone: Some("Africa/Kinshasa".into()),
            center_lat: Some(-1.65),
            center_lon: Some(29.22),
            ..empty_update()
        };
        apply(&mut city, input).unwrap();
        assert_eq!(city.name_fr, "Goma ville");
        assert_eq!(city.timezone, "Africa/Kinshasa");
        assert_eq!(city.center_lat, Some(-1.65));
    }

    #[test]
    fn update_rejects_an_unsupported_timezone_and_half_a_center() {
        let mut city = record();
        assert!(apply(&mut city, UpdateCityInput { timezone: Some("Europe/Paris".into()), ..empty_update() }).is_err());
        assert!(apply(&mut city, UpdateCityInput { center_lat: Some(1.0), ..empty_update() }).is_err());
    }

    #[test]
    fn root_region_mirrors_the_city() {
        let region = root_region(&record());
        assert_eq!(region.slug, "goma");
        assert_eq!(region.level, "CITY");
        assert!(region.parent_id.is_none());
    }
}
