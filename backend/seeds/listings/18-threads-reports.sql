INSERT INTO listing_threads (id, city_id, listing_id, owner_id, buyer_user_id, created_at, last_message_at)
VALUES
    ('seed-lthread-goma-cars', 'GOMA', 'seed-lst-goma-cars-1', 'seed-owner-goma-motors', 'seed-user-goma-buyer', now() - interval '3 days', now() - interval '40 minutes'),
    ('seed-lthread-goma-phones', 'GOMA', 'seed-lst-goma-phones-1', 'seed-owner-goma-tech', 'seed-user-goma-buyer-2', now() - interval '4 days', now() - interval '80 minutes'),
    ('seed-lthread-goma-laptops', 'GOMA', 'seed-lst-goma-laptops-1', 'seed-owner-goma-tech', 'seed-user-goma-buyer-3', now() - interval '5 days', now() - interval '120 minutes'),
    ('seed-lthread-goma-apartments', 'GOMA', 'seed-lst-goma-apartments-1', 'seed-owner-goma-immo', 'seed-user-goma-buyer-4', now() - interval '6 days', now() - interval '160 minutes'),
    ('seed-lthread-goma-home', 'GOMA', 'seed-lst-goma-home-1', 'seed-owner-goma-maison', 'seed-user-goma-buyer-5', now() - interval '7 days', now() - interval '200 minutes'),
    ('seed-lthread-goma-services', 'GOMA', 'seed-lst-goma-services-1', 'seed-owner-goma-indiv2', 'seed-user-goma-buyer-6', now() - interval '8 days', now() - interval '240 minutes'),
    ('seed-lthread-goma-parts', 'GOMA', 'seed-lst-goma-parts-1', 'seed-owner-goma-motors', 'seed-user-goma-buyer', now() - interval '9 days', now() - interval '280 minutes'),
    ('seed-lthread-goma-fashion', 'GOMA', 'seed-lst-goma-fashion-1', 'seed-owner-goma-maison', 'seed-user-goma-buyer-2', now() - interval '10 days', now() - interval '320 minutes'),
    ('seed-lthread-kin-cars', 'KIN', 'seed-lst-kin-cars-1', 'seed-owner-kin-motors', 'seed-user-kin-buyer', now() - interval '3 days', now() - interval '40 minutes'),
    ('seed-lthread-kin-phones', 'KIN', 'seed-lst-kin-phones-1', 'seed-owner-kin-tech', 'seed-user-kin-buyer-2', now() - interval '4 days', now() - interval '80 minutes'),
    ('seed-lthread-kin-laptops', 'KIN', 'seed-lst-kin-laptops-1', 'seed-owner-kin-tech', 'seed-user-kin-buyer-3', now() - interval '5 days', now() - interval '120 minutes'),
    ('seed-lthread-kin-apartments', 'KIN', 'seed-lst-kin-apartments-1', 'seed-owner-kin-immo', 'seed-user-kin-buyer-4', now() - interval '6 days', now() - interval '160 minutes'),
    ('seed-lthread-kin-home', 'KIN', 'seed-lst-kin-home-1', 'seed-owner-kin-maison', 'seed-user-kin-buyer', now() - interval '7 days', now() - interval '200 minutes'),
    ('seed-lthread-kin-services', 'KIN', 'seed-lst-kin-services-1', 'seed-owner-kin-indiv2', 'seed-user-kin-buyer-2', now() - interval '8 days', now() - interval '240 minutes'),
    ('seed-lthread-kin-parts', 'KIN', 'seed-lst-kin-parts-1', 'seed-owner-kin-motors', 'seed-user-kin-buyer-3', now() - interval '9 days', now() - interval '280 minutes'),
    ('seed-lthread-kin-fashion', 'KIN', 'seed-lst-kin-fashion-1', 'seed-owner-kin-maison', 'seed-user-kin-buyer-4', now() - interval '10 days', now() - interval '320 minutes')
ON CONFLICT (listing_id, buyer_user_id) DO NOTHING;

INSERT INTO listing_messages (id, thread_id, sender_role, sender_user_id, body, created_at, read_at)
VALUES
    ('seed-lthread-goma-cars-1', 'seed-lthread-goma-cars', 'BUYER', 'seed-user-goma-buyer', 'Bonjour, la voiture est-elle toujours disponible ?', now() - interval '3 days', now() - interval '2 days'),
    ('seed-lthread-goma-cars-2', 'seed-lthread-goma-cars', 'OWNER', 'seed-user-goma-motors', 'Oui, vous pouvez la voir demain matin.', now() - interval '2 days', now() - interval '20 hours'),
    ('seed-lthread-goma-cars-3', 'seed-lthread-goma-cars', 'BUYER', 'seed-user-goma-buyer', 'Parfait, à quelle heure ?', now() - interval '40 minutes', NULL),
    ('seed-lthread-goma-phones-1', 'seed-lthread-goma-phones', 'BUYER', 'seed-user-goma-buyer-2', 'Hello, is the phone still available?', now() - interval '4 days', now() - interval '3 days'),
    ('seed-lthread-goma-phones-2', 'seed-lthread-goma-phones', 'OWNER', 'seed-user-goma-tech', 'Yes, you can test it before paying.', now() - interval '3 days', now() - interval '20 hours'),
    ('seed-lthread-goma-phones-3', 'seed-lthread-goma-phones', 'BUYER', 'seed-user-goma-buyer-2', 'Great, can we meet downtown?', now() - interval '80 minutes', NULL),
    ('seed-lthread-goma-laptops-1', 'seed-lthread-goma-laptops', 'BUYER', 'seed-user-goma-buyer-3', 'Bonjour, la batterie tient combien d’heures ?', now() - interval '5 days', now() - interval '4 days'),
    ('seed-lthread-goma-laptops-2', 'seed-lthread-goma-laptops', 'OWNER', 'seed-user-goma-tech', 'Environ cinq heures en usage normal.', now() - interval '4 days', now() - interval '20 hours'),
    ('seed-lthread-goma-laptops-3', 'seed-lthread-goma-laptops', 'BUYER', 'seed-user-goma-buyer-3', 'Merci, je passe cet après-midi.', now() - interval '120 minutes', NULL),
    ('seed-lthread-goma-apartments-1', 'seed-lthread-goma-apartments', 'BUYER', 'seed-user-goma-buyer-4', 'Bonjour, une visite est possible ce week-end ?', now() - interval '6 days', now() - interval '5 days'),
    ('seed-lthread-goma-apartments-2', 'seed-lthread-goma-apartments', 'OWNER', 'seed-user-goma-immo', 'Oui, samedi matin conviendrait.', now() - interval '5 days', now() - interval '20 hours'),
    ('seed-lthread-goma-apartments-3', 'seed-lthread-goma-apartments', 'BUYER', 'seed-user-goma-buyer-4', 'Très bien, merci.', now() - interval '160 minutes', NULL),
    ('seed-lthread-goma-home-1', 'seed-lthread-goma-home', 'BUYER', 'seed-user-goma-buyer-5', 'Hello, can you deliver the item?', now() - interval '7 days', now() - interval '6 days'),
    ('seed-lthread-goma-home-2', 'seed-lthread-goma-home', 'OWNER', 'seed-user-goma-maison', 'Delivery is possible within the city for a small fee.', now() - interval '6 days', now() - interval '20 hours'),
    ('seed-lthread-goma-home-3', 'seed-lthread-goma-home', 'BUYER', 'seed-user-goma-buyer-5', 'Thank you, I will confirm tonight.', now() - interval '200 minutes', NULL),
    ('seed-lthread-goma-services-1', 'seed-lthread-goma-services', 'BUYER', 'seed-user-goma-buyer-6', 'Bonjour, pouvez-vous intervenir cette semaine ?', now() - interval '8 days', now() - interval '7 days'),
    ('seed-lthread-goma-services-2', 'seed-lthread-goma-services', 'OWNER', 'seed-user-goma-indiv2', 'Oui, jeudi après-midi si cela vous convient.', now() - interval '7 days', now() - interval '20 hours'),
    ('seed-lthread-goma-services-3', 'seed-lthread-goma-services', 'BUYER', 'seed-user-goma-buyer-6', 'Parfait, je vous envoie l’adresse.', now() - interval '240 minutes', NULL),
    ('seed-lthread-goma-parts-1', 'seed-lthread-goma-parts', 'BUYER', 'seed-user-goma-buyer', 'Bonjour, la pièce est compatible avec ma voiture ?', now() - interval '9 days', now() - interval '8 days'),
    ('seed-lthread-goma-parts-2', 'seed-lthread-goma-parts', 'OWNER', 'seed-user-goma-motors', 'Donnez-moi le modèle et l’année, je vérifie.', now() - interval '8 days', now() - interval '20 hours'),
    ('seed-lthread-goma-parts-3', 'seed-lthread-goma-parts', 'BUYER', 'seed-user-goma-buyer', 'C’est une Corolla 2012.', now() - interval '280 minutes', NULL),
    ('seed-lthread-goma-fashion-1', 'seed-lthread-goma-fashion', 'BUYER', 'seed-user-goma-buyer-2', 'Hello, is size 42 still in stock?', now() - interval '10 days', now() - interval '9 days'),
    ('seed-lthread-goma-fashion-2', 'seed-lthread-goma-fashion', 'OWNER', 'seed-user-goma-maison', 'Yes, one pair left.', now() - interval '9 days', now() - interval '20 hours'),
    ('seed-lthread-goma-fashion-3', 'seed-lthread-goma-fashion', 'BUYER', 'seed-user-goma-buyer-2', 'Good, I will come by tomorrow.', now() - interval '320 minutes', NULL),
    ('seed-lthread-kin-cars-1', 'seed-lthread-kin-cars', 'BUYER', 'seed-user-kin-buyer', 'Bonjour, la voiture est-elle toujours disponible ?', now() - interval '3 days', now() - interval '2 days'),
    ('seed-lthread-kin-cars-2', 'seed-lthread-kin-cars', 'OWNER', 'seed-user-kin-motors', 'Oui, vous pouvez la voir demain matin.', now() - interval '2 days', now() - interval '20 hours'),
    ('seed-lthread-kin-cars-3', 'seed-lthread-kin-cars', 'BUYER', 'seed-user-kin-buyer', 'Parfait, à quelle heure ?', now() - interval '40 minutes', NULL),
    ('seed-lthread-kin-phones-1', 'seed-lthread-kin-phones', 'BUYER', 'seed-user-kin-buyer-2', 'Hello, is the phone still available?', now() - interval '4 days', now() - interval '3 days'),
    ('seed-lthread-kin-phones-2', 'seed-lthread-kin-phones', 'OWNER', 'seed-user-kin-tech', 'Yes, you can test it before paying.', now() - interval '3 days', now() - interval '20 hours'),
    ('seed-lthread-kin-phones-3', 'seed-lthread-kin-phones', 'BUYER', 'seed-user-kin-buyer-2', 'Great, can we meet downtown?', now() - interval '80 minutes', NULL),
    ('seed-lthread-kin-laptops-1', 'seed-lthread-kin-laptops', 'BUYER', 'seed-user-kin-buyer-3', 'Bonjour, la batterie tient combien d’heures ?', now() - interval '5 days', now() - interval '4 days'),
    ('seed-lthread-kin-laptops-2', 'seed-lthread-kin-laptops', 'OWNER', 'seed-user-kin-tech', 'Environ cinq heures en usage normal.', now() - interval '4 days', now() - interval '20 hours'),
    ('seed-lthread-kin-laptops-3', 'seed-lthread-kin-laptops', 'BUYER', 'seed-user-kin-buyer-3', 'Merci, je passe cet après-midi.', now() - interval '120 minutes', NULL),
    ('seed-lthread-kin-apartments-1', 'seed-lthread-kin-apartments', 'BUYER', 'seed-user-kin-buyer-4', 'Bonjour, une visite est possible ce week-end ?', now() - interval '6 days', now() - interval '5 days'),
    ('seed-lthread-kin-apartments-2', 'seed-lthread-kin-apartments', 'OWNER', 'seed-user-kin-immo', 'Oui, samedi matin conviendrait.', now() - interval '5 days', now() - interval '20 hours'),
    ('seed-lthread-kin-apartments-3', 'seed-lthread-kin-apartments', 'BUYER', 'seed-user-kin-buyer-4', 'Très bien, merci.', now() - interval '160 minutes', NULL),
    ('seed-lthread-kin-home-1', 'seed-lthread-kin-home', 'BUYER', 'seed-user-kin-buyer', 'Hello, can you deliver the item?', now() - interval '7 days', now() - interval '6 days'),
    ('seed-lthread-kin-home-2', 'seed-lthread-kin-home', 'OWNER', 'seed-user-kin-maison', 'Delivery is possible within the city for a small fee.', now() - interval '6 days', now() - interval '20 hours'),
    ('seed-lthread-kin-home-3', 'seed-lthread-kin-home', 'BUYER', 'seed-user-kin-buyer', 'Thank you, I will confirm tonight.', now() - interval '200 minutes', NULL),
    ('seed-lthread-kin-services-1', 'seed-lthread-kin-services', 'BUYER', 'seed-user-kin-buyer-2', 'Bonjour, pouvez-vous intervenir cette semaine ?', now() - interval '8 days', now() - interval '7 days'),
    ('seed-lthread-kin-services-2', 'seed-lthread-kin-services', 'OWNER', 'seed-user-kin-indiv2', 'Oui, jeudi après-midi si cela vous convient.', now() - interval '7 days', now() - interval '20 hours'),
    ('seed-lthread-kin-services-3', 'seed-lthread-kin-services', 'BUYER', 'seed-user-kin-buyer-2', 'Parfait, je vous envoie l’adresse.', now() - interval '240 minutes', NULL),
    ('seed-lthread-kin-parts-1', 'seed-lthread-kin-parts', 'BUYER', 'seed-user-kin-buyer-3', 'Bonjour, la pièce est compatible avec ma voiture ?', now() - interval '9 days', now() - interval '8 days'),
    ('seed-lthread-kin-parts-2', 'seed-lthread-kin-parts', 'OWNER', 'seed-user-kin-motors', 'Donnez-moi le modèle et l’année, je vérifie.', now() - interval '8 days', now() - interval '20 hours'),
    ('seed-lthread-kin-parts-3', 'seed-lthread-kin-parts', 'BUYER', 'seed-user-kin-buyer-3', 'C’est une Corolla 2012.', now() - interval '280 minutes', NULL),
    ('seed-lthread-kin-fashion-1', 'seed-lthread-kin-fashion', 'BUYER', 'seed-user-kin-buyer-4', 'Hello, is size 42 still in stock?', now() - interval '10 days', now() - interval '9 days'),
    ('seed-lthread-kin-fashion-2', 'seed-lthread-kin-fashion', 'OWNER', 'seed-user-kin-maison', 'Yes, one pair left.', now() - interval '9 days', now() - interval '20 hours'),
    ('seed-lthread-kin-fashion-3', 'seed-lthread-kin-fashion', 'BUYER', 'seed-user-kin-buyer-4', 'Good, I will come by tomorrow.', now() - interval '320 minutes', NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO listing_contact_reveals (id, city_id, listing_id, user_id, revealed_at)
VALUES
    ('seed-lreveal-goma-cars', 'GOMA', 'seed-lst-goma-cars-1', 'seed-user-goma-buyer', now() - interval '3 days'),
    ('seed-lreveal-goma-phones', 'GOMA', 'seed-lst-goma-phones-1', 'seed-user-goma-buyer-2', now() - interval '4 days'),
    ('seed-lreveal-goma-laptops', 'GOMA', 'seed-lst-goma-laptops-1', 'seed-user-goma-buyer-3', now() - interval '5 days'),
    ('seed-lreveal-goma-apartments', 'GOMA', 'seed-lst-goma-apartments-1', 'seed-user-goma-buyer-4', now() - interval '6 days'),
    ('seed-lreveal-goma-home', 'GOMA', 'seed-lst-goma-home-1', 'seed-user-goma-buyer-5', now() - interval '7 days'),
    ('seed-lreveal-goma-services', 'GOMA', 'seed-lst-goma-services-1', 'seed-user-goma-buyer-6', now() - interval '8 days'),
    ('seed-lreveal-goma-parts', 'GOMA', 'seed-lst-goma-parts-1', 'seed-user-goma-buyer', now() - interval '9 days'),
    ('seed-lreveal-goma-fashion', 'GOMA', 'seed-lst-goma-fashion-1', 'seed-user-goma-buyer-2', now() - interval '10 days'),
    ('seed-lreveal-kin-cars', 'KIN', 'seed-lst-kin-cars-1', 'seed-user-kin-buyer', now() - interval '3 days'),
    ('seed-lreveal-kin-phones', 'KIN', 'seed-lst-kin-phones-1', 'seed-user-kin-buyer-2', now() - interval '4 days'),
    ('seed-lreveal-kin-laptops', 'KIN', 'seed-lst-kin-laptops-1', 'seed-user-kin-buyer-3', now() - interval '5 days'),
    ('seed-lreveal-kin-apartments', 'KIN', 'seed-lst-kin-apartments-1', 'seed-user-kin-buyer-4', now() - interval '6 days'),
    ('seed-lreveal-kin-home', 'KIN', 'seed-lst-kin-home-1', 'seed-user-kin-buyer', now() - interval '7 days'),
    ('seed-lreveal-kin-services', 'KIN', 'seed-lst-kin-services-1', 'seed-user-kin-buyer-2', now() - interval '8 days'),
    ('seed-lreveal-kin-parts', 'KIN', 'seed-lst-kin-parts-1', 'seed-user-kin-buyer-3', now() - interval '9 days'),
    ('seed-lreveal-kin-fashion', 'KIN', 'seed-lst-kin-fashion-1', 'seed-user-kin-buyer-4', now() - interval '10 days')
ON CONFLICT (id) DO NOTHING;

INSERT INTO listing_reports
    (id, city_id, listing_id, reporter_user_id, reason_code, note, status, resolved_by, resolved_at, created_at)
VALUES
    ('seed-lreport-goma-cars', 'GOMA', 'seed-lst-goma-cars-9', 'seed-user-goma-buyer-2', 'SPAM', 'The same car is posted several times with other prices.', 'OPEN', NULL, NULL, now() - interval '3 days'),
    ('seed-lreport-goma-phones', 'GOMA', 'seed-lst-goma-phones-3', 'seed-user-goma-buyer', 'FRAUD', 'The seller asked for a prepayment before any meeting.', 'REVIEWED', 'seed-user-platform-admin', now() - interval '1 day', now() - interval '4 days'),
    ('seed-lreport-goma-services', 'GOMA', 'seed-lst-goma-services-7', 'seed-user-goma-buyer-3', 'WRONG_CATEGORY', 'This is a job offer, not a service.', 'OPEN', NULL, NULL, now() - interval '5 days'),
    ('seed-lreport-kin-laptops', 'KIN', 'seed-lst-kin-laptops-2', 'seed-user-kin-buyer-2', 'OTHER', 'The photos look like another listing.', 'DISMISSED', 'seed-user-platform-admin', now() - interval '1 day', now() - interval '6 days'),
    ('seed-lreport-kin-home', 'KIN', 'seed-lst-kin-home-10', 'seed-user-kin-buyer-3', 'SPAM', 'Repeated posts for the same sofa.', 'OPEN', NULL, NULL, now() - interval '7 days'),
    ('seed-lreport-kin-cars', 'KIN', 'seed-lst-kin-cars-8', 'seed-user-kin-buyer', 'FRAUD', 'The price is far too low for this car and the seller refuses a visit.', 'REVIEWED', 'seed-user-platform-admin', now() - interval '1 day', now() - interval '8 days')
ON CONFLICT (id) DO NOTHING;
