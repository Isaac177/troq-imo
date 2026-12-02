INSERT INTO listing_revisions
    (id, city_id, owner_id, listing_id, status, category_id, listing_type, price_model, price_max_cdf, price_unit, attributes, source_locale, region_id, location, location_precision,
     title_en, title_fr, description_en, description_fr, price_cdf, price_on_request, price_period,
     proposed_by_user_id, decided_by_user_id, decision_reason_code, decision_guidance, decided_at, submitted_at, version, created_at, updated_at)
SELECT v.id, l.city_id, l.owner_id, l.id, v.status, l.category_id, l.listing_type, l.price_model, l.price_max_cdf, l.price_unit, l.attributes, l.source_locale, l.region_id, l.location, l.location_precision,
       l.title_en, l.title_fr, l.description_en, l.description_fr, v.price_cdf, false, l.price_period,
       v.proposed_by, v.decided_by, v.reason, v.guidance,
       CASE WHEN v.status <> 'PENDING' THEN now() - v.hours_ago::numeric * interval '1 hour' + interval '2 hours' END,
       now() - v.hours_ago::numeric * interval '1 hour', 2,
       now() - v.hours_ago::numeric * interval '1 hour', now() - v.hours_ago::numeric * interval '1 hour'
FROM (VALUES
    ('seed-lrev-kin-home-3', 'seed-lst-kin-home-3', 'seed-user-kin-indiv1', 'PENDING', 41400000, NULL, NULL, NULL, 3),
    ('seed-lrev-kin-laptops-2', 'seed-lst-kin-laptops-2', 'seed-user-kin-tech', 'PENDING', 247000000, NULL, NULL, NULL, 5),
    ('seed-lrev-goma-apartments-1', 'seed-lst-goma-apartments-1', 'seed-user-goma-immo', 'PENDING', 99000000, NULL, NULL, NULL, 6),
    ('seed-lrev-goma-home-2', 'seed-lst-goma-home-2', 'seed-user-goma-maison', 'PENDING', 52800000, NULL, NULL, NULL, 2),
    ('seed-lrev-kin-tv-1', 'seed-lst-kin-tv-1', 'seed-user-kin-tech', 'PENDING', 203300000, NULL, NULL, NULL, 9),
    ('seed-lrev-kin-fashion-5', 'seed-lst-kin-fashion-5', 'seed-user-kin-indiv1', 'PENDING', 13600000, NULL, NULL, NULL, 1),
    ('seed-lrev-kin-services-4', 'seed-lst-kin-services-4', 'seed-user-kin-indiv1', 'REJECTED', 1200000, 'seed-user-platform-admin', 'PRICE_UNREALISTIC', 'The new price is far from similar ads. Check it and resubmit.', 30),
    ('seed-lrev-goma-fashion-3', 'seed-lst-goma-fashion-3', 'seed-user-goma-maison', 'APPROVED', 8600000, 'seed-user-platform-admin', NULL, NULL, 40)
) AS v (id, listing_id, proposed_by, status, price_cdf, decided_by, reason, guidance, hours_ago)
JOIN listings l ON l.id = v.listing_id
WHERE NOT EXISTS (SELECT 1 FROM listing_revisions x WHERE x.id = v.id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO listing_revision_translations (revision_id, locale, title, description, origin, reviewed_at, created_at, updated_at)
SELECT r.id, v.locale,
       CASE v.locale WHEN 'en' THEN r.title_en ELSE r.title_fr END,
       CASE v.locale WHEN 'en' THEN r.description_en ELSE r.description_fr END,
       'SELLER', NULL, r.created_at, r.updated_at
FROM (VALUES
    ('seed-lrev-kin-home-3', 'fr'),
    ('seed-lrev-kin-laptops-2', 'fr'),
    ('seed-lrev-goma-apartments-1', 'fr'),
    ('seed-lrev-goma-home-2', 'fr'),
    ('seed-lrev-kin-tv-1', 'fr'),
    ('seed-lrev-kin-fashion-5', 'fr'),
    ('seed-lrev-kin-services-4', 'fr'),
    ('seed-lrev-goma-fashion-3', 'en'),
    ('seed-lrev-goma-fashion-3', 'fr')
) AS v (revision_id, locale)
JOIN listing_revisions r ON r.id = v.revision_id
ON CONFLICT (revision_id, locale) DO NOTHING;
