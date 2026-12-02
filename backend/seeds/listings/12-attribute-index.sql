INSERT INTO listing_attribute_index
    (listing_id, attribute_key, value_text, value_number, value_number_max, value_bool, city_id, category_id, status)
SELECT l.id, e.attribute_key, e.value_text, e.value_number, e.value_number_max, e.value_bool, l.city_id, l.category_id, l.status
FROM listings l
CROSS JOIN LATERAL listing_attribute_index_entries(l.attributes) e
WHERE l.id LIKE 'seed-lst-%'
  AND l.category_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM listing_attribute_index i WHERE i.listing_id = l.id)
ON CONFLICT DO NOTHING;
