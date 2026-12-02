INSERT INTO property_types (code, name_en, name_fr, icon, sort_order, active, fields, required_fields) VALUES
    ('SEED_DUPLEX', 'Seed duplex', 'Duplex de démonstration', 'Building2', 910, false,
     ARRAY['area', 'bedrooms', 'bathrooms', 'documentType'], ARRAY[]::text[])
ON CONFLICT (code) DO NOTHING;
