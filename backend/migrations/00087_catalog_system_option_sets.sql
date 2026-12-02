INSERT INTO option_sets (id, key) VALUES
    ('optset-building_conditions', 'building_conditions'),
    ('optset-furnished_states', 'furnished_states'),
    ('optset-water_supplies', 'water_supplies'),
    ('optset-electricity_supplies', 'electricity_supplies'),
    ('optset-road_access_types', 'road_access_types'),
    ('optset-pets_policies', 'pets_policies'),
    ('optset-smoking_policies', 'smoking_policies'),
    ('optset-zoning_types', 'zoning_types'),
    ('optset-land_servicing', 'land_servicing'),
    ('optset-tenant_profiles', 'tenant_profiles'),
    ('optset-commercial_uses', 'commercial_uses'),
    ('optset-cancellation_policies', 'cancellation_policies'),
    ('optset-title_holders', 'title_holders'),
    ('optset-conditions_general', 'conditions_general'),
    ('optset-conditions_vehicle', 'conditions_vehicle'),
    ('optset-conditions_fashion', 'conditions_fashion'),
    ('optset-conditions_part', 'conditions_part'),
    ('optset-delivery_methods', 'delivery_methods'),
    ('optset-colours', 'colours'),
    ('optset-quantity_units', 'quantity_units'),
    ('optset-fuel_types', 'fuel_types'),
    ('optset-gearboxes', 'gearboxes'),
    ('optset-body_types', 'body_types'),
    ('optset-drive_types', 'drive_types'),
    ('optset-steering_sides', 'steering_sides'),
    ('optset-registration_statuses', 'registration_statuses'),
    ('optset-accident_histories', 'accident_histories'),
    ('optset-tyre_seasons', 'tyre_seasons'),
    ('optset-oem_types', 'oem_types'),
    ('optset-vehicle_documents', 'vehicle_documents'),
    ('optset-brands_parts', 'brands_parts'),
    ('optset-brands_tyres', 'brands_tyres'),
    ('optset-brands_car_audio', 'brands_car_audio'),
    ('optset-brands_general', 'brands_general'),
    ('optset-brands_phones', 'brands_phones'),
    ('optset-brands_computers', 'brands_computers'),
    ('optset-brands_tv_audio', 'brands_tv_audio'),
    ('optset-brands_cameras', 'brands_cameras'),
    ('optset-brands_gaming', 'brands_gaming'),
    ('optset-brands_energy', 'brands_energy'),
    ('optset-brands_network', 'brands_network'),
    ('optset-brands_appliances', 'brands_appliances'),
    ('optset-brands_fashion', 'brands_fashion'),
    ('optset-brands_instruments', 'brands_instruments'),
    ('optset-brands_bicycles', 'brands_bicycles'),
    ('optset-brands_equipment', 'brands_equipment'),
    ('optset-brands_generators', 'brands_generators'),
    ('optset-storage_options', 'storage_options'),
    ('optset-ram_options', 'ram_options'),
    ('optset-processors', 'processors'),
    ('optset-os_types', 'os_types'),
    ('optset-resolutions', 'resolutions'),
    ('optset-accessories_included', 'accessories_included'),
    ('optset-materials_home', 'materials_home'),
    ('optset-materials_fashion', 'materials_fashion'),
    ('optset-furniture_types', 'furniture_types'),
    ('optset-room_uses', 'room_uses'),
    ('optset-energy_classes', 'energy_classes'),
    ('optset-voltages', 'voltages'),
    ('optset-phases', 'phases'),
    ('optset-building_material_types', 'building_material_types'),
    ('optset-generator_fuels', 'generator_fuels'),
    ('optset-genders', 'genders'),
    ('optset-sizes_clothing', 'sizes_clothing'),
    ('optset-sizes_shoes', 'sizes_shoes'),
    ('optset-sizes_kids', 'sizes_kids'),
    ('optset-seasons', 'seasons'),
    ('optset-fabric_types', 'fabric_types'),
    ('optset-skin_types', 'skin_types'),
    ('optset-industries', 'industries'),
    ('optset-contract_types', 'contract_types'),
    ('optset-work_schedules', 'work_schedules'),
    ('optset-experience_levels', 'experience_levels'),
    ('optset-education_levels', 'education_levels'),
    ('optset-spoken_languages', 'spoken_languages'),
    ('optset-job_benefits', 'job_benefits'),
    ('optset-apply_methods', 'apply_methods'),
    ('optset-work_location_types', 'work_location_types'),
    ('optset-availabilities', 'availabilities'),
    ('optset-pricing_bases', 'pricing_bases'),
    ('optset-provider_types', 'provider_types'),
    ('optset-weekdays', 'weekdays'),
    ('optset-service_coverage', 'service_coverage'),
    ('optset-certifications', 'certifications'),
    ('optset-service_types_repair_building', 'service_types_repair_building'),
    ('optset-service_types_cleaning', 'service_types_cleaning'),
    ('optset-service_types_transport_moving', 'service_types_transport_moving'),
    ('optset-service_types_beauty', 'service_types_beauty'),
    ('optset-service_types_tutoring', 'service_types_tutoring'),
    ('optset-service_types_events_catering', 'service_types_events_catering'),
    ('optset-service_types_it_design', 'service_types_it_design'),
    ('optset-service_types_legal_accounting', 'service_types_legal_accounting'),
    ('optset-service_types_electronics_repair', 'service_types_electronics_repair'),
    ('optset-service_types_auto', 'service_types_auto'),
    ('optset-service_types_photo_video', 'service_types_photo_video'),
    ('optset-service_types_domestic_help', 'service_types_domestic_help'),
    ('optset-service_types_security', 'service_types_security'),
    ('optset-service_types_health_wellness', 'service_types_health_wellness'),
    ('optset-business_types', 'business_types'),
    ('optset-business_includes', 'business_includes'),
    ('optset-quality_grades', 'quality_grades'),
    ('optset-livestock_species', 'livestock_species'),
    ('optset-animal_sexes', 'animal_sexes'),
    ('optset-packaging_types', 'packaging_types'),
    ('optset-kids_age_ranges', 'kids_age_ranges'),
    ('optset-sport_types', 'sport_types'),
    ('optset-instrument_types', 'instrument_types'),
    ('optset-book_languages', 'book_languages'),
    ('optset-pet_species', 'pet_species'),
    ('optset-pet_price_includes', 'pet_price_includes'),
    ('optset-amenities', 'amenities'),
    ('optset-document_types', 'document_types')
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-building_conditions-NEW', 'optset-building_conditions', 'NEW', 10, '{}'::jsonb, 'New', 'Neuf'),
    ('opt-building_conditions-GOOD', 'optset-building_conditions', 'GOOD', 20, '{}'::jsonb, 'Good condition', 'Bon état'),
    ('opt-building_conditions-TO_RENOVATE', 'optset-building_conditions', 'TO_RENOVATE', 30, '{}'::jsonb, 'To renovate', 'À rénover')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-furnished_states-UNFURNISHED', 'optset-furnished_states', 'UNFURNISHED', 10, '{}'::jsonb, 'Unfurnished', 'Non meublé'),
    ('opt-furnished_states-SEMI_FURNISHED', 'optset-furnished_states', 'SEMI_FURNISHED', 20, '{}'::jsonb, 'Semi-furnished', 'Semi-meublé'),
    ('opt-furnished_states-FURNISHED', 'optset-furnished_states', 'FURNISHED', 30, '{}'::jsonb, 'Furnished', 'Meublé')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-water_supplies-NONE', 'optset-water_supplies', 'NONE', 10, '{}'::jsonb, 'None', 'Aucune'),
    ('opt-water_supplies-PUBLIC', 'optset-water_supplies', 'PUBLIC', 20, '{}'::jsonb, 'Public network', 'Réseau public'),
    ('opt-water_supplies-BOREHOLE', 'optset-water_supplies', 'BOREHOLE', 30, '{}'::jsonb, 'Borehole', 'Forage'),
    ('opt-water_supplies-TANKER', 'optset-water_supplies', 'TANKER', 40, '{}'::jsonb, 'Tanker delivery', 'Livraison par camion-citerne'),
    ('opt-water_supplies-RIVER', 'optset-water_supplies', 'RIVER', 50, '{}'::jsonb, 'River or spring', 'Rivière ou source')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-electricity_supplies-NONE', 'optset-electricity_supplies', 'NONE', 10, '{}'::jsonb, 'None', 'Aucune'),
    ('opt-electricity_supplies-GRID', 'optset-electricity_supplies', 'GRID', 20, '{}'::jsonb, 'Grid', 'Réseau'),
    ('opt-electricity_supplies-GENERATOR', 'optset-electricity_supplies', 'GENERATOR', 30, '{}'::jsonb, 'Generator', 'Groupe électrogène'),
    ('opt-electricity_supplies-SOLAR', 'optset-electricity_supplies', 'SOLAR', 40, '{}'::jsonb, 'Solar', 'Solaire'),
    ('opt-electricity_supplies-MIXED', 'optset-electricity_supplies', 'MIXED', 50, '{}'::jsonb, 'Mixed', 'Mixte')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-road_access_types-PAVED', 'optset-road_access_types', 'PAVED', 10, '{}'::jsonb, 'Paved road', 'Route bitumée'),
    ('opt-road_access_types-EARTH', 'optset-road_access_types', 'EARTH', 20, '{}'::jsonb, 'Earth road', 'Route en terre'),
    ('opt-road_access_types-TRACK', 'optset-road_access_types', 'TRACK', 30, '{}'::jsonb, 'Track', 'Piste'),
    ('opt-road_access_types-MAIN_ROAD', 'optset-road_access_types', 'MAIN_ROAD', 40, '{}'::jsonb, 'On the main road', 'Sur la route principale')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-pets_policies-NOT_ALLOWED', 'optset-pets_policies', 'NOT_ALLOWED', 10, '{}'::jsonb, 'Not allowed', 'Non autorisés'),
    ('opt-pets_policies-ALLOWED', 'optset-pets_policies', 'ALLOWED', 20, '{}'::jsonb, 'Allowed', 'Autorisés'),
    ('opt-pets_policies-ON_REQUEST', 'optset-pets_policies', 'ON_REQUEST', 30, '{}'::jsonb, 'On request', 'Sur demande')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-smoking_policies-NOT_ALLOWED', 'optset-smoking_policies', 'NOT_ALLOWED', 10, '{}'::jsonb, 'Not allowed', 'Interdit'),
    ('opt-smoking_policies-ALLOWED', 'optset-smoking_policies', 'ALLOWED', 20, '{}'::jsonb, 'Allowed', 'Autorisé')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-zoning_types-RESIDENTIAL', 'optset-zoning_types', 'RESIDENTIAL', 10, '{}'::jsonb, 'Residential', 'Résidentiel'),
    ('opt-zoning_types-COMMERCIAL', 'optset-zoning_types', 'COMMERCIAL', 20, '{}'::jsonb, 'Commercial', 'Commercial'),
    ('opt-zoning_types-AGRICULTURAL', 'optset-zoning_types', 'AGRICULTURAL', 30, '{}'::jsonb, 'Agricultural', 'Agricole'),
    ('opt-zoning_types-MIXED', 'optset-zoning_types', 'MIXED', 40, '{}'::jsonb, 'Mixed use', 'Usage mixte')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-land_servicing-WATER', 'optset-land_servicing', 'WATER', 10, '{}'::jsonb, 'Water connected', 'Eau raccordée'),
    ('opt-land_servicing-ELECTRICITY', 'optset-land_servicing', 'ELECTRICITY', 20, '{}'::jsonb, 'Electricity connected', 'Électricité raccordée'),
    ('opt-land_servicing-SEWER', 'optset-land_servicing', 'SEWER', 30, '{}'::jsonb, 'Sewer', 'Assainissement'),
    ('opt-land_servicing-INTERNET', 'optset-land_servicing', 'INTERNET', 40, '{}'::jsonb, 'Internet', 'Internet')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-tenant_profiles-ANY', 'optset-tenant_profiles', 'ANY', 10, '{}'::jsonb, 'Anyone', 'Tout le monde'),
    ('opt-tenant_profiles-STUDENTS', 'optset-tenant_profiles', 'STUDENTS', 20, '{}'::jsonb, 'Students', 'Étudiants'),
    ('opt-tenant_profiles-COUPLES', 'optset-tenant_profiles', 'COUPLES', 30, '{}'::jsonb, 'Couples', 'Couples'),
    ('opt-tenant_profiles-WOMEN', 'optset-tenant_profiles', 'WOMEN', 40, '{}'::jsonb, 'Women', 'Femmes'),
    ('opt-tenant_profiles-MEN', 'optset-tenant_profiles', 'MEN', 50, '{}'::jsonb, 'Men', 'Hommes'),
    ('opt-tenant_profiles-PROFESSIONALS', 'optset-tenant_profiles', 'PROFESSIONALS', 60, '{}'::jsonb, 'Professionals', 'Professionnels')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-commercial_uses-SHOP', 'optset-commercial_uses', 'SHOP', 10, '{}'::jsonb, 'Shop', 'Boutique'),
    ('opt-commercial_uses-RESTAURANT', 'optset-commercial_uses', 'RESTAURANT', 20, '{}'::jsonb, 'Restaurant', 'Restaurant'),
    ('opt-commercial_uses-CLINIC', 'optset-commercial_uses', 'CLINIC', 30, '{}'::jsonb, 'Clinic', 'Clinique'),
    ('opt-commercial_uses-OFFICE', 'optset-commercial_uses', 'OFFICE', 40, '{}'::jsonb, 'Office', 'Bureau'),
    ('opt-commercial_uses-WORKSHOP', 'optset-commercial_uses', 'WORKSHOP', 50, '{}'::jsonb, 'Workshop', 'Atelier'),
    ('opt-commercial_uses-WAREHOUSE', 'optset-commercial_uses', 'WAREHOUSE', 60, '{}'::jsonb, 'Storage', 'Stockage')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-cancellation_policies-FLEXIBLE', 'optset-cancellation_policies', 'FLEXIBLE', 10, '{}'::jsonb, 'Flexible', 'Flexible'),
    ('opt-cancellation_policies-MODERATE', 'optset-cancellation_policies', 'MODERATE', 20, '{}'::jsonb, 'Moderate', 'Modérée'),
    ('opt-cancellation_policies-STRICT', 'optset-cancellation_policies', 'STRICT', 30, '{}'::jsonb, 'Strict', 'Stricte')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-title_holders-OWNER', 'optset-title_holders', 'OWNER', 10, '{}'::jsonb, 'Owner', 'Propriétaire'),
    ('opt-title_holders-CO_OWNER', 'optset-title_holders', 'CO_OWNER', 20, '{}'::jsonb, 'Co-owner', 'Copropriétaire'),
    ('opt-title_holders-AGENT', 'optset-title_holders', 'AGENT', 30, '{}'::jsonb, 'Agent with mandate', 'Mandataire'),
    ('opt-title_holders-COMPANY', 'optset-title_holders', 'COMPANY', 40, '{}'::jsonb, 'Company', 'Société')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-conditions_general-NEW', 'optset-conditions_general', 'NEW', 10, '{}'::jsonb, 'New', 'Neuf'),
    ('opt-conditions_general-LIKE_NEW', 'optset-conditions_general', 'LIKE_NEW', 20, '{}'::jsonb, 'Like new', 'Comme neuf'),
    ('opt-conditions_general-USED', 'optset-conditions_general', 'USED', 30, '{}'::jsonb, 'Used', 'Occasion'),
    ('opt-conditions_general-FOR_PARTS', 'optset-conditions_general', 'FOR_PARTS', 40, '{}'::jsonb, 'For parts', 'Pour pièces')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-conditions_vehicle-NEW', 'optset-conditions_vehicle', 'NEW', 10, '{}'::jsonb, 'New', 'Neuf'),
    ('opt-conditions_vehicle-USED', 'optset-conditions_vehicle', 'USED', 20, '{}'::jsonb, 'Used', 'Occasion'),
    ('opt-conditions_vehicle-DAMAGED', 'optset-conditions_vehicle', 'DAMAGED', 30, '{}'::jsonb, 'Damaged', 'Accidenté')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-conditions_fashion-NEW_WITH_TAG', 'optset-conditions_fashion', 'NEW_WITH_TAG', 10, '{}'::jsonb, 'New with tag', 'Neuf avec étiquette'),
    ('opt-conditions_fashion-NEW', 'optset-conditions_fashion', 'NEW', 20, '{}'::jsonb, 'New', 'Neuf'),
    ('opt-conditions_fashion-USED', 'optset-conditions_fashion', 'USED', 30, '{}'::jsonb, 'Used', 'Occasion')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-conditions_part-NEW', 'optset-conditions_part', 'NEW', 10, '{}'::jsonb, 'New', 'Neuf'),
    ('opt-conditions_part-USED', 'optset-conditions_part', 'USED', 20, '{}'::jsonb, 'Used', 'Occasion'),
    ('opt-conditions_part-REFURBISHED', 'optset-conditions_part', 'REFURBISHED', 30, '{}'::jsonb, 'Refurbished', 'Reconditionné')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-delivery_methods-PICKUP', 'optset-delivery_methods', 'PICKUP', 10, '{}'::jsonb, 'Pickup', 'Retrait sur place'),
    ('opt-delivery_methods-SELLER_DELIVERS', 'optset-delivery_methods', 'SELLER_DELIVERS', 20, '{}'::jsonb, 'Seller delivers', 'Livraison par le vendeur'),
    ('opt-delivery_methods-COURIER', 'optset-delivery_methods', 'COURIER', 30, '{}'::jsonb, 'Courier', 'Coursier')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-colours-BLACK', 'optset-colours', 'BLACK', 10, '{}'::jsonb, 'Black', 'Noir'),
    ('opt-colours-WHITE', 'optset-colours', 'WHITE', 20, '{}'::jsonb, 'White', 'Blanc'),
    ('opt-colours-GREY', 'optset-colours', 'GREY', 30, '{}'::jsonb, 'Grey', 'Gris'),
    ('opt-colours-SILVER', 'optset-colours', 'SILVER', 40, '{}'::jsonb, 'Silver', 'Argent'),
    ('opt-colours-RED', 'optset-colours', 'RED', 50, '{}'::jsonb, 'Red', 'Rouge'),
    ('opt-colours-BLUE', 'optset-colours', 'BLUE', 60, '{}'::jsonb, 'Blue', 'Bleu'),
    ('opt-colours-GREEN', 'optset-colours', 'GREEN', 70, '{}'::jsonb, 'Green', 'Vert'),
    ('opt-colours-YELLOW', 'optset-colours', 'YELLOW', 80, '{}'::jsonb, 'Yellow', 'Jaune'),
    ('opt-colours-ORANGE', 'optset-colours', 'ORANGE', 90, '{}'::jsonb, 'Orange', 'Orange'),
    ('opt-colours-BROWN', 'optset-colours', 'BROWN', 100, '{}'::jsonb, 'Brown', 'Marron'),
    ('opt-colours-BEIGE', 'optset-colours', 'BEIGE', 110, '{}'::jsonb, 'Beige', 'Beige'),
    ('opt-colours-GOLD', 'optset-colours', 'GOLD', 120, '{}'::jsonb, 'Gold', 'Or'),
    ('opt-colours-PURPLE', 'optset-colours', 'PURPLE', 130, '{}'::jsonb, 'Purple', 'Violet'),
    ('opt-colours-PINK', 'optset-colours', 'PINK', 140, '{}'::jsonb, 'Pink', 'Rose'),
    ('opt-colours-MULTICOLOUR', 'optset-colours', 'MULTICOLOUR', 150, '{}'::jsonb, 'Multicolour', 'Multicolore')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-quantity_units-PIECE', 'optset-quantity_units', 'PIECE', 10, '{}'::jsonb, 'Piece', 'Pièce'),
    ('opt-quantity_units-BAG', 'optset-quantity_units', 'BAG', 20, '{}'::jsonb, 'Bag', 'Sac'),
    ('opt-quantity_units-BOX', 'optset-quantity_units', 'BOX', 30, '{}'::jsonb, 'Box', 'Carton'),
    ('opt-quantity_units-KG', 'optset-quantity_units', 'KG', 40, '{}'::jsonb, 'Kilogram', 'Kilogramme'),
    ('opt-quantity_units-TON', 'optset-quantity_units', 'TON', 50, '{}'::jsonb, 'Ton', 'Tonne'),
    ('opt-quantity_units-LITRE', 'optset-quantity_units', 'LITRE', 60, '{}'::jsonb, 'Litre', 'Litre'),
    ('opt-quantity_units-M2', 'optset-quantity_units', 'M2', 70, '{}'::jsonb, 'Square metre', 'Mètre carré'),
    ('opt-quantity_units-METRE', 'optset-quantity_units', 'METRE', 80, '{}'::jsonb, 'Metre', 'Mètre'),
    ('opt-quantity_units-DOZEN', 'optset-quantity_units', 'DOZEN', 90, '{}'::jsonb, 'Dozen', 'Douzaine')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-fuel_types-PETROL', 'optset-fuel_types', 'PETROL', 10, '{}'::jsonb, 'Petrol', 'Essence'),
    ('opt-fuel_types-DIESEL', 'optset-fuel_types', 'DIESEL', 20, '{}'::jsonb, 'Diesel', 'Diesel'),
    ('opt-fuel_types-HYBRID', 'optset-fuel_types', 'HYBRID', 30, '{}'::jsonb, 'Hybrid', 'Hybride'),
    ('opt-fuel_types-ELECTRIC', 'optset-fuel_types', 'ELECTRIC', 40, '{}'::jsonb, 'Electric', 'Électrique'),
    ('opt-fuel_types-LPG', 'optset-fuel_types', 'LPG', 50, '{}'::jsonb, 'LPG', 'GPL')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-gearboxes-MANUAL', 'optset-gearboxes', 'MANUAL', 10, '{}'::jsonb, 'Manual', 'Manuelle'),
    ('opt-gearboxes-AUTOMATIC', 'optset-gearboxes', 'AUTOMATIC', 20, '{}'::jsonb, 'Automatic', 'Automatique'),
    ('opt-gearboxes-SEMI_AUTOMATIC', 'optset-gearboxes', 'SEMI_AUTOMATIC', 30, '{}'::jsonb, 'Semi-automatic', 'Semi-automatique')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-body_types-SEDAN', 'optset-body_types', 'SEDAN', 10, '{}'::jsonb, 'Sedan', 'Berline'),
    ('opt-body_types-SUV', 'optset-body_types', 'SUV', 20, '{}'::jsonb, 'SUV', 'SUV'),
    ('opt-body_types-HATCHBACK', 'optset-body_types', 'HATCHBACK', 30, '{}'::jsonb, 'Hatchback', 'Citadine'),
    ('opt-body_types-PICKUP', 'optset-body_types', 'PICKUP', 40, '{}'::jsonb, 'Pickup', 'Pick-up'),
    ('opt-body_types-VAN', 'optset-body_types', 'VAN', 50, '{}'::jsonb, 'Van', 'Fourgonnette'),
    ('opt-body_types-COUPE', 'optset-body_types', 'COUPE', 60, '{}'::jsonb, 'Coupe', 'Coupé'),
    ('opt-body_types-WAGON', 'optset-body_types', 'WAGON', 70, '{}'::jsonb, 'Wagon', 'Break')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-drive_types-FRONT', 'optset-drive_types', 'FRONT', 10, '{}'::jsonb, 'Front-wheel drive', 'Traction avant'),
    ('opt-drive_types-REAR', 'optset-drive_types', 'REAR', 20, '{}'::jsonb, 'Rear-wheel drive', 'Propulsion'),
    ('opt-drive_types-ALL', 'optset-drive_types', 'ALL', 30, '{}'::jsonb, 'All-wheel drive', 'Quatre roues motrices')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-steering_sides-LEFT', 'optset-steering_sides', 'LEFT', 10, '{}'::jsonb, 'Left-hand drive', 'Conduite à gauche'),
    ('opt-steering_sides-RIGHT', 'optset-steering_sides', 'RIGHT', 20, '{}'::jsonb, 'Right-hand drive', 'Conduite à droite')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-registration_statuses-REGISTERED_DRC', 'optset-registration_statuses', 'REGISTERED_DRC', 10, '{}'::jsonb, 'Registered in DRC', 'Immatriculé en RDC'),
    ('opt-registration_statuses-IMPORTED_NOT_CLEARED', 'optset-registration_statuses', 'IMPORTED_NOT_CLEARED', 20, '{}'::jsonb, 'Imported, not cleared', 'Importé, non dédouané'),
    ('opt-registration_statuses-FOREIGN_PLATES', 'optset-registration_statuses', 'FOREIGN_PLATES', 30, '{}'::jsonb, 'Foreign plates', 'Plaques étrangères'),
    ('opt-registration_statuses-NOT_REGISTERED', 'optset-registration_statuses', 'NOT_REGISTERED', 40, '{}'::jsonb, 'Not registered', 'Non immatriculé')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-accident_histories-NONE', 'optset-accident_histories', 'NONE', 10, '{}'::jsonb, 'None', 'Aucun'),
    ('opt-accident_histories-MINOR', 'optset-accident_histories', 'MINOR', 20, '{}'::jsonb, 'Minor', 'Léger'),
    ('opt-accident_histories-MAJOR', 'optset-accident_histories', 'MAJOR', 30, '{}'::jsonb, 'Major', 'Grave'),
    ('opt-accident_histories-UNKNOWN', 'optset-accident_histories', 'UNKNOWN', 40, '{}'::jsonb, 'Unknown', 'Inconnu')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-tyre_seasons-ALL_SEASON', 'optset-tyre_seasons', 'ALL_SEASON', 10, '{}'::jsonb, 'All season', 'Toutes saisons'),
    ('opt-tyre_seasons-ROAD', 'optset-tyre_seasons', 'ROAD', 20, '{}'::jsonb, 'Road', 'Route'),
    ('opt-tyre_seasons-OFF_ROAD', 'optset-tyre_seasons', 'OFF_ROAD', 30, '{}'::jsonb, 'Off road', 'Tout-terrain'),
    ('opt-tyre_seasons-MUD', 'optset-tyre_seasons', 'MUD', 40, '{}'::jsonb, 'Mud terrain', 'Boue')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-oem_types-OEM', 'optset-oem_types', 'OEM', 10, '{}'::jsonb, 'Original (OEM)', 'Origine (OEM)'),
    ('opt-oem_types-AFTERMARKET', 'optset-oem_types', 'AFTERMARKET', 20, '{}'::jsonb, 'Aftermarket', 'Adaptable')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-vehicle_documents-REGISTRATION_CARD', 'optset-vehicle_documents', 'REGISTRATION_CARD', 10, '{}'::jsonb, 'Registration card', 'Carte rose'),
    ('opt-vehicle_documents-CUSTOMS_CLEARANCE', 'optset-vehicle_documents', 'CUSTOMS_CLEARANCE', 20, '{}'::jsonb, 'Customs clearance papers', 'Documents de dédouanement'),
    ('opt-vehicle_documents-INVOICE', 'optset-vehicle_documents', 'INVOICE', 30, '{}'::jsonb, 'Purchase invoice', 'Facture d’achat'),
    ('opt-vehicle_documents-INSURANCE', 'optset-vehicle_documents', 'INSURANCE', 40, '{}'::jsonb, 'Insurance certificate', 'Attestation d’assurance'),
    ('opt-vehicle_documents-TECHNICAL_INSPECTION', 'optset-vehicle_documents', 'TECHNICAL_INSPECTION', 50, '{}'::jsonb, 'Technical inspection', 'Contrôle technique')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-brands_parts-BOSCH', 'optset-brands_parts', 'BOSCH', 10, '{}'::jsonb, 'Bosch', 'Bosch'),
    ('opt-brands_parts-DENSO', 'optset-brands_parts', 'DENSO', 20, '{}'::jsonb, 'Denso', 'Denso'),
    ('opt-brands_parts-NGK', 'optset-brands_parts', 'NGK', 30, '{}'::jsonb, 'NGK', 'NGK'),
    ('opt-brands_parts-BREMBO', 'optset-brands_parts', 'BREMBO', 40, '{}'::jsonb, 'Brembo', 'Brembo'),
    ('opt-brands_parts-MOOG', 'optset-brands_parts', 'MOOG', 50, '{}'::jsonb, 'Moog', 'Moog'),
    ('opt-brands_parts-SKF', 'optset-brands_parts', 'SKF', 60, '{}'::jsonb, 'SKF', 'SKF'),
    ('opt-brands_parts-VALEO', 'optset-brands_parts', 'VALEO', 70, '{}'::jsonb, 'Valeo', 'Valeo'),
    ('opt-brands_parts-MONROE', 'optset-brands_parts', 'MONROE', 80, '{}'::jsonb, 'Monroe', 'Monroe'),
    ('opt-brands_parts-MOBIS', 'optset-brands_parts', 'MOBIS', 90, '{}'::jsonb, 'Hyundai Mobis', 'Hyundai Mobis'),
    ('opt-brands_parts-TOYOTA_GENUINE', 'optset-brands_parts', 'TOYOTA_GENUINE', 100, '{}'::jsonb, 'Toyota Genuine', 'Toyota d’origine'),
    ('opt-brands_parts-NO_BRAND', 'optset-brands_parts', 'NO_BRAND', 110, '{}'::jsonb, 'No brand', 'Sans marque'),
    ('opt-brands_parts-OTHER', 'optset-brands_parts', 'OTHER', 120, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-brands_tyres-MICHELIN', 'optset-brands_tyres', 'MICHELIN', 10, '{}'::jsonb, 'Michelin', 'Michelin'),
    ('opt-brands_tyres-BRIDGESTONE', 'optset-brands_tyres', 'BRIDGESTONE', 20, '{}'::jsonb, 'Bridgestone', 'Bridgestone'),
    ('opt-brands_tyres-GOODYEAR', 'optset-brands_tyres', 'GOODYEAR', 30, '{}'::jsonb, 'Goodyear', 'Goodyear'),
    ('opt-brands_tyres-PIRELLI', 'optset-brands_tyres', 'PIRELLI', 40, '{}'::jsonb, 'Pirelli', 'Pirelli'),
    ('opt-brands_tyres-CONTINENTAL', 'optset-brands_tyres', 'CONTINENTAL', 50, '{}'::jsonb, 'Continental', 'Continental'),
    ('opt-brands_tyres-DUNLOP', 'optset-brands_tyres', 'DUNLOP', 60, '{}'::jsonb, 'Dunlop', 'Dunlop'),
    ('opt-brands_tyres-YOKOHAMA', 'optset-brands_tyres', 'YOKOHAMA', 70, '{}'::jsonb, 'Yokohama', 'Yokohama'),
    ('opt-brands_tyres-HANKOOK', 'optset-brands_tyres', 'HANKOOK', 80, '{}'::jsonb, 'Hankook', 'Hankook'),
    ('opt-brands_tyres-KUMHO', 'optset-brands_tyres', 'KUMHO', 90, '{}'::jsonb, 'Kumho', 'Kumho'),
    ('opt-brands_tyres-TRIANGLE', 'optset-brands_tyres', 'TRIANGLE', 100, '{}'::jsonb, 'Triangle', 'Triangle'),
    ('opt-brands_tyres-OTHER', 'optset-brands_tyres', 'OTHER', 110, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-brands_car_audio-PIONEER', 'optset-brands_car_audio', 'PIONEER', 10, '{}'::jsonb, 'Pioneer', 'Pioneer'),
    ('opt-brands_car_audio-KENWOOD', 'optset-brands_car_audio', 'KENWOOD', 20, '{}'::jsonb, 'Kenwood', 'Kenwood'),
    ('opt-brands_car_audio-JVC', 'optset-brands_car_audio', 'JVC', 30, '{}'::jsonb, 'JVC', 'JVC'),
    ('opt-brands_car_audio-SONY', 'optset-brands_car_audio', 'SONY', 40, '{}'::jsonb, 'Sony', 'Sony'),
    ('opt-brands_car_audio-ALPINE', 'optset-brands_car_audio', 'ALPINE', 50, '{}'::jsonb, 'Alpine', 'Alpine'),
    ('opt-brands_car_audio-OTHER', 'optset-brands_car_audio', 'OTHER', 60, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-brands_general-NO_BRAND', 'optset-brands_general', 'NO_BRAND', 10, '{}'::jsonb, 'No brand', 'Sans marque'),
    ('opt-brands_general-OTHER', 'optset-brands_general', 'OTHER', 20, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-brands_phones-SAMSUNG', 'optset-brands_phones', 'SAMSUNG', 10, '{}'::jsonb, 'Samsung', 'Samsung'),
    ('opt-brands_phones-APPLE', 'optset-brands_phones', 'APPLE', 20, '{}'::jsonb, 'Apple', 'Apple'),
    ('opt-brands_phones-TECNO', 'optset-brands_phones', 'TECNO', 30, '{}'::jsonb, 'Tecno', 'Tecno'),
    ('opt-brands_phones-INFINIX', 'optset-brands_phones', 'INFINIX', 40, '{}'::jsonb, 'Infinix', 'Infinix'),
    ('opt-brands_phones-ITEL', 'optset-brands_phones', 'ITEL', 50, '{}'::jsonb, 'itel', 'itel'),
    ('opt-brands_phones-XIAOMI', 'optset-brands_phones', 'XIAOMI', 60, '{}'::jsonb, 'Xiaomi', 'Xiaomi'),
    ('opt-brands_phones-HUAWEI', 'optset-brands_phones', 'HUAWEI', 70, '{}'::jsonb, 'Huawei', 'Huawei'),
    ('opt-brands_phones-OPPO', 'optset-brands_phones', 'OPPO', 80, '{}'::jsonb, 'Oppo', 'Oppo'),
    ('opt-brands_phones-VIVO', 'optset-brands_phones', 'VIVO', 90, '{}'::jsonb, 'Vivo', 'Vivo'),
    ('opt-brands_phones-REALME', 'optset-brands_phones', 'REALME', 100, '{}'::jsonb, 'Realme', 'Realme'),
    ('opt-brands_phones-NOKIA', 'optset-brands_phones', 'NOKIA', 110, '{}'::jsonb, 'Nokia', 'Nokia'),
    ('opt-brands_phones-TCL', 'optset-brands_phones', 'TCL', 120, '{}'::jsonb, 'TCL', 'TCL'),
    ('opt-brands_phones-ONEPLUS', 'optset-brands_phones', 'ONEPLUS', 130, '{}'::jsonb, 'OnePlus', 'OnePlus'),
    ('opt-brands_phones-GOOGLE', 'optset-brands_phones', 'GOOGLE', 140, '{}'::jsonb, 'Google', 'Google'),
    ('opt-brands_phones-MOTOROLA', 'optset-brands_phones', 'MOTOROLA', 150, '{}'::jsonb, 'Motorola', 'Motorola'),
    ('opt-brands_phones-HONOR', 'optset-brands_phones', 'HONOR', 160, '{}'::jsonb, 'Honor', 'Honor'),
    ('opt-brands_phones-LG', 'optset-brands_phones', 'LG', 170, '{}'::jsonb, 'LG', 'LG'),
    ('opt-brands_phones-SONY', 'optset-brands_phones', 'SONY', 180, '{}'::jsonb, 'Sony', 'Sony'),
    ('opt-brands_phones-OTHER', 'optset-brands_phones', 'OTHER', 190, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-brands_computers-HP', 'optset-brands_computers', 'HP', 10, '{}'::jsonb, 'HP', 'HP'),
    ('opt-brands_computers-DELL', 'optset-brands_computers', 'DELL', 20, '{}'::jsonb, 'Dell', 'Dell'),
    ('opt-brands_computers-LENOVO', 'optset-brands_computers', 'LENOVO', 30, '{}'::jsonb, 'Lenovo', 'Lenovo'),
    ('opt-brands_computers-ASUS', 'optset-brands_computers', 'ASUS', 40, '{}'::jsonb, 'Asus', 'Asus'),
    ('opt-brands_computers-ACER', 'optset-brands_computers', 'ACER', 50, '{}'::jsonb, 'Acer', 'Acer'),
    ('opt-brands_computers-APPLE', 'optset-brands_computers', 'APPLE', 60, '{}'::jsonb, 'Apple', 'Apple'),
    ('opt-brands_computers-MICROSOFT', 'optset-brands_computers', 'MICROSOFT', 70, '{}'::jsonb, 'Microsoft', 'Microsoft'),
    ('opt-brands_computers-TOSHIBA', 'optset-brands_computers', 'TOSHIBA', 80, '{}'::jsonb, 'Toshiba', 'Toshiba'),
    ('opt-brands_computers-MSI', 'optset-brands_computers', 'MSI', 90, '{}'::jsonb, 'MSI', 'MSI'),
    ('opt-brands_computers-SAMSUNG', 'optset-brands_computers', 'SAMSUNG', 100, '{}'::jsonb, 'Samsung', 'Samsung'),
    ('opt-brands_computers-HUAWEI', 'optset-brands_computers', 'HUAWEI', 110, '{}'::jsonb, 'Huawei', 'Huawei'),
    ('opt-brands_computers-OTHER', 'optset-brands_computers', 'OTHER', 120, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-brands_tv_audio-SAMSUNG', 'optset-brands_tv_audio', 'SAMSUNG', 10, '{}'::jsonb, 'Samsung', 'Samsung'),
    ('opt-brands_tv_audio-LG', 'optset-brands_tv_audio', 'LG', 20, '{}'::jsonb, 'LG', 'LG'),
    ('opt-brands_tv_audio-SONY', 'optset-brands_tv_audio', 'SONY', 30, '{}'::jsonb, 'Sony', 'Sony'),
    ('opt-brands_tv_audio-HISENSE', 'optset-brands_tv_audio', 'HISENSE', 40, '{}'::jsonb, 'Hisense', 'Hisense'),
    ('opt-brands_tv_audio-TCL', 'optset-brands_tv_audio', 'TCL', 50, '{}'::jsonb, 'TCL', 'TCL'),
    ('opt-brands_tv_audio-PHILIPS', 'optset-brands_tv_audio', 'PHILIPS', 60, '{}'::jsonb, 'Philips', 'Philips'),
    ('opt-brands_tv_audio-PANASONIC', 'optset-brands_tv_audio', 'PANASONIC', 70, '{}'::jsonb, 'Panasonic', 'Panasonic'),
    ('opt-brands_tv_audio-SKYWORTH', 'optset-brands_tv_audio', 'SKYWORTH', 80, '{}'::jsonb, 'Skyworth', 'Skyworth'),
    ('opt-brands_tv_audio-SHARP', 'optset-brands_tv_audio', 'SHARP', 90, '{}'::jsonb, 'Sharp', 'Sharp'),
    ('opt-brands_tv_audio-JBL', 'optset-brands_tv_audio', 'JBL', 100, '{}'::jsonb, 'JBL', 'JBL'),
    ('opt-brands_tv_audio-BOSE', 'optset-brands_tv_audio', 'BOSE', 110, '{}'::jsonb, 'Bose', 'Bose'),
    ('opt-brands_tv_audio-YAMAHA', 'optset-brands_tv_audio', 'YAMAHA', 120, '{}'::jsonb, 'Yamaha', 'Yamaha'),
    ('opt-brands_tv_audio-OTHER', 'optset-brands_tv_audio', 'OTHER', 130, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-brands_cameras-CANON', 'optset-brands_cameras', 'CANON', 10, '{}'::jsonb, 'Canon', 'Canon'),
    ('opt-brands_cameras-NIKON', 'optset-brands_cameras', 'NIKON', 20, '{}'::jsonb, 'Nikon', 'Nikon'),
    ('opt-brands_cameras-SONY', 'optset-brands_cameras', 'SONY', 30, '{}'::jsonb, 'Sony', 'Sony'),
    ('opt-brands_cameras-FUJIFILM', 'optset-brands_cameras', 'FUJIFILM', 40, '{}'::jsonb, 'Fujifilm', 'Fujifilm'),
    ('opt-brands_cameras-PANASONIC', 'optset-brands_cameras', 'PANASONIC', 50, '{}'::jsonb, 'Panasonic', 'Panasonic'),
    ('opt-brands_cameras-GOPRO', 'optset-brands_cameras', 'GOPRO', 60, '{}'::jsonb, 'GoPro', 'GoPro'),
    ('opt-brands_cameras-DJI', 'optset-brands_cameras', 'DJI', 70, '{}'::jsonb, 'DJI', 'DJI'),
    ('opt-brands_cameras-OTHER', 'optset-brands_cameras', 'OTHER', 80, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-brands_gaming-SONY', 'optset-brands_gaming', 'SONY', 10, '{}'::jsonb, 'Sony PlayStation', 'Sony PlayStation'),
    ('opt-brands_gaming-MICROSOFT', 'optset-brands_gaming', 'MICROSOFT', 20, '{}'::jsonb, 'Microsoft Xbox', 'Microsoft Xbox'),
    ('opt-brands_gaming-NINTENDO', 'optset-brands_gaming', 'NINTENDO', 30, '{}'::jsonb, 'Nintendo', 'Nintendo'),
    ('opt-brands_gaming-OTHER', 'optset-brands_gaming', 'OTHER', 40, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-brands_energy-VICTRON', 'optset-brands_energy', 'VICTRON', 10, '{}'::jsonb, 'Victron', 'Victron'),
    ('opt-brands_energy-GROWATT', 'optset-brands_energy', 'GROWATT', 20, '{}'::jsonb, 'Growatt', 'Growatt'),
    ('opt-brands_energy-JINKO', 'optset-brands_energy', 'JINKO', 30, '{}'::jsonb, 'Jinko', 'Jinko'),
    ('opt-brands_energy-LONGI', 'optset-brands_energy', 'LONGI', 40, '{}'::jsonb, 'Longi', 'Longi'),
    ('opt-brands_energy-FELICITY', 'optset-brands_energy', 'FELICITY', 50, '{}'::jsonb, 'Felicity Solar', 'Felicity Solar'),
    ('opt-brands_energy-LUMINOUS', 'optset-brands_energy', 'LUMINOUS', 60, '{}'::jsonb, 'Luminous', 'Luminous'),
    ('opt-brands_energy-SUKAM', 'optset-brands_energy', 'SUKAM', 70, '{}'::jsonb, 'Sukam', 'Sukam'),
    ('opt-brands_energy-HUAWEI', 'optset-brands_energy', 'HUAWEI', 80, '{}'::jsonb, 'Huawei', 'Huawei'),
    ('opt-brands_energy-OTHER', 'optset-brands_energy', 'OTHER', 90, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-brands_network-TP_LINK', 'optset-brands_network', 'TP_LINK', 10, '{}'::jsonb, 'TP-Link', 'TP-Link'),
    ('opt-brands_network-HUAWEI', 'optset-brands_network', 'HUAWEI', 20, '{}'::jsonb, 'Huawei', 'Huawei'),
    ('opt-brands_network-CISCO', 'optset-brands_network', 'CISCO', 30, '{}'::jsonb, 'Cisco', 'Cisco'),
    ('opt-brands_network-UBIQUITI', 'optset-brands_network', 'UBIQUITI', 40, '{}'::jsonb, 'Ubiquiti', 'Ubiquiti'),
    ('opt-brands_network-MIKROTIK', 'optset-brands_network', 'MIKROTIK', 50, '{}'::jsonb, 'MikroTik', 'MikroTik'),
    ('opt-brands_network-ZTE', 'optset-brands_network', 'ZTE', 60, '{}'::jsonb, 'ZTE', 'ZTE'),
    ('opt-brands_network-OTHER', 'optset-brands_network', 'OTHER', 70, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-brands_appliances-SAMSUNG', 'optset-brands_appliances', 'SAMSUNG', 10, '{}'::jsonb, 'Samsung', 'Samsung'),
    ('opt-brands_appliances-LG', 'optset-brands_appliances', 'LG', 20, '{}'::jsonb, 'LG', 'LG'),
    ('opt-brands_appliances-HISENSE', 'optset-brands_appliances', 'HISENSE', 30, '{}'::jsonb, 'Hisense', 'Hisense'),
    ('opt-brands_appliances-MIDEA', 'optset-brands_appliances', 'MIDEA', 40, '{}'::jsonb, 'Midea', 'Midea'),
    ('opt-brands_appliances-HAIER', 'optset-brands_appliances', 'HAIER', 50, '{}'::jsonb, 'Haier', 'Haier'),
    ('opt-brands_appliances-BOSCH', 'optset-brands_appliances', 'BOSCH', 60, '{}'::jsonb, 'Bosch', 'Bosch'),
    ('opt-brands_appliances-SIEMENS', 'optset-brands_appliances', 'SIEMENS', 70, '{}'::jsonb, 'Siemens', 'Siemens'),
    ('opt-brands_appliances-WHIRLPOOL', 'optset-brands_appliances', 'WHIRLPOOL', 80, '{}'::jsonb, 'Whirlpool', 'Whirlpool'),
    ('opt-brands_appliances-ARISTON', 'optset-brands_appliances', 'ARISTON', 90, '{}'::jsonb, 'Ariston', 'Ariston'),
    ('opt-brands_appliances-BEKO', 'optset-brands_appliances', 'BEKO', 100, '{}'::jsonb, 'Beko', 'Beko'),
    ('opt-brands_appliances-TCL', 'optset-brands_appliances', 'TCL', 110, '{}'::jsonb, 'TCL', 'TCL'),
    ('opt-brands_appliances-PHILIPS', 'optset-brands_appliances', 'PHILIPS', 120, '{}'::jsonb, 'Philips', 'Philips'),
    ('opt-brands_appliances-BINATONE', 'optset-brands_appliances', 'BINATONE', 130, '{}'::jsonb, 'Binatone', 'Binatone'),
    ('opt-brands_appliances-OTHER', 'optset-brands_appliances', 'OTHER', 140, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-brands_fashion-NIKE', 'optset-brands_fashion', 'NIKE', 10, '{}'::jsonb, 'Nike', 'Nike'),
    ('opt-brands_fashion-ADIDAS', 'optset-brands_fashion', 'ADIDAS', 20, '{}'::jsonb, 'Adidas', 'Adidas'),
    ('opt-brands_fashion-PUMA', 'optset-brands_fashion', 'PUMA', 30, '{}'::jsonb, 'Puma', 'Puma'),
    ('opt-brands_fashion-ZARA', 'optset-brands_fashion', 'ZARA', 40, '{}'::jsonb, 'Zara', 'Zara'),
    ('opt-brands_fashion-LEVIS', 'optset-brands_fashion', 'LEVIS', 50, '{}'::jsonb, 'Levi’s', 'Levi’s'),
    ('opt-brands_fashion-LACOSTE', 'optset-brands_fashion', 'LACOSTE', 60, '{}'::jsonb, 'Lacoste', 'Lacoste'),
    ('opt-brands_fashion-GUCCI', 'optset-brands_fashion', 'GUCCI', 70, '{}'::jsonb, 'Gucci', 'Gucci'),
    ('opt-brands_fashion-TOMMY_HILFIGER', 'optset-brands_fashion', 'TOMMY_HILFIGER', 80, '{}'::jsonb, 'Tommy Hilfiger', 'Tommy Hilfiger'),
    ('opt-brands_fashion-CASIO', 'optset-brands_fashion', 'CASIO', 90, '{}'::jsonb, 'Casio', 'Casio'),
    ('opt-brands_fashion-FOSSIL', 'optset-brands_fashion', 'FOSSIL', 100, '{}'::jsonb, 'Fossil', 'Fossil'),
    ('opt-brands_fashion-NO_BRAND', 'optset-brands_fashion', 'NO_BRAND', 110, '{}'::jsonb, 'No brand', 'Sans marque'),
    ('opt-brands_fashion-OTHER', 'optset-brands_fashion', 'OTHER', 120, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-brands_instruments-YAMAHA', 'optset-brands_instruments', 'YAMAHA', 10, '{}'::jsonb, 'Yamaha', 'Yamaha'),
    ('opt-brands_instruments-FENDER', 'optset-brands_instruments', 'FENDER', 20, '{}'::jsonb, 'Fender', 'Fender'),
    ('opt-brands_instruments-CASIO', 'optset-brands_instruments', 'CASIO', 30, '{}'::jsonb, 'Casio', 'Casio'),
    ('opt-brands_instruments-ROLAND', 'optset-brands_instruments', 'ROLAND', 40, '{}'::jsonb, 'Roland', 'Roland'),
    ('opt-brands_instruments-KORG', 'optset-brands_instruments', 'KORG', 50, '{}'::jsonb, 'Korg', 'Korg'),
    ('opt-brands_instruments-IBANEZ', 'optset-brands_instruments', 'IBANEZ', 60, '{}'::jsonb, 'Ibanez', 'Ibanez'),
    ('opt-brands_instruments-OTHER', 'optset-brands_instruments', 'OTHER', 70, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-brands_bicycles-TREK', 'optset-brands_bicycles', 'TREK', 10, '{}'::jsonb, 'Trek', 'Trek'),
    ('opt-brands_bicycles-GIANT', 'optset-brands_bicycles', 'GIANT', 20, '{}'::jsonb, 'Giant', 'Giant'),
    ('opt-brands_bicycles-SPECIALIZED', 'optset-brands_bicycles', 'SPECIALIZED', 30, '{}'::jsonb, 'Specialized', 'Specialized'),
    ('opt-brands_bicycles-DECATHLON', 'optset-brands_bicycles', 'DECATHLON', 40, '{}'::jsonb, 'Decathlon', 'Decathlon'),
    ('opt-brands_bicycles-PHOENIX', 'optset-brands_bicycles', 'PHOENIX', 50, '{}'::jsonb, 'Phoenix', 'Phoenix'),
    ('opt-brands_bicycles-NO_BRAND', 'optset-brands_bicycles', 'NO_BRAND', 60, '{}'::jsonb, 'No brand', 'Sans marque'),
    ('opt-brands_bicycles-OTHER', 'optset-brands_bicycles', 'OTHER', 70, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-brands_equipment-BOSCH', 'optset-brands_equipment', 'BOSCH', 10, '{}'::jsonb, 'Bosch', 'Bosch'),
    ('opt-brands_equipment-MAKITA', 'optset-brands_equipment', 'MAKITA', 20, '{}'::jsonb, 'Makita', 'Makita'),
    ('opt-brands_equipment-DEWALT', 'optset-brands_equipment', 'DEWALT', 30, '{}'::jsonb, 'DeWalt', 'DeWalt'),
    ('opt-brands_equipment-HONDA', 'optset-brands_equipment', 'HONDA', 40, '{}'::jsonb, 'Honda', 'Honda'),
    ('opt-brands_equipment-YAMAHA', 'optset-brands_equipment', 'YAMAHA', 50, '{}'::jsonb, 'Yamaha', 'Yamaha'),
    ('opt-brands_equipment-PERKINS', 'optset-brands_equipment', 'PERKINS', 60, '{}'::jsonb, 'Perkins', 'Perkins'),
    ('opt-brands_equipment-CUMMINS', 'optset-brands_equipment', 'CUMMINS', 70, '{}'::jsonb, 'Cummins', 'Cummins'),
    ('opt-brands_equipment-LISTER', 'optset-brands_equipment', 'LISTER', 80, '{}'::jsonb, 'Lister', 'Lister'),
    ('opt-brands_equipment-ROBLAND', 'optset-brands_equipment', 'ROBLAND', 90, '{}'::jsonb, 'Robland', 'Robland'),
    ('opt-brands_equipment-HOBART', 'optset-brands_equipment', 'HOBART', 100, '{}'::jsonb, 'Hobart', 'Hobart'),
    ('opt-brands_equipment-RATIONAL', 'optset-brands_equipment', 'RATIONAL', 110, '{}'::jsonb, 'Rational', 'Rational'),
    ('opt-brands_equipment-ELECTROLUX', 'optset-brands_equipment', 'ELECTROLUX', 120, '{}'::jsonb, 'Electrolux', 'Electrolux'),
    ('opt-brands_equipment-HP', 'optset-brands_equipment', 'HP', 130, '{}'::jsonb, 'HP', 'HP'),
    ('opt-brands_equipment-CANON', 'optset-brands_equipment', 'CANON', 140, '{}'::jsonb, 'Canon', 'Canon'),
    ('opt-brands_equipment-EPSON', 'optset-brands_equipment', 'EPSON', 150, '{}'::jsonb, 'Epson', 'Epson'),
    ('opt-brands_equipment-OTHER', 'optset-brands_equipment', 'OTHER', 160, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-brands_generators-HONDA', 'optset-brands_generators', 'HONDA', 10, '{}'::jsonb, 'Honda', 'Honda'),
    ('opt-brands_generators-YAMAHA', 'optset-brands_generators', 'YAMAHA', 20, '{}'::jsonb, 'Yamaha', 'Yamaha'),
    ('opt-brands_generators-PERKINS', 'optset-brands_generators', 'PERKINS', 30, '{}'::jsonb, 'Perkins', 'Perkins'),
    ('opt-brands_generators-CUMMINS', 'optset-brands_generators', 'CUMMINS', 40, '{}'::jsonb, 'Cummins', 'Cummins'),
    ('opt-brands_generators-LISTER', 'optset-brands_generators', 'LISTER', 50, '{}'::jsonb, 'Lister', 'Lister'),
    ('opt-brands_generators-KOHLER', 'optset-brands_generators', 'KOHLER', 60, '{}'::jsonb, 'Kohler', 'Kohler'),
    ('opt-brands_generators-SDMO', 'optset-brands_generators', 'SDMO', 70, '{}'::jsonb, 'SDMO', 'SDMO'),
    ('opt-brands_generators-GENERAC', 'optset-brands_generators', 'GENERAC', 80, '{}'::jsonb, 'Generac', 'Generac'),
    ('opt-brands_generators-ELEPAQ', 'optset-brands_generators', 'ELEPAQ', 90, '{}'::jsonb, 'Elepaq', 'Elepaq'),
    ('opt-brands_generators-VICTRON', 'optset-brands_generators', 'VICTRON', 100, '{}'::jsonb, 'Victron', 'Victron'),
    ('opt-brands_generators-OTHER', 'optset-brands_generators', 'OTHER', 110, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-storage_options-16', 'optset-storage_options', '16', 10, '{}'::jsonb, '16 GB', '16 Go'),
    ('opt-storage_options-32', 'optset-storage_options', '32', 20, '{}'::jsonb, '32 GB', '32 Go'),
    ('opt-storage_options-64', 'optset-storage_options', '64', 30, '{}'::jsonb, '64 GB', '64 Go'),
    ('opt-storage_options-128', 'optset-storage_options', '128', 40, '{}'::jsonb, '128 GB', '128 Go'),
    ('opt-storage_options-256', 'optset-storage_options', '256', 50, '{}'::jsonb, '256 GB', '256 Go'),
    ('opt-storage_options-512', 'optset-storage_options', '512', 60, '{}'::jsonb, '512 GB', '512 Go'),
    ('opt-storage_options-1024', 'optset-storage_options', '1024', 70, '{}'::jsonb, '1 TB', '1 To'),
    ('opt-storage_options-2048', 'optset-storage_options', '2048', 80, '{}'::jsonb, '2 TB', '2 To')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-ram_options-2', 'optset-ram_options', '2', 10, '{}'::jsonb, '2 GB', '2 Go'),
    ('opt-ram_options-3', 'optset-ram_options', '3', 20, '{}'::jsonb, '3 GB', '3 Go'),
    ('opt-ram_options-4', 'optset-ram_options', '4', 30, '{}'::jsonb, '4 GB', '4 Go'),
    ('opt-ram_options-6', 'optset-ram_options', '6', 40, '{}'::jsonb, '6 GB', '6 Go'),
    ('opt-ram_options-8', 'optset-ram_options', '8', 50, '{}'::jsonb, '8 GB', '8 Go'),
    ('opt-ram_options-12', 'optset-ram_options', '12', 60, '{}'::jsonb, '12 GB', '12 Go'),
    ('opt-ram_options-16', 'optset-ram_options', '16', 70, '{}'::jsonb, '16 GB', '16 Go'),
    ('opt-ram_options-32', 'optset-ram_options', '32', 80, '{}'::jsonb, '32 GB', '32 Go'),
    ('opt-ram_options-64', 'optset-ram_options', '64', 90, '{}'::jsonb, '64 GB', '64 Go')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-processors-INTEL_CELERON', 'optset-processors', 'INTEL_CELERON', 10, '{}'::jsonb, 'Intel Celeron', 'Intel Celeron'),
    ('opt-processors-INTEL_PENTIUM', 'optset-processors', 'INTEL_PENTIUM', 20, '{}'::jsonb, 'Intel Pentium', 'Intel Pentium'),
    ('opt-processors-INTEL_I3', 'optset-processors', 'INTEL_I3', 30, '{}'::jsonb, 'Intel Core i3', 'Intel Core i3'),
    ('opt-processors-INTEL_I5', 'optset-processors', 'INTEL_I5', 40, '{}'::jsonb, 'Intel Core i5', 'Intel Core i5'),
    ('opt-processors-INTEL_I7', 'optset-processors', 'INTEL_I7', 50, '{}'::jsonb, 'Intel Core i7', 'Intel Core i7'),
    ('opt-processors-INTEL_I9', 'optset-processors', 'INTEL_I9', 60, '{}'::jsonb, 'Intel Core i9', 'Intel Core i9'),
    ('opt-processors-AMD_RYZEN_3', 'optset-processors', 'AMD_RYZEN_3', 70, '{}'::jsonb, 'AMD Ryzen 3', 'AMD Ryzen 3'),
    ('opt-processors-AMD_RYZEN_5', 'optset-processors', 'AMD_RYZEN_5', 80, '{}'::jsonb, 'AMD Ryzen 5', 'AMD Ryzen 5'),
    ('opt-processors-AMD_RYZEN_7', 'optset-processors', 'AMD_RYZEN_7', 90, '{}'::jsonb, 'AMD Ryzen 7', 'AMD Ryzen 7'),
    ('opt-processors-AMD_RYZEN_9', 'optset-processors', 'AMD_RYZEN_9', 100, '{}'::jsonb, 'AMD Ryzen 9', 'AMD Ryzen 9'),
    ('opt-processors-APPLE_M', 'optset-processors', 'APPLE_M', 110, '{}'::jsonb, 'Apple M series', 'Apple série M'),
    ('opt-processors-OTHER', 'optset-processors', 'OTHER', 120, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-os_types-ANDROID', 'optset-os_types', 'ANDROID', 10, '{}'::jsonb, 'Android', 'Android'),
    ('opt-os_types-IOS', 'optset-os_types', 'IOS', 20, '{}'::jsonb, 'iOS', 'iOS'),
    ('opt-os_types-WINDOWS', 'optset-os_types', 'WINDOWS', 30, '{}'::jsonb, 'Windows', 'Windows'),
    ('opt-os_types-MACOS', 'optset-os_types', 'MACOS', 40, '{}'::jsonb, 'macOS', 'macOS'),
    ('opt-os_types-LINUX', 'optset-os_types', 'LINUX', 50, '{}'::jsonb, 'Linux', 'Linux'),
    ('opt-os_types-CHROME_OS', 'optset-os_types', 'CHROME_OS', 60, '{}'::jsonb, 'ChromeOS', 'ChromeOS'),
    ('opt-os_types-OTHER', 'optset-os_types', 'OTHER', 70, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-resolutions-HD', 'optset-resolutions', 'HD', 10, '{}'::jsonb, 'HD', 'HD'),
    ('opt-resolutions-FULL_HD', 'optset-resolutions', 'FULL_HD', 20, '{}'::jsonb, 'Full HD', 'Full HD'),
    ('opt-resolutions-QHD', 'optset-resolutions', 'QHD', 30, '{}'::jsonb, 'QHD', 'QHD'),
    ('opt-resolutions-UHD_4K', 'optset-resolutions', 'UHD_4K', 40, '{}'::jsonb, '4K', '4K'),
    ('opt-resolutions-UHD_8K', 'optset-resolutions', 'UHD_8K', 50, '{}'::jsonb, '8K', '8K')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-accessories_included-CHARGER', 'optset-accessories_included', 'CHARGER', 10, '{}'::jsonb, 'Charger', 'Chargeur'),
    ('opt-accessories_included-BOX', 'optset-accessories_included', 'BOX', 20, '{}'::jsonb, 'Original box', 'Boîte d’origine'),
    ('opt-accessories_included-CASE', 'optset-accessories_included', 'CASE', 30, '{}'::jsonb, 'Case', 'Étui'),
    ('opt-accessories_included-RECEIPT', 'optset-accessories_included', 'RECEIPT', 40, '{}'::jsonb, 'Receipt', 'Facture'),
    ('opt-accessories_included-EARPHONES', 'optset-accessories_included', 'EARPHONES', 50, '{}'::jsonb, 'Earphones', 'Écouteurs'),
    ('opt-accessories_included-CABLE', 'optset-accessories_included', 'CABLE', 60, '{}'::jsonb, 'Cable', 'Câble'),
    ('opt-accessories_included-WARRANTY_CARD', 'optset-accessories_included', 'WARRANTY_CARD', 70, '{}'::jsonb, 'Warranty card', 'Carte de garantie')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-materials_home-WOOD', 'optset-materials_home', 'WOOD', 10, '{}'::jsonb, 'Wood', 'Bois'),
    ('opt-materials_home-METAL', 'optset-materials_home', 'METAL', 20, '{}'::jsonb, 'Metal', 'Métal'),
    ('opt-materials_home-PLASTIC', 'optset-materials_home', 'PLASTIC', 30, '{}'::jsonb, 'Plastic', 'Plastique'),
    ('opt-materials_home-GLASS', 'optset-materials_home', 'GLASS', 40, '{}'::jsonb, 'Glass', 'Verre'),
    ('opt-materials_home-FABRIC', 'optset-materials_home', 'FABRIC', 50, '{}'::jsonb, 'Fabric', 'Tissu'),
    ('opt-materials_home-LEATHER', 'optset-materials_home', 'LEATHER', 60, '{}'::jsonb, 'Leather', 'Cuir'),
    ('opt-materials_home-STONE', 'optset-materials_home', 'STONE', 70, '{}'::jsonb, 'Stone', 'Pierre'),
    ('opt-materials_home-CERAMIC', 'optset-materials_home', 'CERAMIC', 80, '{}'::jsonb, 'Ceramic', 'Céramique'),
    ('opt-materials_home-BAMBOO', 'optset-materials_home', 'BAMBOO', 90, '{}'::jsonb, 'Bamboo', 'Bambou'),
    ('opt-materials_home-OTHER', 'optset-materials_home', 'OTHER', 100, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-materials_fashion-COTTON', 'optset-materials_fashion', 'COTTON', 10, '{}'::jsonb, 'Cotton', 'Coton'),
    ('opt-materials_fashion-LEATHER', 'optset-materials_fashion', 'LEATHER', 20, '{}'::jsonb, 'Leather', 'Cuir'),
    ('opt-materials_fashion-DENIM', 'optset-materials_fashion', 'DENIM', 30, '{}'::jsonb, 'Denim', 'Jean'),
    ('opt-materials_fashion-POLYESTER', 'optset-materials_fashion', 'POLYESTER', 40, '{}'::jsonb, 'Polyester', 'Polyester'),
    ('opt-materials_fashion-SILK', 'optset-materials_fashion', 'SILK', 50, '{}'::jsonb, 'Silk', 'Soie'),
    ('opt-materials_fashion-WOOL', 'optset-materials_fashion', 'WOOL', 60, '{}'::jsonb, 'Wool', 'Laine'),
    ('opt-materials_fashion-LINEN', 'optset-materials_fashion', 'LINEN', 70, '{}'::jsonb, 'Linen', 'Lin'),
    ('opt-materials_fashion-SYNTHETIC', 'optset-materials_fashion', 'SYNTHETIC', 80, '{}'::jsonb, 'Synthetic', 'Synthétique'),
    ('opt-materials_fashion-GOLD', 'optset-materials_fashion', 'GOLD', 90, '{}'::jsonb, 'Gold', 'Or'),
    ('opt-materials_fashion-SILVER', 'optset-materials_fashion', 'SILVER', 100, '{}'::jsonb, 'Silver', 'Argent'),
    ('opt-materials_fashion-OTHER', 'optset-materials_fashion', 'OTHER', 110, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-furniture_types-BED', 'optset-furniture_types', 'BED', 10, '{}'::jsonb, 'Bed', 'Lit'),
    ('opt-furniture_types-MATTRESS', 'optset-furniture_types', 'MATTRESS', 20, '{}'::jsonb, 'Mattress', 'Matelas'),
    ('opt-furniture_types-SOFA', 'optset-furniture_types', 'SOFA', 30, '{}'::jsonb, 'Sofa', 'Canapé'),
    ('opt-furniture_types-CHAIR', 'optset-furniture_types', 'CHAIR', 40, '{}'::jsonb, 'Chair', 'Chaise'),
    ('opt-furniture_types-TABLE', 'optset-furniture_types', 'TABLE', 50, '{}'::jsonb, 'Table', 'Table'),
    ('opt-furniture_types-WARDROBE', 'optset-furniture_types', 'WARDROBE', 60, '{}'::jsonb, 'Wardrobe', 'Armoire'),
    ('opt-furniture_types-DESK', 'optset-furniture_types', 'DESK', 70, '{}'::jsonb, 'Desk', 'Bureau'),
    ('opt-furniture_types-SHELF', 'optset-furniture_types', 'SHELF', 80, '{}'::jsonb, 'Shelf', 'Étagère'),
    ('opt-furniture_types-TV_STAND', 'optset-furniture_types', 'TV_STAND', 90, '{}'::jsonb, 'TV stand', 'Meuble TV'),
    ('opt-furniture_types-OTHER', 'optset-furniture_types', 'OTHER', 100, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-room_uses-LIVING', 'optset-room_uses', 'LIVING', 10, '{}'::jsonb, 'Living room', 'Salon'),
    ('opt-room_uses-BEDROOM', 'optset-room_uses', 'BEDROOM', 20, '{}'::jsonb, 'Bedroom', 'Chambre'),
    ('opt-room_uses-KITCHEN', 'optset-room_uses', 'KITCHEN', 30, '{}'::jsonb, 'Kitchen', 'Cuisine'),
    ('opt-room_uses-DINING', 'optset-room_uses', 'DINING', 40, '{}'::jsonb, 'Dining room', 'Salle à manger'),
    ('opt-room_uses-OFFICE', 'optset-room_uses', 'OFFICE', 50, '{}'::jsonb, 'Office', 'Bureau'),
    ('opt-room_uses-BATHROOM', 'optset-room_uses', 'BATHROOM', 60, '{}'::jsonb, 'Bathroom', 'Salle de bain'),
    ('opt-room_uses-OUTDOOR', 'optset-room_uses', 'OUTDOOR', 70, '{}'::jsonb, 'Outdoor', 'Extérieur')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-energy_classes-A', 'optset-energy_classes', 'A', 10, '{}'::jsonb, 'A', 'A'),
    ('opt-energy_classes-B', 'optset-energy_classes', 'B', 20, '{}'::jsonb, 'B', 'B'),
    ('opt-energy_classes-C', 'optset-energy_classes', 'C', 30, '{}'::jsonb, 'C', 'C'),
    ('opt-energy_classes-D', 'optset-energy_classes', 'D', 40, '{}'::jsonb, 'D', 'D'),
    ('opt-energy_classes-E', 'optset-energy_classes', 'E', 50, '{}'::jsonb, 'E', 'E'),
    ('opt-energy_classes-F', 'optset-energy_classes', 'F', 60, '{}'::jsonb, 'F', 'F'),
    ('opt-energy_classes-G', 'optset-energy_classes', 'G', 70, '{}'::jsonb, 'G', 'G')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-voltages-V110', 'optset-voltages', 'V110', 10, '{}'::jsonb, '110 V', '110 V'),
    ('opt-voltages-V220', 'optset-voltages', 'V220', 20, '{}'::jsonb, '220 V', '220 V'),
    ('opt-voltages-V380', 'optset-voltages', 'V380', 30, '{}'::jsonb, '380 V', '380 V')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-phases-SINGLE', 'optset-phases', 'SINGLE', 10, '{}'::jsonb, 'Single phase', 'Monophasé'),
    ('opt-phases-THREE', 'optset-phases', 'THREE', 20, '{}'::jsonb, 'Three phase', 'Triphasé')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-building_material_types-CEMENT', 'optset-building_material_types', 'CEMENT', 10, '{}'::jsonb, 'Cement', 'Ciment'),
    ('opt-building_material_types-BRICKS', 'optset-building_material_types', 'BRICKS', 20, '{}'::jsonb, 'Bricks and blocks', 'Briques et parpaings'),
    ('opt-building_material_types-TILES', 'optset-building_material_types', 'TILES', 30, '{}'::jsonb, 'Tiles', 'Carrelage'),
    ('opt-building_material_types-PAINT', 'optset-building_material_types', 'PAINT', 40, '{}'::jsonb, 'Paint', 'Peinture'),
    ('opt-building_material_types-ROOFING', 'optset-building_material_types', 'ROOFING', 50, '{}'::jsonb, 'Roofing sheets', 'Tôles et toiture'),
    ('opt-building_material_types-STEEL', 'optset-building_material_types', 'STEEL', 60, '{}'::jsonb, 'Steel and iron', 'Fer et acier'),
    ('opt-building_material_types-TIMBER', 'optset-building_material_types', 'TIMBER', 70, '{}'::jsonb, 'Timber', 'Bois de construction'),
    ('opt-building_material_types-SAND_GRAVEL', 'optset-building_material_types', 'SAND_GRAVEL', 80, '{}'::jsonb, 'Sand and gravel', 'Sable et gravier'),
    ('opt-building_material_types-PIPES', 'optset-building_material_types', 'PIPES', 90, '{}'::jsonb, 'Pipes', 'Tuyaux'),
    ('opt-building_material_types-ELECTRICAL', 'optset-building_material_types', 'ELECTRICAL', 100, '{}'::jsonb, 'Electrical supplies', 'Matériel électrique'),
    ('opt-building_material_types-OTHER', 'optset-building_material_types', 'OTHER', 110, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-generator_fuels-DIESEL', 'optset-generator_fuels', 'DIESEL', 10, '{}'::jsonb, 'Diesel', 'Diesel'),
    ('opt-generator_fuels-PETROL', 'optset-generator_fuels', 'PETROL', 20, '{}'::jsonb, 'Petrol', 'Essence'),
    ('opt-generator_fuels-GAS', 'optset-generator_fuels', 'GAS', 30, '{}'::jsonb, 'Gas', 'Gaz'),
    ('opt-generator_fuels-SOLAR_HYBRID', 'optset-generator_fuels', 'SOLAR_HYBRID', 40, '{}'::jsonb, 'Solar hybrid', 'Hybride solaire')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-genders-WOMEN', 'optset-genders', 'WOMEN', 10, '{}'::jsonb, 'Women', 'Femme'),
    ('opt-genders-MEN', 'optset-genders', 'MEN', 20, '{}'::jsonb, 'Men', 'Homme'),
    ('opt-genders-UNISEX', 'optset-genders', 'UNISEX', 30, '{}'::jsonb, 'Unisex', 'Mixte'),
    ('opt-genders-GIRLS', 'optset-genders', 'GIRLS', 40, '{}'::jsonb, 'Girls', 'Fille'),
    ('opt-genders-BOYS', 'optset-genders', 'BOYS', 50, '{}'::jsonb, 'Boys', 'Garçon')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-sizes_clothing-XS', 'optset-sizes_clothing', 'XS', 10, '{}'::jsonb, 'XS', 'XS'),
    ('opt-sizes_clothing-S', 'optset-sizes_clothing', 'S', 20, '{}'::jsonb, 'S', 'S'),
    ('opt-sizes_clothing-M', 'optset-sizes_clothing', 'M', 30, '{}'::jsonb, 'M', 'M'),
    ('opt-sizes_clothing-L', 'optset-sizes_clothing', 'L', 40, '{}'::jsonb, 'L', 'L'),
    ('opt-sizes_clothing-XL', 'optset-sizes_clothing', 'XL', 50, '{}'::jsonb, 'XL', 'XL'),
    ('opt-sizes_clothing-XXL', 'optset-sizes_clothing', 'XXL', 60, '{}'::jsonb, 'XXL', 'XXL'),
    ('opt-sizes_clothing-XXXL', 'optset-sizes_clothing', 'XXXL', 70, '{}'::jsonb, 'XXXL', 'XXXL'),
    ('opt-sizes_clothing-ONE_SIZE', 'optset-sizes_clothing', 'ONE_SIZE', 80, '{}'::jsonb, 'One size', 'Taille unique')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-sizes_shoes-35', 'optset-sizes_shoes', '35', 10, '{}'::jsonb, '35', '35'),
    ('opt-sizes_shoes-36', 'optset-sizes_shoes', '36', 20, '{}'::jsonb, '36', '36'),
    ('opt-sizes_shoes-37', 'optset-sizes_shoes', '37', 30, '{}'::jsonb, '37', '37'),
    ('opt-sizes_shoes-38', 'optset-sizes_shoes', '38', 40, '{}'::jsonb, '38', '38'),
    ('opt-sizes_shoes-39', 'optset-sizes_shoes', '39', 50, '{}'::jsonb, '39', '39'),
    ('opt-sizes_shoes-40', 'optset-sizes_shoes', '40', 60, '{}'::jsonb, '40', '40'),
    ('opt-sizes_shoes-41', 'optset-sizes_shoes', '41', 70, '{}'::jsonb, '41', '41'),
    ('opt-sizes_shoes-42', 'optset-sizes_shoes', '42', 80, '{}'::jsonb, '42', '42'),
    ('opt-sizes_shoes-43', 'optset-sizes_shoes', '43', 90, '{}'::jsonb, '43', '43'),
    ('opt-sizes_shoes-44', 'optset-sizes_shoes', '44', 100, '{}'::jsonb, '44', '44'),
    ('opt-sizes_shoes-45', 'optset-sizes_shoes', '45', 110, '{}'::jsonb, '45', '45'),
    ('opt-sizes_shoes-46', 'optset-sizes_shoes', '46', 120, '{}'::jsonb, '46', '46'),
    ('opt-sizes_shoes-47', 'optset-sizes_shoes', '47', 130, '{}'::jsonb, '47', '47')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-sizes_kids-M0_3', 'optset-sizes_kids', 'M0_3', 10, '{}'::jsonb, '0-3 months', '0-3 mois'),
    ('opt-sizes_kids-M3_6', 'optset-sizes_kids', 'M3_6', 20, '{}'::jsonb, '3-6 months', '3-6 mois'),
    ('opt-sizes_kids-M6_12', 'optset-sizes_kids', 'M6_12', 30, '{}'::jsonb, '6-12 months', '6-12 mois'),
    ('opt-sizes_kids-Y1_2', 'optset-sizes_kids', 'Y1_2', 40, '{}'::jsonb, '1-2 years', '1-2 ans'),
    ('opt-sizes_kids-Y2_3', 'optset-sizes_kids', 'Y2_3', 50, '{}'::jsonb, '2-3 years', '2-3 ans'),
    ('opt-sizes_kids-Y4_5', 'optset-sizes_kids', 'Y4_5', 60, '{}'::jsonb, '4-5 years', '4-5 ans'),
    ('opt-sizes_kids-Y6_7', 'optset-sizes_kids', 'Y6_7', 70, '{}'::jsonb, '6-7 years', '6-7 ans'),
    ('opt-sizes_kids-Y8_9', 'optset-sizes_kids', 'Y8_9', 80, '{}'::jsonb, '8-9 years', '8-9 ans'),
    ('opt-sizes_kids-Y10_12', 'optset-sizes_kids', 'Y10_12', 90, '{}'::jsonb, '10-12 years', '10-12 ans'),
    ('opt-sizes_kids-Y13_15', 'optset-sizes_kids', 'Y13_15', 100, '{}'::jsonb, '13-15 years', '13-15 ans')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-seasons-ALL_SEASON', 'optset-seasons', 'ALL_SEASON', 10, '{}'::jsonb, 'All season', 'Toutes saisons'),
    ('opt-seasons-DRY', 'optset-seasons', 'DRY', 20, '{}'::jsonb, 'Dry season', 'Saison sèche'),
    ('opt-seasons-RAINY', 'optset-seasons', 'RAINY', 30, '{}'::jsonb, 'Rainy season', 'Saison des pluies'),
    ('opt-seasons-COOL', 'optset-seasons', 'COOL', 40, '{}'::jsonb, 'Cool weather', 'Temps frais')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-fabric_types-WAX', 'optset-fabric_types', 'WAX', 10, '{}'::jsonb, 'Wax', 'Wax'),
    ('opt-fabric_types-KITENGE', 'optset-fabric_types', 'KITENGE', 20, '{}'::jsonb, 'Kitenge', 'Kitenge'),
    ('opt-fabric_types-LACE', 'optset-fabric_types', 'LACE', 30, '{}'::jsonb, 'Lace', 'Dentelle'),
    ('opt-fabric_types-COTTON', 'optset-fabric_types', 'COTTON', 40, '{}'::jsonb, 'Cotton', 'Coton'),
    ('opt-fabric_types-SILK', 'optset-fabric_types', 'SILK', 50, '{}'::jsonb, 'Silk', 'Soie'),
    ('opt-fabric_types-DENIM', 'optset-fabric_types', 'DENIM', 60, '{}'::jsonb, 'Denim', 'Jean'),
    ('opt-fabric_types-BASIN', 'optset-fabric_types', 'BASIN', 70, '{}'::jsonb, 'Basin', 'Bazin'),
    ('opt-fabric_types-OTHER', 'optset-fabric_types', 'OTHER', 80, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-skin_types-ALL', 'optset-skin_types', 'ALL', 10, '{}'::jsonb, 'All skin types', 'Tous types de peau'),
    ('opt-skin_types-NORMAL', 'optset-skin_types', 'NORMAL', 20, '{}'::jsonb, 'Normal', 'Normale'),
    ('opt-skin_types-DRY', 'optset-skin_types', 'DRY', 30, '{}'::jsonb, 'Dry', 'Sèche'),
    ('opt-skin_types-OILY', 'optset-skin_types', 'OILY', 40, '{}'::jsonb, 'Oily', 'Grasse'),
    ('opt-skin_types-COMBINATION', 'optset-skin_types', 'COMBINATION', 50, '{}'::jsonb, 'Combination', 'Mixte'),
    ('opt-skin_types-SENSITIVE', 'optset-skin_types', 'SENSITIVE', 60, '{}'::jsonb, 'Sensitive', 'Sensible')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-industries-AGRICULTURE', 'optset-industries', 'AGRICULTURE', 10, '{}'::jsonb, 'Agriculture', 'Agriculture'),
    ('opt-industries-CONSTRUCTION', 'optset-industries', 'CONSTRUCTION', 20, '{}'::jsonb, 'Construction and architecture', 'Construction et architecture'),
    ('opt-industries-BANKING_FINANCE', 'optset-industries', 'BANKING_FINANCE', 30, '{}'::jsonb, 'Banking and finance', 'Banque et finance'),
    ('opt-industries-CLEANING_FACILITIES', 'optset-industries', 'CLEANING_FACILITIES', 40, '{}'::jsonb, 'Cleaning and facilities', 'Nettoyage et services généraux'),
    ('opt-industries-EDUCATION', 'optset-industries', 'EDUCATION', 50, '{}'::jsonb, 'Education', 'Éducation'),
    ('opt-industries-ENGINEERING', 'optset-industries', 'ENGINEERING', 60, '{}'::jsonb, 'Engineering', 'Ingénierie'),
    ('opt-industries-FOOD_HOSPITALITY', 'optset-industries', 'FOOD_HOSPITALITY', 70, '{}'::jsonb, 'Food and hospitality', 'Restauration et hôtellerie'),
    ('opt-industries-HEALTH', 'optset-industries', 'HEALTH', 80, '{}'::jsonb, 'Health', 'Santé'),
    ('opt-industries-HR_ADMIN', 'optset-industries', 'HR_ADMIN', 90, '{}'::jsonb, 'Administration and HR', 'Administration et RH'),
    ('opt-industries-IT_TELECOM', 'optset-industries', 'IT_TELECOM', 100, '{}'::jsonb, 'IT and telecom', 'Informatique et télécoms'),
    ('opt-industries-LEGAL', 'optset-industries', 'LEGAL', 110, '{}'::jsonb, 'Legal', 'Juridique'),
    ('opt-industries-LOGISTICS_TRANSPORT', 'optset-industries', 'LOGISTICS_TRANSPORT', 120, '{}'::jsonb, 'Logistics and transport', 'Logistique et transport'),
    ('opt-industries-MARKETING_SALES', 'optset-industries', 'MARKETING_SALES', 130, '{}'::jsonb, 'Marketing and sales', 'Marketing et ventes'),
    ('opt-industries-MEDIA_ARTS', 'optset-industries', 'MEDIA_ARTS', 140, '{}'::jsonb, 'Media and arts', 'Médias et arts'),
    ('opt-industries-MINING_ENERGY', 'optset-industries', 'MINING_ENERGY', 150, '{}'::jsonb, 'Mining and energy', 'Mines et énergie'),
    ('opt-industries-NGO_SOCIAL', 'optset-industries', 'NGO_SOCIAL', 160, '{}'::jsonb, 'NGO and social work', 'ONG et action sociale'),
    ('opt-industries-RETAIL', 'optset-industries', 'RETAIL', 170, '{}'::jsonb, 'Retail', 'Commerce de détail'),
    ('opt-industries-SECURITY', 'optset-industries', 'SECURITY', 180, '{}'::jsonb, 'Security', 'Sécurité'),
    ('opt-industries-TRADES', 'optset-industries', 'TRADES', 190, '{}'::jsonb, 'Skilled trades', 'Métiers techniques'),
    ('opt-industries-OTHER', 'optset-industries', 'OTHER', 200, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-contract_types-PERMANENT', 'optset-contract_types', 'PERMANENT', 10, '{}'::jsonb, 'Permanent', 'CDI'),
    ('opt-contract_types-FIXED_TERM', 'optset-contract_types', 'FIXED_TERM', 20, '{}'::jsonb, 'Fixed term', 'CDD'),
    ('opt-contract_types-INTERNSHIP', 'optset-contract_types', 'INTERNSHIP', 30, '{}'::jsonb, 'Internship', 'Stage'),
    ('opt-contract_types-DAILY', 'optset-contract_types', 'DAILY', 40, '{}'::jsonb, 'Daily work', 'Journalier'),
    ('opt-contract_types-FREELANCE', 'optset-contract_types', 'FREELANCE', 50, '{}'::jsonb, 'Freelance', 'Freelance')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-work_schedules-FULL_TIME', 'optset-work_schedules', 'FULL_TIME', 10, '{}'::jsonb, 'Full time', 'Temps plein'),
    ('opt-work_schedules-PART_TIME', 'optset-work_schedules', 'PART_TIME', 20, '{}'::jsonb, 'Part time', 'Temps partiel'),
    ('opt-work_schedules-SHIFTS', 'optset-work_schedules', 'SHIFTS', 30, '{}'::jsonb, 'Shifts', 'Travail posté'),
    ('opt-work_schedules-REMOTE', 'optset-work_schedules', 'REMOTE', 40, '{}'::jsonb, 'Remote', 'À distance')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-experience_levels-NONE', 'optset-experience_levels', 'NONE', 10, '{}'::jsonb, 'No experience', 'Aucune expérience'),
    ('opt-experience_levels-YEARS_1', 'optset-experience_levels', 'YEARS_1', 20, '{}'::jsonb, '1 year or more', '1 an ou plus'),
    ('opt-experience_levels-YEARS_3', 'optset-experience_levels', 'YEARS_3', 30, '{}'::jsonb, '3 years or more', '3 ans ou plus'),
    ('opt-experience_levels-YEARS_5', 'optset-experience_levels', 'YEARS_5', 40, '{}'::jsonb, '5 years or more', '5 ans ou plus'),
    ('opt-experience_levels-YEARS_10', 'optset-experience_levels', 'YEARS_10', 50, '{}'::jsonb, '10 years or more', '10 ans ou plus')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-education_levels-NONE', 'optset-education_levels', 'NONE', 10, '{}'::jsonb, 'No formal education', 'Aucun diplôme'),
    ('opt-education_levels-PRIMARY', 'optset-education_levels', 'PRIMARY', 20, '{}'::jsonb, 'Primary', 'Primaire'),
    ('opt-education_levels-SECONDARY', 'optset-education_levels', 'SECONDARY', 30, '{}'::jsonb, 'Secondary', 'Secondaire'),
    ('opt-education_levels-VOCATIONAL', 'optset-education_levels', 'VOCATIONAL', 40, '{}'::jsonb, 'Vocational', 'Formation professionnelle'),
    ('opt-education_levels-BACHELOR', 'optset-education_levels', 'BACHELOR', 50, '{}'::jsonb, 'Bachelor', 'Licence'),
    ('opt-education_levels-MASTER', 'optset-education_levels', 'MASTER', 60, '{}'::jsonb, 'Master', 'Master'),
    ('opt-education_levels-DOCTORATE', 'optset-education_levels', 'DOCTORATE', 70, '{}'::jsonb, 'Doctorate', 'Doctorat')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-spoken_languages-FRENCH', 'optset-spoken_languages', 'FRENCH', 10, '{}'::jsonb, 'French', 'Français'),
    ('opt-spoken_languages-ENGLISH', 'optset-spoken_languages', 'ENGLISH', 20, '{}'::jsonb, 'English', 'Anglais'),
    ('opt-spoken_languages-LINGALA', 'optset-spoken_languages', 'LINGALA', 30, '{}'::jsonb, 'Lingala', 'Lingala'),
    ('opt-spoken_languages-SWAHILI', 'optset-spoken_languages', 'SWAHILI', 40, '{}'::jsonb, 'Swahili', 'Swahili'),
    ('opt-spoken_languages-KIKONGO', 'optset-spoken_languages', 'KIKONGO', 50, '{}'::jsonb, 'Kikongo', 'Kikongo'),
    ('opt-spoken_languages-TSHILUBA', 'optset-spoken_languages', 'TSHILUBA', 60, '{}'::jsonb, 'Tshiluba', 'Tshiluba')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-job_benefits-TRANSPORT', 'optset-job_benefits', 'TRANSPORT', 10, '{}'::jsonb, 'Transport', 'Transport'),
    ('opt-job_benefits-HOUSING', 'optset-job_benefits', 'HOUSING', 20, '{}'::jsonb, 'Housing', 'Logement'),
    ('opt-job_benefits-MEALS', 'optset-job_benefits', 'MEALS', 30, '{}'::jsonb, 'Meals', 'Repas'),
    ('opt-job_benefits-INSURANCE', 'optset-job_benefits', 'INSURANCE', 40, '{}'::jsonb, 'Insurance', 'Assurance'),
    ('opt-job_benefits-BONUS', 'optset-job_benefits', 'BONUS', 50, '{}'::jsonb, 'Bonus', 'Prime')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-apply_methods-IN_APP', 'optset-apply_methods', 'IN_APP', 10, '{}'::jsonb, 'In the app', 'Dans l’application'),
    ('opt-apply_methods-PHONE', 'optset-apply_methods', 'PHONE', 20, '{}'::jsonb, 'Phone', 'Téléphone'),
    ('opt-apply_methods-EMAIL', 'optset-apply_methods', 'EMAIL', 30, '{}'::jsonb, 'Email', 'E-mail'),
    ('opt-apply_methods-EXTERNAL_LINK', 'optset-apply_methods', 'EXTERNAL_LINK', 40, '{}'::jsonb, 'External link', 'Lien externe')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-work_location_types-ON_SITE', 'optset-work_location_types', 'ON_SITE', 10, '{}'::jsonb, 'On site', 'Sur site'),
    ('opt-work_location_types-REMOTE', 'optset-work_location_types', 'REMOTE', 20, '{}'::jsonb, 'Remote', 'À distance'),
    ('opt-work_location_types-HYBRID', 'optset-work_location_types', 'HYBRID', 30, '{}'::jsonb, 'Hybrid', 'Hybride')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-availabilities-IMMEDIATE', 'optset-availabilities', 'IMMEDIATE', 10, '{}'::jsonb, 'Immediately', 'Immédiatement'),
    ('opt-availabilities-ONE_WEEK', 'optset-availabilities', 'ONE_WEEK', 20, '{}'::jsonb, 'Within a week', 'Sous une semaine'),
    ('opt-availabilities-ONE_MONTH', 'optset-availabilities', 'ONE_MONTH', 30, '{}'::jsonb, 'Within a month', 'Sous un mois'),
    ('opt-availabilities-FLEXIBLE', 'optset-availabilities', 'FLEXIBLE', 40, '{}'::jsonb, 'Flexible', 'Flexible')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-pricing_bases-PER_HOUR', 'optset-pricing_bases', 'PER_HOUR', 10, '{}'::jsonb, 'Per hour', 'Par heure'),
    ('opt-pricing_bases-PER_DAY', 'optset-pricing_bases', 'PER_DAY', 20, '{}'::jsonb, 'Per day', 'Par jour'),
    ('opt-pricing_bases-PER_JOB', 'optset-pricing_bases', 'PER_JOB', 30, '{}'::jsonb, 'Per job', 'Par prestation'),
    ('opt-pricing_bases-PER_M2', 'optset-pricing_bases', 'PER_M2', 40, '{}'::jsonb, 'Per square metre', 'Par mètre carré'),
    ('opt-pricing_bases-FROM_PRICE', 'optset-pricing_bases', 'FROM_PRICE', 50, '{}'::jsonb, 'From price', 'À partir de'),
    ('opt-pricing_bases-ON_QUOTE', 'optset-pricing_bases', 'ON_QUOTE', 60, '{}'::jsonb, 'On quote', 'Sur devis')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-provider_types-INDIVIDUAL', 'optset-provider_types', 'INDIVIDUAL', 10, '{}'::jsonb, 'Individual', 'Particulier'),
    ('opt-provider_types-COMPANY', 'optset-provider_types', 'COMPANY', 20, '{}'::jsonb, 'Company', 'Entreprise')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-weekdays-MON', 'optset-weekdays', 'MON', 10, '{}'::jsonb, 'Monday', 'Lundi'),
    ('opt-weekdays-TUE', 'optset-weekdays', 'TUE', 20, '{}'::jsonb, 'Tuesday', 'Mardi'),
    ('opt-weekdays-WED', 'optset-weekdays', 'WED', 30, '{}'::jsonb, 'Wednesday', 'Mercredi'),
    ('opt-weekdays-THU', 'optset-weekdays', 'THU', 40, '{}'::jsonb, 'Thursday', 'Jeudi'),
    ('opt-weekdays-FRI', 'optset-weekdays', 'FRI', 50, '{}'::jsonb, 'Friday', 'Vendredi'),
    ('opt-weekdays-SAT', 'optset-weekdays', 'SAT', 60, '{}'::jsonb, 'Saturday', 'Samedi'),
    ('opt-weekdays-SUN', 'optset-weekdays', 'SUN', 70, '{}'::jsonb, 'Sunday', 'Dimanche')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-service_coverage-WHOLE_CITY', 'optset-service_coverage', 'WHOLE_CITY', 10, '{}'::jsonb, 'Whole city', 'Toute la ville'),
    ('opt-service_coverage-SEVERAL_COMMUNES', 'optset-service_coverage', 'SEVERAL_COMMUNES', 20, '{}'::jsonb, 'Several communes', 'Plusieurs communes'),
    ('opt-service_coverage-CLIENT_PLACE', 'optset-service_coverage', 'CLIENT_PLACE', 30, '{}'::jsonb, 'At the client’s place', 'Chez le client'),
    ('opt-service_coverage-AT_PROVIDER', 'optset-service_coverage', 'AT_PROVIDER', 40, '{}'::jsonb, 'At my premises', 'Dans mes locaux'),
    ('opt-service_coverage-REMOTE', 'optset-service_coverage', 'REMOTE', 50, '{}'::jsonb, 'Remote', 'À distance')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-certifications-ISO', 'optset-certifications', 'ISO', 10, '{}'::jsonb, 'ISO certified', 'Certifié ISO'),
    ('opt-certifications-HACCP', 'optset-certifications', 'HACCP', 20, '{}'::jsonb, 'HACCP', 'HACCP'),
    ('opt-certifications-HALAL', 'optset-certifications', 'HALAL', 30, '{}'::jsonb, 'Halal', 'Halal'),
    ('opt-certifications-ORGANIC', 'optset-certifications', 'ORGANIC', 40, '{}'::jsonb, 'Organic', 'Biologique'),
    ('opt-certifications-LICENSED_ELECTRICIAN', 'optset-certifications', 'LICENSED_ELECTRICIAN', 50, '{}'::jsonb, 'Licensed electrician', 'Électricien agréé'),
    ('opt-certifications-LICENSED_PLUMBER', 'optset-certifications', 'LICENSED_PLUMBER', 60, '{}'::jsonb, 'Licensed plumber', 'Plombier agréé'),
    ('opt-certifications-DRIVING_LICENCE_PRO', 'optset-certifications', 'DRIVING_LICENCE_PRO', 70, '{}'::jsonb, 'Professional driving licence', 'Permis professionnel'),
    ('opt-certifications-TEACHING_DIPLOMA', 'optset-certifications', 'TEACHING_DIPLOMA', 80, '{}'::jsonb, 'Teaching diploma', 'Diplôme d’enseignement'),
    ('opt-certifications-OTHER', 'optset-certifications', 'OTHER', 90, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-service_types_repair_building-PLUMBING', 'optset-service_types_repair_building', 'PLUMBING', 10, '{}'::jsonb, 'Plumbing', 'Plomberie'),
    ('opt-service_types_repair_building-ELECTRICAL', 'optset-service_types_repair_building', 'ELECTRICAL', 20, '{}'::jsonb, 'Electrical', 'Électricité'),
    ('opt-service_types_repair_building-CARPENTRY', 'optset-service_types_repair_building', 'CARPENTRY', 30, '{}'::jsonb, 'Carpentry', 'Menuiserie'),
    ('opt-service_types_repair_building-MASONRY', 'optset-service_types_repair_building', 'MASONRY', 40, '{}'::jsonb, 'Masonry', 'Maçonnerie'),
    ('opt-service_types_repair_building-PAINTING', 'optset-service_types_repair_building', 'PAINTING', 50, '{}'::jsonb, 'Painting', 'Peinture'),
    ('opt-service_types_repair_building-ROOFING', 'optset-service_types_repair_building', 'ROOFING', 60, '{}'::jsonb, 'Roofing', 'Toiture'),
    ('opt-service_types_repair_building-WELDING', 'optset-service_types_repair_building', 'WELDING', 70, '{}'::jsonb, 'Welding', 'Soudure'),
    ('opt-service_types_repair_building-TILING', 'optset-service_types_repair_building', 'TILING', 80, '{}'::jsonb, 'Tiling', 'Carrelage'),
    ('opt-service_types_repair_building-AC_REPAIR', 'optset-service_types_repair_building', 'AC_REPAIR', 90, '{}'::jsonb, 'Air conditioning', 'Climatisation'),
    ('opt-service_types_repair_building-OTHER', 'optset-service_types_repair_building', 'OTHER', 100, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-service_types_cleaning-HOME_CLEANING', 'optset-service_types_cleaning', 'HOME_CLEANING', 10, '{}'::jsonb, 'Home cleaning', 'Ménage à domicile'),
    ('opt-service_types_cleaning-OFFICE_CLEANING', 'optset-service_types_cleaning', 'OFFICE_CLEANING', 20, '{}'::jsonb, 'Office cleaning', 'Nettoyage de bureaux'),
    ('opt-service_types_cleaning-LAUNDRY', 'optset-service_types_cleaning', 'LAUNDRY', 30, '{}'::jsonb, 'Laundry', 'Blanchisserie'),
    ('opt-service_types_cleaning-DEEP_CLEANING', 'optset-service_types_cleaning', 'DEEP_CLEANING', 40, '{}'::jsonb, 'Deep cleaning', 'Nettoyage en profondeur'),
    ('opt-service_types_cleaning-FUMIGATION', 'optset-service_types_cleaning', 'FUMIGATION', 50, '{}'::jsonb, 'Pest control', 'Désinsectisation'),
    ('opt-service_types_cleaning-OTHER', 'optset-service_types_cleaning', 'OTHER', 60, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-service_types_transport_moving-MOVING', 'optset-service_types_transport_moving', 'MOVING', 10, '{}'::jsonb, 'House moving', 'Déménagement'),
    ('opt-service_types_transport_moving-FREIGHT', 'optset-service_types_transport_moving', 'FREIGHT', 20, '{}'::jsonb, 'Freight', 'Transport de marchandises'),
    ('opt-service_types_transport_moving-TAXI', 'optset-service_types_transport_moving', 'TAXI', 30, '{}'::jsonb, 'Taxi and rides', 'Taxi et courses'),
    ('opt-service_types_transport_moving-COURIER', 'optset-service_types_transport_moving', 'COURIER', 40, '{}'::jsonb, 'Courier', 'Coursier'),
    ('opt-service_types_transport_moving-AIRPORT_TRANSFER', 'optset-service_types_transport_moving', 'AIRPORT_TRANSFER', 50, '{}'::jsonb, 'Airport transfer', 'Transfert aéroport'),
    ('opt-service_types_transport_moving-OTHER', 'optset-service_types_transport_moving', 'OTHER', 60, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-service_types_beauty-HAIRDRESSING', 'optset-service_types_beauty', 'HAIRDRESSING', 10, '{}'::jsonb, 'Hairdressing', 'Coiffure'),
    ('opt-service_types_beauty-BARBER', 'optset-service_types_beauty', 'BARBER', 20, '{}'::jsonb, 'Barber', 'Barbier'),
    ('opt-service_types_beauty-MAKEUP', 'optset-service_types_beauty', 'MAKEUP', 30, '{}'::jsonb, 'Makeup', 'Maquillage'),
    ('opt-service_types_beauty-NAILS', 'optset-service_types_beauty', 'NAILS', 40, '{}'::jsonb, 'Nails', 'Ongles'),
    ('opt-service_types_beauty-MASSAGE', 'optset-service_types_beauty', 'MASSAGE', 50, '{}'::jsonb, 'Massage', 'Massage'),
    ('opt-service_types_beauty-OTHER', 'optset-service_types_beauty', 'OTHER', 60, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-service_types_tutoring-PRIMARY_TUTORING', 'optset-service_types_tutoring', 'PRIMARY_TUTORING', 10, '{}'::jsonb, 'Primary tutoring', 'Soutien primaire'),
    ('opt-service_types_tutoring-SECONDARY_TUTORING', 'optset-service_types_tutoring', 'SECONDARY_TUTORING', 20, '{}'::jsonb, 'Secondary tutoring', 'Soutien secondaire'),
    ('opt-service_types_tutoring-LANGUAGE_COURSES', 'optset-service_types_tutoring', 'LANGUAGE_COURSES', 30, '{}'::jsonb, 'Language courses', 'Cours de langues'),
    ('opt-service_types_tutoring-COMPUTER_TRAINING', 'optset-service_types_tutoring', 'COMPUTER_TRAINING', 40, '{}'::jsonb, 'Computer training', 'Formation informatique'),
    ('opt-service_types_tutoring-MUSIC_LESSONS', 'optset-service_types_tutoring', 'MUSIC_LESSONS', 50, '{}'::jsonb, 'Music lessons', 'Cours de musique'),
    ('opt-service_types_tutoring-DRIVING_SCHOOL', 'optset-service_types_tutoring', 'DRIVING_SCHOOL', 60, '{}'::jsonb, 'Driving lessons', 'Auto-école'),
    ('opt-service_types_tutoring-OTHER', 'optset-service_types_tutoring', 'OTHER', 70, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-service_types_events_catering-CATERING', 'optset-service_types_events_catering', 'CATERING', 10, '{}'::jsonb, 'Catering', 'Traiteur'),
    ('opt-service_types_events_catering-DJ_SOUND', 'optset-service_types_events_catering', 'DJ_SOUND', 20, '{}'::jsonb, 'DJ and sound', 'DJ et sonorisation'),
    ('opt-service_types_events_catering-DECORATION', 'optset-service_types_events_catering', 'DECORATION', 30, '{}'::jsonb, 'Decoration', 'Décoration'),
    ('opt-service_types_events_catering-EVENT_PLANNING', 'optset-service_types_events_catering', 'EVENT_PLANNING', 40, '{}'::jsonb, 'Event planning', 'Organisation d’événements'),
    ('opt-service_types_events_catering-TENTS_CHAIRS', 'optset-service_types_events_catering', 'TENTS_CHAIRS', 50, '{}'::jsonb, 'Tents and chairs hire', 'Location de bâches et chaises'),
    ('opt-service_types_events_catering-OTHER', 'optset-service_types_events_catering', 'OTHER', 60, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-service_types_it_design-WEB_DEVELOPMENT', 'optset-service_types_it_design', 'WEB_DEVELOPMENT', 10, '{}'::jsonb, 'Web development', 'Développement web'),
    ('opt-service_types_it_design-MOBILE_DEVELOPMENT', 'optset-service_types_it_design', 'MOBILE_DEVELOPMENT', 20, '{}'::jsonb, 'Mobile development', 'Développement mobile'),
    ('opt-service_types_it_design-GRAPHIC_DESIGN', 'optset-service_types_it_design', 'GRAPHIC_DESIGN', 30, '{}'::jsonb, 'Graphic design', 'Design graphique'),
    ('opt-service_types_it_design-IT_SUPPORT', 'optset-service_types_it_design', 'IT_SUPPORT', 40, '{}'::jsonb, 'IT support', 'Support informatique'),
    ('opt-service_types_it_design-CCTV_INSTALL', 'optset-service_types_it_design', 'CCTV_INSTALL', 50, '{}'::jsonb, 'CCTV and networks', 'Vidéosurveillance et réseaux'),
    ('opt-service_types_it_design-OTHER', 'optset-service_types_it_design', 'OTHER', 60, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-service_types_legal_accounting-LAWYER', 'optset-service_types_legal_accounting', 'LAWYER', 10, '{}'::jsonb, 'Lawyer', 'Avocat'),
    ('opt-service_types_legal_accounting-NOTARY', 'optset-service_types_legal_accounting', 'NOTARY', 20, '{}'::jsonb, 'Notary', 'Notaire'),
    ('opt-service_types_legal_accounting-ACCOUNTING', 'optset-service_types_legal_accounting', 'ACCOUNTING', 30, '{}'::jsonb, 'Accounting', 'Comptabilité'),
    ('opt-service_types_legal_accounting-TAX', 'optset-service_types_legal_accounting', 'TAX', 40, '{}'::jsonb, 'Tax advice', 'Conseil fiscal'),
    ('opt-service_types_legal_accounting-TRANSLATION', 'optset-service_types_legal_accounting', 'TRANSLATION', 50, '{}'::jsonb, 'Translation', 'Traduction'),
    ('opt-service_types_legal_accounting-OTHER', 'optset-service_types_legal_accounting', 'OTHER', 60, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-service_types_electronics_repair-PHONE_REPAIR', 'optset-service_types_electronics_repair', 'PHONE_REPAIR', 10, '{}'::jsonb, 'Phone repair', 'Réparation de téléphones'),
    ('opt-service_types_electronics_repair-LAPTOP_REPAIR', 'optset-service_types_electronics_repair', 'LAPTOP_REPAIR', 20, '{}'::jsonb, 'Laptop repair', 'Réparation d’ordinateurs'),
    ('opt-service_types_electronics_repair-TV_REPAIR', 'optset-service_types_electronics_repair', 'TV_REPAIR', 30, '{}'::jsonb, 'TV repair', 'Réparation de téléviseurs'),
    ('opt-service_types_electronics_repair-APPLIANCE_REPAIR', 'optset-service_types_electronics_repair', 'APPLIANCE_REPAIR', 40, '{}'::jsonb, 'Appliance repair', 'Réparation d’électroménager'),
    ('opt-service_types_electronics_repair-SOLAR_INSTALL', 'optset-service_types_electronics_repair', 'SOLAR_INSTALL', 50, '{}'::jsonb, 'Solar installation', 'Installation solaire'),
    ('opt-service_types_electronics_repair-OTHER', 'optset-service_types_electronics_repair', 'OTHER', 60, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-service_types_auto-MECHANIC', 'optset-service_types_auto', 'MECHANIC', 10, '{}'::jsonb, 'Mechanic', 'Mécanique'),
    ('opt-service_types_auto-BODYWORK', 'optset-service_types_auto', 'BODYWORK', 20, '{}'::jsonb, 'Bodywork', 'Carrosserie'),
    ('opt-service_types_auto-CAR_WASH', 'optset-service_types_auto', 'CAR_WASH', 30, '{}'::jsonb, 'Car wash', 'Lavage auto'),
    ('opt-service_types_auto-TOWING', 'optset-service_types_auto', 'TOWING', 40, '{}'::jsonb, 'Towing', 'Dépannage'),
    ('opt-service_types_auto-ELECTRICAL_AUTO', 'optset-service_types_auto', 'ELECTRICAL_AUTO', 50, '{}'::jsonb, 'Auto electrics', 'Électricité auto'),
    ('opt-service_types_auto-OTHER', 'optset-service_types_auto', 'OTHER', 60, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-service_types_photo_video-WEDDING', 'optset-service_types_photo_video', 'WEDDING', 10, '{}'::jsonb, 'Weddings', 'Mariages'),
    ('opt-service_types_photo_video-PORTRAIT', 'optset-service_types_photo_video', 'PORTRAIT', 20, '{}'::jsonb, 'Portraits', 'Portraits'),
    ('opt-service_types_photo_video-EVENT_COVERAGE', 'optset-service_types_photo_video', 'EVENT_COVERAGE', 30, '{}'::jsonb, 'Event coverage', 'Couverture d’événements'),
    ('opt-service_types_photo_video-DRONE', 'optset-service_types_photo_video', 'DRONE', 40, '{}'::jsonb, 'Drone footage', 'Prises de vue par drone'),
    ('opt-service_types_photo_video-VIDEO_EDITING', 'optset-service_types_photo_video', 'VIDEO_EDITING', 50, '{}'::jsonb, 'Video editing', 'Montage vidéo'),
    ('opt-service_types_photo_video-OTHER', 'optset-service_types_photo_video', 'OTHER', 60, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-service_types_domestic_help-HOUSEKEEPER', 'optset-service_types_domestic_help', 'HOUSEKEEPER', 10, '{}'::jsonb, 'Housekeeper', 'Femme de ménage'),
    ('opt-service_types_domestic_help-NANNY', 'optset-service_types_domestic_help', 'NANNY', 20, '{}'::jsonb, 'Nanny', 'Nounou'),
    ('opt-service_types_domestic_help-COOK', 'optset-service_types_domestic_help', 'COOK', 30, '{}'::jsonb, 'Cook', 'Cuisinier'),
    ('opt-service_types_domestic_help-GARDENER', 'optset-service_types_domestic_help', 'GARDENER', 40, '{}'::jsonb, 'Gardener', 'Jardinier'),
    ('opt-service_types_domestic_help-DRIVER', 'optset-service_types_domestic_help', 'DRIVER', 50, '{}'::jsonb, 'Driver', 'Chauffeur'),
    ('opt-service_types_domestic_help-CARER', 'optset-service_types_domestic_help', 'CARER', 60, '{}'::jsonb, 'Carer', 'Aide-soignant à domicile'),
    ('opt-service_types_domestic_help-OTHER', 'optset-service_types_domestic_help', 'OTHER', 70, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-service_types_security-GUARD', 'optset-service_types_security', 'GUARD', 10, '{}'::jsonb, 'Security guard', 'Gardiennage'),
    ('opt-service_types_security-CCTV_ALARM', 'optset-service_types_security', 'CCTV_ALARM', 20, '{}'::jsonb, 'CCTV and alarms', 'Vidéosurveillance et alarmes'),
    ('opt-service_types_security-ELECTRIC_FENCE', 'optset-service_types_security', 'ELECTRIC_FENCE', 30, '{}'::jsonb, 'Electric fencing', 'Clôture électrique'),
    ('opt-service_types_security-BODYGUARD', 'optset-service_types_security', 'BODYGUARD', 40, '{}'::jsonb, 'Close protection', 'Protection rapprochée'),
    ('opt-service_types_security-OTHER', 'optset-service_types_security', 'OTHER', 50, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-service_types_health_wellness-NURSING', 'optset-service_types_health_wellness', 'NURSING', 10, '{}'::jsonb, 'Nursing', 'Soins infirmiers'),
    ('opt-service_types_health_wellness-PHYSIOTHERAPY', 'optset-service_types_health_wellness', 'PHYSIOTHERAPY', 20, '{}'::jsonb, 'Physiotherapy', 'Kinésithérapie'),
    ('opt-service_types_health_wellness-FITNESS_COACH', 'optset-service_types_health_wellness', 'FITNESS_COACH', 30, '{}'::jsonb, 'Fitness coaching', 'Coaching sportif'),
    ('opt-service_types_health_wellness-NUTRITION', 'optset-service_types_health_wellness', 'NUTRITION', 40, '{}'::jsonb, 'Nutrition', 'Nutrition'),
    ('opt-service_types_health_wellness-TRADITIONAL_MEDICINE', 'optset-service_types_health_wellness', 'TRADITIONAL_MEDICINE', 50, '{}'::jsonb, 'Traditional medicine', 'Médecine traditionnelle'),
    ('opt-service_types_health_wellness-OTHER', 'optset-service_types_health_wellness', 'OTHER', 60, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-business_types-SHOP', 'optset-business_types', 'SHOP', 10, '{}'::jsonb, 'Shop', 'Boutique'),
    ('opt-business_types-RESTAURANT', 'optset-business_types', 'RESTAURANT', 20, '{}'::jsonb, 'Restaurant', 'Restaurant'),
    ('opt-business_types-BAR', 'optset-business_types', 'BAR', 30, '{}'::jsonb, 'Bar', 'Bar'),
    ('opt-business_types-SALON', 'optset-business_types', 'SALON', 40, '{}'::jsonb, 'Salon', 'Salon'),
    ('opt-business_types-WORKSHOP', 'optset-business_types', 'WORKSHOP', 50, '{}'::jsonb, 'Workshop', 'Atelier'),
    ('opt-business_types-FARM', 'optset-business_types', 'FARM', 60, '{}'::jsonb, 'Farm', 'Ferme'),
    ('opt-business_types-HOTEL', 'optset-business_types', 'HOTEL', 70, '{}'::jsonb, 'Hotel or guest house', 'Hôtel ou maison d’hôtes'),
    ('opt-business_types-SCHOOL', 'optset-business_types', 'SCHOOL', 80, '{}'::jsonb, 'School', 'École'),
    ('opt-business_types-PHARMACY', 'optset-business_types', 'PHARMACY', 90, '{}'::jsonb, 'Pharmacy', 'Pharmacie'),
    ('opt-business_types-LOGISTICS', 'optset-business_types', 'LOGISTICS', 100, '{}'::jsonb, 'Logistics', 'Logistique'),
    ('opt-business_types-OTHER', 'optset-business_types', 'OTHER', 110, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-business_includes-PREMISES', 'optset-business_includes', 'PREMISES', 10, '{}'::jsonb, 'Premises', 'Locaux'),
    ('opt-business_includes-STOCK', 'optset-business_includes', 'STOCK', 20, '{}'::jsonb, 'Stock', 'Stock'),
    ('opt-business_includes-EQUIPMENT', 'optset-business_includes', 'EQUIPMENT', 30, '{}'::jsonb, 'Equipment', 'Équipement'),
    ('opt-business_includes-LICENCES', 'optset-business_includes', 'LICENCES', 40, '{}'::jsonb, 'Licences', 'Licences'),
    ('opt-business_includes-STAFF', 'optset-business_includes', 'STAFF', 50, '{}'::jsonb, 'Staff', 'Personnel'),
    ('opt-business_includes-CUSTOMERS', 'optset-business_includes', 'CUSTOMERS', 60, '{}'::jsonb, 'Customer base', 'Clientèle')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-quality_grades-GRADE_A', 'optset-quality_grades', 'GRADE_A', 10, '{}'::jsonb, 'Grade A', 'Qualité A'),
    ('opt-quality_grades-GRADE_B', 'optset-quality_grades', 'GRADE_B', 20, '{}'::jsonb, 'Grade B', 'Qualité B'),
    ('opt-quality_grades-GRADE_C', 'optset-quality_grades', 'GRADE_C', 30, '{}'::jsonb, 'Grade C', 'Qualité C')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-livestock_species-CATTLE', 'optset-livestock_species', 'CATTLE', 10, '{}'::jsonb, 'Cattle', 'Bovins'),
    ('opt-livestock_species-GOAT', 'optset-livestock_species', 'GOAT', 20, '{}'::jsonb, 'Goats', 'Chèvres'),
    ('opt-livestock_species-SHEEP', 'optset-livestock_species', 'SHEEP', 30, '{}'::jsonb, 'Sheep', 'Moutons'),
    ('opt-livestock_species-PIG', 'optset-livestock_species', 'PIG', 40, '{}'::jsonb, 'Pigs', 'Porcs'),
    ('opt-livestock_species-CHICKEN', 'optset-livestock_species', 'CHICKEN', 50, '{}'::jsonb, 'Chickens', 'Poulets'),
    ('opt-livestock_species-DUCK', 'optset-livestock_species', 'DUCK', 60, '{}'::jsonb, 'Ducks', 'Canards'),
    ('opt-livestock_species-RABBIT', 'optset-livestock_species', 'RABBIT', 70, '{}'::jsonb, 'Rabbits', 'Lapins'),
    ('opt-livestock_species-OTHER', 'optset-livestock_species', 'OTHER', 80, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-animal_sexes-MALE', 'optset-animal_sexes', 'MALE', 10, '{}'::jsonb, 'Male', 'Mâle'),
    ('opt-animal_sexes-FEMALE', 'optset-animal_sexes', 'FEMALE', 20, '{}'::jsonb, 'Female', 'Femelle'),
    ('opt-animal_sexes-MIXED', 'optset-animal_sexes', 'MIXED', 30, '{}'::jsonb, 'Mixed', 'Mixte')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-packaging_types-BAG', 'optset-packaging_types', 'BAG', 10, '{}'::jsonb, 'Bag', 'Sac'),
    ('opt-packaging_types-BOTTLE', 'optset-packaging_types', 'BOTTLE', 20, '{}'::jsonb, 'Bottle', 'Bouteille'),
    ('opt-packaging_types-CAN', 'optset-packaging_types', 'CAN', 30, '{}'::jsonb, 'Can', 'Boîte'),
    ('opt-packaging_types-BOX', 'optset-packaging_types', 'BOX', 40, '{}'::jsonb, 'Box', 'Carton'),
    ('opt-packaging_types-BULK', 'optset-packaging_types', 'BULK', 50, '{}'::jsonb, 'Bulk', 'Vrac'),
    ('opt-packaging_types-SACHET', 'optset-packaging_types', 'SACHET', 60, '{}'::jsonb, 'Sachet', 'Sachet')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-kids_age_ranges-M0_6', 'optset-kids_age_ranges', 'M0_6', 10, '{}'::jsonb, '0-6 months', '0-6 mois'),
    ('opt-kids_age_ranges-M6_12', 'optset-kids_age_ranges', 'M6_12', 20, '{}'::jsonb, '6-12 months', '6-12 mois'),
    ('opt-kids_age_ranges-Y1_3', 'optset-kids_age_ranges', 'Y1_3', 30, '{}'::jsonb, '1-3 years', '1-3 ans'),
    ('opt-kids_age_ranges-Y3_6', 'optset-kids_age_ranges', 'Y3_6', 40, '{}'::jsonb, '3-6 years', '3-6 ans'),
    ('opt-kids_age_ranges-Y6_10', 'optset-kids_age_ranges', 'Y6_10', 50, '{}'::jsonb, '6-10 years', '6-10 ans'),
    ('opt-kids_age_ranges-Y10_PLUS', 'optset-kids_age_ranges', 'Y10_PLUS', 60, '{}'::jsonb, '10 years and over', '10 ans et plus')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-sport_types-FOOTBALL', 'optset-sport_types', 'FOOTBALL', 10, '{}'::jsonb, 'Football', 'Football'),
    ('opt-sport_types-BASKETBALL', 'optset-sport_types', 'BASKETBALL', 20, '{}'::jsonb, 'Basketball', 'Basketball'),
    ('opt-sport_types-GYM_FITNESS', 'optset-sport_types', 'GYM_FITNESS', 30, '{}'::jsonb, 'Gym and fitness', 'Musculation et fitness'),
    ('opt-sport_types-CYCLING', 'optset-sport_types', 'CYCLING', 40, '{}'::jsonb, 'Cycling', 'Cyclisme'),
    ('opt-sport_types-RUNNING', 'optset-sport_types', 'RUNNING', 50, '{}'::jsonb, 'Running', 'Course à pied'),
    ('opt-sport_types-MARTIAL_ARTS', 'optset-sport_types', 'MARTIAL_ARTS', 60, '{}'::jsonb, 'Martial arts', 'Arts martiaux'),
    ('opt-sport_types-SWIMMING', 'optset-sport_types', 'SWIMMING', 70, '{}'::jsonb, 'Swimming', 'Natation'),
    ('opt-sport_types-TENNIS', 'optset-sport_types', 'TENNIS', 80, '{}'::jsonb, 'Tennis', 'Tennis'),
    ('opt-sport_types-OTHER', 'optset-sport_types', 'OTHER', 90, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-instrument_types-GUITAR', 'optset-instrument_types', 'GUITAR', 10, '{}'::jsonb, 'Guitar', 'Guitare'),
    ('opt-instrument_types-KEYBOARD', 'optset-instrument_types', 'KEYBOARD', 20, '{}'::jsonb, 'Piano and keyboard', 'Piano et clavier'),
    ('opt-instrument_types-DRUMS', 'optset-instrument_types', 'DRUMS', 30, '{}'::jsonb, 'Drums', 'Batterie'),
    ('opt-instrument_types-VIOLIN', 'optset-instrument_types', 'VIOLIN', 40, '{}'::jsonb, 'Violin', 'Violon'),
    ('opt-instrument_types-WIND', 'optset-instrument_types', 'WIND', 50, '{}'::jsonb, 'Wind instrument', 'Instrument à vent'),
    ('opt-instrument_types-TRADITIONAL', 'optset-instrument_types', 'TRADITIONAL', 60, '{}'::jsonb, 'Traditional instrument', 'Instrument traditionnel'),
    ('opt-instrument_types-AUDIO_GEAR', 'optset-instrument_types', 'AUDIO_GEAR', 70, '{}'::jsonb, 'Microphone and audio gear', 'Micro et matériel audio'),
    ('opt-instrument_types-OTHER', 'optset-instrument_types', 'OTHER', 80, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-book_languages-FRENCH', 'optset-book_languages', 'FRENCH', 10, '{}'::jsonb, 'French', 'Français'),
    ('opt-book_languages-ENGLISH', 'optset-book_languages', 'ENGLISH', 20, '{}'::jsonb, 'English', 'Anglais'),
    ('opt-book_languages-LINGALA', 'optset-book_languages', 'LINGALA', 30, '{}'::jsonb, 'Lingala', 'Lingala'),
    ('opt-book_languages-SWAHILI', 'optset-book_languages', 'SWAHILI', 40, '{}'::jsonb, 'Swahili', 'Swahili'),
    ('opt-book_languages-OTHER', 'optset-book_languages', 'OTHER', 50, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-pet_species-DOG', 'optset-pet_species', 'DOG', 10, '{}'::jsonb, 'Dog', 'Chien'),
    ('opt-pet_species-CAT', 'optset-pet_species', 'CAT', 20, '{}'::jsonb, 'Cat', 'Chat'),
    ('opt-pet_species-BIRD', 'optset-pet_species', 'BIRD', 30, '{}'::jsonb, 'Bird', 'Oiseau'),
    ('opt-pet_species-FISH', 'optset-pet_species', 'FISH', 40, '{}'::jsonb, 'Fish', 'Poisson'),
    ('opt-pet_species-RABBIT', 'optset-pet_species', 'RABBIT', 50, '{}'::jsonb, 'Rabbit', 'Lapin'),
    ('opt-pet_species-OTHER', 'optset-pet_species', 'OTHER', 60, '{}'::jsonb, 'Other', 'Autre')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-pet_price_includes-VACCINATION', 'optset-pet_price_includes', 'VACCINATION', 10, '{}'::jsonb, 'Vaccination', 'Vaccination'),
    ('opt-pet_price_includes-REGISTRATION', 'optset-pet_price_includes', 'REGISTRATION', 20, '{}'::jsonb, 'Registration papers', 'Papiers d’enregistrement'),
    ('opt-pet_price_includes-MICROCHIP', 'optset-pet_price_includes', 'MICROCHIP', 30, '{}'::jsonb, 'Microchip', 'Puce électronique'),
    ('opt-pet_price_includes-STARTER_KIT', 'optset-pet_price_includes', 'STARTER_KIT', 40, '{}'::jsonb, 'Starter kit', 'Kit de démarrage')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

INSERT INTO options (id, option_set_id, code, position, status, meta)
SELECT 'opt-amenities-' || a.code, 'optset-amenities', a.code, g.sort_order * 100 + a.sort_order,
    CASE WHEN a.active THEN 'ACTIVE' ELSE 'RETIRED' END,
    jsonb_build_object('group', g.code, 'icon', a.icon)
FROM property_amenities a
JOIN property_amenity_groups g ON g.id = a.group_id
ON CONFLICT DO NOTHING;

INSERT INTO option_translations (option_id, locale, label)
SELECT 'opt-amenities-' || a.code, l.locale, l.label
FROM property_amenities a
CROSS JOIN LATERAL (VALUES ('en', a."nameEn"), ('fr', a."nameFr")) AS l(locale, label)
WHERE btrim(l.label) <> ''
ON CONFLICT DO NOTHING;

INSERT INTO options (id, option_set_id, code, position, status)
SELECT 'opt-document_types-' || d.code, 'optset-document_types', d.code, d.sort_order,
    CASE WHEN d.active THEN 'ACTIVE' ELSE 'RETIRED' END
FROM property_document_types d
ON CONFLICT DO NOTHING;

INSERT INTO option_translations (option_id, locale, label)
SELECT 'opt-document_types-' || d.code, l.locale, l.label
FROM property_document_types d
CROSS JOIN LATERAL (VALUES ('en', d.name_en), ('fr', d.name_fr)) AS l(locale, label)
WHERE btrim(l.label) <> ''
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-document_types-REGISTRATION_CERTIFICATE', 'optset-document_types', 'REGISTRATION_CERTIFICATE', 70, '{}'::jsonb, 'Registration certificate', 'Certificat d’enregistrement'),
    ('opt-document_types-LANDLORD_BOOKLET', 'optset-document_types', 'LANDLORD_BOOKLET', 80, '{}'::jsonb, 'Landlord booklet', 'Livret de logeur'),
    ('opt-document_types-DEED_OF_SALE', 'optset-document_types', 'DEED_OF_SALE', 90, '{}'::jsonb, 'Deed of sale', 'Acte de vente')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;
