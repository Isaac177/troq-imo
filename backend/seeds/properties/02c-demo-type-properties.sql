INSERT INTO stay_properties
    (id, city_id, "operatorId", timezone, status, "publishedRevision", "nameEn", "nameFr",
     "descriptionEn", "descriptionFr", "addressLine", "verificationStatus",
     property_type, area_sqm, plot_area_sqm, bedrooms, bathrooms, rooms, document_type)
VALUES
    ('seed-prop-goma-room', 'GOMA', 'seed-owner-goma-lake', 'Africa/Lubumbashi', 'DRAFT', 0,
     'Seed Goma Room', 'Chambre démo Goma', 'A furnished room near the lake road.', 'Une chambre meublée près de la route du lac.',
     'Katindo, Goma', 'UNVERIFIED', 'ROOM', 22, NULL, NULL, 1, NULL, 'LEASE'),
    ('seed-prop-kin-room', 'KIN', 'seed-owner-kin-river', 'Africa/Kinshasa', 'DRAFT', 0,
     'Seed Kin Room', 'Chambre démo Kin', 'A furnished room in Gombe.', 'Une chambre meublée à Gombe.',
     'Gombe, Kinshasa', 'UNVERIFIED', 'ROOM', 20, NULL, NULL, 1, NULL, 'LEASE'),
    ('seed-prop-goma-studio', 'GOMA', 'seed-owner-goma-lake', 'Africa/Lubumbashi', 'DRAFT', 0,
     'Seed Goma Studio', 'Studio démo Goma', 'Compact studio with a kitchen corner.', 'Studio compact avec coin cuisine.',
     'Himbi, Goma', 'UNVERIFIED', 'STUDIO', 40, NULL, 1, 1, NULL, 'LEASE'),
    ('seed-prop-kin-studio', 'KIN', 'seed-owner-kin-river', 'Africa/Kinshasa', 'DRAFT', 0,
     'Seed Kin Studio', 'Studio démo Kin', 'Studio close to the river offices.', 'Studio près des bureaux du fleuve.',
     'Gombe, Kinshasa', 'UNVERIFIED', 'STUDIO', 45, NULL, 1, 1, NULL, 'LEASE'),
    ('seed-prop-goma-villa', 'GOMA', 'seed-owner-goma-lake', 'Africa/Lubumbashi', 'DRAFT', 0,
     'Seed Goma Villa', 'Villa démo Goma', 'Garden villa with a private terrace.', 'Villa avec jardin et terrasse privée.',
     'Lakeshore, Goma', 'UNVERIFIED', 'VILLA', 300, 700, 5, 4, 9, 'TITLE_DEED'),
    ('seed-prop-kin-villa', 'KIN', 'seed-owner-kin-river', 'Africa/Kinshasa', 'DRAFT', 0,
     'Seed Kin Villa', 'Villa démo Kin', 'Family villa in a quiet street.', 'Villa familiale dans une rue calme.',
     'Ma Campagne, Kinshasa', 'UNVERIFIED', 'VILLA', 320, 800, 5, 4, 10, 'TITLE_DEED')
ON CONFLICT (id) DO NOTHING;
