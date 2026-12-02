INSERT INTO agent_category_profiles (category_id, min_description_words, photo_focus) VALUES
    ('cat-real-estate', 100, 'Rooms and their type, visible state of the building, finishes, outdoor space, fence, number of bedrooms and bathrooms only when each one is visible.'),
    ('cat-travel-stays', 100, 'Rooms, beds, bathrooms, visible comfort and amenities, outdoor space, general state.'),
    ('cat-vehicles', 40, 'Visible make or model lettering and badges, body type, colour, visible damage, dents, rust, tyre wear, dashboard odometer reading when the display is readable, interior state.'),
    ('cat-parts', 40, 'Part type, visible brand or reference lettering, visible wear or damage, completeness of the set.'),
    ('cat-electronics', 40, 'Brand and model text printed on the device or the box, colour, visible condition, scratches, cracks, accessories included. Never read an IMEI or serial number.'),
    ('cat-home-garden', 40, 'Item type, material, colour, brand lettering, visible condition and damage.'),
    ('cat-fashion', 40, 'Item type, brand label when readable, colour, material, visible condition and wear.'),
    ('cat-jobs', 40, 'Logos or documents only when they are readable. Never read personal identity data.'),
    ('cat-services', 40, 'Work shown, tools, equipment, results, branding when readable.')
ON CONFLICT (category_id) DO NOTHING;

INSERT INTO agent_photo_attributes (category_id, attribute_key, auto_accept_confidence) VALUES
    ('cat-real-estate', 'bedrooms', NULL),
    ('cat-real-estate', 'bathrooms', NULL),
    ('cat-real-estate', 'rooms', NULL),
    ('cat-travel-stays', 'beds', NULL),
    ('cat-travel-stays', 'bedrooms', NULL),
    ('cat-travel-stays', 'bathrooms', NULL),
    ('cat-vehicles', 'make', 0.9),
    ('cat-vehicles', 'model', 0.9),
    ('cat-vehicles', 'mileage_km', NULL),
    ('cat-vehicles', 'colour', NULL),
    ('cat-vehicles', 'body_type', NULL),
    ('cat-electronics', 'brand', 0.9),
    ('cat-electronics', 'model_name', 0.9),
    ('cat-electronics', 'condition', NULL),
    ('cat-electronics', 'battery_health_pct', NULL),
    ('cat-parts', 'brand', 0.9),
    ('cat-home-garden', 'brand', 0.9),
    ('cat-fashion', 'brand', 0.9)
ON CONFLICT (category_id, attribute_key) DO NOTHING;

UPDATE agent_evidence SET field_path = CASE field_path
    WHEN 'areaSqm' THEN 'area_m2'
    WHEN 'plotAreaSqm' THEN 'plot_area_m2'
    WHEN 'documentType' THEN 'document_type'
    WHEN 'addressLine' THEN 'address_note'
    WHEN 'neighborhood' THEN 'region'
    WHEN 'furnishedState' THEN 'furnished_state'
    WHEN 'parkingSpaces' THEN 'parking_spaces'
    WHEN 'floorNumber' THEN 'floor'
    WHEN 'totalFloors' THEN 'total_floors'
    WHEN 'yearBuilt' THEN 'year_built'
    WHEN 'buildingCondition' THEN 'building_condition'
    WHEN 'waterSupply' THEN 'water_supply'
    WHEN 'electricitySupply' THEN 'electricity_supply'
    WHEN 'hasGuard' THEN 'has_guard'
    WHEN 'hasFence' THEN 'has_fence'
    WHEN 'hasCamera' THEN 'has_camera'
    WHEN 'fencedPlot' THEN 'fenced_plot'
    WHEN 'roadAccess' THEN 'road_access'
    WHEN 'distanceToMainRoadM' THEN 'distance_to_main_road_m'
    WHEN 'availableFrom' THEN 'available_from'
    WHEN 'depositMonths' THEN 'deposit_months'
    WHEN 'minimumLeaseMonths' THEN 'minimum_lease_months'
    ELSE field_path
END
WHERE record_type = 'offer'
  AND field_path IN ('areaSqm', 'plotAreaSqm', 'documentType', 'addressLine', 'neighborhood', 'furnishedState', 'parkingSpaces', 'floorNumber', 'totalFloors', 'yearBuilt', 'buildingCondition', 'waterSupply', 'electricitySupply', 'hasGuard', 'hasFence', 'hasCamera', 'fencedPlot', 'roadAccess', 'distanceToMainRoadM', 'availableFrom', 'depositMonths', 'minimumLeaseMonths');

UPDATE agent_steps SET tool = CASE tool
    WHEN 'create_post_draft' THEN 'create_listing_draft'
    WHEN 'update_post_draft' THEN 'update_listing_draft'
    WHEN 'submit_post' THEN 'submit_listing'
    WHEN 'get_post_readiness' THEN 'get_listing_readiness'
    WHEN 'get_property_posts' THEN 'get_property_listings'
    ELSE tool
END
WHERE tool IN ('create_post_draft', 'update_post_draft', 'submit_post', 'get_post_readiness', 'get_property_posts');

UPDATE agent_tasks SET current_step = CASE current_step
    WHEN 'create_post_draft' THEN 'create_listing_draft'
    WHEN 'update_post_draft' THEN 'update_listing_draft'
    WHEN 'submit_post' THEN 'submit_listing'
    WHEN 'get_post_readiness' THEN 'get_listing_readiness'
    WHEN 'get_property_posts' THEN 'get_property_listings'
    ELSE current_step
END
WHERE current_step IN ('create_post_draft', 'update_post_draft', 'submit_post', 'get_post_readiness', 'get_property_posts');

UPDATE agent_tasks t SET category_id = l.category_id
FROM listings l
WHERE t.listing_id = l.id AND t.category_id IS NULL AND l.category_id IS NOT NULL;
