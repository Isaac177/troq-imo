CREATE TABLE IF NOT EXISTS cities (
    code text PRIMARY KEY CHECK (code ~ '^[A-Z0-9]{2,12}$'),
    country_code text NOT NULL CHECK (country_code ~ '^[A-Z]{2}$'),
    name_en text NOT NULL CHECK (length(btrim(name_en)) > 0),
    name_fr text NOT NULL CHECK (length(btrim(name_fr)) > 0),
    timezone text NOT NULL,
    default_language text NOT NULL DEFAULT 'fr' CHECK (default_language ~ '^[a-z]{2}$'),
    active boolean NOT NULL DEFAULT true,
    launched_at timestamptz,
    center_lat double precision CHECK (center_lat BETWEEN -90 AND 90),
    center_lon double precision CHECK (center_lon BETWEEN -180 AND 180),
    bounds_south double precision CHECK (bounds_south BETWEEN -90 AND 90),
    bounds_west double precision CHECK (bounds_west BETWEEN -180 AND 180),
    bounds_north double precision CHECK (bounds_north BETWEEN -90 AND 90),
    bounds_east double precision CHECK (bounds_east BETWEEN -180 AND 180),
    position integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT cities_center_pair CHECK ((center_lat IS NULL) = (center_lon IS NULL)),
    CONSTRAINT cities_bounds_all_or_none CHECK (
        (bounds_south IS NULL) = (bounds_west IS NULL)
        AND (bounds_west IS NULL) = (bounds_north IS NULL)
        AND (bounds_north IS NULL) = (bounds_east IS NULL)
    )
);

CREATE INDEX IF NOT EXISTS cities_active_position_idx ON cities (active, position, code);

CREATE TABLE IF NOT EXISTS regions (
    id text PRIMARY KEY,
    city_code text NOT NULL REFERENCES cities (code),
    parent_id text,
    level text NOT NULL CHECK (level IN ('CITY', 'COMMUNE', 'NEIGHBORHOOD')),
    slug text NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    name_en text NOT NULL CHECK (length(btrim(name_en)) > 0),
    name_fr text NOT NULL CHECK (length(btrim(name_fr)) > 0),
    position integer NOT NULL DEFAULT 0,
    active boolean NOT NULL DEFAULT true,
    centroid_lat double precision CHECK (centroid_lat BETWEEN -90 AND 90),
    centroid_lon double precision CHECK (centroid_lon BETWEEN -180 AND 180),
    aliases text[] NOT NULL DEFAULT '{}',
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT regions_city_slug_key UNIQUE (city_code, slug),
    CONSTRAINT regions_id_city_key UNIQUE (id, city_code),
    CONSTRAINT regions_parent_fkey FOREIGN KEY (parent_id, city_code) REFERENCES regions (id, city_code),
    CONSTRAINT regions_level_parent CHECK ((level = 'CITY') = (parent_id IS NULL)),
    CONSTRAINT regions_centroid_pair CHECK ((centroid_lat IS NULL) = (centroid_lon IS NULL))
);

CREATE INDEX IF NOT EXISTS regions_city_parent_idx ON regions (city_code, parent_id, position, name_en);
CREATE INDEX IF NOT EXISTS regions_city_level_idx ON regions (city_code, level, active);

INSERT INTO cities
    (code, country_code, name_en, name_fr, timezone, default_language, active, launched_at,
     center_lat, center_lon, bounds_south, bounds_west, bounds_north, bounds_east, position)
VALUES
    ('GOMA', 'CD', 'Goma', 'Goma', 'Africa/Lubumbashi', 'fr', true, now(),
     -1.6585, 29.2205, -1.7500, 29.1500, -1.5500, 29.3000, 1),
    ('KIN', 'CD', 'Kinshasa', 'Kinshasa', 'Africa/Kinshasa', 'fr', true, now(),
     -4.3276, 15.3136, -4.5500, 15.0500, -4.2000, 15.6500, 2)
ON CONFLICT (code) DO NOTHING;

INSERT INTO regions (id, city_code, parent_id, level, slug, name_en, name_fr, position)
SELECT 'region-' || lower(v.city_code) || '-' || v.slug, v.city_code, NULL, 'CITY', v.slug, v.name_en, v.name_fr, 0
FROM (VALUES
    ('GOMA', 'goma', 'Goma', 'Goma'),
    ('KIN', 'kin', 'Kinshasa', 'Kinshasa')
) AS v(city_code, slug, name_en, name_fr)
ON CONFLICT (city_code, slug) DO NOTHING;

INSERT INTO regions (id, city_code, parent_id, level, slug, name_en, name_fr, position)
SELECT 'region-' || lower(v.city_code) || '-' || v.slug, v.city_code, p.id, 'COMMUNE', v.slug, v.name_en, v.name_fr,
       row_number() OVER (PARTITION BY v.city_code ORDER BY v.name_en)
FROM (VALUES
    ('GOMA', 'goma', 'goma-commune', 'Goma commune', 'Commune de Goma'),
    ('GOMA', 'goma', 'karisimbi', 'Karisimbi commune', 'Commune de Karisimbi'),
    ('KIN', 'kin', 'bandalungwa', 'Bandalungwa', 'Bandalungwa'),
    ('KIN', 'kin', 'barumbu', 'Barumbu', 'Barumbu'),
    ('KIN', 'kin', 'bumbu', 'Bumbu', 'Bumbu'),
    ('KIN', 'kin', 'gombe', 'Gombe', 'Gombe'),
    ('KIN', 'kin', 'kalamu', 'Kalamu', 'Kalamu'),
    ('KIN', 'kin', 'kasa-vubu', 'Kasa-Vubu', 'Kasa-Vubu'),
    ('KIN', 'kin', 'kimbanseke', 'Kimbanseke', 'Kimbanseke'),
    ('KIN', 'kin', 'kinshasa-commune', 'Kinshasa commune', 'Commune de Kinshasa'),
    ('KIN', 'kin', 'kintambo', 'Kintambo', 'Kintambo'),
    ('KIN', 'kin', 'kisenso', 'Kisenso', 'Kisenso'),
    ('KIN', 'kin', 'lemba', 'Lemba', 'Lemba'),
    ('KIN', 'kin', 'limete', 'Limete', 'Limete'),
    ('KIN', 'kin', 'lingwala', 'Lingwala', 'Lingwala'),
    ('KIN', 'kin', 'makala', 'Makala', 'Makala'),
    ('KIN', 'kin', 'maluku', 'Maluku', 'Maluku'),
    ('KIN', 'kin', 'masina', 'Masina', 'Masina'),
    ('KIN', 'kin', 'matete', 'Matete', 'Matete'),
    ('KIN', 'kin', 'mont-ngafula', 'Mont-Ngafula', 'Mont-Ngafula'),
    ('KIN', 'kin', 'ndjili', 'N''djili', 'N''djili'),
    ('KIN', 'kin', 'ngaba', 'Ngaba', 'Ngaba'),
    ('KIN', 'kin', 'ngaliema', 'Ngaliema', 'Ngaliema'),
    ('KIN', 'kin', 'ngiri-ngiri', 'Ngiri-Ngiri', 'Ngiri-Ngiri'),
    ('KIN', 'kin', 'nsele', 'Nsele', 'Nsele'),
    ('KIN', 'kin', 'selembao', 'Selembao', 'Selembao')
) AS v(city_code, parent_slug, slug, name_en, name_fr)
JOIN regions p ON p.city_code = v.city_code AND p.slug = v.parent_slug
ON CONFLICT (city_code, slug) DO NOTHING;

INSERT INTO regions (id, city_code, parent_id, level, slug, name_en, name_fr, position, aliases)
SELECT 'region-' || lower(v.city_code) || '-' || v.slug, v.city_code, p.id, 'NEIGHBORHOOD', v.slug, v.name_en, v.name_fr,
       row_number() OVER (PARTITION BY v.city_code, v.parent_slug ORDER BY v.name_en), v.aliases
FROM (VALUES
    ('GOMA', 'goma-commune', 'himbi', 'Himbi', 'Himbi', ARRAY['Quartier Himbi']),
    ('GOMA', 'goma-commune', 'katindo', 'Katindo', 'Katindo', ARRAY[]::text[]),
    ('GOMA', 'goma-commune', 'kyeshero', 'Kyeshero', 'Kyeshero', ARRAY[]::text[]),
    ('GOMA', 'goma-commune', 'les-volcans', 'Les Volcans', 'Les Volcans', ARRAY['Le Volcan', 'Volcans']),
    ('GOMA', 'goma-commune', 'mikeno', 'Mikeno', 'Mikeno', ARRAY[]::text[]),
    ('GOMA', 'goma-commune', 'virunga', 'Virunga', 'Virunga', ARRAY[]::text[]),
    ('GOMA', 'goma-commune', 'lac-vert', 'Lac Vert', 'Lac Vert', ARRAY['Green Lake']),
    ('GOMA', 'goma-commune', 'lakeshore', 'Lakeshore', 'Bord du lac', ARRAY['Lakeshore']),
    ('GOMA', 'karisimbi', 'mabanga', 'Mabanga', 'Mabanga', ARRAY['Mabanga Nord', 'Mabanga Sud']),
    ('GOMA', 'karisimbi', 'ndosho', 'Ndosho', 'Ndosho', ARRAY[]::text[]),
    ('GOMA', 'karisimbi', 'birere', 'Birere', 'Birere', ARRAY[]::text[]),
    ('GOMA', 'karisimbi', 'majengo', 'Majengo', 'Majengo', ARRAY[]::text[]),
    ('GOMA', 'karisimbi', 'bujovu', 'Bujovu', 'Bujovu', ARRAY[]::text[]),
    ('GOMA', 'karisimbi', 'katoyi', 'Katoyi', 'Katoyi', ARRAY[]::text[]),
    ('GOMA', 'karisimbi', 'mapendo', 'Mapendo', 'Mapendo', ARRAY[]::text[]),
    ('GOMA', 'karisimbi', 'kasika', 'Kasika', 'Kasika', ARRAY[]::text[]),
    ('KIN', 'ngaliema', 'ma-campagne', 'Ma Campagne', 'Ma Campagne', ARRAY['Macampagne']),
    ('KIN', 'ngaliema', 'binza-ozone', 'Binza Ozone', 'Binza Ozone', ARRAY[]::text[]),
    ('KIN', 'ngaliema', 'binza-delvaux', 'Binza Delvaux', 'Binza Delvaux', ARRAY[]::text[]),
    ('KIN', 'ngaliema', 'joli-parc', 'Joli Parc', 'Joli Parc', ARRAY[]::text[]),
    ('KIN', 'ngaliema', 'mont-fleury', 'Mont Fleury', 'Mont Fleury', ARRAY[]::text[]),
    ('KIN', 'ngaliema', 'kinsuka', 'Kinsuka', 'Kinsuka', ARRAY[]::text[]),
    ('KIN', 'gombe', 'haut-commandement', 'Haut-Commandement', 'Haut-Commandement', ARRAY[]::text[]),
    ('KIN', 'limete', 'residentiel', 'Limete Residential', 'Limete Résidentiel', ARRAY['Résidentiel', 'Residentiel']),
    ('KIN', 'limete', 'industriel', 'Limete Industrial', 'Limete Industriel', ARRAY['Industriel']),
    ('KIN', 'limete', 'mombele', 'Mombele', 'Mombele', ARRAY[]::text[]),
    ('KIN', 'limete', 'kingabwa', 'Kingabwa', 'Kingabwa', ARRAY[]::text[]),
    ('KIN', 'lemba', 'righini', 'Righini', 'Righini', ARRAY[]::text[]),
    ('KIN', 'lemba', 'salongo', 'Salongo', 'Salongo', ARRAY[]::text[]),
    ('KIN', 'lemba', 'livulu', 'Livulu', 'Livulu', ARRAY[]::text[]),
    ('KIN', 'lemba', 'molo', 'Molo', 'Molo', ARRAY[]::text[]),
    ('KIN', 'kalamu', 'matonge', 'Matonge', 'Matonge', ARRAY[]::text[]),
    ('KIN', 'kalamu', 'kauka', 'Kauka', 'Kauka', ARRAY[]::text[]),
    ('KIN', 'mont-ngafula', 'kimwenza', 'Kimwenza', 'Kimwenza', ARRAY[]::text[]),
    ('KIN', 'mont-ngafula', 'mbudi', 'Mbudi', 'Mbudi', ARRAY[]::text[]),
    ('KIN', 'mont-ngafula', 'lutendele', 'Lutendele', 'Lutendele', ARRAY[]::text[]),
    ('KIN', 'kintambo', 'kintambo-magasin', 'Kintambo Magasin', 'Kintambo Magasin', ARRAY[]::text[])
) AS v(city_code, parent_slug, slug, name_en, name_fr, aliases)
JOIN regions p ON p.city_code = v.city_code AND p.slug = v.parent_slug
ON CONFLICT (city_code, slug) DO NOTHING;
