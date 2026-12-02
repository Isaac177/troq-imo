ALTER TABLE stay_properties
    ADD COLUMN furnished_state varchar(16) CHECK (furnished_state IS NULL OR furnished_state IN ('UNFURNISHED', 'SEMI_FURNISHED', 'FURNISHED')),
    ADD COLUMN parking_spaces smallint CHECK (parking_spaces IS NULL OR parking_spaces BETWEEN 0 AND 50),
    ADD COLUMN floor_number smallint CHECK (floor_number IS NULL OR floor_number BETWEEN -5 AND 100),
    ADD COLUMN total_floors smallint CHECK (total_floors IS NULL OR total_floors BETWEEN 1 AND 100),
    ADD COLUMN year_built smallint CHECK (year_built IS NULL OR year_built BETWEEN 1800 AND 2100),
    ADD COLUMN building_condition varchar(16) CHECK (building_condition IS NULL OR building_condition IN ('NEW', 'GOOD', 'TO_RENOVATE')),
    ADD COLUMN water_supply varchar(16) CHECK (water_supply IS NULL OR water_supply IN ('NONE', 'PUBLIC', 'BOREHOLE', 'TANKER', 'RIVER')),
    ADD COLUMN electricity_supply varchar(16) CHECK (electricity_supply IS NULL OR electricity_supply IN ('NONE', 'GRID', 'GENERATOR', 'SOLAR', 'MIXED')),
    ADD COLUMN has_guard boolean,
    ADD COLUMN has_fence boolean,
    ADD COLUMN has_camera boolean,
    ADD COLUMN fenced_plot boolean,
    ADD COLUMN road_access varchar(24) CHECK (road_access IS NULL OR road_access IN ('PAVED', 'EARTH', 'TRACK', 'MAIN_ROAD')),
    ADD COLUMN distance_to_main_road_m integer CHECK (distance_to_main_road_m IS NULL OR distance_to_main_road_m BETWEEN 0 AND 100000),
    ADD COLUMN available_from date,
    ADD COLUMN deposit_months smallint CHECK (deposit_months IS NULL OR deposit_months BETWEEN 0 AND 36),
    ADD COLUMN minimum_lease_months smallint CHECK (minimum_lease_months IS NULL OR minimum_lease_months BETWEEN 0 AND 120);

ALTER TABLE property_types
    DROP CONSTRAINT IF EXISTS property_types_required_fields_check;

ALTER TABLE property_types
    ADD CONSTRAINT property_types_required_fields_check CHECK (required_fields <@ ARRAY[
        'area', 'plotArea', 'bedrooms', 'bathrooms', 'rooms', 'documentType',
        'furnished', 'parking', 'floor', 'totalFloors', 'yearBuilt', 'condition',
        'water', 'electricity', 'guard', 'fence', 'camera', 'fencedPlot',
        'roadAccess', 'distanceToMainRoad', 'availableFrom', 'depositMonths', 'minLeaseMonths'
    ]::text[]);

ALTER TABLE property_types
    DROP CONSTRAINT IF EXISTS property_types_fields_check;

CREATE TABLE property_document_types (
    code varchar(40) PRIMARY KEY,
    name_en varchar(120) NOT NULL,
    name_fr varchar(120) NOT NULL,
    active boolean NOT NULL DEFAULT true,
    sort_order integer NOT NULL DEFAULT 0,
    updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO property_document_types (code, name_en, name_fr, sort_order) VALUES
    ('TITLE_DEED', 'Title deed', 'Titre de propriété', 10),
    ('CERTIFICATE_OF_OWNERSHIP', 'Certificate of ownership', 'Certificat de propriété', 20),
    ('LEASE', 'Lease agreement', 'Contrat de bail', 30),
    ('SALE_AGREEMENT', 'Sale agreement', 'Compromis de vente', 40),
    ('TAX_CERTIFICATE', 'Tax certificate', 'Attestation fiscale', 50),
    ('OTHER', 'Other document', 'Autre document', 60)
ON CONFLICT (code) DO NOTHING;

UPDATE property_types SET
    fields = ARRAY['area', 'plotArea', 'documentType', 'fencedPlot', 'roadAccess', 'distanceToMainRoad']::text[],
    required_fields = ARRAY['plotArea', 'documentType']::text[]
WHERE code = 'PLOT';

UPDATE property_types SET
    fields = ARRAY['area', 'plotArea', 'bedrooms', 'bathrooms', 'rooms', 'documentType', 'furnished', 'parking', 'floor', 'totalFloors', 'yearBuilt', 'condition', 'water', 'electricity', 'guard', 'fence', 'camera', 'availableFrom', 'depositMonths', 'minLeaseMonths']::text[],
    required_fields = ARRAY['area', 'bedrooms', 'bathrooms', 'documentType']::text[]
WHERE code IN ('HOUSE', 'VILLA');

UPDATE property_types SET
    fields = ARRAY['area', 'bedrooms', 'bathrooms', 'rooms', 'documentType', 'furnished', 'parking', 'floor', 'totalFloors', 'yearBuilt', 'condition', 'water', 'electricity', 'guard', 'fence', 'camera', 'availableFrom', 'depositMonths', 'minLeaseMonths']::text[],
    required_fields = ARRAY['area', 'bedrooms', 'bathrooms']::text[]
WHERE code IN ('APARTMENT', 'GUEST_HOUSE');

UPDATE property_types SET
    fields = ARRAY['area', 'bedrooms', 'bathrooms', 'documentType', 'furnished', 'parking', 'floor', 'totalFloors', 'yearBuilt', 'condition', 'water', 'electricity', 'guard', 'fence', 'camera', 'availableFrom', 'depositMonths', 'minLeaseMonths']::text[],
    required_fields = ARRAY['area', 'bathrooms']::text[]
WHERE code IN ('ROOM', 'STUDIO');

CREATE INDEX stay_properties_furnished_idx ON stay_properties (city_id, furnished_state) WHERE furnished_state IS NOT NULL;
CREATE INDEX stay_properties_available_idx ON stay_properties (city_id, available_from) WHERE available_from IS NOT NULL;
