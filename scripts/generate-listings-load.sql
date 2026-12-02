\set ON_ERROR_STOP on

BEGIN;

ALTER TABLE listings DISABLE TRIGGER listings_search_projection;
ALTER TABLE listing_translations DISABLE TRIGGER listing_translations_search_projection;

DELETE FROM listings WHERE id LIKE 'seed-load-%';
DELETE FROM owners WHERE id LIKE 'seed-load-owner-%';

INSERT INTO owners (id, city_id, display_name, kind, status, record_number)
SELECT 'seed-load-owner-' || lower(c.code) || '-' || g.n,
       c.code,
       'Load owner ' || c.code || ' ' || g.n,
       CASE WHEN g.n % 4 = 0 THEN 'BUSINESS' ELSE 'INDIVIDUAL' END,
       'ACTIVE',
       2000000 + g.n + CASE WHEN c.code = 'KIN' THEN 1000 ELSE 0 END
FROM (VALUES ('GOMA'), ('KIN')) AS c(code)
CROSS JOIN generate_series(1, 100) AS g(n);

CREATE TEMP TABLE load_params ON COMMIT DROP AS
SELECT
    (SELECT array_agg(o.code ORDER BY o.position) FROM options o JOIN attribute_definitions d ON d.option_set_id = o.option_set_id WHERE d.key = 'fuel') AS fuels,
    (SELECT array_agg(o.code ORDER BY o.position) FROM options o JOIN attribute_definitions d ON d.option_set_id = o.option_set_id WHERE d.key = 'gearbox') AS gearboxes,
    (SELECT array_agg(o.code ORDER BY o.position) FROM options o JOIN attribute_definitions d ON d.option_set_id = o.option_set_id WHERE d.key = 'make') AS makes,
    (SELECT array_agg(o.code ORDER BY o.position) FROM options o JOIN attribute_definitions d ON d.option_set_id = o.option_set_id WHERE d.key = 'furnished_state') AS furnished,
    (SELECT array_agg(o.code ORDER BY o.position) FROM options o JOIN attribute_definitions d ON d.option_set_id = o.option_set_id WHERE d.key = 'brand') AS brands,
    (SELECT array_agg(o.code ORDER BY o.position) FROM options o JOIN attribute_definitions d ON d.option_set_id = o.option_set_id WHERE d.key = 'condition') AS conditions,
    (SELECT array_agg(o.code ORDER BY o.position) FROM options o JOIN attribute_definitions d ON d.option_set_id = o.option_set_id WHERE d.key = 'amenities') AS amenities,
    (SELECT array_agg(id ORDER BY id) FROM regions WHERE city_code = 'GOMA' AND level = 'NEIGHBORHOOD') AS goma_regions,
    (SELECT array_agg(id ORDER BY id) FROM regions WHERE city_code = 'KIN' AND level = 'NEIGHBORHOOD') AS kin_regions;

CREATE TEMP TABLE load_rows ON COMMIT DROP AS
SELECT
    g.n,
    CASE WHEN g.n % 2 = 0 THEN 'GOMA' ELSE 'KIN' END AS city,
    (ARRAY['cat-real-estate-apartments', 'cat-real-estate-houses', 'cat-vehicles-cars-cars-used',
           'cat-electronics-phones-smartphones', 'cat-parts-car-parts-engine-parts'])[1 + g.n % 5] AS category_id,
    1 + g.n % 100 AS owner_n,
    g.n % 20 AS bucket,
    random() AS r1,
    random() AS r2,
    random() AS r3
FROM generate_series(1, 200000) AS g(n);

INSERT INTO listings (
    id, city_id, owner_id, property_id, offer_kind, status, title_en, title_fr, description_en, description_fr,
    price_cdf, price_period, record_number, category_id, listing_type, price_model, attributes, source_locale,
    region_id, location, location_precision, contact_mode, published_at, expires_at, created_at, updated_at
)
SELECT
    'seed-load-' || r.n,
    r.city,
    'seed-load-owner-' || lower(r.city) || '-' || r.owner_n,
    NULL,
    NULL,
    CASE WHEN r.bucket = 0 THEN 'PAUSED' ELSE 'LIVE' END,
    CASE r.category_id
        WHEN 'cat-real-estate-apartments' THEN 'Apartment with ' || (1 + floor(r.r1 * 4)::int) || ' bedrooms near the lake ' || r.n
        WHEN 'cat-real-estate-houses' THEN 'Family house with garden ' || r.n
        WHEN 'cat-vehicles-cars-cars-used' THEN 'Toyota Hilux 4x4 used ' || r.n
        WHEN 'cat-electronics-phones-smartphones' THEN 'Samsung Galaxy smartphone ' || r.n
        ELSE 'Engine part gasket ' || r.n
    END,
    CASE r.category_id
        WHEN 'cat-real-estate-apartments' THEN 'Appartement de ' || (1 + floor(r.r1 * 4)::int) || ' chambres pres du lac ' || r.n
        WHEN 'cat-real-estate-houses' THEN 'Maison familiale avec jardin ' || r.n
        WHEN 'cat-vehicles-cars-cars-used' THEN 'Toyota Hilux 4x4 occasion ' || r.n
        WHEN 'cat-electronics-phones-smartphones' THEN 'Smartphone Samsung Galaxy ' || r.n
        ELSE 'Piece moteur joint ' || r.n
    END,
    'Synthetic load listing number ' || r.n || '. Clean, well kept and available now.',
    'Annonce synthetique de charge numero ' || r.n || '. Propre, bien entretenue et disponible.',
    (10000 + floor(r.r2 * 5000000))::bigint,
    CASE WHEN r.category_id = 'cat-real-estate-apartments' THEN 'MONTH' ELSE 'ONE_TIME' END,
    2000000 + r.n,
    r.category_id,
    CASE WHEN r.category_id = 'cat-real-estate-apartments' THEN 'RENT_LONG' WHEN r.n % 50 = 0 THEN 'WANTED' ELSE 'SELL' END,
    'FIXED',
    CASE r.category_id
        WHEN 'cat-real-estate-apartments' THEN jsonb_build_object(
            'bedrooms', 1 + floor(r.r1 * 4)::int, 'bathrooms', 1 + floor(r.r2 * 3)::int,
            'area_m2', 30 + floor(r.r3 * 170)::int, 'has_guard', r.r1 > 0.5,
            'furnished_state', p.furnished[1 + floor(r.r2 * cardinality(p.furnished))::int],
            'amenities', to_jsonb(ARRAY[p.amenities[1 + floor(r.r1 * cardinality(p.amenities))::int],
                                        p.amenities[1 + floor(r.r3 * cardinality(p.amenities))::int]]))
        WHEN 'cat-real-estate-houses' THEN jsonb_build_object(
            'bedrooms', 2 + floor(r.r1 * 5)::int, 'bathrooms', 1 + floor(r.r2 * 4)::int,
            'area_m2', 80 + floor(r.r3 * 400)::int, 'plot_area_m2', 200 + floor(r.r1 * 1500)::int,
            'has_fence', r.r2 > 0.4)
        WHEN 'cat-vehicles-cars-cars-used' THEN jsonb_build_object(
            'make', p.makes[1 + floor(r.r1 * cardinality(p.makes))::int],
            'year', 1998 + floor(r.r2 * 27)::int, 'mileage_km', 5000 + floor(r.r3 * 300000)::int,
            'fuel', p.fuels[1 + floor(r.r1 * cardinality(p.fuels))::int],
            'gearbox', p.gearboxes[1 + floor(r.r2 * cardinality(p.gearboxes))::int])
        WHEN 'cat-electronics-phones-smartphones' THEN jsonb_build_object(
            'brand', p.brands[1 + floor(r.r1 * cardinality(p.brands))::int],
            'condition', p.conditions[1 + floor(r.r2 * cardinality(p.conditions))::int])
        ELSE jsonb_build_object('condition', p.conditions[1 + floor(r.r2 * cardinality(p.conditions))::int])
    END,
    CASE WHEN r.n % 3 = 0 THEN 'en' ELSE 'fr' END,
    CASE WHEN r.city = 'GOMA' THEN p.goma_regions[1 + floor(r.r3 * cardinality(p.goma_regions))::int]
         ELSE p.kin_regions[1 + floor(r.r3 * cardinality(p.kin_regions))::int] END,
    CASE WHEN r.city = 'GOMA'
        THEN ST_SetSRID(ST_MakePoint(29.15 + r.r1 * 0.15, -1.75 + r.r2 * 0.2), 4326)::geography
        ELSE ST_SetSRID(ST_MakePoint(15.2 + r.r1 * 0.25, -4.45 + r.r2 * 0.2), 4326)::geography END,
    'APPROXIMATE',
    'REVEAL',
    now() - (r.r3 * 60 || ' days')::interval,
    now() + interval '60 days',
    now() - (r.r3 * 60 || ' days')::interval,
    now()
FROM load_rows r CROSS JOIN load_params p;

INSERT INTO listing_translations (listing_id, locale, title, description, origin)
SELECT l.id, v.locale, v.title, v.description, 'SELLER'
FROM listings l
CROSS JOIN LATERAL (VALUES ('en', l.title_en, l.description_en), ('fr', l.title_fr, l.description_fr)) AS v(locale, title, description)
WHERE l.id LIKE 'seed-load-%';

INSERT INTO listing_attribute_index
    (listing_id, attribute_key, value_text, value_number, value_number_max, value_bool, city_id, category_id, status)
SELECT l.id, e.attribute_key, e.value_text, e.value_number, e.value_number_max, e.value_bool, l.city_id, l.category_id, l.status
FROM listings l
CROSS JOIN LATERAL listing_attribute_index_entries(l.attributes) e
WHERE l.id LIKE 'seed-load-%'
ON CONFLICT DO NOTHING;

ALTER TABLE listings ENABLE TRIGGER listings_search_projection;
ALTER TABLE listing_translations ENABLE TRIGGER listing_translations_search_projection;

SELECT count(*) AS loaded_listings FROM listings WHERE id LIKE 'seed-load-%';

COMMIT;

SELECT listing_search_rebuild();
SELECT listing_term_stats_refresh();
ANALYZE listing_search;
ANALYZE listing_attribute_index;
