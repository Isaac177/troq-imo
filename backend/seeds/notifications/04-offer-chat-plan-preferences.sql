INSERT INTO notification_event_preferences (user_id, event_key, in_app, push, email)
VALUES
    ('seed-user-goma-owner', 'offer.expiring.owner', true, false, false),
    ('seed-user-goma-owner', 'offer.message.owner', true, true, false),
    ('seed-user-goma-owner', 'plan.subscription_expiring.owner', false, true, true),
    ('seed-user-goma-owner', 'chat.message.owner', true, false, false),
    ('seed-user-goma-guest', 'chat.message.user', true, false, false),
    ('seed-user-goma-guest', 'offer.new.followed', false, false, false),
    ('seed-user-goma-guest', 'offer.message.buyer', true, true, true),
    ('seed-user-goma-admin', 'offer.submitted.admin', true, true, false),
    ('seed-user-goma-admin', 'offer.report.admin', true, false, true)
ON CONFLICT (user_id, event_key) DO NOTHING;

INSERT INTO notifications (id, city_id, user_id, type, title, title_en, title_fr, body, body_en, body_fr, status, priority, deep_link, event_key, category, audience, source_event_id, in_app)
VALUES
    ('seed-notif-push-only', 'GOMA', 'seed-user-goma-owner', 'REMINDER', 'Abonnement bientôt expiré', 'Plan expiring soon', 'Abonnement bientôt expiré', 'Votre abonnement expire dans 3 jours.', 'Your plan expires in 3 days.', 'Votre abonnement expire dans 3 jours.', 'SENT', 'NORMAL', '/plans', 'plan.subscription_expiring.owner', 'plans', 'owner', 'seed-event-push-only', false)
ON CONFLICT (id) DO NOTHING;
