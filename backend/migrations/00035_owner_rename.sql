ALTER TABLE hosts RENAME TO owners;
ALTER TABLE host_members RENAME TO owner_members;
ALTER TABLE host_applications RENAME TO owner_applications;
ALTER TABLE host_application_documents RENAME TO owner_application_documents;
ALTER TABLE host_status_history RENAME TO owner_status_history;
ALTER TABLE host_ownership_transfers RENAME TO owner_transfers;
ALTER TABLE host_payout_accounts RENAME TO owner_payout_accounts;
ALTER TABLE stay_message_host_reads RENAME TO stay_message_owner_reads;

ALTER TABLE owner_applications RENAME COLUMN host_id TO owner_id;
ALTER TABLE owner_members RENAME COLUMN host_id TO owner_id;
ALTER TABLE owner_status_history RENAME COLUMN host_id TO owner_id;
ALTER TABLE owner_transfers RENAME COLUMN host_id TO owner_id;
ALTER TABLE owner_payout_accounts RENAME COLUMN host_id TO owner_id;
ALTER TABLE identity_agreement_acceptances RENAME COLUMN host_id TO owner_id;
ALTER TABLE identity_grants RENAME COLUMN host_id TO owner_id;
ALTER TABLE identity_invitations RENAME COLUMN host_id TO owner_id;
ALTER TABLE identity_member_overrides RENAME COLUMN host_id TO owner_id;
ALTER TABLE messaging_document RENAME COLUMN host_id TO owner_id;

ALTER TABLE identity_users DROP CONSTRAINT identity_users_role_check;
UPDATE identity_users SET role = 'owner' WHERE role = 'host';
ALTER TABLE identity_users ADD CONSTRAINT identity_users_role_check CHECK (role IN ('guest', 'owner', 'staff'));

ALTER TABLE identity_grants DROP CONSTRAINT identity_grants_scope_type_check;
ALTER TABLE identity_grants DROP CONSTRAINT identity_grants_check;
UPDATE identity_grants SET scope_type = 'OWNER' WHERE scope_type = 'HOST';
ALTER TABLE identity_grants ADD CONSTRAINT identity_grants_scope_type_check CHECK (scope_type IN ('PLATFORM', 'OWNER', 'PROPERTY'));
ALTER TABLE identity_grants ADD CONSTRAINT identity_grants_check CHECK (
    (scope_type = 'PLATFORM' AND scope_id IS NULL AND owner_id IS NULL)
    OR (scope_type = 'OWNER' AND scope_id IS NOT NULL AND scope_id = owner_id AND owner_id IS NOT NULL)
    OR (scope_type = 'PROPERTY' AND scope_id IS NOT NULL AND owner_id IS NOT NULL)
);

ALTER TABLE identity_member_overrides DROP CONSTRAINT identity_member_overrides_scope_type_check;
ALTER TABLE identity_member_overrides DROP CONSTRAINT identity_member_overrides_check;
UPDATE identity_member_overrides SET scope_type = 'OWNER' WHERE scope_type = 'HOST';
ALTER TABLE identity_member_overrides ADD CONSTRAINT identity_member_overrides_scope_type_check CHECK (scope_type IN ('PLATFORM', 'OWNER', 'PROPERTY'));
ALTER TABLE identity_member_overrides ADD CONSTRAINT identity_member_overrides_check CHECK (
    (scope_type = 'PLATFORM' AND scope_id IS NULL AND owner_id IS NULL)
    OR (scope_type = 'OWNER' AND scope_id IS NOT NULL AND scope_id = owner_id AND owner_id IS NOT NULL)
    OR (scope_type = 'PROPERTY' AND scope_id IS NOT NULL AND owner_id IS NOT NULL)
);

ALTER TABLE stay_claim_statements DROP CONSTRAINT stay_claim_statements_party_check;
UPDATE stay_claim_statements SET party = 'OWNER' WHERE party = 'HOST';
ALTER TABLE stay_claim_statements ADD CONSTRAINT stay_claim_statements_party_check CHECK (party IN ('OWNER', 'GUEST'));

UPDATE identity_grants SET permission = 'owners.' || substr(permission, 7) WHERE permission LIKE 'hosts.%';
UPDATE identity_member_overrides SET permission = 'owners.' || substr(permission, 7) WHERE permission LIKE 'hosts.%';

ALTER TABLE owner_application_documents RENAME CONSTRAINT host_application_documents_application_id_fkey TO owner_application_documents_application_id_fkey;
ALTER TABLE owner_application_documents RENAME CONSTRAINT host_application_documents_kind_check TO owner_application_documents_kind_check;
ALTER TABLE owner_application_documents RENAME CONSTRAINT host_application_documents_pkey TO owner_application_documents_pkey;
ALTER TABLE owner_application_documents RENAME CONSTRAINT host_application_documents_reviewed_by_fkey TO owner_application_documents_reviewed_by_fkey;
ALTER TABLE owner_application_documents RENAME CONSTRAINT host_application_documents_size_bytes_check TO owner_application_documents_size_bytes_check;
ALTER TABLE owner_application_documents RENAME CONSTRAINT host_application_documents_status_check TO owner_application_documents_status_check;

ALTER TABLE owner_applications RENAME CONSTRAINT host_applications_applicant_user_id_fkey TO owner_applications_applicant_user_id_fkey;
ALTER TABLE owner_applications RENAME CONSTRAINT host_applications_check TO owner_applications_check;
ALTER TABLE owner_applications RENAME CONSTRAINT host_applications_check1 TO owner_applications_check1;
ALTER TABLE owner_applications RENAME CONSTRAINT host_applications_decided_by_fkey TO owner_applications_decided_by_fkey;
ALTER TABLE owner_applications RENAME CONSTRAINT host_applications_host_id_fkey TO owner_applications_owner_id_fkey;
ALTER TABLE owner_applications RENAME CONSTRAINT host_applications_kind_check TO owner_applications_kind_check;
ALTER TABLE owner_applications RENAME CONSTRAINT host_applications_pkey TO owner_applications_pkey;
ALTER TABLE owner_applications RENAME CONSTRAINT host_applications_status_check TO owner_applications_status_check;

ALTER TABLE owner_members RENAME CONSTRAINT host_members_check TO owner_members_check;
ALTER TABLE owner_members RENAME CONSTRAINT host_members_host_id_fkey TO owner_members_owner_id_fkey;
ALTER TABLE owner_members RENAME CONSTRAINT host_members_pkey TO owner_members_pkey;
ALTER TABLE owner_members RENAME CONSTRAINT host_members_status_check TO owner_members_status_check;
ALTER TABLE owner_members RENAME CONSTRAINT host_members_user_id_fkey TO owner_members_user_id_fkey;

ALTER TABLE owner_transfers RENAME CONSTRAINT host_ownership_transfers_check TO owner_transfers_check;
ALTER TABLE owner_transfers RENAME CONSTRAINT host_ownership_transfers_check1 TO owner_transfers_check1;
ALTER TABLE owner_transfers RENAME CONSTRAINT host_ownership_transfers_from_user_id_fkey TO owner_transfers_from_user_id_fkey;
ALTER TABLE owner_transfers RENAME CONSTRAINT host_ownership_transfers_host_id_fkey TO owner_transfers_owner_id_fkey;
ALTER TABLE owner_transfers RENAME CONSTRAINT host_ownership_transfers_pkey TO owner_transfers_pkey;
ALTER TABLE owner_transfers RENAME CONSTRAINT host_ownership_transfers_status_check TO owner_transfers_status_check;
ALTER TABLE owner_transfers RENAME CONSTRAINT host_ownership_transfers_to_user_id_fkey TO owner_transfers_to_user_id_fkey;

ALTER TABLE owner_payout_accounts RENAME CONSTRAINT host_payout_accounts_host_id_fkey TO owner_payout_accounts_owner_id_fkey;
ALTER TABLE owner_payout_accounts RENAME CONSTRAINT host_payout_accounts_method_check TO owner_payout_accounts_method_check;
ALTER TABLE owner_payout_accounts RENAME CONSTRAINT host_payout_accounts_pkey TO owner_payout_accounts_pkey;
ALTER TABLE owner_payout_accounts RENAME CONSTRAINT host_payout_accounts_updated_by_user_id_fkey TO owner_payout_accounts_updated_by_user_id_fkey;

ALTER TABLE owners RENAME CONSTRAINT hosts_kind_check TO owners_kind_check;
ALTER TABLE owners RENAME CONSTRAINT hosts_pkey TO owners_pkey;
ALTER TABLE owners RENAME CONSTRAINT hosts_status_check TO owners_status_check;

ALTER TABLE owner_status_history RENAME CONSTRAINT host_status_history_actor_user_id_fkey TO owner_status_history_actor_user_id_fkey;
ALTER TABLE owner_status_history RENAME CONSTRAINT host_status_history_host_id_fkey TO owner_status_history_owner_id_fkey;
ALTER TABLE owner_status_history RENAME CONSTRAINT host_status_history_pkey TO owner_status_history_pkey;
ALTER TABLE owner_status_history RENAME CONSTRAINT host_status_history_status_check TO owner_status_history_status_check;

ALTER TABLE identity_agreement_acceptances RENAME CONSTRAINT identity_agreement_acceptances_host_id_fkey TO identity_agreement_acceptances_owner_id_fkey;
ALTER TABLE identity_agreement_acceptances RENAME CONSTRAINT identity_agreement_acceptances_host_id_version_id_key TO identity_agreement_acceptances_owner_id_version_id_key;
ALTER TABLE identity_grants RENAME CONSTRAINT identity_grants_host_id_fkey TO identity_grants_owner_id_fkey;
ALTER TABLE identity_invitations RENAME CONSTRAINT identity_invitations_host_id_fkey TO identity_invitations_owner_id_fkey;
ALTER TABLE identity_member_overrides RENAME CONSTRAINT identity_member_overrides_host_id_fkey TO identity_member_overrides_owner_id_fkey;

ALTER TABLE stay_message_owner_reads RENAME CONSTRAINT stay_message_host_reads_message_id_fkey TO stay_message_owner_reads_message_id_fkey;
ALTER TABLE stay_message_owner_reads RENAME CONSTRAINT stay_message_host_reads_pkey TO stay_message_owner_reads_pkey;
ALTER TABLE stay_message_owner_reads RENAME CONSTRAINT stay_message_host_reads_reservation_id_fkey TO stay_message_owner_reads_reservation_id_fkey;
ALTER TABLE stay_message_owner_reads RENAME CONSTRAINT stay_message_host_reads_user_id_fkey TO stay_message_owner_reads_user_id_fkey;

ALTER INDEX host_application_documents_application_idx RENAME TO owner_application_documents_application_idx;
ALTER INDEX host_applications_applicant_idx RENAME TO owner_applications_applicant_idx;
ALTER INDEX host_applications_city_status_idx RENAME TO owner_applications_city_status_idx;
ALTER INDEX host_members_active_unique_idx RENAME TO owner_members_active_unique_idx;
ALTER INDEX host_members_user_active_idx RENAME TO owner_members_user_active_idx;
ALTER INDEX host_ownership_transfers_one_pending_idx RENAME TO owner_transfers_one_pending_idx;
ALTER INDEX host_ownership_transfers_target_idx RENAME TO owner_transfers_target_idx;
ALTER INDEX host_status_history_host_idx RENAME TO owner_status_history_owner_idx;
ALTER INDEX identity_agreement_acceptances_host_idx RENAME TO identity_agreement_acceptances_owner_idx;
ALTER INDEX identity_invitations_host_idx RENAME TO identity_invitations_owner_idx;
ALTER INDEX messaging_document_host_idx RENAME TO messaging_document_owner_idx;
