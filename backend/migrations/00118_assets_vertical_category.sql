ALTER TABLE assets ADD COLUMN category_id text REFERENCES categories (id);

UPDATE assets a
SET category_id = 'cat-travel-stays'
WHERE EXISTS (
    SELECT 1
    FROM listings l
    JOIN categories c ON c.id = l.category_id
    WHERE l.property_id = a.id AND c.path LIKE 'travel-stays%'
)
OR EXISTS (SELECT 1 FROM stay_unit_types u WHERE u."propertyId" = a.id)
OR EXISTS (SELECT 1 FROM stay_rate_plans r WHERE r."propertyId" = a.id);

UPDATE assets SET category_id = 'cat-real-estate' WHERE category_id IS NULL;

ALTER TABLE assets ALTER COLUMN category_id SET DEFAULT 'cat-travel-stays';
ALTER TABLE assets ALTER COLUMN category_id SET NOT NULL;

CREATE INDEX assets_category_idx ON assets (city_id, category_id);

CREATE FUNCTION asset_has_module(target_asset text, module text) RETURNS boolean
LANGUAGE sql STABLE
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM assets a
        JOIN categories root ON root.id = a.category_id
        WHERE a.id = target_asset
          AND module = ANY (COALESCE(root.vertical_modules, ARRAY[]::text[]))
    )
$$;
