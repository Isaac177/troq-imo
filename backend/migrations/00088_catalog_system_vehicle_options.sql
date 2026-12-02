INSERT INTO option_sets (id, key) VALUES
    ('optset-vehicle_makes_car', 'vehicle_makes_car'),
    ('optset-vehicle_models_car', 'vehicle_models_car'),
    ('optset-vehicle_makes_moto', 'vehicle_makes_moto'),
    ('optset-vehicle_models_moto', 'vehicle_models_moto'),
    ('optset-vehicle_makes_commercial', 'vehicle_makes_commercial'),
    ('optset-vehicle_models_commercial', 'vehicle_models_commercial'),
    ('optset-vehicle_makes_machinery', 'vehicle_makes_machinery')
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-vehicle_makes_car-TOYOTA', 'optset-vehicle_makes_car', 'TOYOTA', 10, '{}'::jsonb, 'Toyota', 'Toyota'),
    ('opt-vehicle_makes_car-NISSAN', 'optset-vehicle_makes_car', 'NISSAN', 20, '{}'::jsonb, 'Nissan', 'Nissan'),
    ('opt-vehicle_makes_car-HONDA', 'optset-vehicle_makes_car', 'HONDA', 30, '{}'::jsonb, 'Honda', 'Honda'),
    ('opt-vehicle_makes_car-MITSUBISHI', 'optset-vehicle_makes_car', 'MITSUBISHI', 40, '{}'::jsonb, 'Mitsubishi', 'Mitsubishi'),
    ('opt-vehicle_makes_car-SUZUKI', 'optset-vehicle_makes_car', 'SUZUKI', 50, '{}'::jsonb, 'Suzuki', 'Suzuki'),
    ('opt-vehicle_makes_car-HYUNDAI', 'optset-vehicle_makes_car', 'HYUNDAI', 60, '{}'::jsonb, 'Hyundai', 'Hyundai'),
    ('opt-vehicle_makes_car-KIA', 'optset-vehicle_makes_car', 'KIA', 70, '{}'::jsonb, 'Kia', 'Kia'),
    ('opt-vehicle_makes_car-MERCEDES_BENZ', 'optset-vehicle_makes_car', 'MERCEDES_BENZ', 80, '{}'::jsonb, 'Mercedes-Benz', 'Mercedes-Benz'),
    ('opt-vehicle_makes_car-BMW', 'optset-vehicle_makes_car', 'BMW', 90, '{}'::jsonb, 'BMW', 'BMW'),
    ('opt-vehicle_makes_car-VOLKSWAGEN', 'optset-vehicle_makes_car', 'VOLKSWAGEN', 100, '{}'::jsonb, 'Volkswagen', 'Volkswagen'),
    ('opt-vehicle_makes_car-FORD', 'optset-vehicle_makes_car', 'FORD', 110, '{}'::jsonb, 'Ford', 'Ford'),
    ('opt-vehicle_makes_car-PEUGEOT', 'optset-vehicle_makes_car', 'PEUGEOT', 120, '{}'::jsonb, 'Peugeot', 'Peugeot'),
    ('opt-vehicle_makes_car-RENAULT', 'optset-vehicle_makes_car', 'RENAULT', 130, '{}'::jsonb, 'Renault', 'Renault'),
    ('opt-vehicle_makes_car-MAZDA', 'optset-vehicle_makes_car', 'MAZDA', 140, '{}'::jsonb, 'Mazda', 'Mazda'),
    ('opt-vehicle_makes_car-LAND_ROVER', 'optset-vehicle_makes_car', 'LAND_ROVER', 150, '{}'::jsonb, 'Land Rover', 'Land Rover'),
    ('opt-vehicle_makes_car-ISUZU', 'optset-vehicle_makes_car', 'ISUZU', 160, '{}'::jsonb, 'Isuzu', 'Isuzu'),
    ('opt-vehicle_makes_car-SUBARU', 'optset-vehicle_makes_car', 'SUBARU', 170, '{}'::jsonb, 'Subaru', 'Subaru'),
    ('opt-vehicle_makes_car-LEXUS', 'optset-vehicle_makes_car', 'LEXUS', 180, '{}'::jsonb, 'Lexus', 'Lexus'),
    ('opt-vehicle_makes_car-CHERY', 'optset-vehicle_makes_car', 'CHERY', 190, '{}'::jsonb, 'Chery', 'Chery'),
    ('opt-vehicle_makes_car-JEEP', 'optset-vehicle_makes_car', 'JEEP', 200, '{}'::jsonb, 'Jeep', 'Jeep'),
    ('opt-vehicle_makes_car-OTHER', 'optset-vehicle_makes_car', 'OTHER', 210, '{}'::jsonb, 'Other', 'Other')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, parent_option_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-vehicle_models_car-TOYOTA_COROLLA', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_COROLLA', 10, '{}'::jsonb, 'Corolla', 'Corolla'),
    ('opt-vehicle_models_car-TOYOTA_CAMRY', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_CAMRY', 20, '{}'::jsonb, 'Camry', 'Camry'),
    ('opt-vehicle_models_car-TOYOTA_RAV4', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_RAV4', 30, '{}'::jsonb, 'RAV4', 'RAV4'),
    ('opt-vehicle_models_car-TOYOTA_LAND_CRUISER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_LAND_CRUISER', 40, '{}'::jsonb, 'Land Cruiser', 'Land Cruiser'),
    ('opt-vehicle_models_car-TOYOTA_LAND_CRUISER_PRADO', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_LAND_CRUISER_PRADO', 50, '{}'::jsonb, 'Land Cruiser Prado', 'Land Cruiser Prado'),
    ('opt-vehicle_models_car-TOYOTA_HILUX', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_HILUX', 60, '{}'::jsonb, 'Hilux', 'Hilux'),
    ('opt-vehicle_models_car-TOYOTA_VITZ', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_VITZ', 70, '{}'::jsonb, 'Vitz', 'Vitz'),
    ('opt-vehicle_models_car-TOYOTA_IST', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_IST', 80, '{}'::jsonb, 'IST', 'IST'),
    ('opt-vehicle_models_car-TOYOTA_PREMIO', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_PREMIO', 90, '{}'::jsonb, 'Premio', 'Premio'),
    ('opt-vehicle_models_car-TOYOTA_ALLION', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_ALLION', 100, '{}'::jsonb, 'Allion', 'Allion'),
    ('opt-vehicle_models_car-TOYOTA_HARRIER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_HARRIER', 110, '{}'::jsonb, 'Harrier', 'Harrier'),
    ('opt-vehicle_models_car-TOYOTA_RUNX', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_RUNX', 120, '{}'::jsonb, 'Runx', 'Runx'),
    ('opt-vehicle_models_car-TOYOTA_FORTUNER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_FORTUNER', 130, '{}'::jsonb, 'Fortuner', 'Fortuner'),
    ('opt-vehicle_models_car-TOYOTA_RUSH', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_RUSH', 140, '{}'::jsonb, 'Rush', 'Rush'),
    ('opt-vehicle_models_car-TOYOTA_YARIS', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_YARIS', 150, '{}'::jsonb, 'Yaris', 'Yaris'),
    ('opt-vehicle_models_car-TOYOTA_AVENSIS', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_AVENSIS', 160, '{}'::jsonb, 'Avensis', 'Avensis'),
    ('opt-vehicle_models_car-TOYOTA_FIELDER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_FIELDER', 170, '{}'::jsonb, 'Fielder', 'Fielder'),
    ('opt-vehicle_models_car-TOYOTA_WISH', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_WISH', 180, '{}'::jsonb, 'Wish', 'Wish'),
    ('opt-vehicle_models_car-TOYOTA_NOAH', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_NOAH', 190, '{}'::jsonb, 'Noah', 'Noah'),
    ('opt-vehicle_models_car-TOYOTA_PASSO', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_PASSO', 200, '{}'::jsonb, 'Passo', 'Passo'),
    ('opt-vehicle_models_car-TOYOTA_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-TOYOTA', 'TOYOTA_OTHER', 210, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_car-NISSAN_NOTE', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-NISSAN', 'NISSAN_NOTE', 220, '{}'::jsonb, 'Note', 'Note'),
    ('opt-vehicle_models_car-NISSAN_TIIDA', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-NISSAN', 'NISSAN_TIIDA', 230, '{}'::jsonb, 'Tiida', 'Tiida'),
    ('opt-vehicle_models_car-NISSAN_X_TRAIL', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-NISSAN', 'NISSAN_X_TRAIL', 240, '{}'::jsonb, 'X-Trail', 'X-Trail'),
    ('opt-vehicle_models_car-NISSAN_PATROL', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-NISSAN', 'NISSAN_PATROL', 250, '{}'::jsonb, 'Patrol', 'Patrol'),
    ('opt-vehicle_models_car-NISSAN_NAVARA', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-NISSAN', 'NISSAN_NAVARA', 260, '{}'::jsonb, 'Navara', 'Navara'),
    ('opt-vehicle_models_car-NISSAN_QASHQAI', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-NISSAN', 'NISSAN_QASHQAI', 270, '{}'::jsonb, 'Qashqai', 'Qashqai'),
    ('opt-vehicle_models_car-NISSAN_JUKE', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-NISSAN', 'NISSAN_JUKE', 280, '{}'::jsonb, 'Juke', 'Juke'),
    ('opt-vehicle_models_car-NISSAN_SUNNY', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-NISSAN', 'NISSAN_SUNNY', 290, '{}'::jsonb, 'Sunny', 'Sunny'),
    ('opt-vehicle_models_car-NISSAN_ALMERA', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-NISSAN', 'NISSAN_ALMERA', 300, '{}'::jsonb, 'Almera', 'Almera'),
    ('opt-vehicle_models_car-NISSAN_MARCH', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-NISSAN', 'NISSAN_MARCH', 310, '{}'::jsonb, 'March', 'March'),
    ('opt-vehicle_models_car-NISSAN_MURANO', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-NISSAN', 'NISSAN_MURANO', 320, '{}'::jsonb, 'Murano', 'Murano'),
    ('opt-vehicle_models_car-NISSAN_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-NISSAN', 'NISSAN_OTHER', 330, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_car-HONDA_CR_V', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-HONDA', 'HONDA_CR_V', 340, '{}'::jsonb, 'CR-V', 'CR-V'),
    ('opt-vehicle_models_car-HONDA_CIVIC', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-HONDA', 'HONDA_CIVIC', 350, '{}'::jsonb, 'Civic', 'Civic'),
    ('opt-vehicle_models_car-HONDA_FIT', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-HONDA', 'HONDA_FIT', 360, '{}'::jsonb, 'Fit', 'Fit'),
    ('opt-vehicle_models_car-HONDA_ACCORD', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-HONDA', 'HONDA_ACCORD', 370, '{}'::jsonb, 'Accord', 'Accord'),
    ('opt-vehicle_models_car-HONDA_HR_V', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-HONDA', 'HONDA_HR_V', 380, '{}'::jsonb, 'HR-V', 'HR-V'),
    ('opt-vehicle_models_car-HONDA_VEZEL', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-HONDA', 'HONDA_VEZEL', 390, '{}'::jsonb, 'Vezel', 'Vezel'),
    ('opt-vehicle_models_car-HONDA_STREAM', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-HONDA', 'HONDA_STREAM', 400, '{}'::jsonb, 'Stream', 'Stream'),
    ('opt-vehicle_models_car-HONDA_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-HONDA', 'HONDA_OTHER', 410, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_car-MITSUBISHI_PAJERO', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MITSUBISHI', 'MITSUBISHI_PAJERO', 420, '{}'::jsonb, 'Pajero', 'Pajero'),
    ('opt-vehicle_models_car-MITSUBISHI_L200', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MITSUBISHI', 'MITSUBISHI_L200', 430, '{}'::jsonb, 'L200', 'L200'),
    ('opt-vehicle_models_car-MITSUBISHI_OUTLANDER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MITSUBISHI', 'MITSUBISHI_OUTLANDER', 440, '{}'::jsonb, 'Outlander', 'Outlander'),
    ('opt-vehicle_models_car-MITSUBISHI_ASX', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MITSUBISHI', 'MITSUBISHI_ASX', 450, '{}'::jsonb, 'ASX', 'ASX'),
    ('opt-vehicle_models_car-MITSUBISHI_LANCER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MITSUBISHI', 'MITSUBISHI_LANCER', 460, '{}'::jsonb, 'Lancer', 'Lancer'),
    ('opt-vehicle_models_car-MITSUBISHI_PAJERO_SPORT', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MITSUBISHI', 'MITSUBISHI_PAJERO_SPORT', 470, '{}'::jsonb, 'Pajero Sport', 'Pajero Sport'),
    ('opt-vehicle_models_car-MITSUBISHI_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MITSUBISHI', 'MITSUBISHI_OTHER', 480, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_car-SUZUKI_VITARA', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-SUZUKI', 'SUZUKI_VITARA', 490, '{}'::jsonb, 'Vitara', 'Vitara'),
    ('opt-vehicle_models_car-SUZUKI_SWIFT', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-SUZUKI', 'SUZUKI_SWIFT', 500, '{}'::jsonb, 'Swift', 'Swift'),
    ('opt-vehicle_models_car-SUZUKI_JIMNY', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-SUZUKI', 'SUZUKI_JIMNY', 510, '{}'::jsonb, 'Jimny', 'Jimny'),
    ('opt-vehicle_models_car-SUZUKI_ALTO', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-SUZUKI', 'SUZUKI_ALTO', 520, '{}'::jsonb, 'Alto', 'Alto'),
    ('opt-vehicle_models_car-SUZUKI_ERTIGA', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-SUZUKI', 'SUZUKI_ERTIGA', 530, '{}'::jsonb, 'Ertiga', 'Ertiga'),
    ('opt-vehicle_models_car-SUZUKI_GRAND_VITARA', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-SUZUKI', 'SUZUKI_GRAND_VITARA', 540, '{}'::jsonb, 'Grand Vitara', 'Grand Vitara'),
    ('opt-vehicle_models_car-SUZUKI_BALENO', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-SUZUKI', 'SUZUKI_BALENO', 550, '{}'::jsonb, 'Baleno', 'Baleno'),
    ('opt-vehicle_models_car-SUZUKI_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-SUZUKI', 'SUZUKI_OTHER', 560, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_car-HYUNDAI_TUCSON', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-HYUNDAI', 'HYUNDAI_TUCSON', 570, '{}'::jsonb, 'Tucson', 'Tucson'),
    ('opt-vehicle_models_car-HYUNDAI_SANTA_FE', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-HYUNDAI', 'HYUNDAI_SANTA_FE', 580, '{}'::jsonb, 'Santa Fe', 'Santa Fe'),
    ('opt-vehicle_models_car-HYUNDAI_ELANTRA', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-HYUNDAI', 'HYUNDAI_ELANTRA', 590, '{}'::jsonb, 'Elantra', 'Elantra'),
    ('opt-vehicle_models_car-HYUNDAI_ACCENT', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-HYUNDAI', 'HYUNDAI_ACCENT', 600, '{}'::jsonb, 'Accent', 'Accent'),
    ('opt-vehicle_models_car-HYUNDAI_I10', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-HYUNDAI', 'HYUNDAI_I10', 610, '{}'::jsonb, 'i10', 'i10'),
    ('opt-vehicle_models_car-HYUNDAI_I20', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-HYUNDAI', 'HYUNDAI_I20', 620, '{}'::jsonb, 'i20', 'i20'),
    ('opt-vehicle_models_car-HYUNDAI_CRETA', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-HYUNDAI', 'HYUNDAI_CRETA', 630, '{}'::jsonb, 'Creta', 'Creta'),
    ('opt-vehicle_models_car-HYUNDAI_SONATA', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-HYUNDAI', 'HYUNDAI_SONATA', 640, '{}'::jsonb, 'Sonata', 'Sonata'),
    ('opt-vehicle_models_car-HYUNDAI_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-HYUNDAI', 'HYUNDAI_OTHER', 650, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_car-KIA_SPORTAGE', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-KIA', 'KIA_SPORTAGE', 660, '{}'::jsonb, 'Sportage', 'Sportage'),
    ('opt-vehicle_models_car-KIA_SORENTO', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-KIA', 'KIA_SORENTO', 670, '{}'::jsonb, 'Sorento', 'Sorento'),
    ('opt-vehicle_models_car-KIA_RIO', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-KIA', 'KIA_RIO', 680, '{}'::jsonb, 'Rio', 'Rio'),
    ('opt-vehicle_models_car-KIA_PICANTO', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-KIA', 'KIA_PICANTO', 690, '{}'::jsonb, 'Picanto', 'Picanto'),
    ('opt-vehicle_models_car-KIA_CERATO', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-KIA', 'KIA_CERATO', 700, '{}'::jsonb, 'Cerato', 'Cerato'),
    ('opt-vehicle_models_car-KIA_SELTOS', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-KIA', 'KIA_SELTOS', 710, '{}'::jsonb, 'Seltos', 'Seltos'),
    ('opt-vehicle_models_car-KIA_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-KIA', 'KIA_OTHER', 720, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_car-MERCEDES_BENZ_C_CLASS', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MERCEDES_BENZ', 'MERCEDES_BENZ_C_CLASS', 730, '{}'::jsonb, 'C-Class', 'C-Class'),
    ('opt-vehicle_models_car-MERCEDES_BENZ_E_CLASS', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MERCEDES_BENZ', 'MERCEDES_BENZ_E_CLASS', 740, '{}'::jsonb, 'E-Class', 'E-Class'),
    ('opt-vehicle_models_car-MERCEDES_BENZ_S_CLASS', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MERCEDES_BENZ', 'MERCEDES_BENZ_S_CLASS', 750, '{}'::jsonb, 'S-Class', 'S-Class'),
    ('opt-vehicle_models_car-MERCEDES_BENZ_GLE', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MERCEDES_BENZ', 'MERCEDES_BENZ_GLE', 760, '{}'::jsonb, 'GLE', 'GLE'),
    ('opt-vehicle_models_car-MERCEDES_BENZ_GLK', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MERCEDES_BENZ', 'MERCEDES_BENZ_GLK', 770, '{}'::jsonb, 'GLK', 'GLK'),
    ('opt-vehicle_models_car-MERCEDES_BENZ_ML', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MERCEDES_BENZ', 'MERCEDES_BENZ_ML', 780, '{}'::jsonb, 'ML', 'ML'),
    ('opt-vehicle_models_car-MERCEDES_BENZ_A_CLASS', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MERCEDES_BENZ', 'MERCEDES_BENZ_A_CLASS', 790, '{}'::jsonb, 'A-Class', 'A-Class'),
    ('opt-vehicle_models_car-MERCEDES_BENZ_G_CLASS', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MERCEDES_BENZ', 'MERCEDES_BENZ_G_CLASS', 800, '{}'::jsonb, 'G-Class', 'G-Class'),
    ('opt-vehicle_models_car-MERCEDES_BENZ_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MERCEDES_BENZ', 'MERCEDES_BENZ_OTHER', 810, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_car-BMW_3_SERIES', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-BMW', 'BMW_3_SERIES', 820, '{}'::jsonb, '3 Series', '3 Series'),
    ('opt-vehicle_models_car-BMW_5_SERIES', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-BMW', 'BMW_5_SERIES', 830, '{}'::jsonb, '5 Series', '5 Series'),
    ('opt-vehicle_models_car-BMW_7_SERIES', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-BMW', 'BMW_7_SERIES', 840, '{}'::jsonb, '7 Series', '7 Series'),
    ('opt-vehicle_models_car-BMW_X3', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-BMW', 'BMW_X3', 850, '{}'::jsonb, 'X3', 'X3'),
    ('opt-vehicle_models_car-BMW_X5', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-BMW', 'BMW_X5', 860, '{}'::jsonb, 'X5', 'X5'),
    ('opt-vehicle_models_car-BMW_X6', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-BMW', 'BMW_X6', 870, '{}'::jsonb, 'X6', 'X6'),
    ('opt-vehicle_models_car-BMW_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-BMW', 'BMW_OTHER', 880, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_car-VOLKSWAGEN_GOLF', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-VOLKSWAGEN', 'VOLKSWAGEN_GOLF', 890, '{}'::jsonb, 'Golf', 'Golf'),
    ('opt-vehicle_models_car-VOLKSWAGEN_PASSAT', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-VOLKSWAGEN', 'VOLKSWAGEN_PASSAT', 900, '{}'::jsonb, 'Passat', 'Passat'),
    ('opt-vehicle_models_car-VOLKSWAGEN_TIGUAN', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-VOLKSWAGEN', 'VOLKSWAGEN_TIGUAN', 910, '{}'::jsonb, 'Tiguan', 'Tiguan'),
    ('opt-vehicle_models_car-VOLKSWAGEN_POLO', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-VOLKSWAGEN', 'VOLKSWAGEN_POLO', 920, '{}'::jsonb, 'Polo', 'Polo'),
    ('opt-vehicle_models_car-VOLKSWAGEN_TOUAREG', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-VOLKSWAGEN', 'VOLKSWAGEN_TOUAREG', 930, '{}'::jsonb, 'Touareg', 'Touareg'),
    ('opt-vehicle_models_car-VOLKSWAGEN_JETTA', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-VOLKSWAGEN', 'VOLKSWAGEN_JETTA', 940, '{}'::jsonb, 'Jetta', 'Jetta'),
    ('opt-vehicle_models_car-VOLKSWAGEN_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-VOLKSWAGEN', 'VOLKSWAGEN_OTHER', 950, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_car-FORD_RANGER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-FORD', 'FORD_RANGER', 960, '{}'::jsonb, 'Ranger', 'Ranger'),
    ('opt-vehicle_models_car-FORD_FOCUS', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-FORD', 'FORD_FOCUS', 970, '{}'::jsonb, 'Focus', 'Focus'),
    ('opt-vehicle_models_car-FORD_EXPLORER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-FORD', 'FORD_EXPLORER', 980, '{}'::jsonb, 'Explorer', 'Explorer'),
    ('opt-vehicle_models_car-FORD_ECOSPORT', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-FORD', 'FORD_ECOSPORT', 990, '{}'::jsonb, 'EcoSport', 'EcoSport'),
    ('opt-vehicle_models_car-FORD_FIESTA', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-FORD', 'FORD_FIESTA', 1000, '{}'::jsonb, 'Fiesta', 'Fiesta'),
    ('opt-vehicle_models_car-FORD_EVEREST', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-FORD', 'FORD_EVEREST', 1010, '{}'::jsonb, 'Everest', 'Everest'),
    ('opt-vehicle_models_car-FORD_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-FORD', 'FORD_OTHER', 1020, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_car-PEUGEOT_206', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-PEUGEOT', 'PEUGEOT_206', 1030, '{}'::jsonb, '206', '206'),
    ('opt-vehicle_models_car-PEUGEOT_307', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-PEUGEOT', 'PEUGEOT_307', 1040, '{}'::jsonb, '307', '307'),
    ('opt-vehicle_models_car-PEUGEOT_308', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-PEUGEOT', 'PEUGEOT_308', 1050, '{}'::jsonb, '308', '308'),
    ('opt-vehicle_models_car-PEUGEOT_3008', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-PEUGEOT', 'PEUGEOT_3008', 1060, '{}'::jsonb, '3008', '3008'),
    ('opt-vehicle_models_car-PEUGEOT_508', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-PEUGEOT', 'PEUGEOT_508', 1070, '{}'::jsonb, '508', '508'),
    ('opt-vehicle_models_car-PEUGEOT_5008', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-PEUGEOT', 'PEUGEOT_5008', 1080, '{}'::jsonb, '5008', '5008'),
    ('opt-vehicle_models_car-PEUGEOT_PARTNER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-PEUGEOT', 'PEUGEOT_PARTNER', 1090, '{}'::jsonb, 'Partner', 'Partner'),
    ('opt-vehicle_models_car-PEUGEOT_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-PEUGEOT', 'PEUGEOT_OTHER', 1100, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_car-RENAULT_DUSTER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-RENAULT', 'RENAULT_DUSTER', 1110, '{}'::jsonb, 'Duster', 'Duster'),
    ('opt-vehicle_models_car-RENAULT_LOGAN', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-RENAULT', 'RENAULT_LOGAN', 1120, '{}'::jsonb, 'Logan', 'Logan'),
    ('opt-vehicle_models_car-RENAULT_CLIO', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-RENAULT', 'RENAULT_CLIO', 1130, '{}'::jsonb, 'Clio', 'Clio'),
    ('opt-vehicle_models_car-RENAULT_KWID', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-RENAULT', 'RENAULT_KWID', 1140, '{}'::jsonb, 'Kwid', 'Kwid'),
    ('opt-vehicle_models_car-RENAULT_SANDERO', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-RENAULT', 'RENAULT_SANDERO', 1150, '{}'::jsonb, 'Sandero', 'Sandero'),
    ('opt-vehicle_models_car-RENAULT_MEGANE', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-RENAULT', 'RENAULT_MEGANE', 1160, '{}'::jsonb, 'Megane', 'Megane'),
    ('opt-vehicle_models_car-RENAULT_CAPTUR', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-RENAULT', 'RENAULT_CAPTUR', 1170, '{}'::jsonb, 'Captur', 'Captur'),
    ('opt-vehicle_models_car-RENAULT_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-RENAULT', 'RENAULT_OTHER', 1180, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_car-MAZDA_DEMIO', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MAZDA', 'MAZDA_DEMIO', 1190, '{}'::jsonb, 'Demio', 'Demio'),
    ('opt-vehicle_models_car-MAZDA_CX_5', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MAZDA', 'MAZDA_CX_5', 1200, '{}'::jsonb, 'CX-5', 'CX-5'),
    ('opt-vehicle_models_car-MAZDA_MAZDA3', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MAZDA', 'MAZDA_MAZDA3', 1210, '{}'::jsonb, 'Mazda3', 'Mazda3'),
    ('opt-vehicle_models_car-MAZDA_MAZDA6', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MAZDA', 'MAZDA_MAZDA6', 1220, '{}'::jsonb, 'Mazda6', 'Mazda6'),
    ('opt-vehicle_models_car-MAZDA_CX_3', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MAZDA', 'MAZDA_CX_3', 1230, '{}'::jsonb, 'CX-3', 'CX-3'),
    ('opt-vehicle_models_car-MAZDA_BT_50', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MAZDA', 'MAZDA_BT_50', 1240, '{}'::jsonb, 'BT-50', 'BT-50'),
    ('opt-vehicle_models_car-MAZDA_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-MAZDA', 'MAZDA_OTHER', 1250, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_car-LAND_ROVER_DEFENDER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-LAND_ROVER', 'LAND_ROVER_DEFENDER', 1260, '{}'::jsonb, 'Defender', 'Defender'),
    ('opt-vehicle_models_car-LAND_ROVER_DISCOVERY', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-LAND_ROVER', 'LAND_ROVER_DISCOVERY', 1270, '{}'::jsonb, 'Discovery', 'Discovery'),
    ('opt-vehicle_models_car-LAND_ROVER_RANGE_ROVER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-LAND_ROVER', 'LAND_ROVER_RANGE_ROVER', 1280, '{}'::jsonb, 'Range Rover', 'Range Rover'),
    ('opt-vehicle_models_car-LAND_ROVER_RANGE_ROVER_SPORT', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-LAND_ROVER', 'LAND_ROVER_RANGE_ROVER_SPORT', 1290, '{}'::jsonb, 'Range Rover Sport', 'Range Rover Sport'),
    ('opt-vehicle_models_car-LAND_ROVER_FREELANDER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-LAND_ROVER', 'LAND_ROVER_FREELANDER', 1300, '{}'::jsonb, 'Freelander', 'Freelander'),
    ('opt-vehicle_models_car-LAND_ROVER_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-LAND_ROVER', 'LAND_ROVER_OTHER', 1310, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_car-ISUZU_D_MAX', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-ISUZU', 'ISUZU_D_MAX', 1320, '{}'::jsonb, 'D-Max', 'D-Max'),
    ('opt-vehicle_models_car-ISUZU_MU_X', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-ISUZU', 'ISUZU_MU_X', 1330, '{}'::jsonb, 'MU-X', 'MU-X'),
    ('opt-vehicle_models_car-ISUZU_TROOPER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-ISUZU', 'ISUZU_TROOPER', 1340, '{}'::jsonb, 'Trooper', 'Trooper'),
    ('opt-vehicle_models_car-ISUZU_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-ISUZU', 'ISUZU_OTHER', 1350, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_car-SUBARU_FORESTER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-SUBARU', 'SUBARU_FORESTER', 1360, '{}'::jsonb, 'Forester', 'Forester'),
    ('opt-vehicle_models_car-SUBARU_IMPREZA', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-SUBARU', 'SUBARU_IMPREZA', 1370, '{}'::jsonb, 'Impreza', 'Impreza'),
    ('opt-vehicle_models_car-SUBARU_OUTBACK', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-SUBARU', 'SUBARU_OUTBACK', 1380, '{}'::jsonb, 'Outback', 'Outback'),
    ('opt-vehicle_models_car-SUBARU_XV', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-SUBARU', 'SUBARU_XV', 1390, '{}'::jsonb, 'XV', 'XV'),
    ('opt-vehicle_models_car-SUBARU_LEGACY', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-SUBARU', 'SUBARU_LEGACY', 1400, '{}'::jsonb, 'Legacy', 'Legacy'),
    ('opt-vehicle_models_car-SUBARU_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-SUBARU', 'SUBARU_OTHER', 1410, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_car-LEXUS_RX', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-LEXUS', 'LEXUS_RX', 1420, '{}'::jsonb, 'RX', 'RX'),
    ('opt-vehicle_models_car-LEXUS_LX', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-LEXUS', 'LEXUS_LX', 1430, '{}'::jsonb, 'LX', 'LX'),
    ('opt-vehicle_models_car-LEXUS_GX', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-LEXUS', 'LEXUS_GX', 1440, '{}'::jsonb, 'GX', 'GX'),
    ('opt-vehicle_models_car-LEXUS_IS', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-LEXUS', 'LEXUS_IS', 1450, '{}'::jsonb, 'IS', 'IS'),
    ('opt-vehicle_models_car-LEXUS_ES', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-LEXUS', 'LEXUS_ES', 1460, '{}'::jsonb, 'ES', 'ES'),
    ('opt-vehicle_models_car-LEXUS_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-LEXUS', 'LEXUS_OTHER', 1470, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_car-CHERY_TIGGO', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-CHERY', 'CHERY_TIGGO', 1480, '{}'::jsonb, 'Tiggo', 'Tiggo'),
    ('opt-vehicle_models_car-CHERY_QQ', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-CHERY', 'CHERY_QQ', 1490, '{}'::jsonb, 'QQ', 'QQ'),
    ('opt-vehicle_models_car-CHERY_ARRIZO', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-CHERY', 'CHERY_ARRIZO', 1500, '{}'::jsonb, 'Arrizo', 'Arrizo')
), inserted AS (
    INSERT INTO options (id, option_set_id, parent_option_id, code, position, meta)
    SELECT id, option_set_id, parent_option_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, parent_option_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-vehicle_models_car-CHERY_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-CHERY', 'CHERY_OTHER', 1510, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_car-JEEP_WRANGLER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-JEEP', 'JEEP_WRANGLER', 1520, '{}'::jsonb, 'Wrangler', 'Wrangler'),
    ('opt-vehicle_models_car-JEEP_GRAND_CHEROKEE', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-JEEP', 'JEEP_GRAND_CHEROKEE', 1530, '{}'::jsonb, 'Grand Cherokee', 'Grand Cherokee'),
    ('opt-vehicle_models_car-JEEP_CHEROKEE', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-JEEP', 'JEEP_CHEROKEE', 1540, '{}'::jsonb, 'Cherokee', 'Cherokee'),
    ('opt-vehicle_models_car-JEEP_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-JEEP', 'JEEP_OTHER', 1550, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_car-OTHER_OTHER', 'optset-vehicle_models_car', 'opt-vehicle_makes_car-OTHER', 'OTHER_OTHER', 1560, '{}'::jsonb, 'Other model', 'Autre modèle')
), inserted AS (
    INSERT INTO options (id, option_set_id, parent_option_id, code, position, meta)
    SELECT id, option_set_id, parent_option_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-vehicle_makes_moto-YAMAHA', 'optset-vehicle_makes_moto', 'YAMAHA', 10, '{}'::jsonb, 'Yamaha', 'Yamaha'),
    ('opt-vehicle_makes_moto-HONDA', 'optset-vehicle_makes_moto', 'HONDA', 20, '{}'::jsonb, 'Honda', 'Honda'),
    ('opt-vehicle_makes_moto-BAJAJ', 'optset-vehicle_makes_moto', 'BAJAJ', 30, '{}'::jsonb, 'Bajaj', 'Bajaj'),
    ('opt-vehicle_makes_moto-TVS', 'optset-vehicle_makes_moto', 'TVS', 40, '{}'::jsonb, 'TVS', 'TVS'),
    ('opt-vehicle_makes_moto-SUZUKI', 'optset-vehicle_makes_moto', 'SUZUKI', 50, '{}'::jsonb, 'Suzuki', 'Suzuki'),
    ('opt-vehicle_makes_moto-HAOJUE', 'optset-vehicle_makes_moto', 'HAOJUE', 60, '{}'::jsonb, 'Haojue', 'Haojue'),
    ('opt-vehicle_makes_moto-KYMCO', 'optset-vehicle_makes_moto', 'KYMCO', 70, '{}'::jsonb, 'Kymco', 'Kymco'),
    ('opt-vehicle_makes_moto-PIAGGIO', 'optset-vehicle_makes_moto', 'PIAGGIO', 80, '{}'::jsonb, 'Piaggio', 'Piaggio'),
    ('opt-vehicle_makes_moto-SANYA', 'optset-vehicle_makes_moto', 'SANYA', 90, '{}'::jsonb, 'Sanya', 'Sanya'),
    ('opt-vehicle_makes_moto-OTHER', 'optset-vehicle_makes_moto', 'OTHER', 100, '{}'::jsonb, 'Other', 'Other')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, parent_option_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-vehicle_models_moto-YAMAHA_YBR', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-YAMAHA', 'YAMAHA_YBR', 10, '{}'::jsonb, 'YBR', 'YBR'),
    ('opt-vehicle_models_moto-YAMAHA_CRUX', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-YAMAHA', 'YAMAHA_CRUX', 20, '{}'::jsonb, 'Crux', 'Crux'),
    ('opt-vehicle_models_moto-YAMAHA_NMAX', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-YAMAHA', 'YAMAHA_NMAX', 30, '{}'::jsonb, 'NMAX', 'NMAX'),
    ('opt-vehicle_models_moto-YAMAHA_R15', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-YAMAHA', 'YAMAHA_R15', 40, '{}'::jsonb, 'R15', 'R15'),
    ('opt-vehicle_models_moto-YAMAHA_FZ', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-YAMAHA', 'YAMAHA_FZ', 50, '{}'::jsonb, 'FZ', 'FZ'),
    ('opt-vehicle_models_moto-YAMAHA_SNIPER', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-YAMAHA', 'YAMAHA_SNIPER', 60, '{}'::jsonb, 'Sniper', 'Sniper'),
    ('opt-vehicle_models_moto-YAMAHA_XTZ', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-YAMAHA', 'YAMAHA_XTZ', 70, '{}'::jsonb, 'XTZ', 'XTZ'),
    ('opt-vehicle_models_moto-YAMAHA_OTHER', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-YAMAHA', 'YAMAHA_OTHER', 80, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_moto-HONDA_CG125', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-HONDA', 'HONDA_CG125', 90, '{}'::jsonb, 'CG125', 'CG125'),
    ('opt-vehicle_models_moto-HONDA_XR150', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-HONDA', 'HONDA_XR150', 100, '{}'::jsonb, 'XR150', 'XR150'),
    ('opt-vehicle_models_moto-HONDA_WAVE', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-HONDA', 'HONDA_WAVE', 110, '{}'::jsonb, 'Wave', 'Wave'),
    ('opt-vehicle_models_moto-HONDA_PCX', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-HONDA', 'HONDA_PCX', 120, '{}'::jsonb, 'PCX', 'PCX'),
    ('opt-vehicle_models_moto-HONDA_CB', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-HONDA', 'HONDA_CB', 130, '{}'::jsonb, 'CB', 'CB'),
    ('opt-vehicle_models_moto-HONDA_AFRICA_TWIN', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-HONDA', 'HONDA_AFRICA_TWIN', 140, '{}'::jsonb, 'Africa Twin', 'Africa Twin'),
    ('opt-vehicle_models_moto-HONDA_DIO', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-HONDA', 'HONDA_DIO', 150, '{}'::jsonb, 'Dio', 'Dio'),
    ('opt-vehicle_models_moto-HONDA_OTHER', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-HONDA', 'HONDA_OTHER', 160, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_moto-BAJAJ_BOXER', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-BAJAJ', 'BAJAJ_BOXER', 170, '{}'::jsonb, 'Boxer', 'Boxer'),
    ('opt-vehicle_models_moto-BAJAJ_PULSAR', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-BAJAJ', 'BAJAJ_PULSAR', 180, '{}'::jsonb, 'Pulsar', 'Pulsar'),
    ('opt-vehicle_models_moto-BAJAJ_DISCOVER', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-BAJAJ', 'BAJAJ_DISCOVER', 190, '{}'::jsonb, 'Discover', 'Discover'),
    ('opt-vehicle_models_moto-BAJAJ_PLATINA', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-BAJAJ', 'BAJAJ_PLATINA', 200, '{}'::jsonb, 'Platina', 'Platina'),
    ('opt-vehicle_models_moto-BAJAJ_DOMINAR', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-BAJAJ', 'BAJAJ_DOMINAR', 210, '{}'::jsonb, 'Dominar', 'Dominar'),
    ('opt-vehicle_models_moto-BAJAJ_OTHER', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-BAJAJ', 'BAJAJ_OTHER', 220, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_moto-TVS_APACHE', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-TVS', 'TVS_APACHE', 230, '{}'::jsonb, 'Apache', 'Apache'),
    ('opt-vehicle_models_moto-TVS_HLX', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-TVS', 'TVS_HLX', 240, '{}'::jsonb, 'HLX', 'HLX'),
    ('opt-vehicle_models_moto-TVS_STAR_CITY', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-TVS', 'TVS_STAR_CITY', 250, '{}'::jsonb, 'Star City', 'Star City'),
    ('opt-vehicle_models_moto-TVS_JUPITER', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-TVS', 'TVS_JUPITER', 260, '{}'::jsonb, 'Jupiter', 'Jupiter'),
    ('opt-vehicle_models_moto-TVS_OTHER', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-TVS', 'TVS_OTHER', 270, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_moto-SUZUKI_GN125', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-SUZUKI', 'SUZUKI_GN125', 280, '{}'::jsonb, 'GN125', 'GN125'),
    ('opt-vehicle_models_moto-SUZUKI_GIXXER', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-SUZUKI', 'SUZUKI_GIXXER', 290, '{}'::jsonb, 'Gixxer', 'Gixxer'),
    ('opt-vehicle_models_moto-SUZUKI_ADDRESS', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-SUZUKI', 'SUZUKI_ADDRESS', 300, '{}'::jsonb, 'Address', 'Address'),
    ('opt-vehicle_models_moto-SUZUKI_BURGMAN', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-SUZUKI', 'SUZUKI_BURGMAN', 310, '{}'::jsonb, 'Burgman', 'Burgman'),
    ('opt-vehicle_models_moto-SUZUKI_OTHER', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-SUZUKI', 'SUZUKI_OTHER', 320, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_moto-HAOJUE_HJ125', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-HAOJUE', 'HAOJUE_HJ125', 330, '{}'::jsonb, 'HJ125', 'HJ125'),
    ('opt-vehicle_models_moto-HAOJUE_LUCKY_STAR', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-HAOJUE', 'HAOJUE_LUCKY_STAR', 340, '{}'::jsonb, 'Lucky Star', 'Lucky Star'),
    ('opt-vehicle_models_moto-HAOJUE_OTHER', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-HAOJUE', 'HAOJUE_OTHER', 350, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_moto-KYMCO_AGILITY', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-KYMCO', 'KYMCO_AGILITY', 360, '{}'::jsonb, 'Agility', 'Agility'),
    ('opt-vehicle_models_moto-KYMCO_LIKE', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-KYMCO', 'KYMCO_LIKE', 370, '{}'::jsonb, 'Like', 'Like'),
    ('opt-vehicle_models_moto-KYMCO_DOWNTOWN', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-KYMCO', 'KYMCO_DOWNTOWN', 380, '{}'::jsonb, 'Downtown', 'Downtown'),
    ('opt-vehicle_models_moto-KYMCO_OTHER', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-KYMCO', 'KYMCO_OTHER', 390, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_moto-PIAGGIO_VESPA', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-PIAGGIO', 'PIAGGIO_VESPA', 400, '{}'::jsonb, 'Vespa', 'Vespa'),
    ('opt-vehicle_models_moto-PIAGGIO_LIBERTY', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-PIAGGIO', 'PIAGGIO_LIBERTY', 410, '{}'::jsonb, 'Liberty', 'Liberty'),
    ('opt-vehicle_models_moto-PIAGGIO_MEDLEY', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-PIAGGIO', 'PIAGGIO_MEDLEY', 420, '{}'::jsonb, 'Medley', 'Medley'),
    ('opt-vehicle_models_moto-PIAGGIO_OTHER', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-PIAGGIO', 'PIAGGIO_OTHER', 430, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_moto-SANYA_SY125', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-SANYA', 'SANYA_SY125', 440, '{}'::jsonb, 'SY125', 'SY125'),
    ('opt-vehicle_models_moto-SANYA_SY150', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-SANYA', 'SANYA_SY150', 450, '{}'::jsonb, 'SY150', 'SY150'),
    ('opt-vehicle_models_moto-SANYA_OTHER', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-SANYA', 'SANYA_OTHER', 460, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_moto-OTHER_OTHER', 'optset-vehicle_models_moto', 'opt-vehicle_makes_moto-OTHER', 'OTHER_OTHER', 470, '{}'::jsonb, 'Other model', 'Autre modèle')
), inserted AS (
    INSERT INTO options (id, option_set_id, parent_option_id, code, position, meta)
    SELECT id, option_set_id, parent_option_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-vehicle_makes_commercial-TOYOTA', 'optset-vehicle_makes_commercial', 'TOYOTA', 10, '{}'::jsonb, 'Toyota', 'Toyota'),
    ('opt-vehicle_makes_commercial-MERCEDES_BENZ', 'optset-vehicle_makes_commercial', 'MERCEDES_BENZ', 20, '{}'::jsonb, 'Mercedes-Benz', 'Mercedes-Benz'),
    ('opt-vehicle_makes_commercial-ISUZU', 'optset-vehicle_makes_commercial', 'ISUZU', 30, '{}'::jsonb, 'Isuzu', 'Isuzu'),
    ('opt-vehicle_makes_commercial-HINO', 'optset-vehicle_makes_commercial', 'HINO', 40, '{}'::jsonb, 'Hino', 'Hino'),
    ('opt-vehicle_makes_commercial-FAW', 'optset-vehicle_makes_commercial', 'FAW', 50, '{}'::jsonb, 'FAW', 'FAW'),
    ('opt-vehicle_makes_commercial-SINOTRUK', 'optset-vehicle_makes_commercial', 'SINOTRUK', 60, '{}'::jsonb, 'Sinotruk', 'Sinotruk'),
    ('opt-vehicle_makes_commercial-SHACMAN', 'optset-vehicle_makes_commercial', 'SHACMAN', 70, '{}'::jsonb, 'Shacman', 'Shacman'),
    ('opt-vehicle_makes_commercial-SCANIA', 'optset-vehicle_makes_commercial', 'SCANIA', 80, '{}'::jsonb, 'Scania', 'Scania'),
    ('opt-vehicle_makes_commercial-VOLVO', 'optset-vehicle_makes_commercial', 'VOLVO', 90, '{}'::jsonb, 'Volvo', 'Volvo'),
    ('opt-vehicle_makes_commercial-MAN', 'optset-vehicle_makes_commercial', 'MAN', 100, '{}'::jsonb, 'MAN', 'MAN'),
    ('opt-vehicle_makes_commercial-IVECO', 'optset-vehicle_makes_commercial', 'IVECO', 110, '{}'::jsonb, 'Iveco', 'Iveco'),
    ('opt-vehicle_makes_commercial-FOTON', 'optset-vehicle_makes_commercial', 'FOTON', 120, '{}'::jsonb, 'Foton', 'Foton'),
    ('opt-vehicle_makes_commercial-MITSUBISHI_FUSO', 'optset-vehicle_makes_commercial', 'MITSUBISHI_FUSO', 130, '{}'::jsonb, 'Mitsubishi Fuso', 'Mitsubishi Fuso'),
    ('opt-vehicle_makes_commercial-NISSAN', 'optset-vehicle_makes_commercial', 'NISSAN', 140, '{}'::jsonb, 'Nissan', 'Nissan'),
    ('opt-vehicle_makes_commercial-HYUNDAI', 'optset-vehicle_makes_commercial', 'HYUNDAI', 150, '{}'::jsonb, 'Hyundai', 'Hyundai'),
    ('opt-vehicle_makes_commercial-FORD', 'optset-vehicle_makes_commercial', 'FORD', 160, '{}'::jsonb, 'Ford', 'Ford'),
    ('opt-vehicle_makes_commercial-RENAULT', 'optset-vehicle_makes_commercial', 'RENAULT', 170, '{}'::jsonb, 'Renault', 'Renault'),
    ('opt-vehicle_makes_commercial-YUTONG', 'optset-vehicle_makes_commercial', 'YUTONG', 180, '{}'::jsonb, 'Yutong', 'Yutong'),
    ('opt-vehicle_makes_commercial-KING_LONG', 'optset-vehicle_makes_commercial', 'KING_LONG', 190, '{}'::jsonb, 'King Long', 'King Long'),
    ('opt-vehicle_makes_commercial-HIGER', 'optset-vehicle_makes_commercial', 'HIGER', 200, '{}'::jsonb, 'Higer', 'Higer'),
    ('opt-vehicle_makes_commercial-OTHER', 'optset-vehicle_makes_commercial', 'OTHER', 210, '{}'::jsonb, 'Other', 'Other')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, parent_option_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-vehicle_models_commercial-TOYOTA_HIACE', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-TOYOTA', 'TOYOTA_HIACE', 10, '{}'::jsonb, 'Hiace', 'Hiace'),
    ('opt-vehicle_models_commercial-TOYOTA_COASTER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-TOYOTA', 'TOYOTA_COASTER', 20, '{}'::jsonb, 'Coaster', 'Coaster'),
    ('opt-vehicle_models_commercial-TOYOTA_DYNA', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-TOYOTA', 'TOYOTA_DYNA', 30, '{}'::jsonb, 'Dyna', 'Dyna'),
    ('opt-vehicle_models_commercial-TOYOTA_HILUX', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-TOYOTA', 'TOYOTA_HILUX', 40, '{}'::jsonb, 'Hilux', 'Hilux'),
    ('opt-vehicle_models_commercial-TOYOTA_LAND_CRUISER_PICKUP', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-TOYOTA', 'TOYOTA_LAND_CRUISER_PICKUP', 50, '{}'::jsonb, 'Land Cruiser Pickup', 'Land Cruiser Pickup'),
    ('opt-vehicle_models_commercial-TOYOTA_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-TOYOTA', 'TOYOTA_OTHER', 60, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_commercial-MERCEDES_BENZ_SPRINTER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-MERCEDES_BENZ', 'MERCEDES_BENZ_SPRINTER', 70, '{}'::jsonb, 'Sprinter', 'Sprinter'),
    ('opt-vehicle_models_commercial-MERCEDES_BENZ_ACTROS', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-MERCEDES_BENZ', 'MERCEDES_BENZ_ACTROS', 80, '{}'::jsonb, 'Actros', 'Actros'),
    ('opt-vehicle_models_commercial-MERCEDES_BENZ_ATEGO', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-MERCEDES_BENZ', 'MERCEDES_BENZ_ATEGO', 90, '{}'::jsonb, 'Atego', 'Atego'),
    ('opt-vehicle_models_commercial-MERCEDES_BENZ_AXOR', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-MERCEDES_BENZ', 'MERCEDES_BENZ_AXOR', 100, '{}'::jsonb, 'Axor', 'Axor'),
    ('opt-vehicle_models_commercial-MERCEDES_BENZ_VITO', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-MERCEDES_BENZ', 'MERCEDES_BENZ_VITO', 110, '{}'::jsonb, 'Vito', 'Vito'),
    ('opt-vehicle_models_commercial-MERCEDES_BENZ_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-MERCEDES_BENZ', 'MERCEDES_BENZ_OTHER', 120, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_commercial-ISUZU_NPR', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-ISUZU', 'ISUZU_NPR', 130, '{}'::jsonb, 'NPR', 'NPR'),
    ('opt-vehicle_models_commercial-ISUZU_NQR', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-ISUZU', 'ISUZU_NQR', 140, '{}'::jsonb, 'NQR', 'NQR'),
    ('opt-vehicle_models_commercial-ISUZU_FRR', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-ISUZU', 'ISUZU_FRR', 150, '{}'::jsonb, 'FRR', 'FRR'),
    ('opt-vehicle_models_commercial-ISUZU_FVR', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-ISUZU', 'ISUZU_FVR', 160, '{}'::jsonb, 'FVR', 'FVR'),
    ('opt-vehicle_models_commercial-ISUZU_ELF', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-ISUZU', 'ISUZU_ELF', 170, '{}'::jsonb, 'Elf', 'Elf'),
    ('opt-vehicle_models_commercial-ISUZU_FORWARD', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-ISUZU', 'ISUZU_FORWARD', 180, '{}'::jsonb, 'Forward', 'Forward'),
    ('opt-vehicle_models_commercial-ISUZU_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-ISUZU', 'ISUZU_OTHER', 190, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_commercial-HINO_300', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-HINO', 'HINO_300', 200, '{}'::jsonb, '300', '300'),
    ('opt-vehicle_models_commercial-HINO_500', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-HINO', 'HINO_500', 210, '{}'::jsonb, '500', '500'),
    ('opt-vehicle_models_commercial-HINO_RANGER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-HINO', 'HINO_RANGER', 220, '{}'::jsonb, 'Ranger', 'Ranger'),
    ('opt-vehicle_models_commercial-HINO_DUTRO', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-HINO', 'HINO_DUTRO', 230, '{}'::jsonb, 'Dutro', 'Dutro'),
    ('opt-vehicle_models_commercial-HINO_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-HINO', 'HINO_OTHER', 240, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_commercial-FAW_J5', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-FAW', 'FAW_J5', 250, '{}'::jsonb, 'J5', 'J5'),
    ('opt-vehicle_models_commercial-FAW_J6', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-FAW', 'FAW_J6', 260, '{}'::jsonb, 'J6', 'J6'),
    ('opt-vehicle_models_commercial-FAW_CA1040', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-FAW', 'FAW_CA1040', 270, '{}'::jsonb, 'CA1040', 'CA1040'),
    ('opt-vehicle_models_commercial-FAW_CA3250', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-FAW', 'FAW_CA3250', 280, '{}'::jsonb, 'CA3250', 'CA3250'),
    ('opt-vehicle_models_commercial-FAW_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-FAW', 'FAW_OTHER', 290, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_commercial-SINOTRUK_HOWO', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-SINOTRUK', 'SINOTRUK_HOWO', 300, '{}'::jsonb, 'Howo', 'Howo'),
    ('opt-vehicle_models_commercial-SINOTRUK_SITRAK', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-SINOTRUK', 'SINOTRUK_SITRAK', 310, '{}'::jsonb, 'Sitrak', 'Sitrak'),
    ('opt-vehicle_models_commercial-SINOTRUK_CDW', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-SINOTRUK', 'SINOTRUK_CDW', 320, '{}'::jsonb, 'Cdw', 'Cdw'),
    ('opt-vehicle_models_commercial-SINOTRUK_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-SINOTRUK', 'SINOTRUK_OTHER', 330, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_commercial-SHACMAN_F2000', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-SHACMAN', 'SHACMAN_F2000', 340, '{}'::jsonb, 'F2000', 'F2000'),
    ('opt-vehicle_models_commercial-SHACMAN_F3000', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-SHACMAN', 'SHACMAN_F3000', 350, '{}'::jsonb, 'F3000', 'F3000'),
    ('opt-vehicle_models_commercial-SHACMAN_X3000', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-SHACMAN', 'SHACMAN_X3000', 360, '{}'::jsonb, 'X3000', 'X3000'),
    ('opt-vehicle_models_commercial-SHACMAN_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-SHACMAN', 'SHACMAN_OTHER', 370, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_commercial-SCANIA_R_SERIES', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-SCANIA', 'SCANIA_R_SERIES', 380, '{}'::jsonb, 'R Series', 'R Series'),
    ('opt-vehicle_models_commercial-SCANIA_P_SERIES', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-SCANIA', 'SCANIA_P_SERIES', 390, '{}'::jsonb, 'P Series', 'P Series'),
    ('opt-vehicle_models_commercial-SCANIA_G_SERIES', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-SCANIA', 'SCANIA_G_SERIES', 400, '{}'::jsonb, 'G Series', 'G Series'),
    ('opt-vehicle_models_commercial-SCANIA_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-SCANIA', 'SCANIA_OTHER', 410, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_commercial-VOLVO_FH', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-VOLVO', 'VOLVO_FH', 420, '{}'::jsonb, 'FH', 'FH'),
    ('opt-vehicle_models_commercial-VOLVO_FM', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-VOLVO', 'VOLVO_FM', 430, '{}'::jsonb, 'FM', 'FM'),
    ('opt-vehicle_models_commercial-VOLVO_FMX', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-VOLVO', 'VOLVO_FMX', 440, '{}'::jsonb, 'FMX', 'FMX'),
    ('opt-vehicle_models_commercial-VOLVO_B7R', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-VOLVO', 'VOLVO_B7R', 450, '{}'::jsonb, 'B7R', 'B7R'),
    ('opt-vehicle_models_commercial-VOLVO_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-VOLVO', 'VOLVO_OTHER', 460, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_commercial-MAN_TGS', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-MAN', 'MAN_TGS', 470, '{}'::jsonb, 'TGS', 'TGS'),
    ('opt-vehicle_models_commercial-MAN_TGX', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-MAN', 'MAN_TGX', 480, '{}'::jsonb, 'TGX', 'TGX'),
    ('opt-vehicle_models_commercial-MAN_TGM', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-MAN', 'MAN_TGM', 490, '{}'::jsonb, 'TGM', 'TGM'),
    ('opt-vehicle_models_commercial-MAN_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-MAN', 'MAN_OTHER', 500, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_commercial-IVECO_DAILY', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-IVECO', 'IVECO_DAILY', 510, '{}'::jsonb, 'Daily', 'Daily'),
    ('opt-vehicle_models_commercial-IVECO_STRALIS', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-IVECO', 'IVECO_STRALIS', 520, '{}'::jsonb, 'Stralis', 'Stralis'),
    ('opt-vehicle_models_commercial-IVECO_EUROCARGO', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-IVECO', 'IVECO_EUROCARGO', 530, '{}'::jsonb, 'Eurocargo', 'Eurocargo'),
    ('opt-vehicle_models_commercial-IVECO_TRAKKER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-IVECO', 'IVECO_TRAKKER', 540, '{}'::jsonb, 'Trakker', 'Trakker'),
    ('opt-vehicle_models_commercial-IVECO_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-IVECO', 'IVECO_OTHER', 550, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_commercial-FOTON_AUMARK', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-FOTON', 'FOTON_AUMARK', 560, '{}'::jsonb, 'Aumark', 'Aumark'),
    ('opt-vehicle_models_commercial-FOTON_AUMAN', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-FOTON', 'FOTON_AUMAN', 570, '{}'::jsonb, 'Auman', 'Auman'),
    ('opt-vehicle_models_commercial-FOTON_VIEW', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-FOTON', 'FOTON_VIEW', 580, '{}'::jsonb, 'View', 'View'),
    ('opt-vehicle_models_commercial-FOTON_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-FOTON', 'FOTON_OTHER', 590, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_commercial-MITSUBISHI_FUSO_CANTER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-MITSUBISHI_FUSO', 'MITSUBISHI_FUSO_CANTER', 600, '{}'::jsonb, 'Canter', 'Canter'),
    ('opt-vehicle_models_commercial-MITSUBISHI_FUSO_FIGHTER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-MITSUBISHI_FUSO', 'MITSUBISHI_FUSO_FIGHTER', 610, '{}'::jsonb, 'Fighter', 'Fighter'),
    ('opt-vehicle_models_commercial-MITSUBISHI_FUSO_ROSA', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-MITSUBISHI_FUSO', 'MITSUBISHI_FUSO_ROSA', 620, '{}'::jsonb, 'Rosa', 'Rosa'),
    ('opt-vehicle_models_commercial-MITSUBISHI_FUSO_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-MITSUBISHI_FUSO', 'MITSUBISHI_FUSO_OTHER', 630, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_commercial-NISSAN_URVAN', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-NISSAN', 'NISSAN_URVAN', 640, '{}'::jsonb, 'Urvan', 'Urvan'),
    ('opt-vehicle_models_commercial-NISSAN_UD', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-NISSAN', 'NISSAN_UD', 650, '{}'::jsonb, 'UD', 'UD'),
    ('opt-vehicle_models_commercial-NISSAN_CABSTAR', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-NISSAN', 'NISSAN_CABSTAR', 660, '{}'::jsonb, 'Cabstar', 'Cabstar'),
    ('opt-vehicle_models_commercial-NISSAN_NV350', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-NISSAN', 'NISSAN_NV350', 670, '{}'::jsonb, 'NV350', 'NV350'),
    ('opt-vehicle_models_commercial-NISSAN_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-NISSAN', 'NISSAN_OTHER', 680, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_commercial-HYUNDAI_H100', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-HYUNDAI', 'HYUNDAI_H100', 690, '{}'::jsonb, 'H100', 'H100'),
    ('opt-vehicle_models_commercial-HYUNDAI_COUNTY', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-HYUNDAI', 'HYUNDAI_COUNTY', 700, '{}'::jsonb, 'County', 'County'),
    ('opt-vehicle_models_commercial-HYUNDAI_HD65', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-HYUNDAI', 'HYUNDAI_HD65', 710, '{}'::jsonb, 'HD65', 'HD65'),
    ('opt-vehicle_models_commercial-HYUNDAI_MIGHTY', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-HYUNDAI', 'HYUNDAI_MIGHTY', 720, '{}'::jsonb, 'Mighty', 'Mighty'),
    ('opt-vehicle_models_commercial-HYUNDAI_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-HYUNDAI', 'HYUNDAI_OTHER', 730, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_commercial-FORD_TRANSIT', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-FORD', 'FORD_TRANSIT', 740, '{}'::jsonb, 'Transit', 'Transit'),
    ('opt-vehicle_models_commercial-FORD_RANGER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-FORD', 'FORD_RANGER', 750, '{}'::jsonb, 'Ranger', 'Ranger'),
    ('opt-vehicle_models_commercial-FORD_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-FORD', 'FORD_OTHER', 760, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_commercial-RENAULT_MASTER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-RENAULT', 'RENAULT_MASTER', 770, '{}'::jsonb, 'Master', 'Master'),
    ('opt-vehicle_models_commercial-RENAULT_TRAFIC', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-RENAULT', 'RENAULT_TRAFIC', 780, '{}'::jsonb, 'Trafic', 'Trafic'),
    ('opt-vehicle_models_commercial-RENAULT_KERAX', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-RENAULT', 'RENAULT_KERAX', 790, '{}'::jsonb, 'Kerax', 'Kerax'),
    ('opt-vehicle_models_commercial-RENAULT_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-RENAULT', 'RENAULT_OTHER', 800, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_commercial-YUTONG_ZK6', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-YUTONG', 'YUTONG_ZK6', 810, '{}'::jsonb, 'ZK6', 'ZK6'),
    ('opt-vehicle_models_commercial-YUTONG_ZK6122', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-YUTONG', 'YUTONG_ZK6122', 820, '{}'::jsonb, 'ZK6122', 'ZK6122'),
    ('opt-vehicle_models_commercial-YUTONG_CITY_BUS', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-YUTONG', 'YUTONG_CITY_BUS', 830, '{}'::jsonb, 'City Bus', 'City Bus'),
    ('opt-vehicle_models_commercial-YUTONG_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-YUTONG', 'YUTONG_OTHER', 840, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_commercial-KING_LONG_XMQ6', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-KING_LONG', 'KING_LONG_XMQ6', 850, '{}'::jsonb, 'XMQ6', 'XMQ6'),
    ('opt-vehicle_models_commercial-KING_LONG_KINGO', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-KING_LONG', 'KING_LONG_KINGO', 860, '{}'::jsonb, 'Kingo', 'Kingo'),
    ('opt-vehicle_models_commercial-KING_LONG_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-KING_LONG', 'KING_LONG_OTHER', 870, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_commercial-HIGER_KLQ6', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-HIGER', 'HIGER_KLQ6', 880, '{}'::jsonb, 'KLQ6', 'KLQ6'),
    ('opt-vehicle_models_commercial-HIGER_H92', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-HIGER', 'HIGER_H92', 890, '{}'::jsonb, 'H92', 'H92'),
    ('opt-vehicle_models_commercial-HIGER_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-HIGER', 'HIGER_OTHER', 900, '{}'::jsonb, 'Other model', 'Autre modèle'),
    ('opt-vehicle_models_commercial-OTHER_OTHER', 'optset-vehicle_models_commercial', 'opt-vehicle_makes_commercial-OTHER', 'OTHER_OTHER', 910, '{}'::jsonb, 'Other model', 'Autre modèle')
), inserted AS (
    INSERT INTO options (id, option_set_id, parent_option_id, code, position, meta)
    SELECT id, option_set_id, parent_option_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;

WITH data (id, option_set_id, code, position, meta, label_en, label_fr) AS (VALUES
    ('opt-vehicle_makes_machinery-CATERPILLAR', 'optset-vehicle_makes_machinery', 'CATERPILLAR', 10, '{}'::jsonb, 'Caterpillar', 'Caterpillar'),
    ('opt-vehicle_makes_machinery-KOMATSU', 'optset-vehicle_makes_machinery', 'KOMATSU', 20, '{}'::jsonb, 'Komatsu', 'Komatsu'),
    ('opt-vehicle_makes_machinery-JCB', 'optset-vehicle_makes_machinery', 'JCB', 30, '{}'::jsonb, 'JCB', 'JCB'),
    ('opt-vehicle_makes_machinery-HITACHI', 'optset-vehicle_makes_machinery', 'HITACHI', 40, '{}'::jsonb, 'Hitachi', 'Hitachi'),
    ('opt-vehicle_makes_machinery-VOLVO_CE', 'optset-vehicle_makes_machinery', 'VOLVO_CE', 50, '{}'::jsonb, 'Volvo CE', 'Volvo CE'),
    ('opt-vehicle_makes_machinery-DOOSAN', 'optset-vehicle_makes_machinery', 'DOOSAN', 60, '{}'::jsonb, 'Doosan', 'Doosan'),
    ('opt-vehicle_makes_machinery-MASSEY_FERGUSON', 'optset-vehicle_makes_machinery', 'MASSEY_FERGUSON', 70, '{}'::jsonb, 'Massey Ferguson', 'Massey Ferguson'),
    ('opt-vehicle_makes_machinery-NEW_HOLLAND', 'optset-vehicle_makes_machinery', 'NEW_HOLLAND', 80, '{}'::jsonb, 'New Holland', 'New Holland'),
    ('opt-vehicle_makes_machinery-JOHN_DEERE', 'optset-vehicle_makes_machinery', 'JOHN_DEERE', 90, '{}'::jsonb, 'John Deere', 'John Deere'),
    ('opt-vehicle_makes_machinery-KUBOTA', 'optset-vehicle_makes_machinery', 'KUBOTA', 100, '{}'::jsonb, 'Kubota', 'Kubota'),
    ('opt-vehicle_makes_machinery-SANY', 'optset-vehicle_makes_machinery', 'SANY', 110, '{}'::jsonb, 'Sany', 'Sany'),
    ('opt-vehicle_makes_machinery-XCMG', 'optset-vehicle_makes_machinery', 'XCMG', 120, '{}'::jsonb, 'XCMG', 'XCMG'),
    ('opt-vehicle_makes_machinery-OTHER', 'optset-vehicle_makes_machinery', 'OTHER', 130, '{}'::jsonb, 'Other', 'Other')
), inserted AS (
    INSERT INTO options (id, option_set_id, code, position, meta)
    SELECT id, option_set_id, code, position, meta FROM data
    ON CONFLICT DO NOTHING
    RETURNING id
)
INSERT INTO option_translations (option_id, locale, label)
SELECT d.id, l.locale, l.label FROM data d
JOIN inserted i ON i.id = d.id
CROSS JOIN LATERAL (VALUES ('en', d.label_en), ('fr', d.label_fr)) AS l(locale, label)
ON CONFLICT DO NOTHING;
