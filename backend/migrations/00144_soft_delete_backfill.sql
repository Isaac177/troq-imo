UPDATE listings
SET deleted_at = removed_at, deleted_from_status = 'DRAFT'
WHERE status = 'REMOVED' AND deleted_at IS NULL;

UPDATE assets
SET deleted_at = "updatedAt", deleted_from_status = 'DRAFT'
WHERE status = 'ARCHIVED' AND deleted_at IS NULL;
