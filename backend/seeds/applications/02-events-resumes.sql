INSERT INTO job_application_events (id, application_id, actor_user_id, actor_side, from_status, to_status, note, created_at)
SELECT v.id, v.application_id, v.actor, v.side, v.from_status, v.to_status, v.note, a.created_at + v.offset_hours::numeric * interval '1 hour'
FROM (VALUES
    ('seed-appev-goma-1-1', 'seed-app-goma-1', 'seed-user-goma-c1', 'CANDIDATE', NULL, 'SUBMITTED', NULL, 0),
    ('seed-appev-goma-1-2', 'seed-app-goma-1', 'seed-user-goma-talent', 'EMPLOYER', 'SUBMITTED', 'VIEWED', NULL, 3),
    ('seed-appev-goma-1-3', 'seed-app-goma-1', 'seed-user-goma-talent', 'EMPLOYER', 'VIEWED', 'SHORTLISTED', 'Profil retenu pour la suite.', 20),
    ('seed-appev-goma-2-1', 'seed-app-goma-2', 'seed-user-goma-c2', 'CANDIDATE', NULL, 'SUBMITTED', NULL, 0),
    ('seed-appev-goma-3-1', 'seed-app-goma-3', 'seed-user-goma-c3', 'CANDIDATE', NULL, 'SUBMITTED', NULL, 0),
    ('seed-appev-goma-3-2', 'seed-app-goma-3', 'seed-user-goma-talent', 'EMPLOYER', 'SUBMITTED', 'VIEWED', NULL, 5),
    ('seed-appev-goma-3-3', 'seed-app-goma-3', 'seed-user-goma-talent', 'EMPLOYER', 'VIEWED', 'REJECTED', 'Diplôme non conforme au poste.', 30),
    ('seed-appev-goma-4-1', 'seed-app-goma-4', 'seed-user-goma-c1', 'CANDIDATE', NULL, 'SUBMITTED', NULL, 0),
    ('seed-appev-goma-4-2', 'seed-app-goma-4', 'seed-user-goma-talent', 'EMPLOYER', 'SUBMITTED', 'VIEWED', NULL, 20),
    ('seed-appev-goma-5-1', 'seed-app-goma-5', 'seed-user-goma-c2', 'CANDIDATE', NULL, 'SUBMITTED', NULL, 0),
    ('seed-appev-goma-5-2', 'seed-app-goma-5', 'seed-user-goma-talent', 'EMPLOYER', 'SUBMITTED', 'VIEWED', NULL, 4),
    ('seed-appev-goma-5-3', 'seed-app-goma-5', 'seed-user-goma-talent', 'EMPLOYER', 'VIEWED', 'SHORTLISTED', NULL, 24),
    ('seed-appev-goma-5-4', 'seed-app-goma-5', 'seed-user-goma-talent', 'EMPLOYER', 'SHORTLISTED', 'INTERVIEW', 'Entretien vendredi à 9 h.', 72),
    ('seed-appev-goma-6-1', 'seed-app-goma-6', 'seed-user-goma-c3', 'CANDIDATE', NULL, 'SUBMITTED', NULL, 0),
    ('seed-appev-goma-6-2', 'seed-app-goma-6', 'seed-user-goma-talent', 'EMPLOYER', 'SUBMITTED', 'SHORTLISTED', NULL, 6),
    ('seed-appev-goma-6-3', 'seed-app-goma-6', 'seed-user-goma-talent', 'EMPLOYER', 'SHORTLISTED', 'HIRED', 'Début le 1er du mois prochain.', 200),
    ('seed-appev-goma-7-1', 'seed-app-goma-7', 'seed-user-goma-c1', 'CANDIDATE', NULL, 'SUBMITTED', NULL, 0),
    ('seed-appev-goma-7-2', 'seed-app-goma-7', 'seed-user-goma-c1', 'CANDIDATE', 'SUBMITTED', 'WITHDRAWN', NULL, 24),
    ('seed-appev-kin-1-1', 'seed-app-kin-1', 'seed-user-kin-c1', 'CANDIDATE', NULL, 'SUBMITTED', NULL, 0),
    ('seed-appev-kin-2-1', 'seed-app-kin-2', 'seed-user-kin-c2', 'CANDIDATE', NULL, 'SUBMITTED', NULL, 0),
    ('seed-appev-kin-2-2', 'seed-app-kin-2', 'seed-user-kin-talent', 'EMPLOYER', 'SUBMITTED', 'SHORTLISTED', NULL, 80),
    ('seed-appev-kin-3-1', 'seed-app-kin-3', 'seed-user-kin-c3', 'CANDIDATE', NULL, 'SUBMITTED', NULL, 0),
    ('seed-appev-kin-3-2', 'seed-app-kin-3', 'seed-user-kin-talent', 'EMPLOYER', 'SUBMITTED', 'REJECTED', 'Expérience insuffisante.', 48),
    ('seed-appev-kin-4-1', 'seed-app-kin-4', 'seed-user-kin-c1', 'CANDIDATE', NULL, 'SUBMITTED', NULL, 0),
    ('seed-appev-kin-4-2', 'seed-app-kin-4', 'seed-user-kin-talent', 'EMPLOYER', 'SUBMITTED', 'VIEWED', NULL, 2),
    ('seed-appev-kin-4-3', 'seed-app-kin-4', 'seed-user-kin-talent', 'EMPLOYER', 'VIEWED', 'INTERVIEW', 'Entretien lundi 10 h.', 24),
    ('seed-appev-kin-5-1', 'seed-app-kin-5', 'seed-user-kin-c2', 'CANDIDATE', NULL, 'SUBMITTED', NULL, 0),
    ('seed-appev-kin-5-2', 'seed-app-kin-5', 'seed-user-kin-talent', 'EMPLOYER', 'SUBMITTED', 'SHORTLISTED', NULL, 10),
    ('seed-appev-kin-5-3', 'seed-app-kin-5', 'seed-user-kin-talent', 'EMPLOYER', 'SHORTLISTED', 'HIRED', 'Mission de six mois confirmée.', 150),
    ('seed-appev-kin-6-1', 'seed-app-kin-6', 'seed-user-kin-c3', 'CANDIDATE', NULL, 'SUBMITTED', NULL, 0),
    ('seed-appev-kin-6-2', 'seed-app-kin-6', 'seed-user-kin-c3', 'CANDIDATE', 'SUBMITTED', 'WITHDRAWN', NULL, 72)
) AS v (id, application_id, actor, side, from_status, to_status, note, offset_hours)
JOIN job_applications a ON a.id = v.application_id
ON CONFLICT (id) DO NOTHING;

INSERT INTO resume_sharing (listing_id, share_contact, share_cv, updated_by)
SELECT v.listing_id, v.share_contact, v.share_cv, v.user_id
FROM (VALUES
    ('seed-lst-goma-resumes-1', true, false, 'seed-user-goma-c1'),
    ('seed-lst-goma-resumes-2', false, false, 'seed-user-goma-c2'),
    ('seed-lst-kin-resumes-1', true, true, 'seed-user-kin-c1')
) AS v (listing_id, share_contact, share_cv, user_id)
WHERE EXISTS (SELECT 1 FROM listings l WHERE l.id = v.listing_id)
ON CONFLICT (listing_id) DO NOTHING;

INSERT INTO resume_views (id, city_id, resume_listing_id, employer_owner_id, viewer_user_id, viewed_on, viewed_at)
SELECT v.id, v.city_id, v.resume, v.owner, v.viewer, current_date - v.days, now() - v.days * interval '1 day'
FROM (VALUES
    ('seed-rview-goma-1', 'GOMA', 'seed-lst-goma-resumes-1', 'seed-owner-goma-talent', 'seed-user-goma-talent', 2),
    ('seed-rview-goma-2', 'GOMA', 'seed-lst-goma-resumes-2', 'seed-owner-goma-talent', 'seed-user-goma-talent', 1),
    ('seed-rview-goma-3', 'GOMA', 'seed-lst-goma-resumes-1', 'seed-owner-goma-tech', 'seed-user-goma-tech', 4),
    ('seed-rview-kin-1', 'KIN', 'seed-lst-kin-resumes-1', 'seed-owner-kin-talent', 'seed-user-kin-talent', 3),
    ('seed-rview-kin-2', 'KIN', 'seed-lst-kin-resumes-2', 'seed-owner-kin-talent', 'seed-user-kin-talent', 1)
) AS v (id, city_id, resume, owner, viewer, days)
WHERE EXISTS (SELECT 1 FROM listings l WHERE l.id = v.resume)
ON CONFLICT (id) DO NOTHING;
