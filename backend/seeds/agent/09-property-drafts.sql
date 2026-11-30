INSERT INTO property_drafts (id, city_id, owner_id, user_id, form, created_at, updated_at)
VALUES
    ('seed-prop-draft-apartment', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner',
     '{"nameEn":"Himbi two bedroom apartment","nameFr":"Appartement deux chambres a Himbi","propertyType":"APARTMENT","neighborhood":"Himbi","addressLine":"Avenue des Volcans 12","descriptionEn":"Bright apartment on the second floor, ten minutes from the lake.","descriptionFr":"Appartement lumineux au deuxieme etage, a dix minutes du lac.","areaSqm":85,"bedrooms":2,"bathrooms":1}'::jsonb,
     now() - interval '3 days', now() - interval '2 hours'),
    ('seed-prop-draft-plot', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner',
     '{"nameEn":"Katindo corner plot","nameFr":"Parcelle d angle a Katindo","propertyType":"PLOT","neighborhood":"Katindo","plotAreaSqm":600}'::jsonb,
     now() - interval '6 days', now() - interval '1 day'),
    ('seed-prop-draft-started', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner',
     '{"nameEn":"Lakeside villa"}'::jsonb,
     now() - interval '40 minutes', now() - interval '40 minutes'),
    ('seed-prop-draft-french', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner',
     '{"nameFr":"Maison familiale a Mabanga","descriptionFr":"Maison de cinq pieces avec cour fermee et puits.","neighborhood":"Mabanga","propertyType":"HOUSE","areaSqm":210,"bedrooms":4}'::jsonb,
     now() - interval '12 days', now() - interval '9 days'),
    ('seed-prop-draft-empty', 'GOMA', 'seed-owner-goma-lake', 'seed-user-goma-owner',
     '{}'::jsonb,
     now() - interval '20 days', now() - interval '20 days')
ON CONFLICT (id) DO NOTHING;
