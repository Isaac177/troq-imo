INSERT INTO category_amenities (category_id, amenity_code)
SELECT 'cat-real-estate', a.code
FROM property_amenities a
JOIN property_amenity_groups g ON g.id = a.group_id
WHERE g.code IN ('ESSENTIALS', 'KITCHEN', 'BATHROOM', 'OUTDOOR', 'PARKING', 'POWER', 'SAFETY')
  AND EXISTS (SELECT 1 FROM categories c WHERE c.id = 'cat-real-estate')
ON CONFLICT DO NOTHING;
