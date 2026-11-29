UPDATE notifications SET audience = 'owner' WHERE audience = 'host';
UPDATE notifications SET event_key = replace(event_key, '.host', '.owner') WHERE event_key LIKE '%.host';
UPDATE notifications SET data = jsonb_set(data, '{eventKey}', to_jsonb(replace(data ->> 'eventKey', '.host', '.owner'))) WHERE data ->> 'eventKey' LIKE '%.host';
UPDATE notification_event_preferences SET event_key = replace(event_key, '.host', '.owner') WHERE event_key LIKE '%.host';

UPDATE kernel_outbox
SET aggregate_type = replace(aggregate_type, 'host', 'owner')
WHERE aggregate_type LIKE 'host%';
UPDATE kernel_outbox
SET payload = jsonb_set(payload, '{aggregateType}', to_jsonb(replace(payload ->> 'aggregateType', 'host', 'owner')))
WHERE payload ->> 'aggregateType' LIKE 'host%';
UPDATE kernel_outbox
SET payload = jsonb_set(payload, '{data,eventType}', to_jsonb(regexp_replace(payload -> 'data' ->> 'eventType', '^host\.', 'owner.')))
WHERE payload -> 'data' ->> 'eventType' LIKE 'host.%';
UPDATE kernel_outbox
SET payload = jsonb_set(payload, '{data}', ((payload -> 'data') - 'hostId') || jsonb_build_object('ownerId', payload -> 'data' -> 'hostId'))
WHERE payload -> 'data' ? 'hostId';
UPDATE kernel_outbox
SET payload = jsonb_set(payload, '{data}', ((payload -> 'data') - 'hostName') || jsonb_build_object('ownerName', payload -> 'data' -> 'hostName'))
WHERE payload -> 'data' ? 'hostName';

UPDATE kernel_audit_records SET resource_type = replace(resource_type, 'host', 'owner') WHERE resource_type LIKE 'host%';
UPDATE kernel_audit_records SET action = replace(action, 'host.', 'owner.') WHERE action LIKE 'host.%';
