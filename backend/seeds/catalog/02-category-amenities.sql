INSERT INTO category_amenities (category_id, amenity_code)
SELECT v.category_id, v.amenity_code
FROM (VALUES
    ('cat-real-estate-land', 'SECURITY'),
    ('cat-real-estate-land', 'GATED_COMPOUND'),
    ('cat-real-estate-land', 'WATER_TANK'),
    ('cat-real-estate-land', 'SOLAR_POWER'),
    ('cat-real-estate-land', 'LAKE_VIEW'),
    ('cat-real-estate-land', 'MOUNTAIN_VIEW'),
    ('cat-real-estate-garages', 'SECURITY'),
    ('cat-real-estate-garages', 'GATED_COMPOUND'),
    ('cat-real-estate-garages', 'CCTV'),
    ('cat-real-estate-garages', 'EV_CHARGER'),
    ('cat-real-estate-garages', 'PARKING'),
    ('cat-real-estate-garages', 'GARAGE'),
    ('cat-real-estate-warehouses', 'SECURITY'),
    ('cat-real-estate-warehouses', 'GATED_COMPOUND'),
    ('cat-real-estate-warehouses', 'CCTV'),
    ('cat-real-estate-warehouses', 'GENERATOR'),
    ('cat-real-estate-warehouses', 'SOLAR_POWER'),
    ('cat-real-estate-warehouses', 'WATER_TANK'),
    ('cat-real-estate-warehouses', 'FIBER_INTERNET'),
    ('cat-real-estate-warehouses', 'PARKING')
) AS v(category_id, amenity_code)
WHERE EXISTS (SELECT 1 FROM categories c WHERE c.id = v.category_id)
  AND EXISTS (SELECT 1 FROM property_amenities a WHERE a.code = v.amenity_code)
ON CONFLICT DO NOTHING;
