INSERT INTO category_cities (category_id, city_code, enabled)
SELECT source.category_id, city.code, source.enabled
FROM category_cities source
CROSS JOIN cities city
WHERE source.city_code = 'GOMA'
  AND city.code IN ('LUB', 'MBM', 'KIS', 'KGA', 'BKV', 'KWZ', 'LIK', 'MAT', 'MBA', 'BUT')
ON CONFLICT (category_id, city_code) DO NOTHING;
