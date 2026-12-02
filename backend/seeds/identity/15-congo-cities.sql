INSERT INTO cities
    (code, country_code, name_en, name_fr, timezone, default_language, active, launched_at,
     center_lat, center_lon, bounds_south, bounds_west, bounds_north, bounds_east, position)
VALUES
    ('LUB', 'CD', 'Lubumbashi', 'Lubumbashi', 'Africa/Lubumbashi', 'fr', true, now(), -11.6609, 27.4794, -11.7600, 27.3800, -11.5600, 27.5800, 3),
    ('MBM', 'CD', 'Mbuji-Mayi', 'Mbuji-Mayi', 'Africa/Lubumbashi', 'fr', true, now(), -6.1360, 23.5898, -6.2200, 23.5000, -6.0600, 23.6800, 4),
    ('KIS', 'CD', 'Kisangani', 'Kisangani', 'Africa/Lubumbashi', 'fr', true, now(), 0.5153, 25.1910, 0.4300, 25.1000, 0.6000, 25.2800, 5),
    ('KGA', 'CD', 'Kananga', 'Kananga', 'Africa/Lubumbashi', 'fr', true, now(), -5.8962, 22.4166, -5.9700, 22.3400, -5.8300, 22.4900, 6),
    ('BKV', 'CD', 'Bukavu', 'Bukavu', 'Africa/Lubumbashi', 'fr', true, now(), -2.5083, 28.8608, -2.5700, 28.8100, -2.4500, 28.9100, 7),
    ('KWZ', 'CD', 'Kolwezi', 'Kolwezi', 'Africa/Lubumbashi', 'fr', true, now(), -10.7148, 25.4666, -10.7800, 25.4000, -10.6500, 25.5300, 8),
    ('LIK', 'CD', 'Likasi', 'Likasi', 'Africa/Lubumbashi', 'fr', true, now(), -10.9814, 26.7384, -11.0400, 26.6800, -10.9200, 26.8000, 9),
    ('MAT', 'CD', 'Matadi', 'Matadi', 'Africa/Kinshasa', 'fr', true, now(), -5.8167, 13.4500, -5.8700, 13.4000, -5.7700, 13.5000, 10),
    ('MBA', 'CD', 'Mbandaka', 'Mbandaka', 'Africa/Kinshasa', 'fr', true, now(), 0.0487, 18.2603, -0.0100, 18.2000, 0.1000, 18.3200, 11),
    ('BUT', 'CD', 'Butembo', 'Butembo', 'Africa/Lubumbashi', 'fr', true, now(), 0.1303, 29.2910, 0.0800, 29.2400, 0.1800, 29.3400, 12)
ON CONFLICT (code) DO NOTHING;

INSERT INTO regions (id, city_code, parent_id, level, slug, name_en, name_fr, position, centroid_lat, centroid_lon)
SELECT 'region-' || lower(c.code) || '-' || lower(c.code), c.code, NULL, 'CITY', lower(c.code), c.name_en, c.name_fr, 0, c.center_lat, c.center_lon
FROM cities c
WHERE c.code IN ('LUB', 'MBM', 'KIS', 'KGA', 'BKV', 'KWZ', 'LIK', 'MAT', 'MBA', 'BUT')
ON CONFLICT (city_code, slug) DO NOTHING;

INSERT INTO regions (id, city_code, parent_id, level, slug, name_en, name_fr, position)
SELECT 'region-' || lower(v.city_code) || '-' || v.slug, v.city_code, p.id, 'COMMUNE', v.slug, v.name_en, v.name_fr,
       row_number() OVER (PARTITION BY v.city_code ORDER BY v.name_en)
FROM (VALUES
    ('LUB', 'annexe', 'Annexe', 'Annexe'),
    ('LUB', 'kamalondo', 'Kamalondo', 'Kamalondo'),
    ('LUB', 'kampemba', 'Kampemba', 'Kampemba'),
    ('LUB', 'katuba', 'Katuba', 'Katuba'),
    ('LUB', 'kenya', 'Kenya', 'Kenya'),
    ('LUB', 'lubumbashi-commune', 'Lubumbashi commune', 'Commune de Lubumbashi'),
    ('LUB', 'ruashi', 'Ruashi', 'Ruashi'),
    ('MBM', 'bipemba', 'Bipemba', 'Bipemba'),
    ('MBM', 'dibindi', 'Dibindi', 'Dibindi'),
    ('MBM', 'diulu', 'Diulu', 'Diulu'),
    ('MBM', 'kanshi', 'Kanshi', 'Kanshi'),
    ('MBM', 'muya', 'Muya', 'Muya'),
    ('KIS', 'kabondo', 'Kabondo', 'Kabondo'),
    ('KIS', 'kisangani-commune', 'Kisangani commune', 'Commune de Kisangani'),
    ('KIS', 'lubunga', 'Lubunga', 'Lubunga'),
    ('KIS', 'makiso', 'Makiso', 'Makiso'),
    ('KIS', 'mangobo', 'Mangobo', 'Mangobo'),
    ('KIS', 'tshopo', 'Tshopo', 'Tshopo'),
    ('KGA', 'kananga-commune', 'Kananga commune', 'Commune de Kananga'),
    ('KGA', 'katoka', 'Katoka', 'Katoka'),
    ('KGA', 'lukonga', 'Lukonga', 'Lukonga'),
    ('KGA', 'ndesha', 'Ndesha', 'Ndesha'),
    ('KGA', 'nganza', 'Nganza', 'Nganza'),
    ('BKV', 'bagira', 'Bagira', 'Bagira'),
    ('BKV', 'ibanda', 'Ibanda', 'Ibanda'),
    ('BKV', 'kadutu', 'Kadutu', 'Kadutu'),
    ('KWZ', 'dilala', 'Dilala', 'Dilala'),
    ('KWZ', 'manika', 'Manika', 'Manika'),
    ('LIK', 'kikula', 'Kikula', 'Kikula'),
    ('LIK', 'likasi-commune', 'Likasi commune', 'Commune de Likasi'),
    ('LIK', 'panda', 'Panda', 'Panda'),
    ('LIK', 'shituru', 'Shituru', 'Shituru'),
    ('MAT', 'matadi-commune', 'Matadi commune', 'Commune de Matadi'),
    ('MAT', 'mvuzi', 'Mvuzi', 'Mvuzi'),
    ('MAT', 'nzanza', 'Nzanza', 'Nzanza'),
    ('MBA', 'mbandaka-commune', 'Mbandaka commune', 'Commune de Mbandaka'),
    ('MBA', 'wangata', 'Wangata', 'Wangata'),
    ('BUT', 'bulengera', 'Bulengera', 'Bulengera'),
    ('BUT', 'kimemi', 'Kimemi', 'Kimemi'),
    ('BUT', 'mususa', 'Mususa', 'Mususa'),
    ('BUT', 'vulamba', 'Vulamba', 'Vulamba')
) AS v(city_code, slug, name_en, name_fr)
JOIN regions p ON p.city_code = v.city_code AND p.slug = lower(v.city_code)
ON CONFLICT (city_code, slug) DO NOTHING;

INSERT INTO regions (id, city_code, parent_id, level, slug, name_en, name_fr, position, aliases)
SELECT 'region-' || lower(v.city_code) || '-' || v.slug, v.city_code, p.id, 'NEIGHBORHOOD', v.slug, v.name_en, v.name_fr,
       row_number() OVER (PARTITION BY v.city_code, v.parent_slug ORDER BY v.name_en), v.aliases
FROM (VALUES
    ('LUB', 'lubumbashi-commune', 'golf', 'Golf', 'Golf', ARRAY['Golf Meteo']),
    ('LUB', 'lubumbashi-commune', 'centre-ville', 'City centre', 'Centre-ville', ARRAY['Centre ville', 'Downtown']),
    ('LUB', 'ruashi', 'ruashi-centre', 'Ruashi centre', 'Ruashi centre', ARRAY[]::text[]),
    ('BKV', 'ibanda', 'nyawera', 'Nyawera', 'Nyawera', ARRAY[]::text[]),
    ('BKV', 'ibanda', 'nguba', 'Nguba', 'Nguba', ARRAY[]::text[]),
    ('BKV', 'ibanda', 'essence', 'Essence', 'Essence', ARRAY[]::text[]),
    ('BKV', 'kadutu', 'kadutu-centre', 'Kadutu centre', 'Kadutu centre', ARRAY[]::text[]),
    ('KIS', 'makiso', 'centre-ville', 'City centre', 'Centre-ville', ARRAY['Centre ville']),
    ('MAT', 'matadi-commune', 'centre-ville', 'City centre', 'Centre-ville', ARRAY['Centre ville']),
    ('KWZ', 'dilala', 'centre-ville', 'City centre', 'Centre-ville', ARRAY['Centre ville']),
    ('BUT', 'bulengera', 'bulengera-centre', 'Bulengera centre', 'Bulengera centre', ARRAY[]::text[])
) AS v(city_code, parent_slug, slug, name_en, name_fr, aliases)
JOIN regions p ON p.city_code = v.city_code AND p.slug = v.parent_slug
ON CONFLICT (city_code, slug) DO NOTHING;
