INSERT INTO stay_properties
    (id, city_id, "operatorId", timezone, status, "nameEn", "nameFr", "descriptionEn", "descriptionFr",
     "addressLine", latitude, longitude, neighborhood, "houseRulesEn", "houseRulesFr", "petsPolicy", "smokingPolicy",
     "guestContactPhone", "guestContactEmail", amenities, property_type, area_sqm, plot_area_sqm, bedrooms, bathrooms,
     rooms, document_type, furnished_state, parking_spaces, floor_number, total_floors, year_built, building_condition,
     water_supply, electricity_supply, has_guard, has_fence, has_camera, fenced_plot, road_access,
     distance_to_main_road_m, available_from, deposit_months, minimum_lease_months, version)
VALUES
    ('seed-prop-goma-complete-house', 'GOMA', 'seed-owner-goma-lake', 'Africa/Lubumbashi', 'DRAFT',
     'Complete family house in Himbi', 'Maison familiale complète à Himbi',
     'Four bedroom house with a walled garden, a borehole, a generator and a guard. The kitchen was renovated in 2025.',
     'Maison de quatre chambres avec jardin clôturé, forage, groupe électrogène et gardien. La cuisine a été rénovée en 2025.',
     'Avenue des Orchidées 14', -1.6784, 29.2216, 'Himbi',
     'No smoking inside. Quiet hours after 22:00.', 'Interdiction de fumer à l’intérieur. Silence après 22 h.',
     'ON_REQUEST', 'NOT_ALLOWED', '+243 800 000 101', 'complete.house@example.com',
     '["WIFI","PARKING","WATER_TANK","SECURITY","GENERATOR"]'::jsonb, 'HOUSE', 210, 450, 4, 3, 7, 'TITLE_DEED',
     'FURNISHED', 2, 0, 2, 2018, 'GOOD', 'BOREHOLE', 'MIXED', true, true, true, true, 'PAVED', 120,
     '2026-12-15', 2, 6, 1),
    ('seed-prop-goma-incomplete-30', 'GOMA', 'seed-owner-goma-lake', 'Africa/Lubumbashi', 'DRAFT',
     'Small apartment near the road', 'Petit appartement près de la route',
     '', '', 'Route de Katindo', NULL, NULL, '', '', '', '', '', '', '[]'::jsonb, 'APARTMENT', 45, NULL, 1, 1, 2, NULL,
     NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 1),
    ('seed-prop-kin-incomplete-70', 'KIN', 'seed-owner-kin-river', 'Africa/Kinshasa', 'DRAFT',
     'Villa in Gombe with a garden', 'Villa à Gombe avec jardin',
     'Five bedroom villa with a garden and a private terrace. Photos and contact details still need to be added.',
     'Villa de cinq chambres avec jardin et terrasse privée. Les photos et les coordonnées restent à ajouter.',
     'Avenue de la Justice', -4.3167, 15.3032, 'Gombe',
     '', '', NULL, NULL, '', '', '["PARKING","SECURITY"]'::jsonb, 'VILLA', 320, 700, 5, 4, 9, 'TITLE_DEED',
     'SEMI_FURNISHED', 2, 0, 2, 2012, 'GOOD', 'PUBLIC', 'GRID', true, true, false, true, 'PAVED', 60,
     NULL, NULL, NULL, 1)
ON CONFLICT (id) DO NOTHING;

INSERT INTO stay_property_media
    (id, "propertyId", status, "sortOrder", "isCover", "altEn", "altFr", "fileName", "mimeType", "sizeBytes",
     "storageKey", "rejectionReason", "clientKey", "addedByUserId")
VALUES
    ('seed-pmedia-goma-complete-house-1', 'seed-prop-goma-complete-house', 'READY', 1, TRUE,
     'Family house on a quiet street', 'Maison familiale dans une rue calme', 'house-family-street.jpg',
     'image/jpeg', 251223, 'goma/stays/properties/seed-pmedia-goma-house-himbi-1.jpg', NULL,
     'seed-pmedia-goma-complete-house-1-key', 'seed-user-goma-owner'),
    ('seed-pmedia-goma-complete-house-2', 'seed-prop-goma-complete-house', 'READY', 2, FALSE,
     'Brick house seen from the street', 'Maison en briques vue de la rue', 'house-brick-front.jpg',
     'image/jpeg', 303149, 'goma/stays/properties/seed-pmedia-goma-house-himbi-2.jpg', NULL,
     'seed-pmedia-goma-complete-house-2-key', 'seed-user-goma-owner')
ON CONFLICT (id) DO NOTHING;
