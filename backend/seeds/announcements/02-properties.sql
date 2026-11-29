INSERT INTO stay_properties
    (id, city_id, "operatorId", timezone, status, "publishedRevision", "nameEn", "nameFr",
     "descriptionEn", "descriptionFr", "addressLine", "verificationStatus", property_type,
     area_sqm, plot_area_sqm, bedrooms, bathrooms, rooms, document_type, neighborhood)
VALUES
    ('seed-prop-goma-apartment', 'GOMA', 'seed-owner-goma-lake', 'Africa/Lubumbashi', 'PUBLISHED', 0,
     'Himbi Apartment', 'Appartement de Himbi', 'A bright two bedroom apartment.', 'Un appartement lumineux de deux chambres.',
     'Himbi, Goma', 'VERIFIED', 'APARTMENT', 85, NULL, 2, 1, 3, 'LEASE', 'Himbi, Goma'),
    ('seed-prop-kin-plot', 'KIN', 'seed-owner-kin-river', 'Africa/Kinshasa', 'PUBLISHED', 0,
     'Ma Campagne Plot', 'Terrain de Ma Campagne', 'A flat plot with a clear title.', 'Un terrain plat avec un titre clair.',
     'Ma Campagne, Kinshasa', 'VERIFIED', 'PLOT', 1200, 1200, NULL, NULL, NULL, 'TITLE_DEED', 'Ma Campagne, Kinshasa'),
    ('seed-prop-kin-house', 'KIN', 'seed-owner-kin-river', 'Africa/Kinshasa', 'PUBLISHED', 0,
     'Ngaliema House', 'Maison de Ngaliema', 'A family house with a garden.', 'Une maison familiale avec jardin.',
     'Ngaliema, Kinshasa', 'VERIFIED', 'HOUSE', 260, 500, 4, 3, 8, 'TITLE_DEED', 'Ngaliema, Kinshasa')
ON CONFLICT (id) DO NOTHING;
