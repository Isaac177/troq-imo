INSERT INTO attribute_definitions (id, key, group_key, value_type, unit, option_set_id, depends_on_key, min_value, max_value, step_value, max_length, pattern, filterable, searchable_weight, sortable, sensitive, fact, ai_hint, position) VALUES
    ('attr-distance_to_main_road_m', 'distance_to_main_road_m', 'property_services', 'INTEGER', 'm', NULL, NULL, 0, 100000, NULL, NULL, NULL, 'RANGE', 0, false, false, true, 'Distance in metres from the property to the nearest main road. Accept only a figure the seller states.', 80),
    ('attr-minimum_lease_months', 'minimum_lease_months', 'property_details', 'INTEGER', 'month', NULL, NULL, 1, 120, NULL, NULL, NULL, 'RANGE', 0, false, false, true, 'Minimum number of months the tenant must commit to. Ask only for rentals.', 80)
ON CONFLICT DO NOTHING;

INSERT INTO attribute_translations (attribute_id, locale, label, help) SELECT v.id, l.locale, l.label, l.help FROM (VALUES
    ('attr-distance_to_main_road_m', 'Distance to main road', 'Distance à la route principale', 'Distance in metres.', 'Distance en mètres.'),
    ('attr-minimum_lease_months', 'Minimum lease', 'Durée minimale du bail', 'Number of months.', 'Nombre de mois.')
) AS v(id, label_en, label_fr, help_en, help_fr) CROSS JOIN LATERAL (VALUES ('en', v.label_en, v.help_en), ('fr', v.label_fr, v.help_fr)) AS l(locale, label, help)
ON CONFLICT DO NOTHING;

INSERT INTO category_attributes (id, category_id, attribute_id, group_key, position, required, show_on_card, card_position, show_on_detail, filter_position, excluded, overrides) VALUES
    ('catattr-real-estate-distance_to_main_road_m', 'cat-real-estate', 'attr-distance_to_main_road_m', NULL, 270, 'NEVER', false, NULL, true, 220, false, '{}'),
    ('catattr-real-estate-minimum_lease_months', 'cat-real-estate', 'attr-minimum_lease_months', NULL, 280, 'NEVER', false, NULL, true, 230, false, '{}'),
    ('catattr-real-estate-land-minimum_lease_months', 'cat-real-estate-land', 'attr-minimum_lease_months', NULL, 300, 'NEVER', false, NULL, true, NULL, true, '{}'),
    ('catattr-real-estate-event-halls-minimum_lease_months', 'cat-real-estate-event-halls', 'attr-minimum_lease_months', NULL, 310, 'NEVER', false, NULL, true, NULL, true, '{}')
ON CONFLICT DO NOTHING;
