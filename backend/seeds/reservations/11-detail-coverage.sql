INSERT INTO stay_reservation_messages (id, city_id, "reservationId", "senderRole", "senderUserId", body, "createdAt")
VALUES
    ('seed-msg-goma-cancelled-1', 'GOMA', 'seed-res-goma-cancelled', 'GUEST', 'seed-guest-goma-3', 'I need to cancel because my flight was moved.', '2026-10-25T13:40:00Z'),
    ('seed-msg-goma-cancelled-2', 'GOMA', 'seed-res-goma-cancelled', 'OPERATOR', 'seed-user-goma-owner', 'Understood. The cancellation is processed under the free cancellation window.', '2026-10-25T15:10:00Z'),
    ('seed-msg-goma-noshow-1', 'GOMA', 'seed-res-goma-noshow', 'OPERATOR', 'seed-user-goma-owner', 'We waited until 22:00 and could not reach you on the phone.', '2026-11-22T20:30:00Z'),
    ('seed-msg-goma-noshow-2', 'GOMA', 'seed-res-goma-noshow', 'GUEST', 'seed-guest-goma-1', 'The gate was locked when I arrived at 19:00. I called three times.', '2026-11-22T23:05:00Z'),
    ('seed-msg-goma-pending-1', 'GOMA', 'seed-res-goma-checkedout-pending', 'GUEST', 'seed-guest-goma-2', 'The room did not face the lake as shown in the listing.', '2026-11-03T08:20:00Z'),
    ('seed-msg-goma-pending-2', 'GOMA', 'seed-res-goma-checkedout-pending', 'OPERATOR', 'seed-user-goma-owner', 'The lake view rooms were taken that week. We can offer a discount on your next stay.', '2026-11-03T10:00:00Z'),
    ('seed-msg-goma-hidden-1', 'GOMA', 'seed-res-goma-checkedout-hidden', 'GUEST', 'seed-guest-goma-3', 'Is a late checkout at 14:00 possible?', '2026-10-02T07:30:00Z'),
    ('seed-msg-goma-hidden-2', 'GOMA', 'seed-res-goma-checkedout-hidden', 'OPERATOR', 'seed-user-goma-owner', 'Yes, 14:00 works for us.', '2026-10-02T08:00:00Z')
ON CONFLICT (id) DO NOTHING;

INSERT INTO stay_case_evidence (id, "caseId", "fileName", "mimeType", "sizeBytes", content, "addedByUserId")
VALUES
    ('seed-case-evidence-awaiting', 'seed-case-goma-awaiting', 'room-view-photo.pdf', 'application/pdf', 15, decode('JVBERi0xLjQKJSVFT0YK', 'base64'), 'seed-guest-goma-2'),
    ('seed-case-evidence-operator-damage', 'seed-case-goma-operator', 'arrival-damage-report.pdf', 'application/pdf', 15, decode('JVBERi0xLjQKJSVFT0YK', 'base64'), 'seed-user-goma-owner'),
    ('seed-case-evidence-operator-chat', 'seed-case-goma-operator', 'cancellation-messages.pdf', 'application/pdf', 15, decode('JVBERi0xLjQKJSVFT0YK', 'base64'), 'seed-user-goma-owner'),
    ('seed-case-evidence-platform-gate', 'seed-case-goma-platform', 'gate-call-log.pdf', 'application/pdf', 15, decode('JVBERi0xLjQKJSVFT0YK', 'base64'), 'seed-guest-goma-1')
ON CONFLICT (id) DO NOTHING;

INSERT INTO stay_claim_statements (id, "caseId", party, body, "recordedByUserId", "createdAt")
VALUES
    ('seed-case-statement-operator-owner', 'seed-case-goma-operator', 'OWNER', 'The guest cancelled twice after the deadline and the room had visible damage when she arrived.', 'seed-dev-admin', '2026-11-05T09:00:00Z'),
    ('seed-case-statement-operator-guest', 'seed-case-goma-operator', 'GUEST', 'I cancelled within the free window and I never stayed at the property.', 'seed-dev-admin', '2026-11-05T11:30:00Z'),
    ('seed-case-statement-platform-guest', 'seed-case-goma-platform', 'GUEST', 'The gate was locked at 19:00 and nobody answered the phone.', 'seed-dev-admin', '2026-11-23T09:15:00Z'),
    ('seed-case-statement-awaiting-owner', 'seed-case-goma-awaiting', 'OWNER', 'The lake view rooms were fully booked and we told the guest before arrival.', 'seed-dev-admin', '2026-11-05T10:00:00Z')
ON CONFLICT (id) DO NOTHING;

INSERT INTO stay_unit_assignments (id, city_id, "reservationItemId", "physicalUnitId", "startDate", "endDate", reason, "actorUserId", "createdAt", "releasedAt")
VALUES
    ('seed-assign-goma-checkedout-reviewed', 'GOMA', 'seed-item-goma-checkedout-reviewed', 'seed-physical-goma-villa', '2026-09-08', '2026-09-12', 'ASSIGNED', 'seed-user-goma-owner', '2026-09-01T09:00:00Z', NULL),
    ('seed-assign-goma-pending-first', 'GOMA', 'seed-item-goma-checkedout-pending', 'seed-physical-goma-room-101', '2026-10-30', '2026-11-01', 'ASSIGNED', 'seed-user-goma-owner', '2026-10-25T09:00:00Z', '2026-10-31T09:00:00Z'),
    ('seed-assign-goma-pending-moved', 'GOMA', 'seed-item-goma-checkedout-pending', 'seed-physical-goma-room-102', '2026-10-31', '2026-11-02', 'MOVED', 'seed-user-goma-owner', '2026-10-31T09:00:00Z', NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO stay_records (id, "reservationItemId", "physicalUnitId", "actualArrivalAt", "actualDepartureAt", exceptions, "authorizedByUserId")
VALUES
    ('seed-record-goma-checkedout-pending', 'seed-item-goma-checkedout-pending', 'seed-physical-goma-room-102', '2026-10-31T16:20:00Z', '2026-11-02T10:05:00Z', '["LATE_ARRIVAL"]', 'seed-user-goma-owner'),
    ('seed-record-goma-checkedout-hidden', 'seed-item-goma-checkedout-hidden', 'seed-physical-goma-villa', '2026-09-29T14:00:00Z', '2026-10-02T14:10:00Z', '["LATE_CHECKOUT"]', 'seed-user-goma-owner'),
    ('seed-record-goma-owner-stay', 'seed-item-goma-owner-stay', 'seed-physical-goma-room-103', '2026-10-10T15:00:00Z', '2026-10-12T11:00:00Z', '[]', 'seed-user-goma-owner')
ON CONFLICT (id) DO NOTHING;

INSERT INTO stay_operations_tasks (id, city_id, "propertyId", "physicalUnitId", "reservationItemId", "taskType", "assigneeUserId", state, priority, checklist, "completedAt", "createdAt")
VALUES
    ('seed-task-goma-checkedout-pending-out', 'GOMA', 'seed-prop-goma-lakeside', 'seed-physical-goma-room-102', 'seed-item-goma-checkedout-pending', 'CHECK_OUT', 'seed-user-goma-owner', 'DONE', 'NORMAL', '["Collect the keys","Inspect the room"]', '2026-11-02T10:30:00Z', '2026-11-02T08:00:00Z'),
    ('seed-task-goma-checkedout-pending-clean', 'GOMA', 'seed-prop-goma-lakeside', 'seed-physical-goma-room-102', 'seed-item-goma-checkedout-pending', 'HOUSEKEEPING', NULL, 'DONE', 'NORMAL', '["Change linen","Restock towels"]', '2026-11-02T13:00:00Z', '2026-11-02T10:35:00Z'),
    ('seed-task-goma-hidden-maintenance', 'GOMA', 'seed-prop-goma-lakeside', 'seed-physical-goma-villa', 'seed-item-goma-checkedout-hidden', 'MAINTENANCE', 'seed-user-goma-owner', 'IN_PROGRESS', 'HIGH', '["Repair the shower curtain rail"]', NULL, '2026-10-02T15:00:00Z'),
    ('seed-task-goma-noshow-service', 'GOMA', 'seed-prop-goma-lakeside', NULL, 'seed-item-goma-noshow', 'SERVICE_REQUEST', NULL, 'CANCELLED', 'LOW', '["Prepare a welcome basket"]', '2026-11-22T21:00:00Z', '2026-11-20T10:00:00Z')
ON CONFLICT (id) DO NOTHING;
