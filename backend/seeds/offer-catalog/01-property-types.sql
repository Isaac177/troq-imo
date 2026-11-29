INSERT INTO offer_kinds (code, name_en, name_fr, icon, sort_order, active) VALUES
    ('seed_open_house', 'Open house', 'Portes ouvertes', 'DoorOpen', 900, false)
ON CONFLICT (code) DO NOTHING;

INSERT INTO property_types (code, name_en, name_fr, icon, sort_order, active, fields, required_fields) VALUES
    ('SEED_DUPLEX', 'Seed duplex', 'Duplex de démonstration', 'Building2', 910, false,
     ARRAY['area', 'bedrooms', 'bathrooms', 'documentType'], ARRAY[]::text[])
ON CONFLICT (code) DO NOTHING;

INSERT INTO property_type_offer_kinds (property_type, offer_kind) VALUES
    ('SEED_DUPLEX', 'sale')
ON CONFLICT (property_type, offer_kind) DO NOTHING;
