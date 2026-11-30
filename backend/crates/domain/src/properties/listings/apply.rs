use kernel::error::{Error, Result};
use sqlx::PgConnection;

use crate::properties::revisions::content::ListingContent;

pub async fn apply_content(
    conn: &mut PgConnection,
    property_id: &str,
    content: &ListingContent,
    published_revision: Option<i32>,
) -> Result<()> {
    let amenities = serde_json::to_value(&content.amenities)
        .map_err(|error| Error::internal(error.to_string()))?;
    sqlx::query(
        r#"UPDATE stay_properties SET "nameEn" = $2, "nameFr" = $3, "descriptionEn" = $4, "descriptionFr" = $5,
           neighborhood = $6, "addressLine" = $7, latitude = $8::float8::numeric, longitude = $9::float8::numeric,
           "checkInFrom" = $10, "checkInUntil" = $11, "checkOutBy" = $12, "houseRulesEn" = $13,
           "houseRulesFr" = $14, "petsPolicy" = $15, "smokingPolicy" = $16, "guestContactPhone" = $17,
           "guestContactEmail" = $18, amenities = $19, property_type = $20,
           area_sqm = $21::float8::numeric, plot_area_sqm = $22::float8::numeric, bedrooms = $23,
           bathrooms = $24, rooms = $25, document_type = $26,
           furnished_state = $27, parking_spaces = $28, floor_number = $29, total_floors = $30,
           year_built = $31, building_condition = $32, water_supply = $33, electricity_supply = $34,
           has_guard = $35, has_fence = $36, has_camera = $37, fenced_plot = $38,
           road_access = $39, distance_to_main_road_m = $40, available_from = $41::text::date,
           deposit_months = $42, minimum_lease_months = $43,
           status = CASE WHEN $44::int IS NOT NULL AND status = 'DRAFT' THEN 'PUBLISHED' ELSE status END,
           "publishedRevision" = COALESCE($44, "publishedRevision"), version = version + 1, "updatedAt" = now()
           WHERE id = $1"#,
    )
    .bind(property_id)
    .bind(&content.name_en)
    .bind(&content.name_fr)
    .bind(&content.description_en)
    .bind(&content.description_fr)
    .bind(&content.neighborhood)
    .bind(&content.address_line)
    .bind(content.latitude)
    .bind(content.longitude)
    .bind(&content.check_in_from)
    .bind(&content.check_in_until)
    .bind(&content.check_out_by)
    .bind(&content.house_rules_en)
    .bind(&content.house_rules_fr)
    .bind(&content.pets_policy)
    .bind(&content.smoking_policy)
    .bind(&content.guest_contact_phone)
    .bind(&content.guest_contact_email)
    .bind(amenities)
    .bind(&content.property_type)
    .bind(content.area_sqm)
    .bind(content.plot_area_sqm)
    .bind(content.bedrooms)
    .bind(content.bathrooms)
    .bind(content.rooms)
    .bind(&content.document_type)
    .bind(&content.furnished_state)
    .bind(content.parking_spaces)
    .bind(content.floor_number)
    .bind(content.total_floors)
    .bind(content.year_built)
    .bind(&content.building_condition)
    .bind(&content.water_supply)
    .bind(&content.electricity_supply)
    .bind(content.has_guard)
    .bind(content.has_fence)
    .bind(content.has_camera)
    .bind(content.fenced_plot)
    .bind(&content.road_access)
    .bind(content.distance_to_main_road_m)
    .bind(&content.available_from)
    .bind(content.deposit_months)
    .bind(content.minimum_lease_months)
    .bind(published_revision)
    .execute(&mut *conn)
    .await?;
    Ok(())
}
