UPDATE assets a
SET category_id = 'cat-real-estate'
WHERE a.id LIKE 'seed-%'
  AND NOT EXISTS (SELECT 1 FROM stay_unit_types u WHERE u."propertyId" = a.id)
  AND NOT EXISTS (SELECT 1 FROM stay_rate_plans r WHERE r."propertyId" = a.id)
  AND NOT EXISTS (
      SELECT 1
      FROM listings l
      JOIN categories c ON c.id = l.category_id
      WHERE l.property_id = a.id AND c.path LIKE 'travel-stays%'
  )
  AND EXISTS (SELECT 1 FROM listings l WHERE l.property_id = a.id);
