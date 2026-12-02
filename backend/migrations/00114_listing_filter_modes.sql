UPDATE attribute_definitions
SET filterable = 'RANGE', version = version + 1, updated_at = now()
WHERE key IN ('bedrooms', 'bathrooms', 'rooms') AND filterable <> 'RANGE';

DELETE FROM listing_attribute_index WHERE attribute_key IN ('bedrooms', 'bathrooms', 'rooms');

INSERT INTO listing_attribute_index
    (listing_id, attribute_key, value_text, value_number, value_number_max, value_bool, city_id, category_id, status)
SELECT l.id, e.attribute_key, e.value_text, e.value_number, e.value_number_max, e.value_bool, l.city_id, l.category_id, l.status
FROM listings l
CROSS JOIN LATERAL listing_attribute_index_entries(l.attributes) e
WHERE l.category_id IS NOT NULL
  AND e.attribute_key IN ('bedrooms', 'bathrooms', 'rooms')
ON CONFLICT DO NOTHING;

SELECT listing_search_rebuild('real-estate');
