ALTER TABLE property_types
    ADD COLUMN required_fields text[] NOT NULL DEFAULT '{}'
        CHECK (required_fields <@ ARRAY['area', 'plotArea', 'bedrooms', 'bathrooms', 'rooms', 'documentType']::text[]);

INSERT INTO property_types (code, name_en, name_fr, icon, sort_order, active, fields, required_fields) VALUES
    ('PLOT', 'Plot', 'Terrain', 'LandPlot', 10, true, ARRAY['area', 'plotArea', 'documentType'], ARRAY['plotArea']),
    ('HOUSE', 'House', 'Maison', 'House', 20, true, ARRAY['area', 'plotArea', 'bedrooms', 'bathrooms', 'rooms', 'documentType'], ARRAY[]::text[]),
    ('APARTMENT', 'Apartment', 'Appartement', 'Building2', 30, true, ARRAY['area', 'bedrooms', 'bathrooms', 'rooms', 'documentType'], ARRAY[]::text[]),
    ('ROOM', 'Room', 'Chambre', 'BedDouble', 40, true, ARRAY['area', 'bathrooms', 'documentType'], ARRAY[]::text[]),
    ('STUDIO', 'Studio', 'Studio', 'DoorOpen', 50, true, ARRAY['area', 'bedrooms', 'bathrooms', 'documentType'], ARRAY[]::text[]),
    ('VILLA', 'Villa', 'Villa', 'Castle', 60, true, ARRAY['area', 'plotArea', 'bedrooms', 'bathrooms', 'rooms', 'documentType'], ARRAY[]::text[]),
    ('GUEST_HOUSE', 'Guest house', 'Maison d''hôtes', 'Hotel', 70, true, ARRAY['area', 'bedrooms', 'bathrooms', 'rooms', 'documentType'], ARRAY[]::text[])
ON CONFLICT (code) DO NOTHING;

UPDATE property_types
SET required_fields = ARRAY['plotArea']::text[]
WHERE code = 'PLOT' AND required_fields = '{}'::text[];

INSERT INTO property_type_offer_kinds (property_type, offer_kind) VALUES
    ('PLOT', 'sale'),
    ('HOUSE', 'sale'),
    ('HOUSE', 'rent_long'),
    ('HOUSE', 'rent_nightly'),
    ('APARTMENT', 'sale'),
    ('APARTMENT', 'rent_long'),
    ('APARTMENT', 'rent_nightly'),
    ('ROOM', 'sale'),
    ('ROOM', 'rent_long'),
    ('ROOM', 'rent_nightly'),
    ('STUDIO', 'sale'),
    ('STUDIO', 'rent_long'),
    ('STUDIO', 'rent_nightly'),
    ('VILLA', 'sale'),
    ('VILLA', 'rent_long'),
    ('VILLA', 'rent_nightly'),
    ('GUEST_HOUSE', 'sale'),
    ('GUEST_HOUSE', 'rent_long'),
    ('GUEST_HOUSE', 'rent_nightly')
ON CONFLICT (property_type, offer_kind) DO NOTHING;

INSERT INTO city_offer_kinds (city_id, offer_kind, enabled) VALUES
    ('GOMA', 'sale', true),
    ('GOMA', 'rent_long', true),
    ('GOMA', 'rent_nightly', false),
    ('KIN', 'sale', true),
    ('KIN', 'rent_long', true),
    ('KIN', 'rent_nightly', false)
ON CONFLICT (city_id, offer_kind) DO NOTHING;

UPDATE stay_property_revisions r
SET snapshot = r.snapshot || jsonb_build_object(
    'propertyType', p.property_type,
    'areaSqm', p.area_sqm,
    'plotAreaSqm', p.plot_area_sqm,
    'bedrooms', p.bedrooms,
    'bathrooms', p.bathrooms,
    'rooms', p.rooms,
    'documentType', p.document_type
)
FROM stay_properties p
WHERE p.id = r."propertyId"
  AND NOT (r.snapshot ?& ARRAY[
      'propertyType', 'areaSqm', 'plotAreaSqm', 'bedrooms', 'bathrooms', 'rooms', 'documentType'
  ]::text[]);
