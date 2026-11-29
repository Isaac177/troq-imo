UPDATE kernel_outbox SET event_type = 'owner.' || substr(event_type, 6) WHERE event_type LIKE 'host.%';
UPDATE kernel_outbox
SET payload = jsonb_set(payload, '{eventType}', to_jsonb(regexp_replace(payload ->> 'eventType', '^host\.', 'owner.')))
WHERE payload ->> 'eventType' LIKE 'host.%';

UPDATE kernel_audit_records
SET change_record = (change_record - 'hostId') || jsonb_build_object('ownerId', change_record -> 'hostId')
WHERE change_record ? 'hostId';
UPDATE kernel_audit_records
SET change_record = (change_record - 'hostName') || jsonb_build_object('ownerName', change_record -> 'hostName')
WHERE change_record ? 'hostName';

UPDATE notification_deliveries
SET payload = jsonb_set(payload, '{audience}', to_jsonb('owner'::text))
WHERE payload ->> 'audience' = 'host';
UPDATE notification_deliveries
SET payload = jsonb_set(payload, '{snapshot}', ((payload -> 'snapshot') - 'hostId') || jsonb_build_object('ownerId', payload #> '{snapshot,hostId}'))
WHERE payload #> '{snapshot,hostId}' IS NOT NULL;
