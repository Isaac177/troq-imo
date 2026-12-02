use kernel::audit::{self, AuditEntry};
use kernel::auth::Actor;
use kernel::error::{Error, Result};
use kernel::ids::new_id;
use kernel::kernel::Kernel;
use kernel::paging::{Page, PageRequest};
use kernel::permissions::names::LOCATIONS_WRITE;
use serde_json::json;
use sqlx::PgPool;

use super::city_queries;
use super::messages::{
    CITY_NOT_FOUND, REGION_CITY_MISMATCH, REGION_FIELD_INVALID, REGION_LEVEL_INVALID, REGION_NOT_FOUND,
    REGION_SLUG_TAKEN,
};
use super::region_queries::{self, AdminFilter};
use super::types::{AdminRegionQuery, AdminRegionView, CreateRegionInput, RegionRecord, UpdateRegionInput};
use super::validators;

pub async fn list(pool: &PgPool, actor: &Actor, query: &AdminRegionQuery, page: PageRequest) -> Result<Page<AdminRegionView>> {
    actor.require_platform(LOCATIONS_WRITE)?;
    let level = validators::optional_level(query.level.as_deref())?;
    let city = query.city.as_deref().map(|code| code.trim().to_ascii_uppercase());
    let pattern = city_queries::search_pattern(query.q.as_deref());
    let filter = AdminFilter {
        city: city.as_deref(),
        parent: query.parent.as_deref().map(str::trim).filter(|value| !value.is_empty()),
        level,
        pattern: pattern.as_deref(),
        active: query.active,
    };
    let (rows, total) = region_queries::list_admin(pool, &filter, page).await?;
    Ok(Page::new(rows.into_iter().map(AdminRegionView::from).collect(), total, page))
}

pub async fn get(pool: &PgPool, actor: &Actor, id: &str) -> Result<AdminRegionView> {
    actor.require_platform(LOCATIONS_WRITE)?;
    region_queries::find(pool, id)
        .await?
        .map(AdminRegionView::from)
        .ok_or_else(|| Error::not_found(REGION_NOT_FOUND))
}

pub async fn create(kernel: &Kernel, actor: &Actor, input: CreateRegionInput) -> Result<AdminRegionView> {
    actor.require_platform(LOCATIONS_WRITE)?;
    actor.ensure_writable()?;
    let pool = kernel.db.pool();
    let city_code = input.city_code.trim().to_ascii_uppercase();
    city_queries::find(pool, &city_code).await?.ok_or_else(|| Error::bad_request(CITY_NOT_FOUND))?;
    let level = validators::level(&input.level)?;
    if level == validators::LEVEL_CITY {
        return Err(Error::bad_request(REGION_LEVEL_INVALID));
    }
    let parent_id = input.parent_id.as_deref().map(str::trim).filter(|value| !value.is_empty());
    let parent = match parent_id {
        Some(id) => Some(region_queries::find(pool, id).await?.ok_or_else(|| Error::bad_request(REGION_NOT_FOUND))?),
        None => None,
    };
    if parent.as_ref().is_some_and(|parent| parent.city_code != city_code) {
        return Err(Error::bad_request(REGION_CITY_MISMATCH));
    }
    validators::hierarchy(level, parent.as_ref().map(|parent| parent.level.as_str()))?;
    let mut tx = pool.begin().await?;
    let position = match input.position {
        Some(value) => value,
        None => region_queries::next_position(&mut tx, &city_code, parent_id).await?,
    };
    let record = RegionRecord {
        id: new_id("region"),
        city_code,
        parent_id: parent_id.map(str::to_string),
        level: level.to_string(),
        slug: validators::slug(&input.slug)?,
        name_en: validators::name(REGION_FIELD_INVALID, "nameEn", &input.name_en)?,
        name_fr: validators::name(REGION_FIELD_INVALID, "nameFr", &input.name_fr)?,
        position,
        active: input.active.unwrap_or(true),
        centroid_lat: None,
        centroid_lon: None,
        aliases: validators::aliases(input.aliases)?,
    };
    let record = with_centroid(record, input.centroid_lat, input.centroid_lon)?;
    region_queries::insert(&mut tx, &record, REGION_SLUG_TAKEN).await?;
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: "region.create",
            resource_type: "region",
            resource_id: &record.id,
            reason: None,
            change: json!({ "cityCode": record.city_code, "level": record.level, "slug": record.slug, "parentId": record.parent_id }),
        },
    )
    .await?;
    tx.commit().await?;
    Ok(AdminRegionView::from(record))
}

pub async fn update(kernel: &Kernel, actor: &Actor, id: &str, input: UpdateRegionInput) -> Result<AdminRegionView> {
    actor.require_platform(LOCATIONS_WRITE)?;
    actor.ensure_writable()?;
    let mut tx = kernel.db.pool().begin().await?;
    let mut record = region_queries::lock(&mut tx, id)
        .await?
        .ok_or_else(|| Error::not_found(REGION_NOT_FOUND))?;
    let before = json!({ "slug": record.slug, "nameEn": record.name_en, "nameFr": record.name_fr, "active": record.active });
    apply(&mut record, input)?;
    region_queries::save(&mut tx, &record, REGION_SLUG_TAKEN).await?;
    let after = json!({ "slug": record.slug, "nameEn": record.name_en, "nameFr": record.name_fr, "active": record.active });
    audit::record(
        &mut tx,
        &actor.audit(),
        AuditEntry {
            action: "region.update",
            resource_type: "region",
            resource_id: &record.id,
            reason: None,
            change: json!({ "before": before, "after": after }),
        },
    )
    .await?;
    tx.commit().await?;
    Ok(AdminRegionView::from(record))
}

fn with_centroid(mut record: RegionRecord, lat: Option<f64>, lon: Option<f64>) -> Result<RegionRecord> {
    if let Some((lat, lon)) = validators::coordinates(REGION_FIELD_INVALID, lat, lon)? {
        record.centroid_lat = Some(lat);
        record.centroid_lon = Some(lon);
    }
    Ok(record)
}

pub fn apply(record: &mut RegionRecord, input: UpdateRegionInput) -> Result<()> {
    if let Some(value) = input.slug.as_deref() {
        record.slug = validators::slug(value)?;
    }
    if let Some(value) = input.name_en.as_deref() {
        record.name_en = validators::name(REGION_FIELD_INVALID, "nameEn", value)?;
    }
    if let Some(value) = input.name_fr.as_deref() {
        record.name_fr = validators::name(REGION_FIELD_INVALID, "nameFr", value)?;
    }
    if let Some(position) = input.position {
        record.position = position;
    }
    if let Some(active) = input.active {
        record.active = active;
    }
    if input.aliases.is_some() {
        record.aliases = validators::aliases(input.aliases)?;
    }
    if let Some((lat, lon)) = validators::coordinates(REGION_FIELD_INVALID, input.centroid_lat, input.centroid_lon)? {
        record.centroid_lat = Some(lat);
        record.centroid_lon = Some(lon);
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn record() -> RegionRecord {
        RegionRecord {
            id: "region-goma-himbi".into(),
            city_code: "GOMA".into(),
            parent_id: Some("region-goma-goma-commune".into()),
            level: "NEIGHBORHOOD".into(),
            slug: "himbi".into(),
            name_en: "Himbi".into(),
            name_fr: "Himbi".into(),
            position: 1,
            active: true,
            centroid_lat: None,
            centroid_lon: None,
            aliases: vec![],
        }
    }

    fn empty() -> UpdateRegionInput {
        UpdateRegionInput {
            slug: None,
            name_en: None,
            name_fr: None,
            position: None,
            active: None,
            centroid_lat: None,
            centroid_lon: None,
            aliases: None,
        }
    }

    #[test]
    fn update_applies_only_given_fields() {
        let mut region = record();
        apply(&mut region, UpdateRegionInput { name_fr: Some("Quartier Himbi".into()), active: Some(false), ..empty() }).unwrap();
        assert_eq!(region.name_fr, "Quartier Himbi");
        assert_eq!(region.name_en, "Himbi");
        assert!(!region.active);
    }

    #[test]
    fn update_validates_slug_and_aliases() {
        let mut region = record();
        assert!(apply(&mut region, UpdateRegionInput { slug: Some("Bad Slug".into()), ..empty() }).is_err());
        apply(&mut region, UpdateRegionInput { aliases: Some(vec!["Quartier Himbi".into()]), ..empty() }).unwrap();
        assert_eq!(region.aliases, vec!["Quartier Himbi".to_string()]);
    }

    #[test]
    fn centroid_needs_both_coordinates() {
        assert!(with_centroid(record(), Some(-1.6), None).is_err());
        let placed = with_centroid(record(), Some(-1.6), Some(29.2)).unwrap();
        assert_eq!(placed.centroid_lat, Some(-1.6));
    }
}
