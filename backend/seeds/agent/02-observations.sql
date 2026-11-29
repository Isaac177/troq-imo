INSERT INTO agent_observations (id, task_id, record_type, record_id, observation, model, created_at)
VALUES
    ('seed-agent-obs-1', 'seed-agent-task-completed', 'offer_media', 'seed-omedia-goma-house-himbi-1',
     '{"index":0,"room":"exterior","features":["front garden","brick wall","tiled roof"],"condition":"good","quality_issues":[],"description_en":"Family house seen from the street with a small front garden.","description_fr":"Maison familiale vue de la rue avec un petit jardin devant.","alt_en":"Family house with a front garden","alt_fr":"Maison familiale avec jardin devant","confidence":0.86}',
     'seed-model', now() - interval '3 days'),
    ('seed-agent-obs-2', 'seed-agent-task-completed', 'property_media', 'seed-pmedia-goma-apartment-himbi-2-3',
     '{"index":1,"room":"bathroom","features":["shower","white tiles"],"condition":"unknown","quality_issues":["photo is slightly dark"],"description_en":"Clean bathroom with a shower and white tiles.","description_fr":"Salle de bain propre avec douche et carrelage blanc.","alt_en":"Bathroom with a shower","alt_fr":"Salle de bain avec douche","confidence":0.62}',
     'seed-model', now() - interval '3 days')
ON CONFLICT (id) DO NOTHING;
