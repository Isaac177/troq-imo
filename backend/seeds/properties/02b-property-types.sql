UPDATE stay_properties SET
    property_type = 'HOUSE', area_sqm = 240, plot_area_sqm = 600, bedrooms = 4,
    bathrooms = 3, rooms = 8, document_type = 'TITLE_DEED'
WHERE id = 'seed-prop-goma-lakeside' AND property_type IS NULL;

UPDATE stay_properties SET
    property_type = 'APARTMENT', area_sqm = 110, bedrooms = 3, bathrooms = 2, rooms = 4,
    document_type = 'LEASE'
WHERE id = 'seed-prop-kin-gombe' AND property_type IS NULL;

UPDATE stay_properties SET
    property_type = 'GUEST_HOUSE', area_sqm = 180, bedrooms = 5, bathrooms = 3, rooms = 7,
    document_type = 'TITLE_DEED'
WHERE id = 'seed-prop-goma-ready' AND property_type IS NULL;

INSERT INTO stay_properties
    (id, city_id, "operatorId", timezone, status, "publishedRevision", "nameEn", "nameFr",
     "descriptionEn", "descriptionFr", "addressLine", "verificationStatus",
     property_type, area_sqm, plot_area_sqm, document_type)
VALUES
    ('seed-prop-goma-plot', 'GOMA', 'seed-owner-goma-lake', 'Africa/Lubumbashi', 'DRAFT', 0,
     'Katindo Plot', 'Terrain Katindo', 'Buildable plot close to the main road.', 'Terrain constructible près de la route principale.',
     'Katindo, Goma', 'UNVERIFIED', 'PLOT', 620, 800, 'TITLE_DEED')
ON CONFLICT (id) DO NOTHING;
