UPDATE identity_users
SET phone_verified_at = COALESCE(phone_verified_at, now())
WHERE id IN ('seed-user-goma-c1', 'seed-user-goma-c2', 'seed-user-goma-c3', 'seed-user-kin-c1', 'seed-user-kin-c2', 'seed-user-kin-c3');

INSERT INTO chat_conversations (id, city_id, kind, subject_type, subject_id, owner_id, user_id, created_by, created_at, last_message_at)
SELECT v.id, v.city_id, 'POST', 'OFFER', v.listing_id, v.owner_id, v.user_id, v.user_id, now() - v.days::numeric * interval '1 day', now() - v.days::numeric * interval '1 day' + interval '2 hours'
FROM (VALUES
    ('seed-chat-app-goma-1', 'GOMA', 'seed-lst-goma-vacancies-1', 'seed-owner-goma-talent', 'seed-user-goma-c1', 6),
    ('seed-chat-app-kin-1', 'KIN', 'seed-lst-kin-vacancies-2', 'seed-owner-kin-talent', 'seed-user-kin-c1', 4)
) AS v (id, city_id, listing_id, owner_id, user_id, days)
WHERE EXISTS (SELECT 1 FROM listings l WHERE l.id = v.listing_id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO chat_messages (id, conversation_id, sender_user_id, sender_side, body, created_at)
SELECT v.id, v.conversation_id, v.sender, v.side, v.body, now() - v.days::numeric * interval '1 day'
FROM (VALUES
    ('seed-chat-app-goma-1-m1', 'seed-chat-app-goma-1', 'seed-user-goma-c1', 'USER', 'Bonjour, je joins ma candidature pour le poste de comptable senior.', 6),
    ('seed-chat-app-goma-1-m2', 'seed-chat-app-goma-1', 'seed-user-goma-talent', 'OWNER', 'Merci, votre profil nous intéresse. Êtes-vous disponible jeudi pour un échange ?', 5),
    ('seed-chat-app-kin-1-m1', 'seed-chat-app-kin-1', 'seed-user-kin-c1', 'USER', 'Hello, I would like to apply for the fleet manager position.', 4),
    ('seed-chat-app-kin-1-m2', 'seed-chat-app-kin-1', 'seed-user-kin-talent', 'OWNER', 'Bonjour, nous vous proposons un entretien lundi à 10 h.', 3)
) AS v (id, conversation_id, sender, side, body, days)
WHERE EXISTS (SELECT 1 FROM chat_conversations c WHERE c.id = v.conversation_id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO job_applications
    (id, city_id, listing_id, owner_id, applicant_user_id, resume_listing_id, cover_message, status, status_note,
     status_changed_at, chat_conversation_id, reminder_sent_at, created_at, updated_at)
SELECT v.id, v.city_id, v.listing_id, l.owner_id, v.applicant, v.resume, v.cover, v.status, v.note,
       now() - v.changed_days::numeric * interval '1 day', v.chat,
       CASE WHEN v.reminded THEN now() - interval '1 day' END,
       now() - v.created_days::numeric * interval '1 day', now() - v.changed_days::numeric * interval '1 day'
FROM (VALUES
    ('seed-app-goma-1', 'GOMA', 'seed-lst-goma-vacancies-1', 'seed-user-goma-c1', 'seed-lst-goma-resumes-1', 'Cinq ans en cabinet, disponible immédiatement.', 'SHORTLISTED', 'Profil retenu pour la suite.', 5, 6, 'seed-chat-app-goma-1', false),
    ('seed-app-goma-2', 'GOMA', 'seed-lst-goma-vacancies-1', 'seed-user-goma-c2', 'seed-lst-goma-resumes-2', 'Je souhaite évoluer vers la comptabilité.', 'SUBMITTED', NULL, 5, 5, NULL, false),
    ('seed-app-goma-3', 'GOMA', 'seed-lst-goma-vacancies-1', 'seed-user-goma-c3', NULL, 'Candidature spontanée.', 'REJECTED', 'Diplôme non conforme au poste.', 3, 4, NULL, false),
    ('seed-app-goma-4', 'GOMA', 'seed-lst-goma-vacancies-2', 'seed-user-goma-c1', 'seed-lst-goma-resumes-1', 'Je parle français, anglais et swahili.', 'VIEWED', NULL, 1, 2, NULL, false),
    ('seed-app-goma-5', 'GOMA', 'seed-lst-goma-vacancies-2', 'seed-user-goma-c2', NULL, 'Expérience en accueil hôtelier.', 'INTERVIEW', 'Entretien vendredi à 9 h.', 1, 8, NULL, false),
    ('seed-app-goma-6', 'GOMA', 'seed-lst-goma-vacancies-2', 'seed-user-goma-c3', NULL, '', 'HIRED', 'Début le 1er du mois prochain.', 2, 15, NULL, false),
    ('seed-app-goma-7', 'GOMA', 'seed-lst-goma-vacancies-4', 'seed-user-goma-c1', NULL, 'Infirmier diplômé, disponible en rotation.', 'WITHDRAWN', NULL, 1, 7, NULL, false),
    ('seed-app-kin-1', 'KIN', 'seed-lst-kin-vacancies-1', 'seed-user-kin-c1', 'seed-lst-kin-resumes-1', 'Gestion de portefeuilles clients depuis cinq ans.', 'SUBMITTED', NULL, 1, 1, NULL, false),
    ('seed-app-kin-2', 'KIN', 'seed-lst-kin-vacancies-1', 'seed-user-kin-c2', 'seed-lst-kin-resumes-2', 'Sens du contact et ponctualité.', 'SHORTLISTED', NULL, 2, 6, NULL, true),
    ('seed-app-kin-3', 'KIN', 'seed-lst-kin-vacancies-2', 'seed-user-kin-c3', NULL, 'Quelques notions de logistique.', 'REJECTED', 'Expérience insuffisante.', 3, 5, NULL, false),
    ('seed-app-kin-4', 'KIN', 'seed-lst-kin-vacancies-2', 'seed-user-kin-c1', 'seed-lst-kin-resumes-1', 'ERP and fleet dashboards are my daily work.', 'INTERVIEW', 'Entretien lundi 10 h.', 3, 4, 'seed-chat-app-kin-1', false),
    ('seed-app-kin-5', 'KIN', 'seed-lst-kin-vacancies-4', 'seed-user-kin-c2', NULL, 'Développement web en freelance.', 'HIRED', 'Mission de six mois confirmée.', 5, 12, NULL, false),
    ('seed-app-kin-6', 'KIN', 'seed-lst-kin-vacancies-4', 'seed-user-kin-c3', NULL, '', 'WITHDRAWN', NULL, 8, 11, NULL, false)
) AS v (id, city_id, listing_id, applicant, resume, cover, status, note, changed_days, created_days, chat, reminded)
JOIN listings l ON l.id = v.listing_id
WHERE EXISTS (SELECT 1 FROM identity_users u WHERE u.id = v.applicant)
  AND (v.resume IS NULL OR EXISTS (SELECT 1 FROM listings r WHERE r.id = v.resume))
  AND (v.chat IS NULL OR EXISTS (SELECT 1 FROM chat_conversations c WHERE c.id = v.chat))
ON CONFLICT (id) DO NOTHING;
