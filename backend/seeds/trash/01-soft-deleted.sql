UPDATE listings
SET deleted_at = removed_at,
    deleted_from_status = 'PAUSED',
    deleted_by = 'seed-user-platform-admin',
    deletion_reason = 'Duplicate post removed during moderation'
WHERE id LIKE 'seed-lst-%' AND status = 'REMOVED' AND deleted_at IS NULL
  AND id IN ('seed-lst-goma-home-10', 'seed-lst-kin-home-9', 'seed-lst-goma-fashion-6');

UPDATE listings
SET deleted_at = removed_at,
    deleted_from_status = 'LIVE'
WHERE id LIKE 'seed-lst-%' AND status = 'REMOVED' AND deleted_at IS NULL;
