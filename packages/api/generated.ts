export interface paths {
    "/api/admin/accommodation-categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_accommodation_categories_list"];
        put?: never;
        post: operations["admin_accommodation_categories_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/accommodation-categories/{code}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["admin_accommodation_categories_update"];
        trace?: never;
    };
    "/api/admin/accommodation-templates": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_accommodation_templates_list"];
        put?: never;
        post: operations["admin_accommodation_templates_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/accommodation-templates/{templateId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["admin_accommodation_templates_update"];
        trace?: never;
    };
    "/api/admin/accommodation-templates/{templateId}/media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_template_media_list"];
        put?: never;
        post: operations["admin_template_media_add"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/accommodation-templates/{templateId}/media/{mediaId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["admin_template_media_remove"];
        options?: never;
        head?: never;
        patch: operations["admin_template_media_update"];
        trace?: never;
    };
    "/api/admin/accommodation-templates/{templateId}/media/{mediaId}/content": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_template_media_content"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/agent-consumption/owners": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_agent_consumption_owners"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/agent-consumption/owners/{ownerId}/ledger": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_agent_consumption_ledger"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/agent-consumption/owners/{ownerId}/tasks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_agent_consumption_tasks"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/agent-consumption/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_agent_consumption_summary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/agent-credit-adjustments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_agent_credit_adjust"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/agent-credit-packs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_agent_credit_packs_list"];
        put?: never;
        post: operations["admin_agent_credit_packs_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/agent-credit-packs/order": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["admin_agent_credit_packs_order"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/agent-credit-packs/{credits}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["admin_agent_credit_packs_update"];
        trace?: never;
    };
    "/api/admin/agent-credit-purchases": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_agent_credit_purchases_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/agent-credit-purchases/{purchaseId}/decide": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_agent_credit_purchases_decide"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/agent-owner-terms": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_agent_owner_terms_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/agent-owner-terms/{ownerId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["admin_agent_owner_terms_set"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/agent-pricing": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_agent_pricing_get"];
        put: operations["admin_agent_pricing_set"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/agreements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_agreements_list"];
        put?: never;
        post: operations["admin_agreements_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/agreements/{agreementId}/publish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_agreements_publish"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/agreements/{agreementId}/retire": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_agreements_retire"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/amenities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_amenities_list"];
        put?: never;
        post: operations["admin_amenities_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/amenities/{code}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["admin_amenities_update"];
        trace?: never;
    };
    "/api/admin/amenity-groups": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_amenity_groups_list"];
        put?: never;
        post: operations["admin_amenity_groups_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/amenity-groups/{code}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["admin_amenity_groups_update"];
        trace?: never;
    };
    "/api/admin/analytics": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_analytics"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/blocks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_inventory_blocks_list"];
        put?: never;
        post: operations["admin_inventory_blocks_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/blocks/{blockId}/remove": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_inventory_blocks_remove"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/calendar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_inventory_calendar_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/cases": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_cases_list"];
        put?: never;
        post: operations["admin_cases_open"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/cases/assignees": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_case_assignees_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/cases/evidence/{evidenceId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_cases_evidence"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/cases/{caseId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_cases_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/cases/{caseId}/assign": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_cases_assign"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/cases/{caseId}/close": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_cases_close"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/cases/{caseId}/escalate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_cases_escalate"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/chat/conversations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_chat_list"];
        put?: never;
        post: operations["admin_chat_start"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/chat/conversations/{conversationId}/assign": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_chat_assign"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/chat/conversations/{conversationId}/messages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_chat_messages"];
        put?: never;
        post: operations["admin_chat_send"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/chat/conversations/{conversationId}/read": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_chat_read"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/chat/conversations/{conversationId}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_chat_status"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/chat/unread": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_chat_unread"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/claims": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_claims_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/claims/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_claims_summary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/claims/{caseId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_claims_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/claims/{caseId}/decision": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_claims_decide"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/claims/{caseId}/payout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_claims_payout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/claims/{caseId}/statement": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_claims_statement"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/commission-settlements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_commission_settlements_list"];
        put?: never;
        post: operations["admin_commission_settlements_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/commission-settlements/{batchId}/approve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_commission_settlements_approve"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/commission-settlements/{batchId}/fail": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_commission_settlements_fail"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/commission-settlements/{batchId}/pay": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_commission_settlements_pay"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/commission-settlements/{settlementId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_commission_settlements_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/commission/owners/{ownerId}/rate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_commission_rate_current"];
        put?: never;
        post: operations["admin_commission_rate_set"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/commission/owners/{ownerId}/rate/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_commission_rate_history"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/credits/accounts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_credit_accounts_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/credits/owners/{ownerId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_credit_detail"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/credits/owners/{ownerId}/adjust": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_credit_adjust"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/credits/owners/{ownerId}/ledger": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_credit_ledger"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/credits/owners/{ownerId}/topup": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_credit_topup"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/credits/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_credit_summary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/dashboard": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_dashboard_summary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/dashboard/owners": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_dashboard_owners"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/documents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["notifications_admin_documents"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/documents/previews/{kind}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["notifications_admin_document_preview"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/documents/{id}/download": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["notifications_admin_document_download"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/guests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_guests_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/guests/{userId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_guest_detail"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/guests/{userId}/bookings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_guest_bookings"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/inventory-defaults": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_inventory_defaults_update"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/listings/queue": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_listing_queue"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/listings/{revisionId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_listing_revision_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/listings/{revisionId}/decision": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_listing_decide"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/media/{mediaId}/content": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_property_media_content"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/notification-preferences": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["notifications_admin_preferences"];
        put: operations["notifications_admin_set_preference"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/notifications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["notifications_admin_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/notifications/read-all": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["notifications_admin_mark_all_read"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/notifications/unread-count": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["notifications_admin_unread_count"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/notifications/{id}/read": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["notifications_admin_mark_read"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/offer-kinds": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_offer_kinds_list"];
        put?: never;
        post: operations["admin_offer_kinds_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/offer-kinds/{code}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["admin_offer_kinds_update"];
        trace?: never;
    };
    "/api/admin/offer-reports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_offer_reports_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/offer-reports/{reportId}/decide": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_offer_reports_decide"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/offers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_offers_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/offers/bulk-decision": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_offers_bulk_decide"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/offers/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_offers_summary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/offers/{offerId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_offers_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/offers/{offerId}/decide": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_offers_decide"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/offers/{offerId}/revisions/{revisionId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_offer_revision_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/offers/{offerId}/revisions/{revisionId}/decide": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_offer_revision_decide"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/owner-applications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_owner_applications_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/owner-applications/{applicationId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_owner_application_detail"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/owner-applications/{applicationId}/decision": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_owner_application_decide"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/owner-applications/{applicationId}/documents/{documentId}/review": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_owner_document_review"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/owners": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_owners_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/owners/{ownerId}/payout-account": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_payout_account_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/owners/{ownerId}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_owner_status_change"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/plan-payments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_plan_payments_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/plan-payments/{paymentId}/decide": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_plan_payments_decide"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/plans": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_plans_list"];
        put?: never;
        post: operations["admin_plans_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/plans/{planId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["admin_plans_update"];
        trace?: never;
    };
    "/api/admin/properties": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_properties_list"];
        put?: never;
        post: operations["admin_properties_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/properties/{propertyId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_properties_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["admin_properties_update"];
        trace?: never;
    };
    "/api/admin/properties/{propertyId}/lifecycle": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_properties_lifecycle"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/properties/{propertyId}/media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_property_media_list"];
        put?: never;
        post: operations["admin_property_media_add"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/properties/{propertyId}/media/reorder": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_property_media_reorder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/properties/{propertyId}/media/{mediaId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["admin_property_media_remove"];
        options?: never;
        head?: never;
        patch: operations["admin_property_media_update"];
        trace?: never;
    };
    "/api/admin/properties/{propertyId}/price-preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_price_preview"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/properties/{propertyId}/promotions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_promotions_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/properties/{propertyId}/promotions/{promotionId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["admin_promotions_update"];
        trace?: never;
    };
    "/api/admin/properties/{propertyId}/promotions/{promotionId}/funding": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["admin_promotions_funding_set"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/properties/{propertyId}/rate-plans": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_rate_plans_list"];
        put?: never;
        post: operations["admin_rate_plans_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/properties/{propertyId}/rate-plans/{ratePlanId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["admin_rate_plans_update"];
        trace?: never;
    };
    "/api/admin/properties/{propertyId}/rate-plans/{ratePlanId}/rules": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_rate_rules_list"];
        put?: never;
        post: operations["admin_rate_rules_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/properties/{propertyId}/rate-plans/{ratePlanId}/rules/{ruleId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["admin_rate_rules_remove"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/properties/{propertyId}/reinstate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_properties_reinstate"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/properties/{propertyId}/revisions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_properties_revisions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/properties/{propertyId}/suspend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_properties_suspend"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/properties/{propertyId}/unit-types": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_inventory_unit_types_list"];
        put?: never;
        post: operations["admin_inventory_unit_types_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/properties/{propertyId}/unit-types/{unitTypeId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["admin_inventory_unit_types_archive"];
        options?: never;
        head?: never;
        patch: operations["admin_inventory_unit_types_update"];
        trace?: never;
    };
    "/api/admin/property-types": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_property_types_list"];
        put?: never;
        post: operations["admin_property_types_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/property-types/{code}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["admin_property_types_update"];
        trace?: never;
    };
    "/api/admin/push-tokens": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["notifications_admin_register_token"];
        post?: never;
        delete: operations["notifications_admin_remove_token"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/rate-policies": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_rate_policies_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/reports/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_reports_summary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/reservations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_reservations_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/reservations/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_reservations_export"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/reservations/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_reservations_summary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/reservations/{reservationId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_reservations_detail"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/reservations/{reservationId}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_reservations_cancel"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/reservations/{reservationId}/cancel-preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_reservations_cancel_preview"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/restrictions/bulk": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_inventory_restrictions_bulk"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/reviews": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["reviews_admin_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/reviews/moderation-queue": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["reviews_admin_queue"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/reviews/{reviewId}/moderation": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["reviews_admin_decide"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/settings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_settings_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/settings/{key}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["admin_settings_update"];
        trace?: never;
    };
    "/api/admin/tasks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_tasks_list"];
        put?: never;
        post: operations["admin_tasks_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/tasks/{taskId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_tasks_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/tasks/{taskId}/transition": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["admin_tasks_transition"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/users": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_users_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/users/{userId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["admin_users_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/users/{userId}/platform-permissions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["admin_users_set_platform_permissions"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/account": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["guest_account_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/account/delete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["guest_account_delete"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/amendments/{amendmentId}/accept": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["amendments_accept"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/amendments/{amendmentId}/decline": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["amendments_decline"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/cases": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["cases_open_guest"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/cases/evidence/{evidenceId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["cases_evidence_get_guest"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/cases/mine": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["cases_mine"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/cases/{caseId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["cases_get_guest"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/cases/{caseId}/close": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["cases_close_guest"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/cases/{caseId}/evidence": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["cases_evidence_list_guest"];
        put?: never;
        post: operations["cases_evidence_add_guest"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/chat/conversations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["guest_chat_list"];
        put?: never;
        post: operations["guest_chat_start"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/chat/conversations/{conversationId}/messages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["guest_chat_messages"];
        put?: never;
        post: operations["guest_chat_send"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/chat/conversations/{conversationId}/read": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["guest_chat_read"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/chat/unread": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["guest_chat_unread"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/devices/{deviceId}/link": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["guest_device_link"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/devices/{deviceId}/unlink": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["guest_device_unlink"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/documents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["notifications_guest_documents"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/documents/{id}/download": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["notifications_guest_document_download"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/invitations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["guest_invitations_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/invitations/{invitationId}/accept": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["guest_invitation_accept"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/notification-preferences": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["notifications_guest_preferences"];
        put: operations["notifications_guest_set_preference"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/notifications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["notifications_guest_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/notifications/read-all": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["notifications_guest_mark_all_read"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/notifications/unread-count": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["notifications_guest_unread_count"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/notifications/{id}/read": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["notifications_guest_mark_read"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/offers/{offerId}/contact": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["guest_offer_contact_reveal"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/offers/{offerId}/reports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["guest_offer_report_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/offers/{offerId}/thread": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["guest_offer_thread_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/offers/{offerId}/thread/messages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["guest_offer_thread_send"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/offers/{offerId}/threads": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["guest_offer_thread_start"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/profile": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["auth_profile_update"];
        trace?: never;
    };
    "/api/guest/profile/avatar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["guest_avatar_set"];
        post?: never;
        delete: operations["guest_avatar_remove"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/profile/contact": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["auth_contact_update"];
        trace?: never;
    };
    "/api/guest/profile/contact/otp": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["auth_contact_otp"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/profile/password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["auth_password_update"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/push-tokens": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["notifications_guest_register_token"];
        post?: never;
        delete: operations["notifications_guest_remove_token"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/quotes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["guest_quotes_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/quotes/{quoteId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["guest_quotes_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/reservations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["reservations_hold"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/reservations/mine": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["reservations_mine"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/reservations/{reservationId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["reservations_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/reservations/{reservationId}/amendments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["reservation_amendments_list"];
        put?: never;
        post: operations["reservation_amendments_propose"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/reservations/{reservationId}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["reservations_cancel"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/reservations/{reservationId}/cancellation": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["reservations_cancellation"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/reservations/{reservationId}/messages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["reservation_messages_list_guest"];
        put?: never;
        post: operations["reservation_messages_send_guest"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/reservations/{reservationId}/review": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["reviews_submit"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/reservations/{reservationId}/withdraw": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["reservations_withdraw"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/saved-searches": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["guests_saved_searches_list"];
        put?: never;
        post: operations["guests_saved_searches_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/saved-searches/{savedSearchId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["guests_saved_searches_delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/sellers/following": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["guest_sellers_following"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/sellers/{ownerId}/contact": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["guest_seller_contact"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/sellers/{ownerId}/follow": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["guest_seller_follow_get"];
        put: operations["guest_seller_follow"];
        post?: never;
        delete: operations["guest_seller_unfollow"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["auth_session"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/session/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["auth_logout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/wishlists": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["guests_wishlists_list"];
        put?: never;
        post: operations["guests_wishlists_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/wishlists/{wishlistId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["guests_wishlists_update"];
        trace?: never;
    };
    "/api/guest/wishlists/{wishlistId}/items": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["guests_wishlist_items_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/guest/wishlists/{wishlistId}/items/{propertyId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["guests_wishlist_items_add"];
        delete: operations["guests_wishlist_items_remove"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/accommodation-templates": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_accommodation_templates_list"];
        put?: never;
        post: operations["owner_accommodation_templates_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/accommodation-templates/{templateId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["owner_accommodation_templates_update"];
        trace?: never;
    };
    "/api/owner/accommodation-templates/{templateId}/media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_template_media_list"];
        put?: never;
        post: operations["owner_template_media_add"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/accommodation-templates/{templateId}/media/{mediaId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["owner_template_media_remove"];
        options?: never;
        head?: never;
        patch: operations["owner_template_media_update"];
        trace?: never;
    };
    "/api/owner/accommodation-templates/{templateId}/media/{mediaId}/content": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_template_media_content"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/agent/credit-ledger": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_agent_credit_ledger"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/agent/credit-packs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_agent_credit_packs"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/agent/credit-purchases": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_agent_credit_purchases_list"];
        put?: never;
        post: operations["owner_agent_credit_purchases_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/agent/credit-purchases/{purchaseId}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_agent_credit_purchases_cancel"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/agent/evidence": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_agent_evidence_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/agent/evidence/{evidenceId}/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_agent_evidence_confirm"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/agent/evidence/{evidenceId}/reject": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_agent_evidence_reject"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/agent/field-assist": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_agent_field_assist"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/agent/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_agent_status"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/agent/tasks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_agent_tasks_list"];
        put?: never;
        post: operations["owner_agent_tasks_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/agent/tasks/batch": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_agent_tasks_batch"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/agent/tasks/{taskId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_agent_tasks_get"];
        put?: never;
        post?: never;
        delete: operations["owner_agent_tasks_forget"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/agent/tasks/{taskId}/answers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_agent_tasks_answer"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/agent/tasks/{taskId}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_agent_tasks_cancel"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/agent/tasks/{taskId}/retry": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_agent_tasks_retry"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/agent/usage": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_agent_usage"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/analytics/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_analytics_summary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/applications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_applications_mine"];
        put?: never;
        post: operations["owner_application_save"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/applications/{applicationId}/documents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_application_document_add"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/applications/{applicationId}/documents/{documentId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["owner_application_document_remove"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/applications/{applicationId}/submit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_application_submit"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/applications/{applicationId}/withdraw": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_application_withdraw"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/availability": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["inventory_availability_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/blocks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["inventory_blocks_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/blocks/{blockId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["inventory_blocks_get"];
        put?: never;
        post?: never;
        delete: operations["inventory_blocks_remove"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/calendar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["inventory_calendar_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/calendar/feed-tokens": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["inventory_feed_tokens_list"];
        put?: never;
        post: operations["inventory_feed_tokens_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/calendar/feed-tokens/{tokenId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["inventory_feed_tokens_revoke"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/calendar/feed.ics": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["inventory_calendar_feed"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/calendar/inventory-default": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["inventory_defaults_update"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/cases": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["cases_list_owner"];
        put?: never;
        post: operations["cases_open_owner"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/cases/evidence/{evidenceId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["cases_evidence_get_owner"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/cases/{caseId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["cases_get_owner"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/cases/{caseId}/close": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["cases_close_owner"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/cases/{caseId}/evidence": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["cases_evidence_list_owner"];
        put?: never;
        post: operations["cases_evidence_add_owner"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/chat/conversations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_chat_list"];
        put?: never;
        post: operations["owner_chat_start"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/chat/conversations/{conversationId}/messages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_chat_messages"];
        put?: never;
        post: operations["owner_chat_send"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/chat/conversations/{conversationId}/read": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_chat_read"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/chat/unread": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_chat_unread"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/commission-settlements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_commission_settlements_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/commission-settlements/{settlementId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_commission_settlements_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/credits": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_credits_summary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/credits/ledger": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_credits_ledger"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/dashboard": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_dashboard_summary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/documents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["notifications_owner_documents"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/documents/{id}/download": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["notifications_owner_document_download"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/media/{mediaId}/content": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_property_media_content"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/message-conversations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_message_conversations"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/notification-preferences": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["notifications_owner_preferences"];
        put: operations["notifications_owner_set_preference"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/notifications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["notifications_owner_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/notifications/read-all": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["notifications_owner_mark_all_read"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/notifications/unread-count": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["notifications_owner_unread_count"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/notifications/{id}/read": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["notifications_owner_mark_read"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/offers/{offerId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_offer_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/offers/{offerId}/analytics": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_offer_analytics"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_owners_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/agreement": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_agreement_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/agreement/{versionId}/accept": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_agreement_accept"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/analytics": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_analytics"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/contact": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_contact_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["owner_contact_update"];
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/invitations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_invitations_list"];
        put?: never;
        post: operations["owner_invitation_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/invitations/{invitationId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["owner_invitation_revoke"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/logo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["owner_logo_set"];
        post?: never;
        delete: operations["owner_logo_remove"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/members": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_members_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/members/{userId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["owner_member_remove"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/members/{userId}/overrides": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["owner_member_override_set"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/members/{userId}/overrides/{overrideId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["owner_member_override_clear"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/members/{userId}/permissions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["owner_member_permissions_set"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/members/{userId}/property-grants": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["owner_property_grants_set"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_offers_list"];
        put?: never;
        post: operations["owner_offers_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/kind-availability": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_offers_kind_availability"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_offers_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["owner_offers_update"];
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/contact-count": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_offer_contact_count"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_offer_media_list"];
        put?: never;
        post: operations["owner_offer_media_add"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/media/from-property": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_offer_media_attach"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/media/reorder": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_offer_media_reorder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/media/{mediaId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["owner_offer_media_remove"];
        options?: never;
        head?: never;
        patch: operations["owner_offer_media_update"];
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/pause": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_offers_pause"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/readiness": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_offers_readiness"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/remove": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_offers_remove"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/renew": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_offers_renew"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/resume": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_offers_resume"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/revisions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_offer_revisions_list"];
        put?: never;
        post: operations["owner_offer_revisions_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/revisions/{revisionId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_offer_revisions_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["owner_offer_revisions_update"];
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/revisions/{revisionId}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_offer_revisions_cancel"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/revisions/{revisionId}/media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_offer_revision_media_add"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/revisions/{revisionId}/media/from-property": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_offer_revision_media_attach"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/revisions/{revisionId}/media/reorder": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_offer_revision_media_reorder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/revisions/{revisionId}/media/{mediaId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["owner_offer_revision_media_remove"];
        options?: never;
        head?: never;
        patch: operations["owner_offer_revision_media_update"];
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/submit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_offers_submit"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/threads": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_offer_threads_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/threads/{threadId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_offer_thread_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/offers/{offerId}/threads/{threadId}/messages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_offer_thread_send"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/payout-account": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_payout_account_get"];
        put: operations["owner_payout_account_set"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/plan": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_plan_quota"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/plan-payments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_plan_payments_list"];
        put?: never;
        post: operations["owner_plan_payments_request"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/plan-payments/{paymentId}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_plan_payments_cancel"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/plans": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_plans_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/property-grants": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_property_grants_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/transfers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_transfers_list"];
        put?: never;
        post: operations["owner_transfers_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/transfers/{transferId}/accept": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_transfers_accept"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/owners/{ownerId}/transfers/{transferId}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_transfers_cancel"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/post-drafts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_post_drafts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/price-preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_price_preview"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/properties": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_properties_list"];
        put?: never;
        post: operations["owner_properties_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/properties/{propertyId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_properties_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/activity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_property_activity"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/analytics": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_property_analytics"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/blocks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["inventory_blocks_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/lifecycle": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_property_lifecycle"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_property_media_list"];
        put?: never;
        post: operations["owner_property_media_add"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/media/reorder": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_property_media_reorder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/media/{mediaId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["owner_property_media_remove"];
        options?: never;
        head?: never;
        patch: operations["owner_property_media_update"];
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/promotions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_promotions_list"];
        put?: never;
        post: operations["owner_promotions_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/promotions/{promotionId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["owner_promotions_update"];
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/rate-plans": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_rate_plans_list"];
        put?: never;
        post: operations["owner_rate_plans_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/rate-plans/{ratePlanId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["owner_rate_plans_update"];
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/rate-plans/{ratePlanId}/rules": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_rate_rules_list"];
        put?: never;
        post: operations["owner_rate_rules_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/rate-plans/{ratePlanId}/rules/{ruleId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["owner_rate_rules_remove"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/restrictions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["inventory_restrictions_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/reviews": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["reviews_owner_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/revisions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_revisions_list"];
        put?: never;
        post: operations["owner_revisions_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/revisions/{revisionId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_revisions_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["owner_revisions_update"];
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/revisions/{revisionId}/readiness": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_revisions_readiness"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/revisions/{revisionId}/submit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_revisions_submit"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/revisions/{revisionId}/withdraw": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_revisions_withdraw"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/unit-types": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["inventory_unit_types_list"];
        put?: never;
        post: operations["inventory_unit_types_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/properties/{propertyId}/unit-types/{unitTypeId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["inventory_unit_types_archive"];
        options?: never;
        head?: never;
        patch: operations["inventory_unit_types_update"];
        trace?: never;
    };
    "/api/owner/property-draft-photos/{photoId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["owner_property_draft_photo_remove"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/property-drafts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_property_drafts_list"];
        put?: never;
        post: operations["owner_property_draft_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/property-drafts/{draftId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_property_draft_get"];
        put: operations["owner_property_draft_save"];
        post?: never;
        delete: operations["owner_property_draft_discard"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/property-drafts/{draftId}/attach": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_property_draft_attach"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/property-drafts/{draftId}/photos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_property_draft_photo_add"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/push-tokens": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["notifications_owner_register_token"];
        post?: never;
        delete: operations["notifications_owner_remove_token"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/rate-policies": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_rate_policies_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/reservation-items/{itemId}/unit-assignments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["inventory_assignments_history"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/reservation-items/{itemId}/unit-options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["inventory_assignments_options"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/reservations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_reservations_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/reservations/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_reservations_export"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/reservations/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_reservations_summary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/reservations/{reservationId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_reservations_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/reservations/{reservationId}/amendments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_reservations_amend"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/reservations/{reservationId}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_reservations_cancel"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/reservations/{reservationId}/check-in": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_reservations_check_in"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/reservations/{reservationId}/check-out": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_reservations_check_out"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/reservations/{reservationId}/decision": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_reservations_decide"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/reservations/{reservationId}/messages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["reservation_messages_list_owner"];
        put?: never;
        post: operations["reservation_messages_send_owner"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/reservations/{reservationId}/messages/read": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_messages_mark_read"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/reservations/{reservationId}/no-show": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_reservations_no_show"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/reservations/{reservationId}/special-request": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["owner_reservations_special_request"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/restrictions/bulk": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["inventory_restrictions_bulk"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/reviews/{reviewId}/reply": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["reviews_reply"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/tasks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["operations_tasks_list_owner"];
        put?: never;
        post: operations["operations_tasks_create_owner"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/tasks/{taskId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["operations_tasks_get_owner"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/tasks/{taskId}/transition": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["operations_tasks_transition_owner"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/unit-assignments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["inventory_assignments_assign"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/owner/unit-assignments/{assignmentId}/move": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["inventory_assignments_move"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/accommodation-categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["public_accommodation_categories"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/amenities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["amenities_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/amenity-groups": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["amenity_groups_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/auth/challenge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["auth_challenge"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["auth_login"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/auth/otp-channel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["auth_otp_channel"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/auth/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["auth_refresh"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/auth/register": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["auth_register"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/auth/register/otp": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["auth_register_otp"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/auth/register/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["auth_register_verify"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/calendar/feeds/{city}/{token}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["inventory_feed_by_token"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/cities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["cities_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/city-context": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["city_context"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/destinations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["guests_destinations_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/devices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["public_device_register"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/devices/{deviceId}/favorites": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["public_device_favorites"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/devices/{deviceId}/favorites/{offerId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["public_device_favorite_add"];
        post?: never;
        delete: operations["public_device_favorite_remove"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/devices/{deviceId}/preferences": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["public_device_preferences"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/devices/{deviceId}/views/{offerId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["public_device_view_record"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/devices/{deviceId}/watched": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["public_device_watched"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["health_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/languages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["languages_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/media/{mediaId}/content": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["guests_media_content"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/offer-kinds": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["public_offer_kinds"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/offers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["public_offers_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/offers/facets": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["public_offers_facets"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/offers/suggest": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["public_offers_suggest"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/offers/{offerId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["public_offers_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/offers/{offerId}/engagement": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["public_offer_engagement_record"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/owner-reference": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["owner_reference"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/permission-catalog": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["permission_catalog"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/product": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["public_product"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/properties": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["guests_properties_search"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/properties/{propertyId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["guests_property_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/properties/{propertyId}/availability": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["guests_property_availability"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/properties/{propertyId}/calendar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["guests_property_calendar"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/properties/{propertyId}/reviews": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["reviews_public_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/property-document-types": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["public_property_document_types"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/property-types": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["public_property_types"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/search/catalog": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["guests_search_catalog"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/sellers/{ownerId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["public_seller_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        AccountRow: {
            balance: string;
            enabled: boolean;
            lastTopUpAt?: string | null;
            low: boolean;
            ownerId: string;
            ownerName: string;
            rateBps: number;
        };
        AccountView: {
            avatarUrl?: string | null;
            city: string;
            email?: string | null;
            emailVerified: boolean;
            firstName?: string | null;
            following: number;
            id: string;
            lastLoginAt?: string | null;
            lastName?: string | null;
            memberSince: string;
            phone?: string | null;
            phoneVerified: boolean;
            preferredLanguage: string;
            primaryOwners: string[];
            retentionMonths: number;
        };
        ActivityView: {
            action: string;
            byYou: boolean;
            createdAt: string;
            id: string;
            reason?: string | null;
            resourceId: string;
            resourceType: string;
        };
        AddDocumentInput: {
            contentBase64: string;
            fileName: string;
            kind: string;
            mimeType: string;
        };
        AddDraftPhotoInput: {
            contentBase64: string;
            fileName: string;
            mimeType: string;
        };
        AddEvidenceInput: {
            contentBase64: string;
            fileName: string;
            mimeType: string;
        };
        AddMediaInput: {
            altEn?: string;
            altFr?: string;
            clientKey: string;
            contentBase64: string;
            fileName: string;
            mimeType: string;
        };
        AddOfferMediaInput: {
            altEn?: string;
            altFr?: string;
            contentBase64: string;
            fileName: string;
            mimeType: string;
        };
        AdjustInput: {
            amount: string;
            direction: string;
            note?: string | null;
            reasonCode: string;
        };
        AdminApplicationView: {
            applicantEmail?: string | null;
            applicantName?: string | null;
            applicantUserId: string;
            cityId: string;
            createdAt: string;
            decidedAt?: string | null;
            displayName: string;
            id: string;
            kind: string;
            ownerId?: string | null;
            reasonCode?: string | null;
            recordNumber: string;
            status: string;
            submittedAt?: string | null;
        };
        AdminCaseDetail: {
            evidence: components["schemas"]["EvidenceView"][];
            item: components["schemas"]["AdminCaseItem"];
        };
        AdminCaseItem: {
            assignedAt?: string | null;
            assignedToUserId?: string | null;
            caseType: string;
            claimAmount?: string | null;
            closedAt?: string | null;
            createdAt: string;
            deadlineAt: string;
            escalatedAt?: string | null;
            escalationReason?: string | null;
            id: string;
            isOverdue: boolean;
            operatorId: string;
            operatorName: string;
            parties: Record<string, never>;
            reason: string;
            recordNumber: string;
            reservationId?: string | null;
            reservationRecordNumber?: string | null;
            resolution?: Record<string, never> | null;
            state: string;
            version: number;
        };
        AdminEvidenceContent: {
            contentBase64: string;
            fileName: string;
            mimeType: string;
        };
        AdminKindSummary: {
            changesRequested: number;
            draft: number;
            expired: number;
            live: number;
            offerKind: string;
            paused: number;
            pending: number;
            rejected: number;
            removed: number;
            total: number;
        };
        AdminLedgerRow: {
            amount: string;
            balanceAfter: string;
            createdAt: string;
            createdByUserId?: string | null;
            entryType: string;
            id: string;
            note?: string | null;
            paymentRef?: string | null;
            reasonCode?: string | null;
            recordNumber: string;
            reservationId?: string | null;
            reservationReference?: string | null;
        };
        AdminOfferDetail: components["schemas"]["OfferOwnerView"] & {
            owner: components["schemas"]["AdminOfferOwnerView"];
            photos: components["schemas"]["OfferPhotoView"][];
        };
        AdminOfferItem: {
            city: string;
            coverPhotoUrl?: string | null;
            createdAt: string;
            expiresAt?: string | null;
            id: string;
            moderationReasonCode?: string | null;
            neighborhood: string;
            offerKind: string;
            openReports: number;
            ownerId: string;
            ownerName: string;
            ownerStatus: string;
            pendingRevisionCreatedAt?: string | null;
            pendingRevisionId?: string | null;
            pendingRevisionVersion?: number | null;
            photoCount: number;
            price?: string | null;
            priceOnRequest: boolean;
            pricePeriod: string;
            propertyId?: string | null;
            propertyNameEn: string;
            propertyNameFr: string;
            propertyType?: string | null;
            publishedAt?: string | null;
            recordNumber: string;
            status: string;
            titleEn: string;
            titleFr: string;
            updatedAt: string;
            version: number;
        };
        AdminOfferOwnerView: {
            city: string;
            displayName: string;
            id: string;
            primaryUserId?: string | null;
            status: string;
        };
        AdminOffersSummary: {
            byKind: components["schemas"]["AdminKindSummary"][];
            byStatus: components["schemas"]["AdminStatusCount"][];
            reportsOpen: number;
        };
        AdminOpenCaseInput: {
            caseType: string;
            reason: string;
            reservationId: string;
        };
        AdminOwnerView: {
            cityId: string;
            createdAt: string;
            displayName: string;
            guestContactEmail: string;
            guestContactPhone: string;
            id: string;
            kind: string;
            memberCount: number;
            propertyCount: number;
            recordNumber: string;
            status: string;
        };
        AdminPromotionView: components["schemas"]["PromotionView"] & {
            fundedBy: string;
        };
        AdminPropertyDetail: components["schemas"]["PropertyView"] & {
            ownerName: string;
            ownerStatus: string;
        };
        AdminPropertyItem: components["schemas"]["PropertyFacts"] & {
            addressLine: string;
            city: string;
            id: string;
            nameEn: string;
            nameFr: string;
            neighborhood: string;
            openRevisions: number;
            ownerId: string;
            ownerName: string;
            ownerStatus: string;
            publishedRevision: number;
            recordNumber: string;
            status: string;
            updatedAt: string;
            version: number;
        };
        AdminReportItem: {
            createdAt: string;
            id: string;
            note: string;
            offerCoverUrl?: string | null;
            offerId: string;
            offerStatus: string;
            offerTitleEn: string;
            offerTitleFr: string;
            ownerId: string;
            ownerName: string;
            reasonCode: string;
            reporterName: string;
            reporterUserId: string;
            resolutionNote: string;
            resolvedAt?: string | null;
            resolvedBy?: string | null;
            status: string;
        };
        AdminReviewItem: {
            city: string;
            comment?: string | null;
            createdAt: string;
            guestName?: string | null;
            id: string;
            moderatedAt?: string | null;
            operatorName: string;
            operatorRepliedAt?: string | null;
            operatorReply?: string | null;
            propertyId: string;
            propertyNameEn: string;
            propertyNameFr: string;
            rating: number;
            reservationReference: string;
            status: string;
            unitTypeCoverUrl?: string | null;
            unitTypeId?: string | null;
            unitTypeNameEn?: string | null;
            unitTypeNameFr?: string | null;
        };
        AdminRevisionView: {
            live: components["schemas"]["ListingContent"];
            revision: components["schemas"]["RevisionView"];
        };
        AdminStatusCount: {
            status: string;
            total: number;
        };
        AdminTaskItem: {
            assigneeUserId?: string | null;
            checklist: string[];
            completedAt?: string | null;
            createdAt: string;
            id: string;
            operatorId: string;
            operatorName: string;
            priority: string;
            propertyId: string;
            propertyNameEn: string;
            propertyNameFr: string;
            recordNumber: string;
            reservationRecordNumber?: string | null;
            state: string;
            taskType: string;
            unitCode?: string | null;
            version: number;
        };
        AdminUpdateInput: {
            content: components["schemas"]["ListingContent"];
            expectedVersion: number;
        };
        AdminUserCounts: {
            all: number;
            hosts: number;
            users: number;
        };
        AdminUserDetail: {
            grantable: string[];
            overrides: components["schemas"]["AdminUserOverride"][];
            owners: components["schemas"]["AdminUserOwner"][];
            platformPermissions: string[];
            user: components["schemas"]["AdminUserSummary"];
        };
        AdminUserList: {
            counts: components["schemas"]["AdminUserCounts"];
            items: components["schemas"]["AdminUserSummary"][];
            page: number;
            pageSize: number;
            total: number;
        };
        AdminUserOverride: {
            effect: string;
            permission: string;
            scopeId?: string | null;
            scopeType: string;
        };
        AdminUserOwner: {
            displayName: string;
            isPrimary: boolean;
            ownerId: string;
            status: string;
        };
        AdminUserSummary: {
            createdAt: string;
            email?: string | null;
            firstName?: string | null;
            homeCity: string;
            id: string;
            lastLoginAt?: string | null;
            lastName?: string | null;
            ownerCount: number;
            phone?: string | null;
            platformPermissionCount: number;
            status: string;
        };
        AgentAdjustmentInput: {
            amountCdf?: number | null;
            credits?: number | null;
            direction: string;
            ownerId: string;
            reason: string;
        };
        AgentAdjustmentView: {
            amountCdf: number;
            balanceCdf: number;
            cdfPerCredit: number;
            credits: number;
            ledgerId: string;
            ownerId: string;
            recordNumber: string;
        };
        AgentAdminPackView: {
            active: boolean;
            credits: number;
            sortOrder: number;
        };
        AgentAnswerInput: {
            answer?: string;
            answers?: components["schemas"]["AnswerItem"][];
            questionId?: string;
        };
        AgentAttachmentInput: {
            contentBase64: string;
            fileName: string;
            mimeType: string;
        };
        AgentBatchInput: {
            allowSubmit?: boolean;
            idempotencyKey?: string | null;
            locale?: string | null;
            ownerId: string;
            propertyIds: string[];
            request: string;
        };
        AgentConsumptionDayView: {
            cdfCharged: number;
            credits: number;
            day: string;
            tasks: number;
            tokens: number;
        };
        AgentConsumptionOwnerView: {
            assistantEnabled: boolean;
            balanceCdf: number;
            cdfPerCredit: number;
            cdfSpentMonth: number;
            creditsBought: number;
            creditsSpentMonth: number;
            lastActivityAt?: string | null;
            ownerId: string;
            ownerName: string;
            tasksMonth: number;
            tokensMonth: number;
        };
        AgentConsumptionSummaryView: {
            cdfCharged: number;
            creditsConsumed: number;
            creditsGranted: number;
            creditsRemoved: number;
            creditsSold: number;
            days: components["schemas"]["AgentConsumptionDayView"][];
            failedTasks: number;
            tasks: number;
            tokens: number;
        };
        AgentConsumptionTaskView: {
            costCdf: number;
            createdAt: string;
            credits: number;
            errorCode?: string | null;
            id: string;
            inputTokens: number;
            model?: string | null;
            outputTokens: number;
            status: string;
            stepCount: number;
        };
        AgentCreateTaskInput: {
            allowSubmit?: boolean;
            attachments?: components["schemas"]["AgentAttachmentInput"][];
            idempotencyKey?: string | null;
            locale?: string | null;
            offerId?: string | null;
            ownerId: string;
            propertyId?: string | null;
            request: string;
        };
        AgentCreditOffersView: {
            cdfPerCredit: number;
            maxCredits: number;
            minCredits: number;
            packs: components["schemas"]["AgentCreditPackView"][];
            tokensPerCredit: number;
        };
        AgentCreditPackView: {
            amountCdf: number;
            cdfPerCredit: number;
            credits: number;
        };
        AgentEvidenceAckView: {
            id: string;
            status: string;
        };
        AgentEvidenceView: {
            confidence?: number | null;
            createdAt: string;
            detail: string;
            fieldPath: string;
            id: string;
            mediaIds: unknown;
            needsConfirmation: boolean;
            recordId: string;
            recordType: string;
            replacement?: string | null;
            source: string;
            status: string;
            taskId: string;
            value: string;
        };
        AgentFieldAssistInput: {
            current?: components["schemas"]["AgentFieldValue"][];
            draftId?: string | null;
            fields: string[];
            history?: string[];
            known?: components["schemas"]["AgentFieldValue"][];
            mode: string;
            offerId?: string | null;
            ownerId: string;
            propertyId?: string | null;
            sourceText?: string | null;
        };
        AgentFieldAssistView: {
            values: components["schemas"]["AgentFieldValue"][];
        };
        AgentFieldValue: {
            field: string;
            value: string;
        };
        AgentForgottenView: {
            id: string;
        };
        AgentLedgerRowView: {
            amountCdf: number;
            createdAt: string;
            credits?: number | null;
            id: string;
            note?: string | null;
            reason: string;
            recordNumber: string;
            taskId?: string | null;
        };
        AgentLinkView: {
            recordId: string;
            recordType: string;
            route: string;
        };
        AgentOwnerTermsInput: {
            assistantEnabled: boolean;
            cdfPerCredit?: number | null;
            reason?: string | null;
        };
        AgentOwnerTermsResult: {
            assistantEnabled: boolean;
            effectiveCdfPerCredit: number;
            ownPriceCdf?: number | null;
            ownerId: string;
        };
        AgentOwnerTermsView: {
            assistantEnabled: boolean;
            balanceCdf: number;
            ownPriceCdf?: number | null;
            ownerId: string;
            ownerName: string;
        };
        AgentPackCreateInput: {
            active?: boolean | null;
            credits: number;
        };
        AgentPackOrderInput: {
            credits: number[];
        };
        AgentPackUpdateInput: {
            active?: boolean | null;
            credits?: number | null;
        };
        AgentPricingInput: {
            cdfPerCredit: number;
            reason?: string | null;
            tokensPerCredit: number;
        };
        AgentPricingView: {
            cdfPerCredit: number;
            cdfSource: string;
            tokensPerCredit: number;
            tokensSource: string;
            updatedAt?: string | null;
        };
        AgentPurchaseDecisionInput: {
            decision: string;
            expectedVersion: number;
            paymentRef?: string | null;
            reason?: string | null;
        };
        AgentPurchaseDecisionView: {
            id: string;
            ledgerId?: string | null;
            status: string;
            version: number;
        };
        AgentPurchaseInput: {
            credits: number;
            idempotencyKey?: string | null;
            ownerId: string;
            phone: string;
            provider: string;
        };
        AgentPurchaseView: {
            amountCdf: number;
            cdfPerCredit: number;
            createdAt: string;
            credits: number;
            decidedAt?: string | null;
            id: string;
            ownerId: string;
            ownerName: string;
            paymentRef?: string | null;
            phone: string;
            provider: string;
            reason?: string | null;
            recordNumber: string;
            status: string;
            version: number;
        };
        AgentQuestionOption: {
            label: string;
            value: string;
        };
        AgentQuestionView: {
            answer?: string | null;
            answeredAt?: string | null;
            createdAt: string;
            fieldPath?: string | null;
            id: string;
            inputKind: string;
            options: components["schemas"]["AgentQuestionOption"][];
            prompt: string;
            status: string;
            unit?: string | null;
        };
        AgentRejectInput: {
            clear?: boolean;
            replacement?: string | null;
        };
        AgentStatusView: {
            configured: boolean;
        };
        AgentStepView: {
            createdAt: string;
            errorCode?: string | null;
            position: number;
            recordId?: string | null;
            recordType?: string | null;
            status: string;
            tool: string;
        };
        AgentTaskDetailView: {
            attachments: components["schemas"]["AttachmentView"][];
            evidence: components["schemas"]["AgentEvidenceView"][];
            links: components["schemas"]["AgentLinkView"][];
            observations: components["schemas"]["ObservationView"][];
            questions: components["schemas"]["AgentQuestionView"][];
            steps: components["schemas"]["AgentStepView"][];
            task: components["schemas"]["AgentTaskView"];
        };
        AgentTaskView: {
            allowSubmit: boolean;
            costCdf: number;
            createdAt: string;
            credits: number;
            currentStep?: string | null;
            errorCode?: string | null;
            id: string;
            locale: string;
            model?: string | null;
            offerId?: string | null;
            ownerId: string;
            propertyId?: string | null;
            request: string;
            retryCount: number;
            status: string;
            stepCount: number;
            summary?: string | null;
            tokensUsed: number;
            updatedAt: string;
            version: number;
        };
        AgentUsageView: {
            balanceCdf: number;
            cdfPerCredit: number;
            credits: number;
            enabled: boolean;
            purchasedCdf: number;
            taskTokenLimit: number;
            tokensPerCredit: number;
        };
        AgreementInput: {
            bodyEn: string;
            bodyFr: string;
            titleEn: string;
            titleFr: string;
        };
        AgreementView: {
            agreementCode: string;
            bodyEn: string;
            bodyFr: string;
            id: string;
            publishedAt?: string | null;
            status: string;
            titleEn: string;
            titleFr: string;
            updatedAt: string;
            version: number;
        };
        AmendmentListItem: {
            checkIn: string;
            checkOut: string;
            createdAt: string;
            delta: string;
            expiresAt: string;
            id: string;
            nights: components["schemas"]["NightLine"][];
            recordNumber: string;
            respondedAt?: string | null;
            state: string;
            total: string;
        };
        AmendmentProposal: {
            checkIn: string;
            checkOut: string;
            delta: string;
            expiresAt: string;
            id: string;
            nights: components["schemas"]["NightLine"][];
            recordNumber: string;
            reservationId: string;
            state: string;
            total: string;
        };
        Amenity: {
            active: boolean;
            code: string;
            groupCode: string;
            icon: string;
            name: string;
            revision: number;
            sortOrder: number;
            updatedAt: string;
        };
        AmenityGroup: {
            active: boolean;
            amenityCount: number;
            code: string;
            name: string;
            revision: number;
            sortOrder: number;
            updatedAt: string;
        };
        AmenityWrite: {
            active?: boolean | null;
            groupCode: string;
            icon: string;
            nameEn: string;
            nameFr: string;
            sortOrder?: number | null;
        };
        AnalyticsBucket: {
            count: number;
            key: string;
        };
        AnalyticsDay: {
            contacts: number;
            day: string;
            impressions: number;
            inquiries: number;
            views: number;
        };
        AnalyticsOwner: {
            contacts: number;
            displayName: string;
            impressions: number;
            inquiries: number;
            ownerId: string;
            posts: number;
            views: number;
        };
        AnalyticsPost: {
            avgDwellSeconds: number;
            contacts: number;
            impressions: number;
            inquiries: number;
            offerId: string;
            offerKind: string;
            status: string;
            titleEn: string;
            titleFr: string;
            views: number;
            visitors: number;
        };
        AnalyticsProperty: {
            contacts: number;
            impressions: number;
            inquiries: number;
            nameEn: string;
            nameFr: string;
            posts: number;
            propertyId?: string | null;
            views: number;
        };
        AnalyticsSummary: {
            approvedReviews: number;
            averageRating?: number | null;
            cancelled: number;
            checkedIn: number;
            checkedOut: number;
            confirmed: number;
            currency: string;
            grossRevenue: string;
            noShow: number;
            reservations: number;
        };
        AnalyticsTip: {
            code: string;
            tone: string;
            value: number;
        };
        AnalyticsTotals: {
            avgDwellSeconds: number;
            avgPhotosSeen: number;
            avgScrollDepth: number;
            bounced: number;
            clicked: number;
            contacts: number;
            engaged: number;
            impressions: number;
            inquiries: number;
            returningVisitors: number;
            shares: number;
            views: number;
            visitors: number;
        };
        AnalyticsView: {
            current: components["schemas"]["AnalyticsTotals"];
            days: number;
            devices: components["schemas"]["AnalyticsBucket"][];
            from: string;
            hours: components["schemas"]["AnalyticsBucket"][];
            offerId?: string | null;
            ownerId?: string | null;
            owners: components["schemas"]["AnalyticsOwner"][];
            posts: components["schemas"]["AnalyticsPost"][];
            previous: components["schemas"]["AnalyticsTotals"];
            properties: components["schemas"]["AnalyticsProperty"][];
            propertyId?: string | null;
            series: components["schemas"]["AnalyticsDay"][];
            sources: components["schemas"]["AnalyticsBucket"][];
            timezone: string;
            tips: components["schemas"]["AnalyticsTip"][];
            to: string;
            weekdays: components["schemas"]["AnalyticsBucket"][];
        };
        AnswerItem: {
            answer?: string;
            questionId: string;
            values?: string[];
        };
        ApplicationFilter: {
            page: number | null;
            pageSize: number | null;
            search: string | null;
            status: string | null;
        };
        ApplicationInput: {
            displayName: string;
            kind: string;
        };
        ApplicationView: {
            applicantUserId: string;
            cityId: string;
            createdAt: string;
            decidedAt?: string | null;
            displayName: string;
            documents: components["schemas"]["OwnerDocumentView"][];
            id: string;
            kind: string;
            ownerId?: string | null;
            reasonCode?: string | null;
            recordNumber: string;
            status: string;
            submittedAt?: string | null;
        };
        AssignCaseInput: {
            assigneeUserId?: string | null;
            expectedVersion: number;
        };
        AssignStaff: {
            assigned: boolean;
        };
        AssignUnitInput: {
            physicalUnitId: string;
            reservationItemId: string;
        };
        AssignmentView: {
            createdAt: string;
            endDate: string;
            id: string;
            physicalUnitId: string;
            reason: string;
            releasedAt?: string | null;
            reservationItemId: string;
            startDate: string;
        };
        AttachDraftInput: {
            propertyId: string;
        };
        AttachPropertyMediaInput: {
            propertyMediaIds: string[];
        };
        AttachmentView: {
            attachedId?: string | null;
            attachedType?: string | null;
            fileName: string;
            id: string;
        };
        AvailabilityOptionView: {
            bookingMode: string;
            cancellation: components["schemas"]["CancellationView"];
            mealPlan: string;
            ratePlanId: string;
            remainingRooms?: number | null;
            total?: string | null;
            unitTypeId: string;
        };
        AvailabilityView: {
            checkIn: string;
            checkOut: string;
            currency: string;
            nights: number;
            options: components["schemas"]["AvailabilityOptionView"][];
            propertyId: string;
        };
        BalanceView: {
            balance: string;
            ownerId: string;
        };
        BlockView: {
            createdAt: string;
            endDate: string;
            id: string;
            origin: string;
            propertyId: string;
            reason: string;
            removedAt?: string | null;
            startDate: string;
            unitTypeId?: string | null;
            version: number;
        };
        BulkDecisionInput: {
            decision: string;
            guidance?: string | null;
            offers: components["schemas"]["BulkOfferTarget"][];
            reasonCode?: string | null;
        };
        BulkDecisionItem: {
            errorCode?: string | null;
            id: string;
            ok: boolean;
            status?: string | null;
            version?: number | null;
        };
        BulkDecisionResult: {
            failed: number;
            items: components["schemas"]["BulkDecisionItem"][];
            requested: number;
            succeeded: number;
        };
        BulkOfferTarget: {
            expectedVersion: number;
            id: string;
        };
        BulkRestrictionInput: {
            idempotencyKey?: string | null;
            operations: components["schemas"]["RestrictionOperation"][];
            propertyId: string;
        };
        BulkRestrictionResult: {
            affectedNights: number;
            applied: components["schemas"]["RestrictionView"][];
            removed: string[];
        };
        CalendarBlock: {
            endDate: string;
            id: string;
            physicalUnitId?: string | null;
            reason: string;
            startDate: string;
            unitTypeId?: string | null;
            version: number;
        };
        CalendarDay: {
            allocated: number;
            capacity: number;
            date: string;
            price?: string | null;
        };
        CalendarDayView: {
            available: boolean;
            date: string;
        };
        CalendarReservation: {
            adultCount: number;
            checkIn: string;
            checkOut: string;
            childCount: number;
            guestName?: string | null;
            id: string;
            pendingAmendment?: unknown;
            physicalUnitId?: string | null;
            recordNumber: string;
            state: string;
            total: string;
            unitTypeCoverUrl?: string | null;
            unitTypeId: string;
            version: number;
        };
        CalendarUnit: {
            days: components["schemas"]["CalendarDay"][];
            defaultNightlyCapacity: boolean;
            inventoryModel: string;
            inventoryVersion?: number | null;
            nameEn: string;
            nameFr: string;
            unitTypeCoverUrl?: string | null;
            unitTypeId: string;
        };
        CalendarView: {
            days: components["schemas"]["CalendarDayView"][];
            unitTypeId: string;
        };
        CancelPreview: {
            canCancel: boolean;
            deadline?: string | null;
            policyPenalty?: string | null;
            policyReason?: string | null;
            policyRefund?: string | null;
            refund: string;
            reservationId: string;
            state: string;
            total: string;
            version: number;
        };
        CancelStayInput: {
            expectedVersion: number;
            idempotencyKey?: string | null;
        };
        CancellationView: {
            class: string;
            freeUntilHours?: number | null;
            penaltyPercent?: number | null;
        };
        CancelledStayView: {
            cancelledAt: string;
            chargeDueAtProperty: string;
            currency: string;
            reason: string;
            refund: string;
            reservationId: string;
            state: string;
        };
        CaseAssignee: {
            email?: string | null;
            name?: string | null;
            userId: string;
        };
        CaseView: {
            caseType: string;
            closedAt?: string | null;
            createdAt: string;
            deadlineAt: string;
            id: string;
            operatorId: string;
            parties: Record<string, never>;
            reason: string;
            recordNumber: string;
            reservationId?: string | null;
            reservationRecordNumber?: string | null;
            resolution?: Record<string, never> | null;
            state: string;
            version: number;
        };
        CatalogView: {
            permissions: components["schemas"]["PermissionView"][];
            presets: components["schemas"]["PresetView"][];
        };
        CategoryInput: {
            active?: boolean | null;
            icon: string;
            nameEn: string;
            nameFr: string;
            sortOrder?: number | null;
        };
        CategoryView: {
            active: boolean;
            code: string;
            icon: string;
            nameEn: string;
            nameFr: string;
            revision: number;
            sortOrder: number;
            unitTypeCount: number;
            updatedAt: string;
        };
        ChallengeResponse: {
            difficulty: number;
            token: string;
        };
        ChatConversationView: {
            assignedStaffId?: string | null;
            createdAt: string;
            id: string;
            kind: string;
            lastAt: string;
            lastBody?: string | null;
            lastSide?: string | null;
            ownerId?: string | null;
            ownerLogoUrl?: string | null;
            ownerName?: string | null;
            recordNumber: string;
            status: string;
            subjectId?: string | null;
            subjectTitleEn?: string | null;
            subjectTitleFr?: string | null;
            subjectType?: string | null;
            unreadCount: number;
            userAvatarUrl?: string | null;
            userId?: string | null;
            userName?: string | null;
        };
        ChatMessageView: {
            body: string;
            createdAt: string;
            id: string;
            kind: string;
            senderAvatarUrl?: string | null;
            senderName?: string | null;
            senderSide: string;
        };
        CityFigures: components["schemas"]["DashboardFigures"] & {
            city: string;
        };
        CityView: {
            code: string;
            name: string;
            timezone: string;
        };
        ClaimCore: {
            caseId: string;
            caseState: string;
            checkIn?: string | null;
            checkOut?: string | null;
            claimAmount: string;
            deadlineAt: string;
            guestName?: string | null;
            openedAt: string;
            operatorId: string;
            operatorName: string;
            propertyNameEn?: string | null;
            propertyNameFr?: string | null;
            reason: string;
            recordNumber: string;
            reservationId?: string | null;
            reservationRecordNumber?: string | null;
            stayTotal?: string | null;
            version: number;
        };
        ClaimDecisionResult: {
            approvedAmount: string;
            caseId: string;
            decision: string;
            payoutState: string;
        };
        ClaimDetail: components["schemas"]["ClaimCore"] & {
            decision?: null | components["schemas"]["DecisionRow"];
            evidence: components["schemas"]["EvidenceRow"][];
            statements: components["schemas"]["StatementRow"][];
        };
        ClaimRow: {
            approvedAmount?: string | null;
            caseId: string;
            caseState: string;
            checkOut?: string | null;
            claimAmount: string;
            deadlineAt: string;
            decision?: string | null;
            guestName?: string | null;
            openedAt: string;
            operatorId: string;
            operatorName: string;
            payoutState?: string | null;
            propertyNameEn?: string | null;
            propertyNameFr?: string | null;
            recordNumber: string;
            reservationRecordNumber?: string | null;
        };
        ClaimSummary: {
            approved: string;
            claimed: string;
            paid: string;
            payoutPending: string;
            total: number;
            undecided: number;
        };
        CloseCaseInput: {
            expectedVersion: number;
            resolution: string;
        };
        CompletenessIssue: {
            key: string;
            section: string;
        };
        ContactChangeInput: {
            channel: string;
            contact: string;
            proof: string;
        };
        ContactOtpInput: {
            channel: string;
            contact: string;
            language?: string | null;
        };
        ConversationMessages: {
            conversation: components["schemas"]["ChatConversationView"];
            messages: components["schemas"]["Page_ChatMessageView"];
        };
        ConversationView: {
            lastAt: string;
            lastBody: string;
            propertyNameEn: string;
            propertyNameFr: string;
            recordNumber: string;
            reservationId: string;
            timezone: string;
            unreadCount: number;
        };
        Core: {
            approvalDeadlineAt?: string | null;
            bookingMode: string;
            cancellationChargeAmount?: string | null;
            cancellationReason?: string | null;
            cancelledAt?: string | null;
            city: string;
            commissionAmount: string;
            commissionHeld: string;
            commissionRateBps: number;
            commissionRefunded: string;
            commissionTaken: string;
            createdAt: string;
            id: string;
            operatorId: string;
            operatorName: string;
            operatorNetAmount: string;
            paymentRef?: string | null;
            propertyId: string;
            propertyNameEn: string;
            propertyNameFr: string;
            recordNumber: string;
            source: string;
            specialRequest?: string | null;
            state: string;
            totalAmount: string;
            updatedAt: string;
            version: number;
        };
        CoverView: {
            alt: string;
            contentPath: string;
            mediaId: string;
            url: string;
        };
        CreateBlockInput: {
            endDate: string;
            idempotencyKey?: string | null;
            propertyId: string;
            reason: string;
            startDate: string;
            unitTypeId: string;
        };
        CreateDraftInput: {
            form: Record<string, never>;
            ownerId: string;
        };
        CreateFeedTokenInput: {
            propertyId: string;
        };
        CreateInvitation: {
            email: string;
            permissions: string[];
        };
        CreateOfferInput: {
            addressLine?: string;
            amenities?: string[];
            areaSqm?: number | null;
            bathrooms?: number | null;
            bedrooms?: number | null;
            descriptionEn?: string;
            descriptionFr?: string;
            documentType?: string | null;
            houseRulesEn?: string;
            houseRulesFr?: string;
            latitude?: number | null;
            longitude?: number | null;
            neighborhood?: string;
            offerKind: string;
            petsPolicy?: string | null;
            plotAreaSqm?: number | null;
            price?: string;
            priceOnRequest?: boolean;
            propertyId?: string | null;
            propertyType?: string | null;
            rooms?: number | null;
            smokingPolicy?: string | null;
            titleEn?: string;
            titleFr?: string;
        };
        CreateOfferReportInput: {
            note?: string;
            reasonCode: string;
        };
        CreateOfferRevisionInput: {
            expectedOfferVersion?: number | null;
        };
        CreatePlanInput: {
            bookingMode?: string;
            cancellationPolicyVersionId: string;
            childNightlyAmount?: string;
            idempotencyKey?: string | null;
            mealPlan?: string;
            occupancyBasis: string;
            paymentPolicyVersionId: string;
            unitTypeId: string;
        };
        CreatePromotionInput: {
            capAmount?: string | null;
            discountPercent: string;
            endDate?: string | null;
            idempotencyKey?: string | null;
            minNights: number;
            priority: number;
            ratePlanId?: string | null;
            redemptionLimit?: number | null;
            startDate?: string | null;
        };
        CreatePropertyInput: {
            addressLine?: string;
            amenities?: string[];
            areaSqm?: number | null;
            availableFrom?: string | null;
            bathrooms?: number | null;
            bedrooms?: number | null;
            buildingCondition?: string | null;
            depositMonths?: number | null;
            descriptionEn?: string;
            descriptionFr?: string;
            distanceToMainRoadM?: number | null;
            documentType?: string | null;
            electricitySupply?: string | null;
            fencedPlot?: boolean | null;
            floorNumber?: number | null;
            furnishedState?: string | null;
            guestContactEmail?: string;
            guestContactPhone?: string;
            hasCamera?: boolean | null;
            hasFence?: boolean | null;
            hasGuard?: boolean | null;
            houseRulesEn?: string;
            houseRulesFr?: string;
            idempotencyKey?: string | null;
            latitude?: number | null;
            longitude?: number | null;
            minimumLeaseMonths?: number | null;
            nameEn: string;
            nameFr: string;
            neighborhood?: string;
            ownerId: string;
            parkingSpaces?: number | null;
            petsPolicy?: string | null;
            plotAreaSqm?: number | null;
            propertyType?: string | null;
            roadAccess?: string | null;
            rooms?: number | null;
            smokingPolicy?: string | null;
            timezone: string;
            totalFloors?: number | null;
            waterSupply?: string | null;
            yearBuilt?: number | null;
        };
        CreateRevision: {
            content?: null | components["schemas"]["ListingContent"];
        };
        CreateRuleInput: {
            adjustmentType: string;
            amount: string;
            endDate?: string | null;
            idempotencyKey?: string | null;
            priority: number;
            startDate?: string | null;
            weekdays: number[];
        };
        CreateSavedSearch: {
            alertConsent?: boolean;
            idempotencyKey?: string | null;
            parameters: unknown;
        };
        CreateSettlementInput: {
            ownerId: string;
            periodFrom: string;
            periodTo: string;
        };
        CreateSubscriptionPlanInput: {
            activeOfferLimit: number;
            code: string;
            nameEn: string;
            nameFr: string;
            periodDays: number;
            position?: number | null;
            priceCdf: number;
        };
        CreateTaskInput: {
            checklist?: string[];
            physicalUnitId?: string | null;
            priority?: string | null;
            propertyId: string;
            reservationItemId?: string | null;
            taskType: string;
        };
        CreateTransfer: {
            expiresInDays?: number | null;
            toUserId: string;
        };
        CreateUnitTypeInput: {
            accessibility?: string[];
            bathroomCount?: number;
            bedCount?: number;
            bedroomCount?: number;
            categoryCode: string;
            descriptionEn?: string;
            descriptionFr?: string;
            idempotencyKey?: string | null;
            inventoryModel: string;
            maxAdults: number;
            maxChildren?: number;
            nameEn: string;
            nameFr: string;
            sellableQuantity?: number;
            templateId?: string | null;
        };
        CreateWishlist: {
            idempotencyKey?: string | null;
            name: string;
            visibility?: string | null;
        };
        CreditDetail: {
            balance: string;
            enabled: boolean;
            low: boolean;
            lowThreshold: number;
            ownerId: string;
            rateBps: number;
        };
        CreditSummary: {
            accounts: number;
            commissionTaken30d: string;
            disabled: number;
            low: number;
            refunded30d: string;
            toppedUp30d: string;
            totalBalance: string;
        };
        CurrentRate: {
            configured: boolean;
            effectiveFrom?: string | null;
            ownerId: string;
            rateBps: number;
        };
        DashboardDay: {
            bookings: number;
            cancellations: number;
            date: string;
            revenue: string;
        };
        DashboardFigures: {
            bookings: number;
            cancellations: number;
            commissionCompleted: string;
            commissionTaken: string;
            commissionUpcoming: string;
            creditBalance: string;
            creditsToppedUp: string;
            disabledBusinesses: number;
            nightsAvailable: number;
            nightsSold: number;
            openCases: number;
            payoutsPaid: string;
            payoutsPending: string;
            pendingRequests: number;
            revenue: string;
        };
        DashboardSummary: {
            cities: components["schemas"]["CityFigures"][];
            from: string;
            series: components["schemas"]["DashboardDay"][];
            to: string;
            totals: components["schemas"]["DashboardFigures"];
        };
        DecideInput: {
            approvedAmount?: string | null;
            decision: string;
            expectedVersion: number;
            reasonCode: string;
        };
        DecidePlanPaymentInput: {
            decision: string;
            expectedVersion: number;
            reasonCode?: string | null;
        };
        DecideReportInput: {
            note?: string | null;
            status: string;
        };
        DecideReviewInput: {
            reasonCode?: string | null;
            status: string;
        };
        DecisionInput: {
            action: string;
            expectedVersion: number;
        };
        DecisionRow: {
            approvedAmount: string;
            decidedAt: string;
            decision: string;
            payoutRef?: string | null;
            payoutState: string;
            payoutUpdatedAt?: string | null;
            reasonCode: string;
        };
        DeleteAccountInput: {
            password: string;
        };
        DeletionView: {
            deletedAt: string;
            purgeAfter: string;
        };
        DestinationView: {
            city: string;
            propertyCount: number;
        };
        Detail: components["schemas"]["Core"] & {
            amendments: components["schemas"]["Page_Amendment"];
            cancellationDeadline?: string | null;
            cases: components["schemas"]["Page_Case"];
            guests: components["schemas"]["Page_Guest"];
            items: components["schemas"]["Page_Item"];
            paymentState: string;
            timeline: components["schemas"]["Page_Timeline"];
            unitType?: null | components["schemas"]["UnitType"];
        };
        DeviceOfferRef: {
            at: string;
            city: string;
            live: boolean;
            offerId: string;
            offerKind: string;
            titleEn: string;
            titleFr: string;
            viewCount?: number | null;
        };
        DeviceView: {
            created: boolean;
            deviceId: string;
            linked: boolean;
            platform: string;
            preferences: Record<string, never>;
        };
        DiscountView: {
            amount: string;
            promotionId: string;
        };
        DistanceStats: {
            maxKm: number;
            minKm: number;
        };
        DocumentReview: {
            reasonCode?: string | null;
            status: string;
        };
        DocumentTypeView: {
            code: string;
            nameEn: string;
            nameFr: string;
            sortOrder: number;
        };
        DocumentView: {
            bytes: number;
            createdAt: string;
            documentNumber?: string | null;
            entityId: string;
            entityType: string;
            fileName: string;
            id: string;
            kind: string;
            locale: string;
            pageCount: number;
            recordNumber: string;
            sha256Prefix: string;
        };
        DraftAttachedView: {
            attached: number;
        };
        DraftPhotoView: {
            fileName: string;
            id: string;
            sizeBytes: number;
            url?: string | null;
        };
        DraftRemovedView: {
            id: string;
        };
        DraftSummaryView: {
            coverUrl?: string | null;
            id: string;
            nameEn: string;
            nameFr: string;
            neighborhood: string;
            ownerId: string;
            ownerName: string;
            photoCount: number;
            progress: number;
            propertyType?: string | null;
            updatedAt: string;
        };
        EngagementEventInput: {
            eventType: string;
            value?: number | null;
        };
        EngagementRecorded: {
            recorded: number;
        };
        Envelope_AccountView: {
            data: {
                avatarUrl?: string | null;
                city: string;
                email?: string | null;
                emailVerified: boolean;
                firstName?: string | null;
                following: number;
                id: string;
                lastLoginAt?: string | null;
                lastName?: string | null;
                memberSince: string;
                phone?: string | null;
                phoneVerified: boolean;
                preferredLanguage: string;
                primaryOwners: string[];
                retentionMonths: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AdminCaseDetail: {
            data: {
                evidence: components["schemas"]["EvidenceView"][];
                item: components["schemas"]["AdminCaseItem"];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AdminCaseItem: {
            data: {
                assignedAt?: string | null;
                assignedToUserId?: string | null;
                caseType: string;
                claimAmount?: string | null;
                closedAt?: string | null;
                createdAt: string;
                deadlineAt: string;
                escalatedAt?: string | null;
                escalationReason?: string | null;
                id: string;
                isOverdue: boolean;
                operatorId: string;
                operatorName: string;
                parties: Record<string, never>;
                reason: string;
                recordNumber: string;
                reservationId?: string | null;
                reservationRecordNumber?: string | null;
                resolution?: Record<string, never> | null;
                state: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AdminEvidenceContent: {
            data: {
                contentBase64: string;
                fileName: string;
                mimeType: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AdminOfferDetail: {
            data: components["schemas"]["OfferOwnerView"] & {
                owner: components["schemas"]["AdminOfferOwnerView"];
                photos: components["schemas"]["OfferPhotoView"][];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AdminOffersSummary: {
            data: {
                byKind: components["schemas"]["AdminKindSummary"][];
                byStatus: components["schemas"]["AdminStatusCount"][];
                reportsOpen: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AdminPromotionView: {
            data: components["schemas"]["PromotionView"] & {
                fundedBy: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AdminPropertyDetail: {
            data: components["schemas"]["PropertyView"] & {
                ownerName: string;
                ownerStatus: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AdminRevisionView: {
            data: {
                live: components["schemas"]["ListingContent"];
                revision: components["schemas"]["RevisionView"];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AdminTaskItem: {
            data: {
                assigneeUserId?: string | null;
                checklist: string[];
                completedAt?: string | null;
                createdAt: string;
                id: string;
                operatorId: string;
                operatorName: string;
                priority: string;
                propertyId: string;
                propertyNameEn: string;
                propertyNameFr: string;
                recordNumber: string;
                reservationRecordNumber?: string | null;
                state: string;
                taskType: string;
                unitCode?: string | null;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AdminUserDetail: {
            data: {
                grantable: string[];
                overrides: components["schemas"]["AdminUserOverride"][];
                owners: components["schemas"]["AdminUserOwner"][];
                platformPermissions: string[];
                user: components["schemas"]["AdminUserSummary"];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AdminUserList: {
            data: {
                counts: components["schemas"]["AdminUserCounts"];
                items: components["schemas"]["AdminUserSummary"][];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AgentAdjustmentView: {
            data: {
                amountCdf: number;
                balanceCdf: number;
                cdfPerCredit: number;
                credits: number;
                ledgerId: string;
                ownerId: string;
                recordNumber: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AgentAdminPackView: {
            data: {
                active: boolean;
                credits: number;
                sortOrder: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AgentConsumptionSummaryView: {
            data: {
                cdfCharged: number;
                creditsConsumed: number;
                creditsGranted: number;
                creditsRemoved: number;
                creditsSold: number;
                days: components["schemas"]["AgentConsumptionDayView"][];
                failedTasks: number;
                tasks: number;
                tokens: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AgentCreditOffersView: {
            data: {
                cdfPerCredit: number;
                maxCredits: number;
                minCredits: number;
                packs: components["schemas"]["AgentCreditPackView"][];
                tokensPerCredit: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AgentEvidenceAckView: {
            data: {
                id: string;
                status: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AgentFieldAssistView: {
            data: {
                values: components["schemas"]["AgentFieldValue"][];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AgentForgottenView: {
            data: {
                id: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AgentOwnerTermsResult: {
            data: {
                assistantEnabled: boolean;
                effectiveCdfPerCredit: number;
                ownPriceCdf?: number | null;
                ownerId: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AgentPricingView: {
            data: {
                cdfPerCredit: number;
                cdfSource: string;
                tokensPerCredit: number;
                tokensSource: string;
                updatedAt?: string | null;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AgentPurchaseDecisionView: {
            data: {
                id: string;
                ledgerId?: string | null;
                status: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AgentPurchaseView: {
            data: {
                amountCdf: number;
                cdfPerCredit: number;
                createdAt: string;
                credits: number;
                decidedAt?: string | null;
                id: string;
                ownerId: string;
                ownerName: string;
                paymentRef?: string | null;
                phone: string;
                provider: string;
                reason?: string | null;
                recordNumber: string;
                status: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AgentStatusView: {
            data: {
                configured: boolean;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AgentTaskDetailView: {
            data: {
                attachments: components["schemas"]["AttachmentView"][];
                evidence: components["schemas"]["AgentEvidenceView"][];
                links: components["schemas"]["AgentLinkView"][];
                observations: components["schemas"]["ObservationView"][];
                questions: components["schemas"]["AgentQuestionView"][];
                steps: components["schemas"]["AgentStepView"][];
                task: components["schemas"]["AgentTaskView"];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AgentTaskView: {
            data: {
                allowSubmit: boolean;
                costCdf: number;
                createdAt: string;
                credits: number;
                currentStep?: string | null;
                errorCode?: string | null;
                id: string;
                locale: string;
                model?: string | null;
                offerId?: string | null;
                ownerId: string;
                propertyId?: string | null;
                request: string;
                retryCount: number;
                status: string;
                stepCount: number;
                summary?: string | null;
                tokensUsed: number;
                updatedAt: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AgentUsageView: {
            data: {
                balanceCdf: number;
                cdfPerCredit: number;
                credits: number;
                enabled: boolean;
                purchasedCdf: number;
                taskTokenLimit: number;
                tokensPerCredit: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AgreementView: {
            data: {
                agreementCode: string;
                bodyEn: string;
                bodyFr: string;
                id: string;
                publishedAt?: string | null;
                status: string;
                titleEn: string;
                titleFr: string;
                updatedAt: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AmendmentProposal: {
            data: {
                checkIn: string;
                checkOut: string;
                delta: string;
                expiresAt: string;
                id: string;
                nights: components["schemas"]["NightLine"][];
                recordNumber: string;
                reservationId: string;
                state: string;
                total: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AnalyticsSummary: {
            data: {
                approvedReviews: number;
                averageRating?: number | null;
                cancelled: number;
                checkedIn: number;
                checkedOut: number;
                confirmed: number;
                currency: string;
                grossRevenue: string;
                noShow: number;
                reservations: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AnalyticsView: {
            data: {
                current: components["schemas"]["AnalyticsTotals"];
                days: number;
                devices: components["schemas"]["AnalyticsBucket"][];
                from: string;
                hours: components["schemas"]["AnalyticsBucket"][];
                offerId?: string | null;
                ownerId?: string | null;
                owners: components["schemas"]["AnalyticsOwner"][];
                posts: components["schemas"]["AnalyticsPost"][];
                previous: components["schemas"]["AnalyticsTotals"];
                properties: components["schemas"]["AnalyticsProperty"][];
                propertyId?: string | null;
                series: components["schemas"]["AnalyticsDay"][];
                sources: components["schemas"]["AnalyticsBucket"][];
                timezone: string;
                tips: components["schemas"]["AnalyticsTip"][];
                to: string;
                weekdays: components["schemas"]["AnalyticsBucket"][];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_ApplicationView: {
            data: {
                applicantUserId: string;
                cityId: string;
                createdAt: string;
                decidedAt?: string | null;
                displayName: string;
                documents: components["schemas"]["OwnerDocumentView"][];
                id: string;
                kind: string;
                ownerId?: string | null;
                reasonCode?: string | null;
                recordNumber: string;
                status: string;
                submittedAt?: string | null;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AssignmentView: {
            data: {
                createdAt: string;
                endDate: string;
                id: string;
                physicalUnitId: string;
                reason: string;
                releasedAt?: string | null;
                reservationItemId: string;
                startDate: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_AvailabilityView: {
            data: {
                checkIn: string;
                checkOut: string;
                currency: string;
                nights: number;
                options: components["schemas"]["AvailabilityOptionView"][];
                propertyId: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_BalanceView: {
            data: {
                balance: string;
                ownerId: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_BlockView: {
            data: {
                createdAt: string;
                endDate: string;
                id: string;
                origin: string;
                propertyId: string;
                reason: string;
                removedAt?: string | null;
                startDate: string;
                unitTypeId?: string | null;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_BulkDecisionResult: {
            data: {
                failed: number;
                items: components["schemas"]["BulkDecisionItem"][];
                requested: number;
                succeeded: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_BulkRestrictionResult: {
            data: {
                affectedNights: number;
                applied: components["schemas"]["RestrictionView"][];
                removed: string[];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_CalendarView: {
            data: {
                days: components["schemas"]["CalendarDayView"][];
                unitTypeId: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_CancelPreview: {
            data: {
                canCancel: boolean;
                deadline?: string | null;
                policyPenalty?: string | null;
                policyReason?: string | null;
                policyRefund?: string | null;
                refund: string;
                reservationId: string;
                state: string;
                total: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_CancellationView: {
            data: {
                currency: string;
                deadline: string;
                evaluatedAt: string;
                penalty: string;
                reason: string;
                refund: string;
                reservationId: string;
                total: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_CancelledStayView: {
            data: {
                cancelledAt: string;
                chargeDueAtProperty: string;
                currency: string;
                reason: string;
                refund: string;
                reservationId: string;
                state: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_CaseView: {
            data: {
                caseType: string;
                closedAt?: string | null;
                createdAt: string;
                deadlineAt: string;
                id: string;
                operatorId: string;
                parties: Record<string, never>;
                reason: string;
                recordNumber: string;
                reservationId?: string | null;
                reservationRecordNumber?: string | null;
                resolution?: Record<string, never> | null;
                state: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_CatalogView: {
            data: {
                permissions: components["schemas"]["PermissionView"][];
                presets: components["schemas"]["PresetView"][];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_CategoryView: {
            data: {
                active: boolean;
                code: string;
                icon: string;
                nameEn: string;
                nameFr: string;
                revision: number;
                sortOrder: number;
                unitTypeCount: number;
                updatedAt: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_ChallengeResponse: {
            data: {
                difficulty: number;
                token: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_ChatConversationView: {
            data: {
                assignedStaffId?: string | null;
                createdAt: string;
                id: string;
                kind: string;
                lastAt: string;
                lastBody?: string | null;
                lastSide?: string | null;
                ownerId?: string | null;
                ownerLogoUrl?: string | null;
                ownerName?: string | null;
                recordNumber: string;
                status: string;
                subjectId?: string | null;
                subjectTitleEn?: string | null;
                subjectTitleFr?: string | null;
                subjectType?: string | null;
                unreadCount: number;
                userAvatarUrl?: string | null;
                userId?: string | null;
                userName?: string | null;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_ChatMessageView: {
            data: {
                body: string;
                createdAt: string;
                id: string;
                kind: string;
                senderAvatarUrl?: string | null;
                senderName?: string | null;
                senderSide: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_CityView: {
            data: {
                code: string;
                name: string;
                timezone: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_ClaimDecisionResult: {
            data: {
                approvedAmount: string;
                caseId: string;
                decision: string;
                payoutState: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_ClaimDetail: {
            data: components["schemas"]["ClaimCore"] & {
                decision?: null | components["schemas"]["DecisionRow"];
                evidence: components["schemas"]["EvidenceRow"][];
                statements: components["schemas"]["StatementRow"][];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_ClaimSummary: {
            data: {
                approved: string;
                claimed: string;
                paid: string;
                payoutPending: string;
                total: number;
                undecided: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_ConversationMessages: {
            data: {
                conversation: components["schemas"]["ChatConversationView"];
                messages: components["schemas"]["Page_ChatMessageView"];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_CreditDetail: {
            data: {
                balance: string;
                enabled: boolean;
                low: boolean;
                lowThreshold: number;
                ownerId: string;
                rateBps: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_CreditSummary: {
            data: {
                accounts: number;
                commissionTaken30d: string;
                disabled: number;
                low: number;
                refunded30d: string;
                toppedUp30d: string;
                totalBalance: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_CurrentRate: {
            data: {
                configured: boolean;
                effectiveFrom?: string | null;
                ownerId: string;
                rateBps: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_DashboardFigures: {
            data: {
                bookings: number;
                cancellations: number;
                commissionCompleted: string;
                commissionTaken: string;
                commissionUpcoming: string;
                creditBalance: string;
                creditsToppedUp: string;
                disabledBusinesses: number;
                nightsAvailable: number;
                nightsSold: number;
                openCases: number;
                payoutsPaid: string;
                payoutsPending: string;
                pendingRequests: number;
                revenue: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_DashboardSummary: {
            data: {
                cities: components["schemas"]["CityFigures"][];
                from: string;
                series: components["schemas"]["DashboardDay"][];
                to: string;
                totals: components["schemas"]["DashboardFigures"];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_DeletionView: {
            data: {
                deletedAt: string;
                purgeAfter: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Detail: {
            data: components["schemas"]["Core"] & {
                amendments: components["schemas"]["Page_Amendment"];
                cancellationDeadline?: string | null;
                cases: components["schemas"]["Page_Case"];
                guests: components["schemas"]["Page_Guest"];
                items: components["schemas"]["Page_Item"];
                paymentState: string;
                timeline: components["schemas"]["Page_Timeline"];
                unitType?: null | components["schemas"]["UnitType"];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_DeviceView: {
            data: {
                created: boolean;
                deviceId: string;
                linked: boolean;
                platform: string;
                preferences: Record<string, never>;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_DraftAttachedView: {
            data: {
                attached: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_DraftPhotoView: {
            data: {
                fileName: string;
                id: string;
                sizeBytes: number;
                url?: string | null;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_DraftRemovedView: {
            data: {
                id: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_EngagementRecorded: {
            data: {
                recorded: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_EvidenceContent: {
            data: {
                contentBase64: string;
                evidence: components["schemas"]["EvidenceView"];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_EvidenceView: {
            data: {
                addedByUserId: string;
                caseId: string;
                createdAt: string;
                fileName: string;
                id: string;
                mimeType: string;
                sizeBytes: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_FavoriteState: {
            data: {
                count: number;
                favorite: boolean;
                offerId: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_FeedTokenCreated: {
            data: {
                feedPath: string;
                tokenId: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_FeedTokenRevoked: {
            data: {
                revoked: boolean;
                tokenId: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_FollowState: {
            data: {
                followers: number;
                following: boolean;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_GuestItem: {
            data: {
                activeBookings: number;
                bookings: number;
                cancelledBookings: number;
                contactEmail?: string | null;
                contactPhone?: string | null;
                fullName?: string | null;
                lastBookingAt?: string | null;
                openCases: number;
                registeredAt?: string | null;
                status?: string | null;
                totalSpent: string;
                userId: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_ImageView: {
            data: {
                url?: string | null;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_InventoryCalendarView: {
            data: {
                blocks: components["schemas"]["CalendarBlock"][];
                from: string;
                page: number;
                pageSize: number;
                propertyId: string;
                reservations: components["schemas"]["CalendarReservation"][];
                restrictions: components["schemas"]["RestrictionView"][];
                timezone: string;
                to: string;
                totalUnits: number;
                units: components["schemas"]["CalendarUnit"][];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_InventoryDefaultsResult: {
            data: {
                enabled: boolean;
                unitTypeId: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_InvitationView: {
            data: {
                createdAt: string;
                email: string;
                expiresAt: string;
                id: string;
                ownerId: string;
                permissions: string[];
                status: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_LinkState: {
            data: {
                deviceId: string;
                linked: boolean;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_MarkedCount: {
            data: {
                updated: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_MediaContentView: {
            data: {
                alt: string;
                mediaId: string;
                mimeType: string;
                url: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_MemberView: {
            data: {
                email?: string | null;
                firstName?: string | null;
                isPrimary: boolean;
                lastName?: string | null;
                overrides: components["schemas"]["MemberOverride"][];
                permissions: string[];
                phone?: string | null;
                userId: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_MessageResponse: {
            data: {
                message: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_MessageView: {
            data: {
                body: string;
                createdAt: string;
                id: string;
                senderRole: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_MineSummary: {
            data: {
                balance: string;
                enabled: boolean;
                low: boolean;
                lowThreshold: number;
                rateBps: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_MyReservationsPage: {
            data: {
                counts: components["schemas"]["MyReservationCounts"];
                items: components["schemas"]["MyReservationView"][];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OfferActionView: {
            data: {
                id: string;
                status: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OfferContactCountView: {
            data: {
                contactCount: number;
                offerId: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OfferFacets: {
            data: {
                amenities: components["schemas"]["FacetAmenity"][];
                area: components["schemas"]["FacetRange"];
                bathrooms: components["schemas"]["FacetThreshold"][];
                bedrooms: components["schemas"]["FacetThreshold"][];
                condition: components["schemas"]["FacetOption"][];
                documentType: components["schemas"]["FacetOption"][];
                electricity: components["schemas"]["FacetOption"][];
                flags: components["schemas"]["FacetFlag"][];
                furnished: components["schemas"]["FacetOption"][];
                neighborhood: components["schemas"]["FacetOption"][];
                offerKind: components["schemas"]["FacetOption"][];
                parking: components["schemas"]["FacetThreshold"][];
                pets: components["schemas"]["FacetOption"][];
                plotArea: components["schemas"]["FacetRange"];
                postedWithin: components["schemas"]["FacetThreshold"][];
                price: components["schemas"]["FacetRange"];
                propertyType: components["schemas"]["FacetOption"][];
                roadAccess: components["schemas"]["FacetOption"][];
                rooms: components["schemas"]["FacetThreshold"][];
                smoking: components["schemas"]["FacetOption"][];
                total: number;
                water: components["schemas"]["FacetOption"][];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OfferKindView: {
            data: {
                active: boolean;
                code: string;
                icon: string;
                nameEn: string;
                nameFr: string;
                sortOrder: number;
                updatedAt: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OfferMediaRemoved: {
            data: {
                mediaId: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OfferMediaView: {
            data: {
                altEn: string;
                altFr: string;
                createdAt: string;
                fileName: string;
                id: string;
                isCover: boolean;
                mimeType: string;
                offerId: string;
                position: number;
                sizeBytes: number;
                status: string;
                url?: string | null;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OfferMessageView: {
            data: {
                body: string;
                createdAt: string;
                id: string;
                readAt?: string | null;
                senderRole: string;
                senderUserId: string;
                threadId: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OfferOwnerView: {
            data: {
                addressLine: string;
                amenities: string[];
                areaSqm?: number | null;
                bathrooms?: number | null;
                bedrooms?: number | null;
                city: string;
                conflictingOfferId?: string | null;
                conflictingOfferKind?: string | null;
                conflictingOfferStatus?: string | null;
                contactCount: number;
                coverPhotoUrl?: string | null;
                createdAt: string;
                descriptionEn: string;
                descriptionFr: string;
                documentType?: string | null;
                effectiveAreaSqm?: number | null;
                effectiveBathrooms?: number | null;
                effectiveBedrooms?: number | null;
                effectiveDocumentType?: string | null;
                effectivePlotAreaSqm?: number | null;
                effectiveRooms?: number | null;
                expiresAt?: string | null;
                houseRulesEn: string;
                houseRulesFr: string;
                id: string;
                latitude?: number | null;
                longitude?: number | null;
                moderationGuidance?: string | null;
                moderationReasonCode?: string | null;
                neighborhood: string;
                offerKind: string;
                ownerId: string;
                pausedAt?: string | null;
                pendingRevisionCreatedAt?: string | null;
                pendingRevisionId?: string | null;
                pendingRevisionVersion?: number | null;
                petsPolicy?: string | null;
                photoCount: number;
                plotAreaSqm?: number | null;
                price?: string | null;
                priceOnRequest: boolean;
                pricePeriod: string;
                propertyId?: string | null;
                propertyNameEn?: string | null;
                propertyNameFr?: string | null;
                propertyType?: string | null;
                publishedAt?: string | null;
                recordNumber: string;
                reminderSentAt?: string | null;
                removedAt?: string | null;
                rooms?: number | null;
                smokingPolicy?: string | null;
                standalone: boolean;
                status: string;
                titleEn: string;
                titleFr: string;
                updatedAt: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OfferReadiness: {
            data: {
                blocker?: string | null;
                blockingOfferId?: string | null;
                blockingOfferKind?: string | null;
                blockingOfferStatus?: string | null;
                missing: string[];
                ready: boolean;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OfferReportCreated: {
            data: {
                id: string;
                status: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OfferReportDecision: {
            data: {
                id: string;
                status: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OfferRevisionPhotoView: {
            data: {
                altEn: string;
                altFr: string;
                fileName: string;
                id: string;
                isCover: boolean;
                liveMediaId?: string | null;
                mimeType: string;
                position: number;
                sizeBytes: number;
                sourcePropertyMediaId?: string | null;
                status: string;
                url?: string | null;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OfferRevisionView: {
            data: {
                addressLine: string;
                amenities: string[];
                areaSqm?: number | null;
                bathrooms?: number | null;
                bedrooms?: number | null;
                createdAt: string;
                decidedAt?: string | null;
                decidedByUserId?: string | null;
                decisionGuidance?: string | null;
                decisionReasonCode?: string | null;
                descriptionEn: string;
                descriptionFr: string;
                documentType?: string | null;
                houseRulesEn: string;
                houseRulesFr: string;
                id: string;
                latitude?: number | null;
                longitude?: number | null;
                neighborhood: string;
                offerId: string;
                offerKind: string;
                petsPolicy?: string | null;
                photos: components["schemas"]["OfferRevisionPhotoView"][];
                plotAreaSqm?: number | null;
                price?: string | null;
                priceOnRequest: boolean;
                pricePeriod: string;
                propertyId?: string | null;
                propertyType?: string | null;
                proposedByUserId: string;
                recordNumber: string;
                rooms?: number | null;
                smokingPolicy?: string | null;
                status: string;
                submittedAt?: string | null;
                titleEn: string;
                titleFr: string;
                updatedAt: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OfferSuggestions: {
            data: {
                neighborhoods: components["schemas"]["SuggestNeighborhood"][];
                offers: components["schemas"]["SuggestOffer"][];
                propertyTypes: components["schemas"]["SuggestType"][];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OfferThreadMessages: {
            data: {
                messages: components["schemas"]["Page_OfferMessageView"];
                thread: components["schemas"]["OfferThreadView"];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OfferThreadView: {
            data: {
                buyerName: string;
                buyerUserId: string;
                createdAt: string;
                id: string;
                lastMessageAt: string;
                messageCount: number;
                offerId: string;
                ownerId: string;
                unreadCount: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OfferWhatsappView: {
            data: {
                whatsappNumber: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OperationNotice: {
            data: {
                message: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OperatorReservationCounts: {
            data: {
                cancelled: number;
                checkedIn: number;
                checkedOut: number;
                confirmed: number;
                declined: number;
                expired: number;
                noShow: number;
                pendingPayment: number;
                requested: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OperatorReservationView: {
            data: {
                adultCount: number;
                allowedActions: string[];
                approvalDeadlineAt?: string | null;
                assignedUnitCode?: string | null;
                assignmentId?: string | null;
                assignmentStart?: string | null;
                checkIn: string;
                checkOut: string;
                childCount: number;
                commissionAmount: string;
                commissionRateBps: number;
                createdAt: string;
                currency: string;
                guest?: null | components["schemas"]["GuestView"];
                id: string;
                itemId: string;
                netAmount: string;
                nights: components["schemas"]["NightLine"][];
                propertyId: string;
                propertyName: string;
                recordNumber: string;
                specialRequest?: string | null;
                specialRequestState: string;
                state: string;
                total: string;
                unitType?: Record<string, never> | null;
                unitTypeCoverUrl?: string | null;
                unitTypeId: string;
                unitTypeName: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Option_PayoutAccountView: {
            data: null | {
                accountName: string;
                accountNumber: string;
                branch?: string | null;
                method: string;
                ownerId: string;
                provider?: string | null;
                updatedAt: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OtpChannelResponse: {
            data: {
                channel: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OwnerAgreementView: {
            data: {
                accepted: boolean;
                acceptedAt?: string | null;
                current?: null | components["schemas"]["AgreementView"];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OwnerContact: {
            data: {
                guestContactEmail: string;
                guestContactPhone: string;
                ownerId: string;
                whatsappNumber?: string | null;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OwnerDocumentView: {
            data: {
                createdAt: string;
                fileName: string;
                id: string;
                kind: string;
                mimeType: string;
                reasonCode?: string | null;
                sizeBytes: number;
                status: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OwnerOverride: {
            data: {
                effect: components["schemas"]["OverrideEffect"];
                id: string;
                ownerId: string;
                permission: string;
                userId: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OwnerReferenceView: {
            data: {
                approveReasons: string[];
                documentKinds: string[];
                documentRejectReasons: string[];
                kinds: string[];
                reinstateReasons: string[];
                rejectReasons: string[];
                suspendReasons: string[];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_OwnerStatusView: {
            data: {
                ownerId: string;
                status: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_AccountRow: {
            data: {
                items: {
                    balance: string;
                    enabled: boolean;
                    lastTopUpAt?: string | null;
                    low: boolean;
                    ownerId: string;
                    ownerName: string;
                    rateBps: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_ActivityView: {
            data: {
                items: {
                    action: string;
                    byYou: boolean;
                    createdAt: string;
                    id: string;
                    reason?: string | null;
                    resourceId: string;
                    resourceType: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_AdminApplicationView: {
            data: {
                items: {
                    applicantEmail?: string | null;
                    applicantName?: string | null;
                    applicantUserId: string;
                    cityId: string;
                    createdAt: string;
                    decidedAt?: string | null;
                    displayName: string;
                    id: string;
                    kind: string;
                    ownerId?: string | null;
                    reasonCode?: string | null;
                    recordNumber: string;
                    status: string;
                    submittedAt?: string | null;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_AdminCaseItem: {
            data: {
                items: {
                    assignedAt?: string | null;
                    assignedToUserId?: string | null;
                    caseType: string;
                    claimAmount?: string | null;
                    closedAt?: string | null;
                    createdAt: string;
                    deadlineAt: string;
                    escalatedAt?: string | null;
                    escalationReason?: string | null;
                    id: string;
                    isOverdue: boolean;
                    operatorId: string;
                    operatorName: string;
                    parties: Record<string, never>;
                    reason: string;
                    recordNumber: string;
                    reservationId?: string | null;
                    reservationRecordNumber?: string | null;
                    resolution?: Record<string, never> | null;
                    state: string;
                    version: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_AdminLedgerRow: {
            data: {
                items: {
                    amount: string;
                    balanceAfter: string;
                    createdAt: string;
                    createdByUserId?: string | null;
                    entryType: string;
                    id: string;
                    note?: string | null;
                    paymentRef?: string | null;
                    reasonCode?: string | null;
                    recordNumber: string;
                    reservationId?: string | null;
                    reservationReference?: string | null;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_AdminOfferItem: {
            data: {
                items: {
                    city: string;
                    coverPhotoUrl?: string | null;
                    createdAt: string;
                    expiresAt?: string | null;
                    id: string;
                    moderationReasonCode?: string | null;
                    neighborhood: string;
                    offerKind: string;
                    openReports: number;
                    ownerId: string;
                    ownerName: string;
                    ownerStatus: string;
                    pendingRevisionCreatedAt?: string | null;
                    pendingRevisionId?: string | null;
                    pendingRevisionVersion?: number | null;
                    photoCount: number;
                    price?: string | null;
                    priceOnRequest: boolean;
                    pricePeriod: string;
                    propertyId?: string | null;
                    propertyNameEn: string;
                    propertyNameFr: string;
                    propertyType?: string | null;
                    publishedAt?: string | null;
                    recordNumber: string;
                    status: string;
                    titleEn: string;
                    titleFr: string;
                    updatedAt: string;
                    version: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_AdminOwnerView: {
            data: {
                items: {
                    cityId: string;
                    createdAt: string;
                    displayName: string;
                    guestContactEmail: string;
                    guestContactPhone: string;
                    id: string;
                    kind: string;
                    memberCount: number;
                    propertyCount: number;
                    recordNumber: string;
                    status: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_AdminPromotionView: {
            data: {
                items: (components["schemas"]["PromotionView"] & {
                    fundedBy: string;
                })[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_AdminPropertyItem: {
            data: {
                items: (components["schemas"]["PropertyFacts"] & {
                    addressLine: string;
                    city: string;
                    id: string;
                    nameEn: string;
                    nameFr: string;
                    neighborhood: string;
                    openRevisions: number;
                    ownerId: string;
                    ownerName: string;
                    ownerStatus: string;
                    publishedRevision: number;
                    recordNumber: string;
                    status: string;
                    updatedAt: string;
                    version: number;
                })[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_AdminReportItem: {
            data: {
                items: {
                    createdAt: string;
                    id: string;
                    note: string;
                    offerCoverUrl?: string | null;
                    offerId: string;
                    offerStatus: string;
                    offerTitleEn: string;
                    offerTitleFr: string;
                    ownerId: string;
                    ownerName: string;
                    reasonCode: string;
                    reporterName: string;
                    reporterUserId: string;
                    resolutionNote: string;
                    resolvedAt?: string | null;
                    resolvedBy?: string | null;
                    status: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_AdminReviewItem: {
            data: {
                items: {
                    city: string;
                    comment?: string | null;
                    createdAt: string;
                    guestName?: string | null;
                    id: string;
                    moderatedAt?: string | null;
                    operatorName: string;
                    operatorRepliedAt?: string | null;
                    operatorReply?: string | null;
                    propertyId: string;
                    propertyNameEn: string;
                    propertyNameFr: string;
                    rating: number;
                    reservationReference: string;
                    status: string;
                    unitTypeCoverUrl?: string | null;
                    unitTypeId?: string | null;
                    unitTypeNameEn?: string | null;
                    unitTypeNameFr?: string | null;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_AdminTaskItem: {
            data: {
                items: {
                    assigneeUserId?: string | null;
                    checklist: string[];
                    completedAt?: string | null;
                    createdAt: string;
                    id: string;
                    operatorId: string;
                    operatorName: string;
                    priority: string;
                    propertyId: string;
                    propertyNameEn: string;
                    propertyNameFr: string;
                    recordNumber: string;
                    reservationRecordNumber?: string | null;
                    state: string;
                    taskType: string;
                    unitCode?: string | null;
                    version: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_AgentConsumptionOwnerView: {
            data: {
                items: {
                    assistantEnabled: boolean;
                    balanceCdf: number;
                    cdfPerCredit: number;
                    cdfSpentMonth: number;
                    creditsBought: number;
                    creditsSpentMonth: number;
                    lastActivityAt?: string | null;
                    ownerId: string;
                    ownerName: string;
                    tasksMonth: number;
                    tokensMonth: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_AgentConsumptionTaskView: {
            data: {
                items: {
                    costCdf: number;
                    createdAt: string;
                    credits: number;
                    errorCode?: string | null;
                    id: string;
                    inputTokens: number;
                    model?: string | null;
                    outputTokens: number;
                    status: string;
                    stepCount: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_AgentLedgerRowView: {
            data: {
                items: {
                    amountCdf: number;
                    createdAt: string;
                    credits?: number | null;
                    id: string;
                    note?: string | null;
                    reason: string;
                    recordNumber: string;
                    taskId?: string | null;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_AgentOwnerTermsView: {
            data: {
                items: {
                    assistantEnabled: boolean;
                    balanceCdf: number;
                    ownPriceCdf?: number | null;
                    ownerId: string;
                    ownerName: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_AgentPurchaseView: {
            data: {
                items: {
                    amountCdf: number;
                    cdfPerCredit: number;
                    createdAt: string;
                    credits: number;
                    decidedAt?: string | null;
                    id: string;
                    ownerId: string;
                    ownerName: string;
                    paymentRef?: string | null;
                    phone: string;
                    provider: string;
                    reason?: string | null;
                    recordNumber: string;
                    status: string;
                    version: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_AgentTaskView: {
            data: {
                items: {
                    allowSubmit: boolean;
                    costCdf: number;
                    createdAt: string;
                    credits: number;
                    currentStep?: string | null;
                    errorCode?: string | null;
                    id: string;
                    locale: string;
                    model?: string | null;
                    offerId?: string | null;
                    ownerId: string;
                    propertyId?: string | null;
                    request: string;
                    retryCount: number;
                    status: string;
                    stepCount: number;
                    summary?: string | null;
                    tokensUsed: number;
                    updatedAt: string;
                    version: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_AgreementView: {
            data: {
                items: {
                    agreementCode: string;
                    bodyEn: string;
                    bodyFr: string;
                    id: string;
                    publishedAt?: string | null;
                    status: string;
                    titleEn: string;
                    titleFr: string;
                    updatedAt: string;
                    version: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_AmendmentListItem: {
            data: {
                items: {
                    checkIn: string;
                    checkOut: string;
                    createdAt: string;
                    delta: string;
                    expiresAt: string;
                    id: string;
                    nights: components["schemas"]["NightLine"][];
                    recordNumber: string;
                    respondedAt?: string | null;
                    state: string;
                    total: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_Amenity: {
            data: {
                items: {
                    active: boolean;
                    code: string;
                    groupCode: string;
                    icon: string;
                    name: string;
                    revision: number;
                    sortOrder: number;
                    updatedAt: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_AmenityGroup: {
            data: {
                items: {
                    active: boolean;
                    amenityCount: number;
                    code: string;
                    name: string;
                    revision: number;
                    sortOrder: number;
                    updatedAt: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_ApplicationView: {
            data: {
                items: {
                    applicantUserId: string;
                    cityId: string;
                    createdAt: string;
                    decidedAt?: string | null;
                    displayName: string;
                    documents: components["schemas"]["OwnerDocumentView"][];
                    id: string;
                    kind: string;
                    ownerId?: string | null;
                    reasonCode?: string | null;
                    recordNumber: string;
                    status: string;
                    submittedAt?: string | null;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_BlockView: {
            data: {
                items: {
                    createdAt: string;
                    endDate: string;
                    id: string;
                    origin: string;
                    propertyId: string;
                    reason: string;
                    removedAt?: string | null;
                    startDate: string;
                    unitTypeId?: string | null;
                    version: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_CaseAssignee: {
            data: {
                items: {
                    email?: string | null;
                    name?: string | null;
                    userId: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_CaseView: {
            data: {
                items: {
                    caseType: string;
                    closedAt?: string | null;
                    createdAt: string;
                    deadlineAt: string;
                    id: string;
                    operatorId: string;
                    parties: Record<string, never>;
                    reason: string;
                    recordNumber: string;
                    reservationId?: string | null;
                    reservationRecordNumber?: string | null;
                    resolution?: Record<string, never> | null;
                    state: string;
                    version: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_CategoryView: {
            data: {
                items: {
                    active: boolean;
                    code: string;
                    icon: string;
                    nameEn: string;
                    nameFr: string;
                    revision: number;
                    sortOrder: number;
                    unitTypeCount: number;
                    updatedAt: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_ChatConversationView: {
            data: {
                items: {
                    assignedStaffId?: string | null;
                    createdAt: string;
                    id: string;
                    kind: string;
                    lastAt: string;
                    lastBody?: string | null;
                    lastSide?: string | null;
                    ownerId?: string | null;
                    ownerLogoUrl?: string | null;
                    ownerName?: string | null;
                    recordNumber: string;
                    status: string;
                    subjectId?: string | null;
                    subjectTitleEn?: string | null;
                    subjectTitleFr?: string | null;
                    subjectType?: string | null;
                    unreadCount: number;
                    userAvatarUrl?: string | null;
                    userId?: string | null;
                    userName?: string | null;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_ClaimRow: {
            data: {
                items: {
                    approvedAmount?: string | null;
                    caseId: string;
                    caseState: string;
                    checkOut?: string | null;
                    claimAmount: string;
                    deadlineAt: string;
                    decision?: string | null;
                    guestName?: string | null;
                    openedAt: string;
                    operatorId: string;
                    operatorName: string;
                    payoutState?: string | null;
                    propertyNameEn?: string | null;
                    propertyNameFr?: string | null;
                    recordNumber: string;
                    reservationRecordNumber?: string | null;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_ConversationView: {
            data: {
                items: {
                    lastAt: string;
                    lastBody: string;
                    propertyNameEn: string;
                    propertyNameFr: string;
                    recordNumber: string;
                    reservationId: string;
                    timezone: string;
                    unreadCount: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_DeviceOfferRef: {
            data: {
                items: {
                    at: string;
                    city: string;
                    live: boolean;
                    offerId: string;
                    offerKind: string;
                    titleEn: string;
                    titleFr: string;
                    viewCount?: number | null;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_DocumentView: {
            data: {
                items: {
                    bytes: number;
                    createdAt: string;
                    documentNumber?: string | null;
                    entityId: string;
                    entityType: string;
                    fileName: string;
                    id: string;
                    kind: string;
                    locale: string;
                    pageCount: number;
                    recordNumber: string;
                    sha256Prefix: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_DraftSummaryView: {
            data: {
                items: {
                    coverUrl?: string | null;
                    id: string;
                    nameEn: string;
                    nameFr: string;
                    neighborhood: string;
                    ownerId: string;
                    ownerName: string;
                    photoCount: number;
                    progress: number;
                    propertyType?: string | null;
                    updatedAt: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_FeedTokenView: {
            data: {
                items: {
                    createdAt: string;
                    id: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_GuestBooking: {
            data: {
                items: {
                    checkIn?: string | null;
                    checkOut?: string | null;
                    city: string;
                    createdAt: string;
                    id: string;
                    nights?: number | null;
                    operatorName: string;
                    propertyNameEn: string;
                    propertyNameFr: string;
                    recordNumber: string;
                    state: string;
                    totalAmount: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_GuestItem: {
            data: {
                items: {
                    activeBookings: number;
                    bookings: number;
                    cancelledBookings: number;
                    contactEmail?: string | null;
                    contactPhone?: string | null;
                    fullName?: string | null;
                    lastBookingAt?: string | null;
                    openCases: number;
                    registeredAt?: string | null;
                    status?: string | null;
                    totalSpent: string;
                    userId: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_InvitationView: {
            data: {
                items: {
                    createdAt: string;
                    email: string;
                    expiresAt: string;
                    id: string;
                    ownerId: string;
                    permissions: string[];
                    status: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_MemberView: {
            data: {
                items: {
                    email?: string | null;
                    firstName?: string | null;
                    isPrimary: boolean;
                    lastName?: string | null;
                    overrides: components["schemas"]["MemberOverride"][];
                    permissions: string[];
                    phone?: string | null;
                    userId: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_MessageView: {
            data: {
                items: {
                    body: string;
                    createdAt: string;
                    id: string;
                    senderRole: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_MineLedgerRow: {
            data: {
                items: {
                    amount: string;
                    balanceAfter: string;
                    createdAt: string;
                    entryType: string;
                    id: string;
                    note?: string | null;
                    paymentRef?: string | null;
                    reasonCode?: string | null;
                    recordNumber: string;
                    reservationId?: string | null;
                    reservationReference?: string | null;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_MyInvitationView: {
            data: {
                items: {
                    expiresAt: string;
                    id: string;
                    ownerId: string;
                    ownerName: string;
                    permissions: string[];
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_NotificationView: {
            data: {
                items: {
                    audience?: string | null;
                    body: string;
                    category?: string | null;
                    createdAt: string;
                    deepLink?: string | null;
                    entityId?: string | null;
                    entityType?: string | null;
                    eventKey?: string | null;
                    id: string;
                    params?: unknown;
                    priority: string;
                    read: boolean;
                    readAt?: string | null;
                    seenAt?: string | null;
                    title: string;
                    type: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_OfferKindView: {
            data: {
                items: {
                    active: boolean;
                    code: string;
                    icon: string;
                    nameEn: string;
                    nameFr: string;
                    sortOrder: number;
                    updatedAt: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_OfferMediaView: {
            data: {
                items: {
                    altEn: string;
                    altFr: string;
                    createdAt: string;
                    fileName: string;
                    id: string;
                    isCover: boolean;
                    mimeType: string;
                    offerId: string;
                    position: number;
                    sizeBytes: number;
                    status: string;
                    url?: string | null;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_OfferOwnerView: {
            data: {
                items: {
                    addressLine: string;
                    amenities: string[];
                    areaSqm?: number | null;
                    bathrooms?: number | null;
                    bedrooms?: number | null;
                    city: string;
                    conflictingOfferId?: string | null;
                    conflictingOfferKind?: string | null;
                    conflictingOfferStatus?: string | null;
                    contactCount: number;
                    coverPhotoUrl?: string | null;
                    createdAt: string;
                    descriptionEn: string;
                    descriptionFr: string;
                    documentType?: string | null;
                    effectiveAreaSqm?: number | null;
                    effectiveBathrooms?: number | null;
                    effectiveBedrooms?: number | null;
                    effectiveDocumentType?: string | null;
                    effectivePlotAreaSqm?: number | null;
                    effectiveRooms?: number | null;
                    expiresAt?: string | null;
                    houseRulesEn: string;
                    houseRulesFr: string;
                    id: string;
                    latitude?: number | null;
                    longitude?: number | null;
                    moderationGuidance?: string | null;
                    moderationReasonCode?: string | null;
                    neighborhood: string;
                    offerKind: string;
                    ownerId: string;
                    pausedAt?: string | null;
                    pendingRevisionCreatedAt?: string | null;
                    pendingRevisionId?: string | null;
                    pendingRevisionVersion?: number | null;
                    petsPolicy?: string | null;
                    photoCount: number;
                    plotAreaSqm?: number | null;
                    price?: string | null;
                    priceOnRequest: boolean;
                    pricePeriod: string;
                    propertyId?: string | null;
                    propertyNameEn?: string | null;
                    propertyNameFr?: string | null;
                    propertyType?: string | null;
                    publishedAt?: string | null;
                    recordNumber: string;
                    reminderSentAt?: string | null;
                    removedAt?: string | null;
                    rooms?: number | null;
                    smokingPolicy?: string | null;
                    standalone: boolean;
                    status: string;
                    titleEn: string;
                    titleFr: string;
                    updatedAt: string;
                    version: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_OfferRevisionSummaryView: {
            data: {
                items: {
                    createdAt: string;
                    decidedAt?: string | null;
                    decidedByUserId?: string | null;
                    decisionGuidance?: string | null;
                    decisionReasonCode?: string | null;
                    id: string;
                    offerId: string;
                    photoCount: number;
                    price?: string | null;
                    priceOnRequest: boolean;
                    pricePeriod: string;
                    proposedByUserId: string;
                    recordNumber: string;
                    status: string;
                    submittedAt?: string | null;
                    titleEn: string;
                    titleFr: string;
                    updatedAt: string;
                    version: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_OfferThreadView: {
            data: {
                items: {
                    buyerName: string;
                    buyerUserId: string;
                    createdAt: string;
                    id: string;
                    lastMessageAt: string;
                    messageCount: number;
                    offerId: string;
                    ownerId: string;
                    unreadCount: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_OperatorReservationView: {
            data: {
                items: {
                    adultCount: number;
                    allowedActions: string[];
                    approvalDeadlineAt?: string | null;
                    assignedUnitCode?: string | null;
                    assignmentId?: string | null;
                    assignmentStart?: string | null;
                    checkIn: string;
                    checkOut: string;
                    childCount: number;
                    commissionAmount: string;
                    commissionRateBps: number;
                    createdAt: string;
                    currency: string;
                    guest?: null | components["schemas"]["GuestView"];
                    id: string;
                    itemId: string;
                    netAmount: string;
                    nights: components["schemas"]["NightLine"][];
                    propertyId: string;
                    propertyName: string;
                    recordNumber: string;
                    specialRequest?: string | null;
                    specialRequestState: string;
                    state: string;
                    total: string;
                    unitType?: Record<string, never> | null;
                    unitTypeCoverUrl?: string | null;
                    unitTypeId: string;
                    unitTypeName: string;
                    version: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_OwnerFigures: {
            data: {
                items: (components["schemas"]["DashboardFigures"] & {
                    city: string;
                    ownerId: string;
                    ownerName: string;
                })[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_OwnerMembership: {
            data: {
                items: {
                    displayName: string;
                    isPrimary: boolean;
                    ownerId: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_OwnerReviewView: {
            data: {
                items: (components["schemas"]["ReviewView"] & {
                    guestName?: string | null;
                })[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_PlanPaymentView: {
            data: {
                items: {
                    amountCdf: number;
                    createdAt: string;
                    decidedAt?: string | null;
                    id: string;
                    note?: string | null;
                    ownerId: string;
                    ownerName: string;
                    paymentRef?: string | null;
                    planCode: string;
                    planId: string;
                    planNameEn: string;
                    planNameFr: string;
                    reasonCode?: string | null;
                    recordNumber: string;
                    status: string;
                    version: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_PlanView: {
            data: {
                items: {
                    bookingMode: string;
                    cancellationPolicyVersionId: string;
                    childNightlyAmount: string;
                    id: string;
                    mealPlan: string;
                    occupancyBasis: string;
                    paymentPolicyVersionId: string;
                    status: string;
                    unitTypeId: string;
                    version: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_PromotionView: {
            data: {
                items: {
                    capAmount?: string | null;
                    discountPercent: string;
                    endDate?: string | null;
                    id: string;
                    minNights: number;
                    priority: number;
                    ratePlanId?: string | null;
                    redeemed: number;
                    redemptionLimit?: number | null;
                    startDate?: string | null;
                    status: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_PropertyTypePublicView: {
            data: {
                items: {
                    code: string;
                    fields: string[];
                    icon: string;
                    nameEn: string;
                    nameFr: string;
                    offerKinds: string[];
                    requiredFields: string[];
                    sortOrder: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_PropertyTypeView: {
            data: {
                items: {
                    active: boolean;
                    code: string;
                    fields: string[];
                    icon: string;
                    nameEn: string;
                    nameFr: string;
                    offerKinds: string[];
                    propertyCount: number;
                    requiredFields: string[];
                    sortOrder: number;
                    updatedAt: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_PropertyView: {
            data: {
                items: {
                    addressLine: string;
                    amenities: unknown;
                    areaSqm?: number | null;
                    availableFrom?: string | null;
                    bathrooms?: number | null;
                    bedrooms?: number | null;
                    buildingCondition?: string | null;
                    checkInFrom?: string | null;
                    checkInUntil?: string | null;
                    checkOutBy?: string | null;
                    city: string;
                    completeness: components["schemas"]["PropertyCompleteness"];
                    coverMediaId?: string | null;
                    coverMediaMime?: string | null;
                    coverMediaVersion?: number | null;
                    createdAt: string;
                    depositMonths?: number | null;
                    descriptionEn: string;
                    descriptionFr: string;
                    distanceToMainRoadM?: number | null;
                    documentType?: string | null;
                    effectiveGuestContactEmail: string;
                    effectiveGuestContactPhone: string;
                    electricitySupply?: string | null;
                    fencedPlot?: boolean | null;
                    floorNumber?: number | null;
                    fromAmount?: string | null;
                    furnishedState?: string | null;
                    guestContactEmail: string;
                    guestContactPhone: string;
                    hasCamera?: boolean | null;
                    hasFence?: boolean | null;
                    hasGuard?: boolean | null;
                    houseRulesEn: string;
                    houseRulesFr: string;
                    id: string;
                    latitude?: number | null;
                    longitude?: number | null;
                    minimumLeaseMonths?: number | null;
                    nameEn: string;
                    nameFr: string;
                    neighborhood: string;
                    openReservations: number;
                    ownerId: string;
                    parkingSpaces?: number | null;
                    pendingRequests: number;
                    petsPolicy?: string | null;
                    photoCount: number;
                    plotAreaSqm?: number | null;
                    propertyType?: string | null;
                    publishedRevision: number;
                    recordNumber: string;
                    roadAccess?: string | null;
                    rooms?: number | null;
                    smokingPolicy?: string | null;
                    status: string;
                    timezone: string;
                    totalFloors?: number | null;
                    unitCount: number;
                    unitTypeCount: number;
                    updatedAt: string;
                    verificationStatus: string;
                    version: number;
                    waterSupply?: string | null;
                    yearBuilt?: number | null;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_PublicOfferItem: {
            data: {
                items: {
                    amenities: components["schemas"]["PublicAmenityView"][];
                    areaSqm?: number | null;
                    availableFrom?: string | null;
                    bedrooms?: number | null;
                    city: string;
                    coverPhotoUrl?: string | null;
                    descriptionEn: string;
                    descriptionFr: string;
                    furnishedState?: string | null;
                    id: string;
                    latitude?: number | null;
                    longitude?: number | null;
                    neighborhood: string;
                    offerKind: string;
                    parkingSpaces?: number | null;
                    plotAreaSqm?: number | null;
                    price?: string | null;
                    priceOnRequest: boolean;
                    pricePeriod: string;
                    propertyNameEn: string;
                    propertyNameFr: string;
                    propertyType?: string | null;
                    publishedAt?: string | null;
                    recordNumber: string;
                    titleEn: string;
                    titleFr: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_QueueItem: {
            data: {
                items: (components["schemas"]["PropertyFacts"] & {
                    changedFields: number;
                    city: string;
                    isFirstSubmission: boolean;
                    neighborhood: string;
                    ownerId: string;
                    ownerName: string;
                    propertyId: string;
                    propertyNameEn: string;
                    reviewStatus: string;
                    revisionId: string;
                    revisionNumber: number;
                    submittedAt?: string | null;
                })[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_RateRow: {
            data: {
                items: {
                    changedByUserId: string;
                    createdAt: string;
                    effectiveFrom: string;
                    id: string;
                    note?: string | null;
                    rateBps: number;
                    reasonCode: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_ReservationRow: {
            data: {
                items: {
                    bookingMode: string;
                    checkIn?: string | null;
                    checkOut?: string | null;
                    city: string;
                    commissionAmount: string;
                    createdAt: string;
                    guestName?: string | null;
                    id: string;
                    nights?: number | null;
                    openCases: number;
                    operatorId: string;
                    operatorName: string;
                    operatorNetAmount: string;
                    propertyId: string;
                    propertyNameEn: string;
                    propertyNameFr: string;
                    recordNumber: string;
                    source: string;
                    state: string;
                    totalAmount: string;
                    unitTypeCoverUrl?: string | null;
                    unitTypeId?: string | null;
                    unitTypeNameEn?: string | null;
                    unitTypeNameFr?: string | null;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_RestrictionView: {
            data: {
                items: {
                    basis: string;
                    createdAt: string;
                    endDate?: string | null;
                    id: string;
                    kind: string;
                    propertyId: string;
                    removedAt?: string | null;
                    startDate?: string | null;
                    unitTypeId?: string | null;
                    value?: number | null;
                    version: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_ReviewView: {
            data: {
                items: {
                    comment?: string | null;
                    createdAt: string;
                    id: string;
                    operatorRepliedAt?: string | null;
                    operatorReply?: string | null;
                    propertyId: string;
                    rating: number;
                    status: string;
                    unitTypeCoverUrl?: string | null;
                    unitTypeId?: string | null;
                    unitTypeNameEn?: string | null;
                    unitTypeNameFr?: string | null;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_RevisionSummary: {
            data: {
                items: {
                    authorUserId: string;
                    createdAt: string;
                    id: string;
                    propertyId: string;
                    reviewGuidance?: string | null;
                    reviewReasons: unknown;
                    reviewStatus: string;
                    reviewedAt?: string | null;
                    revisionNumber: number;
                    submittedAt?: string | null;
                    updatedAt: string;
                    version: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_RuleView: {
            data: {
                items: {
                    adjustmentType: string;
                    amount: string;
                    endDate?: string | null;
                    id: string;
                    priority: number;
                    ratePlanId: string;
                    startDate?: string | null;
                    weekdays: number[];
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_SavedSearchView: {
            data: {
                items: {
                    alertConsent: boolean;
                    createdAt: string;
                    id: string;
                    parameters: unknown;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_SellerProfile: {
            data: {
                items: {
                    city: string;
                    contactMask?: string | null;
                    displayName: string;
                    followers: number;
                    id: string;
                    kind: string;
                    liveOffers: number;
                    logoUrl?: string | null;
                    memberSince: string;
                    verified: boolean;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_SettlementView: {
            data: {
                items: {
                    commissionTotal: string;
                    createdAt: string;
                    id: string;
                    paymentRef?: string | null;
                    periodFrom: string;
                    periodTo: string;
                    reasonCode?: string | null;
                    recordNumber: string;
                    reservationCount: number;
                    state: string;
                    updatedAt: string;
                    version: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_SubscriptionPlanView: {
            data: {
                items: {
                    activeOfferLimit: number;
                    code: string;
                    createdAt: string;
                    id: string;
                    isFree: boolean;
                    nameEn: string;
                    nameFr: string;
                    periodDays?: number | null;
                    position: number;
                    priceCdf: number;
                    status: string;
                    version: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_TaskView: {
            data: {
                items: {
                    assigneeUserId?: string | null;
                    checklist: string[];
                    completedAt?: string | null;
                    createdAt: string;
                    id: string;
                    physicalUnitId?: string | null;
                    priority: string;
                    propertyId: string;
                    recordNumber: string;
                    reservationItemId?: string | null;
                    state: string;
                    taskType: string;
                    updatedAt: string;
                    version: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_TemplateView: {
            data: {
                items: {
                    accessibility: unknown;
                    baseNightlyAmount: string;
                    bathroomCount: number;
                    bedCount: number;
                    bedroomCount: number;
                    categoryCode: string;
                    cityId: string;
                    coverUrl?: string | null;
                    descriptionEn: string;
                    descriptionFr: string;
                    id: string;
                    imageCount: number;
                    inventoryModel: string;
                    maxAdults: number;
                    maxChildren: number;
                    nameEn: string;
                    nameFr: string;
                    ownerId: string;
                    status: string;
                    unitTypeCount: number;
                    updatedAt: string;
                    version: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_UnitTypeView: {
            data: {
                items: {
                    accessibility: unknown;
                    baseNightlyAmount?: string | null;
                    bathroomCount: number;
                    bedCount: number;
                    bedroomCount: number;
                    categoryCode: string;
                    coverUrl?: string | null;
                    descriptionEn: string;
                    descriptionFr: string;
                    id: string;
                    images?: components["schemas"]["ImageView"][];
                    inventoryModel: string;
                    maxAdults: number;
                    maxChildren: number;
                    nameEn: string;
                    nameFr: string;
                    sellableQuantity: number;
                    status: string;
                    templateId?: string | null;
                    version: number;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_WishlistItem: {
            data: {
                items: {
                    addedAt: string;
                    name: string;
                    propertyId: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Page_WishlistView: {
            data: {
                items: {
                    createdAt: string;
                    id: string;
                    itemCount: number;
                    name: string;
                    visibility: string;
                }[];
                page: number;
                pageSize: number;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_PayoutAccountView: {
            data: {
                accountName: string;
                accountNumber: string;
                branch?: string | null;
                method: string;
                ownerId: string;
                provider?: string | null;
                updatedAt: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_PayoutResult: {
            data: {
                caseId: string;
                payoutState: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_PlanPaymentDecisionView: {
            data: {
                id: string;
                status: string;
                subscriptionId?: string | null;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_PlanPaymentView: {
            data: {
                amountCdf: number;
                createdAt: string;
                decidedAt?: string | null;
                id: string;
                note?: string | null;
                ownerId: string;
                ownerName: string;
                paymentRef?: string | null;
                planCode: string;
                planId: string;
                planNameEn: string;
                planNameFr: string;
                reasonCode?: string | null;
                recordNumber: string;
                status: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_PlanQuotaView: {
            data: {
                limit: number;
                pendingPayment?: null | components["schemas"]["PlanPaymentView"];
                plan: components["schemas"]["SubscriptionPlanView"];
                remaining: number;
                subscriptionEndsAt?: string | null;
                used: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_PlanView: {
            data: {
                bookingMode: string;
                cancellationPolicyVersionId: string;
                childNightlyAmount: string;
                id: string;
                mealPlan: string;
                occupancyBasis: string;
                paymentPolicyVersionId: string;
                status: string;
                unitTypeId: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_PreferenceList: {
            data: {
                items: components["schemas"]["PreferenceView"][];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_PreferenceView: {
            data: {
                email: boolean;
                eventKey: string;
                inApp: boolean;
                push: boolean;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_PricePreviewView: {
            data: {
                currency: string;
                discount?: null | components["schemas"]["DiscountView"];
                nights: components["schemas"]["PreviewNight"][];
                propertyId: string;
                ratePlanId: string;
                subtotal: string;
                total: string;
                unitTypeId: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_ProductView: {
            data: {
                modules: components["schemas"]["ProductModules"];
                offerKinds: components["schemas"]["ProductOfferView"][];
                propertyTypes: components["schemas"]["PropertyTypePublicView"][];
                stayEnabled: boolean;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_PromotionView: {
            data: {
                capAmount?: string | null;
                discountPercent: string;
                endDate?: string | null;
                id: string;
                minNights: number;
                priority: number;
                ratePlanId?: string | null;
                redeemed: number;
                redemptionLimit?: number | null;
                startDate?: string | null;
                status: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_ProofResponse: {
            data: {
                proof: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_PropertyDetailView: {
            data: {
                amenities: string[];
                city: string;
                description: string;
                id: string;
                media: components["schemas"]["MediaView"][];
                name: string;
                ownerName?: string | null;
                ratePlans: components["schemas"]["RatePlanView"][];
                recordNumber: string;
                timezone: string;
                unitTypes: components["schemas"]["UnitTypeView"][];
                verificationStatus: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_PropertyDraftView: {
            data: {
                form: Record<string, never>;
                id: string;
                ownerId: string;
                photos: components["schemas"]["DraftPhotoView"][];
                updatedAt: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_PropertyMediaContent: {
            data: {
                media: components["schemas"]["PropertyMediaView"];
                url: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_PropertyMediaRemoved: {
            data: {
                mediaId: string;
                status: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_PropertyMediaView: {
            data: {
                altEn: string;
                altFr: string;
                createdAt: string;
                fileName: string;
                id: string;
                isCover: boolean;
                mimeType: string;
                ownerId: string;
                rejectionReason?: string | null;
                sizeBytes: number;
                sortOrder: number;
                status: string;
                updatedAt: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_PropertyTypeView: {
            data: {
                active: boolean;
                code: string;
                fields: string[];
                icon: string;
                nameEn: string;
                nameFr: string;
                offerKinds: string[];
                propertyCount: number;
                requiredFields: string[];
                sortOrder: number;
                updatedAt: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_PropertyView: {
            data: {
                addressLine: string;
                amenities: unknown;
                areaSqm?: number | null;
                availableFrom?: string | null;
                bathrooms?: number | null;
                bedrooms?: number | null;
                buildingCondition?: string | null;
                checkInFrom?: string | null;
                checkInUntil?: string | null;
                checkOutBy?: string | null;
                city: string;
                completeness: components["schemas"]["PropertyCompleteness"];
                coverMediaId?: string | null;
                coverMediaMime?: string | null;
                coverMediaVersion?: number | null;
                createdAt: string;
                depositMonths?: number | null;
                descriptionEn: string;
                descriptionFr: string;
                distanceToMainRoadM?: number | null;
                documentType?: string | null;
                effectiveGuestContactEmail: string;
                effectiveGuestContactPhone: string;
                electricitySupply?: string | null;
                fencedPlot?: boolean | null;
                floorNumber?: number | null;
                fromAmount?: string | null;
                furnishedState?: string | null;
                guestContactEmail: string;
                guestContactPhone: string;
                hasCamera?: boolean | null;
                hasFence?: boolean | null;
                hasGuard?: boolean | null;
                houseRulesEn: string;
                houseRulesFr: string;
                id: string;
                latitude?: number | null;
                longitude?: number | null;
                minimumLeaseMonths?: number | null;
                nameEn: string;
                nameFr: string;
                neighborhood: string;
                openReservations: number;
                ownerId: string;
                parkingSpaces?: number | null;
                pendingRequests: number;
                petsPolicy?: string | null;
                photoCount: number;
                plotAreaSqm?: number | null;
                propertyType?: string | null;
                publishedRevision: number;
                recordNumber: string;
                roadAccess?: string | null;
                rooms?: number | null;
                smokingPolicy?: string | null;
                status: string;
                timezone: string;
                totalFloors?: number | null;
                unitCount: number;
                unitTypeCount: number;
                updatedAt: string;
                verificationStatus: string;
                version: number;
                waterSupply?: string | null;
                yearBuilt?: number | null;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_PublicOfferDetail: {
            data: {
                amenities: components["schemas"]["PublicAmenityView"][];
                areaSqm?: number | null;
                availableFrom?: string | null;
                bathrooms?: number | null;
                bedrooms?: number | null;
                buildingCondition?: string | null;
                city: string;
                contactMask?: string | null;
                depositMonths?: number | null;
                descriptionEn: string;
                descriptionFr: string;
                distanceToMainRoadM?: number | null;
                documentType?: string | null;
                electricitySupply?: string | null;
                expiresAt?: string | null;
                fencedPlot?: boolean | null;
                floorNumber?: number | null;
                furnishedState?: string | null;
                hasCamera?: boolean | null;
                hasFence?: boolean | null;
                hasGuard?: boolean | null;
                houseRulesEn: string;
                houseRulesFr: string;
                id: string;
                latitude?: number | null;
                longitude?: number | null;
                minimumLeaseMonths?: number | null;
                neighborhood: string;
                offerKind: string;
                ownerDisplayName: string;
                ownerId: string;
                ownerSince?: string | null;
                ownerVerified: boolean;
                parkingSpaces?: number | null;
                petsPolicy?: string | null;
                photos: components["schemas"]["OfferPhotoView"][];
                plotAreaSqm?: number | null;
                price?: string | null;
                priceOnRequest: boolean;
                pricePeriod: string;
                propertyNameEn: string;
                propertyNameFr: string;
                propertyType?: string | null;
                publishedAt?: string | null;
                recordNumber: string;
                roadAccess?: string | null;
                rooms?: number | null;
                smokingPolicy?: string | null;
                titleEn: string;
                titleFr: string;
                totalFloors?: number | null;
                waterSupply?: string | null;
                yearBuilt?: number | null;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_QuoteView: {
            data: {
                adultCount: number;
                cancellationDeadline?: string | null;
                checkIn: string;
                checkOut: string;
                childCount: number;
                currency: string;
                discount?: null | components["schemas"]["DiscountView"];
                expired: boolean;
                expiresAt: string;
                id: string;
                nights: components["schemas"]["NightLine"][];
                paymentSchedule: components["schemas"]["PaymentSchedule"];
                policies: Record<string, never>;
                propertyId: string;
                ratePlanId: string;
                subtotal?: string | null;
                total: string;
                unitTypeCoverUrl?: string | null;
                unitTypeId: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_RateSet: {
            data: {
                id: string;
                ownerId: string;
                rateBps: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_ReadMessagesResult: {
            data: {
                marked: boolean;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_ReadView: {
            data: {
                marked: boolean;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_ReadinessView: {
            data: {
                blockers: string[];
                ready: boolean;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_RemovedRule: {
            data: {
                id: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_ReservationSummary: {
            data: {
                awaitingPayment: number;
                cancelled: number;
                checkedIn: number;
                confirmed: number;
                noShow: number;
                requested: number;
                revenue: string;
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_ReservationView: {
            data: {
                adultCount: number;
                approvalDeadlineAt?: string | null;
                checkIn: string;
                checkOut: string;
                childCount: number;
                currency: string;
                discount?: null | components["schemas"]["DiscountView"];
                guest: components["schemas"]["GuestView"];
                holdExpiresAt?: string | null;
                id: string;
                nights: components["schemas"]["NightLine"][];
                paymentRequired: boolean;
                propertyId: string;
                ratePlanId: string;
                recordNumber: string;
                specialRequest?: string | null;
                specialRequestState: string;
                state: string;
                total: string;
                unitTypeCoverUrl?: string | null;
                unitTypeId: string;
                unitTypeImages: components["schemas"]["TripImageView"][];
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_ReviewView: {
            data: {
                comment?: string | null;
                createdAt: string;
                id: string;
                operatorRepliedAt?: string | null;
                operatorReply?: string | null;
                propertyId: string;
                rating: number;
                status: string;
                unitTypeCoverUrl?: string | null;
                unitTypeId?: string | null;
                unitTypeNameEn?: string | null;
                unitTypeNameFr?: string | null;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_RevisionView: {
            data: components["schemas"]["RevisionSummary"] & {
                content: components["schemas"]["ListingContent"];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_RuleView: {
            data: {
                adjustmentType: string;
                amount: string;
                endDate?: string | null;
                id: string;
                priority: number;
                ratePlanId: string;
                startDate?: string | null;
                weekdays: number[];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_SavedCatalogItem: {
            data: {
                code: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_SavedSearchRemoved: {
            data: {
                removedAt: string;
                savedSearchId: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_SavedSearchView: {
            data: {
                alertConsent: boolean;
                createdAt: string;
                id: string;
                parameters: unknown;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_SearchResponse: {
            data: {
                dataAsOf: string;
                engineVersion: number;
                facets: components["schemas"]["Facets"];
                fingerprint: string;
                items: components["schemas"]["SearchHit"][];
                meta: components["schemas"]["Meta"];
                page: number;
                pageSize: number;
                query: components["schemas"]["SearchQuery"];
                stats: components["schemas"]["Stats"];
                total: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_SellerProfile: {
            data: {
                city: string;
                contactMask?: string | null;
                displayName: string;
                followers: number;
                id: string;
                kind: string;
                liveOffers: number;
                logoUrl?: string | null;
                memberSince: string;
                verified: boolean;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_SessionView: {
            data: {
                owners: components["schemas"]["SessionOwner"][];
                permissions: components["schemas"]["PermissionGrantView"][];
                user: components["schemas"]["SessionUser"];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_SettingsView: {
            data: {
                city: string;
                items: components["schemas"]["SettingView"][];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_SettlementDetailView: {
            data: components["schemas"]["SettlementView"] & {
                items: components["schemas"]["SettlementItemView"][];
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_SettlementView: {
            data: {
                commissionTotal: string;
                createdAt: string;
                id: string;
                paymentRef?: string | null;
                periodFrom: string;
                periodTo: string;
                reasonCode?: string | null;
                recordNumber: string;
                reservationCount: number;
                state: string;
                updatedAt: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_StatementRow: {
            data: {
                body: string;
                createdAt: string;
                id: string;
                party: string;
                recordNumber: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_SubscriptionPlanView: {
            data: {
                activeOfferLimit: number;
                code: string;
                createdAt: string;
                id: string;
                isFree: boolean;
                nameEn: string;
                nameFr: string;
                periodDays?: number | null;
                position: number;
                priceCdf: number;
                status: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_TaskView: {
            data: {
                assigneeUserId?: string | null;
                checklist: string[];
                completedAt?: string | null;
                createdAt: string;
                id: string;
                physicalUnitId?: string | null;
                priority: string;
                propertyId: string;
                recordNumber: string;
                reservationItemId?: string | null;
                state: string;
                taskType: string;
                updatedAt: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_TemplateView: {
            data: {
                accessibility: unknown;
                baseNightlyAmount: string;
                bathroomCount: number;
                bedCount: number;
                bedroomCount: number;
                categoryCode: string;
                cityId: string;
                coverUrl?: string | null;
                descriptionEn: string;
                descriptionFr: string;
                id: string;
                imageCount: number;
                inventoryModel: string;
                maxAdults: number;
                maxChildren: number;
                nameEn: string;
                nameFr: string;
                ownerId: string;
                status: string;
                unitTypeCount: number;
                updatedAt: string;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_TokenResponse: {
            data: {
                accessToken: string;
                refreshToken: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_TransferView: {
            data: {
                expiresAt: string;
                fromName?: string | null;
                fromUserId: string;
                id: string;
                ownerId: string;
                requestedAt: string;
                resolvedAt?: string | null;
                status: string;
                toName?: string | null;
                toUserId: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_UnitTypeView: {
            data: {
                accessibility: unknown;
                baseNightlyAmount?: string | null;
                bathroomCount: number;
                bedCount: number;
                bedroomCount: number;
                categoryCode: string;
                coverUrl?: string | null;
                descriptionEn: string;
                descriptionFr: string;
                id: string;
                images?: components["schemas"]["ImageView"][];
                inventoryModel: string;
                maxAdults: number;
                maxChildren: number;
                nameEn: string;
                nameFr: string;
                sellableQuantity: number;
                status: string;
                templateId?: string | null;
                version: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_UnreadCount: {
            data: {
                unread: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_UnreadView: {
            data: {
                unreadConversations: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_UpdatedSetting: {
            data: {
                key: string;
                value: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Value: {
            data: unknown;
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Vec_AgentAdminPackView: {
            data: {
                active: boolean;
                credits: number;
                sortOrder: number;
            }[];
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Vec_AgentEvidenceView: {
            data: {
                confidence?: number | null;
                createdAt: string;
                detail: string;
                fieldPath: string;
                id: string;
                mediaIds: unknown;
                needsConfirmation: boolean;
                recordId: string;
                recordType: string;
                replacement?: string | null;
                source: string;
                status: string;
                taskId: string;
                value: string;
            }[];
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Vec_AgentTaskView: {
            data: {
                allowSubmit: boolean;
                costCdf: number;
                createdAt: string;
                credits: number;
                currentStep?: string | null;
                errorCode?: string | null;
                id: string;
                locale: string;
                model?: string | null;
                offerId?: string | null;
                ownerId: string;
                propertyId?: string | null;
                request: string;
                retryCount: number;
                status: string;
                stepCount: number;
                summary?: string | null;
                tokensUsed: number;
                updatedAt: string;
                version: number;
            }[];
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Vec_AssignmentView: {
            data: {
                createdAt: string;
                endDate: string;
                id: string;
                physicalUnitId: string;
                reason: string;
                releasedAt?: string | null;
                reservationItemId: string;
                startDate: string;
            }[];
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Vec_CategoryView: {
            data: {
                active: boolean;
                code: string;
                icon: string;
                nameEn: string;
                nameFr: string;
                revision: number;
                sortOrder: number;
                unitTypeCount: number;
                updatedAt: string;
            }[];
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Vec_CityView: {
            data: {
                code: string;
                name: string;
                timezone: string;
            }[];
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Vec_DestinationView: {
            data: {
                city: string;
                propertyCount: number;
            }[];
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Vec_DocumentTypeView: {
            data: {
                code: string;
                nameEn: string;
                nameFr: string;
                sortOrder: number;
            }[];
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Vec_EvidenceView: {
            data: {
                addedByUserId: string;
                caseId: string;
                createdAt: string;
                fileName: string;
                id: string;
                mimeType: string;
                sizeBytes: number;
            }[];
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Vec_KindAvailability: {
            data: {
                available: boolean;
                blockingOfferId?: string | null;
                blockingOfferKind?: string | null;
                blockingOfferStatus?: string | null;
                offerKind: string;
            }[];
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Vec_OfferMediaView: {
            data: {
                altEn: string;
                altFr: string;
                createdAt: string;
                fileName: string;
                id: string;
                isCover: boolean;
                mimeType: string;
                offerId: string;
                position: number;
                sizeBytes: number;
                status: string;
                url?: string | null;
            }[];
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Vec_OfferRevisionPhotoView: {
            data: {
                altEn: string;
                altFr: string;
                fileName: string;
                id: string;
                isCover: boolean;
                liveMediaId?: string | null;
                mimeType: string;
                position: number;
                sizeBytes: number;
                sourcePropertyMediaId?: string | null;
                status: string;
                url?: string | null;
            }[];
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Vec_PolicyView: {
            data: {
                content: Record<string, never>;
                id: string;
                kind: string;
                versionNumber: number;
            }[];
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Vec_PropertyGrantView: {
            data: {
                permission: string;
                propertyId: string;
                userId: string;
            }[];
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Vec_PropertyMediaView: {
            data: {
                altEn: string;
                altFr: string;
                createdAt: string;
                fileName: string;
                id: string;
                isCover: boolean;
                mimeType: string;
                ownerId: string;
                rejectionReason?: string | null;
                sizeBytes: number;
                sortOrder: number;
                status: string;
                updatedAt: string;
                version: number;
            }[];
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Vec_String: {
            data: string[];
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Vec_TransferView: {
            data: {
                expiresAt: string;
                fromName?: string | null;
                fromUserId: string;
                id: string;
                ownerId: string;
                requestedAt: string;
                resolvedAt?: string | null;
                status: string;
                toName?: string | null;
                toUserId: string;
            }[];
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_Vec_UnitOptionView: {
            data: {
                id: string;
                localCode: string;
            }[];
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_ViewRecorded: {
            data: {
                offerId: string;
                viewCount: number;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        Envelope_WishlistView: {
            data: {
                createdAt: string;
                id: string;
                itemCount: number;
                name: string;
                visibility: string;
            };
            metadata: components["schemas"]["Metadata"];
            success: boolean;
        };
        ErrorBody: {
            error: components["schemas"]["ErrorDetail"];
            success: boolean;
        };
        ErrorCode: string;
        ErrorDetail: {
            code: components["schemas"]["ErrorCode"];
            params?: unknown;
        };
        EscalateCaseInput: {
            expectedVersion: number;
            reason: string;
        };
        EvidenceContent: {
            contentBase64: string;
            evidence: components["schemas"]["EvidenceView"];
        };
        EvidenceRow: {
            createdAt: string;
            fileName: string;
            id: string;
            mimeType: string;
            sizeBytes: number;
        };
        EvidenceView: {
            addedByUserId: string;
            caseId: string;
            createdAt: string;
            fileName: string;
            id: string;
            mimeType: string;
            sizeBytes: number;
        };
        FacetAmenity: {
            code: string;
            count: number;
            groupCode: string;
            groupNameEn: string;
            groupNameFr: string;
            icon: string;
            nameEn: string;
            nameFr: string;
            selected: boolean;
        };
        FacetBucket: {
            count: number;
            from: number;
            to: number;
        };
        FacetFlag: {
            code: string;
            count: number;
            selected: boolean;
        };
        FacetOption: {
            count: number;
            selected: boolean;
            value: string;
        };
        FacetRange: {
            buckets: components["schemas"]["FacetBucket"][];
            max?: number | null;
            min?: number | null;
            selectedMax?: number | null;
            selectedMin?: number | null;
        };
        FacetThreshold: {
            count: number;
            selected: boolean;
            value: number;
        };
        FacetValue: {
            count: number;
            value: string;
        };
        Facets: {
            accessibility: components["schemas"]["FacetValue"][];
            amenities: components["schemas"]["FacetValue"][];
            bookingMode: components["schemas"]["FacetValue"][];
            cancellationClass: components["schemas"]["FacetValue"][];
            category: components["schemas"]["FacetValue"][];
            mealPlan: components["schemas"]["FacetValue"][];
            paymentCollection: components["schemas"]["FacetValue"][];
            propertyType: components["schemas"]["FacetValue"][];
            verificationStatus: components["schemas"]["FacetValue"][];
        };
        FavoriteState: {
            count: number;
            favorite: boolean;
            offerId: string;
        };
        FeedTokenCreated: {
            feedPath: string;
            tokenId: string;
        };
        FeedTokenRevoked: {
            revoked: boolean;
            tokenId: string;
        };
        FeedTokenView: {
            createdAt: string;
            id: string;
        };
        FollowState: {
            followers: number;
            following: boolean;
        };
        FundingInput: {
            fundedBy: string;
        };
        GroupWrite: {
            active?: boolean | null;
            nameEn: string;
            nameFr: string;
            sortOrder?: number | null;
        };
        GuestBooking: {
            checkIn?: string | null;
            checkOut?: string | null;
            city: string;
            createdAt: string;
            id: string;
            nights?: number | null;
            operatorName: string;
            propertyNameEn: string;
            propertyNameFr: string;
            recordNumber: string;
            state: string;
            totalAmount: string;
        };
        GuestInput: {
            contactEmail?: string | null;
            contactPhone?: string | null;
            fullName: string;
        };
        GuestItem: {
            activeBookings: number;
            bookings: number;
            cancelledBookings: number;
            contactEmail?: string | null;
            contactPhone?: string | null;
            fullName?: string | null;
            lastBookingAt?: string | null;
            openCases: number;
            registeredAt?: string | null;
            status?: string | null;
            totalSpent: string;
            userId: string;
        };
        GuestView: {
            contactEmail?: string | null;
            contactPhone?: string | null;
            fullName: string;
        };
        Health: {
            database: boolean;
        };
        HealthMetadata: {
            requestId: string;
        };
        HealthResponse: {
            data: components["schemas"]["Health"];
            metadata: components["schemas"]["HealthMetadata"];
            success: boolean;
        };
        HoldRequest: {
            acceptedPolicyVersionIds?: string[];
            guest: components["schemas"]["GuestInput"];
            quoteId: string;
            specialRequest?: string | null;
        };
        ImageView: {
            url?: string | null;
        };
        InventoryCalendarView: {
            blocks: components["schemas"]["CalendarBlock"][];
            from: string;
            page: number;
            pageSize: number;
            propertyId: string;
            reservations: components["schemas"]["CalendarReservation"][];
            restrictions: components["schemas"]["RestrictionView"][];
            timezone: string;
            to: string;
            totalUnits: number;
            units: components["schemas"]["CalendarUnit"][];
        };
        InventoryDefaultsInput: {
            enabled: boolean;
            expectedVersion: number;
            propertyId: string;
            unitTypeId: string;
        };
        InventoryDefaultsResult: {
            enabled: boolean;
            unitTypeId: string;
            version: number;
        };
        InvitationView: {
            createdAt: string;
            email: string;
            expiresAt: string;
            id: string;
            ownerId: string;
            permissions: string[];
            status: string;
        };
        IssueOtpInput: {
            botSolution?: string | null;
            botToken?: string | null;
            channel: string;
            contact: string;
            language?: string | null;
            website?: string | null;
        };
        KindAvailability: {
            available: boolean;
            blockingOfferId?: string | null;
            blockingOfferKind?: string | null;
            blockingOfferStatus?: string | null;
            offerKind: string;
        };
        LifecycleInput: {
            action: string;
            expectedVersion: number;
        };
        LinkState: {
            deviceId: string;
            linked: boolean;
        };
        ListingContent: {
            addressLine: string;
            amenities: string[];
            areaSqm?: number | null;
            availableFrom?: string | null;
            bathrooms?: number | null;
            bedrooms?: number | null;
            buildingCondition?: string | null;
            checkInFrom?: string | null;
            checkInUntil?: string | null;
            checkOutBy?: string | null;
            depositMonths?: number | null;
            descriptionEn: string;
            descriptionFr: string;
            distanceToMainRoadM?: number | null;
            documentType?: string | null;
            electricitySupply?: string | null;
            fencedPlot?: boolean | null;
            floorNumber?: number | null;
            furnishedState?: string | null;
            guestContactEmail: string;
            guestContactPhone: string;
            hasCamera?: boolean | null;
            hasFence?: boolean | null;
            hasGuard?: boolean | null;
            houseRulesEn: string;
            houseRulesFr: string;
            latitude?: number | null;
            longitude?: number | null;
            minimumLeaseMonths?: number | null;
            nameEn: string;
            nameFr: string;
            neighborhood: string;
            parkingSpaces?: number | null;
            petsPolicy?: string | null;
            plotAreaSqm?: number | null;
            propertyType?: string | null;
            roadAccess?: string | null;
            rooms?: number | null;
            smokingPolicy?: string | null;
            totalFloors?: number | null;
            waterSupply?: string | null;
            yearBuilt?: number | null;
        };
        ListingDecisionInput: {
            decision: string;
            expectedVersion: number;
            guidance?: string | null;
            reasonCodes?: string[];
        };
        LoginRequest: {
            identifier: string;
            password: string;
        };
        MarkedCount: {
            updated: number;
        };
        MediaContentView: {
            alt: string;
            mediaId: string;
            mimeType: string;
            url: string;
        };
        MediaView: {
            alt: string;
            contentPath: string;
            id: string;
            isCover: boolean;
            url: string;
        };
        MemberOverride: {
            effect: string;
            id: string;
            permission: string;
        };
        MemberView: {
            email?: string | null;
            firstName?: string | null;
            isPrimary: boolean;
            lastName?: string | null;
            overrides: components["schemas"]["MemberOverride"][];
            permissions: string[];
            phone?: string | null;
            userId: string;
        };
        MessageResponse: {
            message: string;
        };
        MessageView: {
            body: string;
            createdAt: string;
            id: string;
            senderRole: string;
        };
        Meta: {
            analyticsRecorded: boolean;
            candidatePlans: number;
            pricedPlans: number;
            timingsMs: components["schemas"]["Timings"];
        };
        Metadata: {
            requestId: string;
        };
        MineCover: {
            altEn: string;
            altFr: string;
            url: string;
        };
        MineLedgerRow: {
            amount: string;
            balanceAfter: string;
            createdAt: string;
            entryType: string;
            id: string;
            note?: string | null;
            paymentRef?: string | null;
            reasonCode?: string | null;
            recordNumber: string;
            reservationId?: string | null;
            reservationReference?: string | null;
        };
        MineSummary: {
            balance: string;
            enabled: boolean;
            low: boolean;
            lowThreshold: number;
            rateBps: number;
        };
        ModerationInput: {
            expectedVersion: number;
            reasonCode?: string | null;
        };
        MoveUnitInput: {
            fromDate: string;
            physicalUnitId: string;
        };
        MyInvitationView: {
            expiresAt: string;
            id: string;
            ownerId: string;
            ownerName: string;
            permissions: string[];
        };
        MyReservationCounts: {
            active: number;
            all: number;
            cancelled: number;
            past: number;
            pending: number;
            upcoming: number;
        };
        MyReservationView: {
            adultCount: number;
            approvalDeadlineAt?: string | null;
            checkIn: string;
            checkOut: string;
            childCount: number;
            cover?: null | components["schemas"]["MineCover"];
            currency: string;
            discount?: null | components["schemas"]["DiscountView"];
            id: string;
            nights: components["schemas"]["NightLine"][];
            pendingAmendment?: null | components["schemas"]["PendingAmendmentView"];
            propertyId: string;
            propertyNameEn: string;
            propertyNameFr: string;
            recordNumber: string;
            state: string;
            total: string;
            unitNameEn: string;
            unitNameFr: string;
            unitTypeCoverUrl?: string | null;
            unitTypeId: string;
            version: number;
        };
        MyReservationsPage: {
            counts: components["schemas"]["MyReservationCounts"];
            items: components["schemas"]["MyReservationView"][];
            page: number;
            pageSize: number;
            total: number;
        };
        NightAvailability: {
            date: string;
            remaining: number;
        };
        NightExplanation: {
            baseAmount: string;
            date: string;
            rules: components["schemas"]["RuleUse"][];
        };
        NightLine: {
            amount: string;
            date: string;
        };
        NotificationView: {
            audience?: string | null;
            body: string;
            category?: string | null;
            createdAt: string;
            deepLink?: string | null;
            entityId?: string | null;
            entityType?: string | null;
            eventKey?: string | null;
            id: string;
            params?: unknown;
            priority: string;
            read: boolean;
            readAt?: string | null;
            seenAt?: string | null;
            title: string;
            type: string;
        };
        ObservationView: {
            createdAt: string;
            id: string;
            observation: unknown;
            recordId: string;
            recordType: string;
        };
        OfferActionInput: {
            expectedVersion: number;
        };
        OfferActionView: {
            id: string;
            status: string;
            version: number;
        };
        OfferContactCountView: {
            contactCount: number;
            offerId: string;
        };
        OfferDecisionInput: {
            decision: string;
            expectedVersion: number;
            guidance?: string | null;
            reasonCode?: string | null;
        };
        OfferFacets: {
            amenities: components["schemas"]["FacetAmenity"][];
            area: components["schemas"]["FacetRange"];
            bathrooms: components["schemas"]["FacetThreshold"][];
            bedrooms: components["schemas"]["FacetThreshold"][];
            condition: components["schemas"]["FacetOption"][];
            documentType: components["schemas"]["FacetOption"][];
            electricity: components["schemas"]["FacetOption"][];
            flags: components["schemas"]["FacetFlag"][];
            furnished: components["schemas"]["FacetOption"][];
            neighborhood: components["schemas"]["FacetOption"][];
            offerKind: components["schemas"]["FacetOption"][];
            parking: components["schemas"]["FacetThreshold"][];
            pets: components["schemas"]["FacetOption"][];
            plotArea: components["schemas"]["FacetRange"];
            postedWithin: components["schemas"]["FacetThreshold"][];
            price: components["schemas"]["FacetRange"];
            propertyType: components["schemas"]["FacetOption"][];
            roadAccess: components["schemas"]["FacetOption"][];
            rooms: components["schemas"]["FacetThreshold"][];
            smoking: components["schemas"]["FacetOption"][];
            total: number;
            water: components["schemas"]["FacetOption"][];
        };
        OfferKindInput: {
            active?: boolean | null;
            icon: string;
            nameEn: string;
            nameFr: string;
            sortOrder?: number | null;
        };
        OfferKindView: {
            active: boolean;
            code: string;
            icon: string;
            nameEn: string;
            nameFr: string;
            sortOrder: number;
            updatedAt: string;
        };
        OfferMediaRemoved: {
            mediaId: string;
        };
        OfferMediaView: {
            altEn: string;
            altFr: string;
            createdAt: string;
            fileName: string;
            id: string;
            isCover: boolean;
            mimeType: string;
            offerId: string;
            position: number;
            sizeBytes: number;
            status: string;
            url?: string | null;
        };
        OfferMessageView: {
            body: string;
            createdAt: string;
            id: string;
            readAt?: string | null;
            senderRole: string;
            senderUserId: string;
            threadId: string;
        };
        OfferOwnerView: {
            addressLine: string;
            amenities: string[];
            areaSqm?: number | null;
            bathrooms?: number | null;
            bedrooms?: number | null;
            city: string;
            conflictingOfferId?: string | null;
            conflictingOfferKind?: string | null;
            conflictingOfferStatus?: string | null;
            contactCount: number;
            coverPhotoUrl?: string | null;
            createdAt: string;
            descriptionEn: string;
            descriptionFr: string;
            documentType?: string | null;
            effectiveAreaSqm?: number | null;
            effectiveBathrooms?: number | null;
            effectiveBedrooms?: number | null;
            effectiveDocumentType?: string | null;
            effectivePlotAreaSqm?: number | null;
            effectiveRooms?: number | null;
            expiresAt?: string | null;
            houseRulesEn: string;
            houseRulesFr: string;
            id: string;
            latitude?: number | null;
            longitude?: number | null;
            moderationGuidance?: string | null;
            moderationReasonCode?: string | null;
            neighborhood: string;
            offerKind: string;
            ownerId: string;
            pausedAt?: string | null;
            pendingRevisionCreatedAt?: string | null;
            pendingRevisionId?: string | null;
            pendingRevisionVersion?: number | null;
            petsPolicy?: string | null;
            photoCount: number;
            plotAreaSqm?: number | null;
            price?: string | null;
            priceOnRequest: boolean;
            pricePeriod: string;
            propertyId?: string | null;
            propertyNameEn?: string | null;
            propertyNameFr?: string | null;
            propertyType?: string | null;
            publishedAt?: string | null;
            recordNumber: string;
            reminderSentAt?: string | null;
            removedAt?: string | null;
            rooms?: number | null;
            smokingPolicy?: string | null;
            standalone: boolean;
            status: string;
            titleEn: string;
            titleFr: string;
            updatedAt: string;
            version: number;
        };
        OfferPhotoView: {
            altEn: string;
            altFr: string;
            id: string;
            isCover: boolean;
            position: number;
            url: string;
        };
        OfferReadiness: {
            blocker?: string | null;
            blockingOfferId?: string | null;
            blockingOfferKind?: string | null;
            blockingOfferStatus?: string | null;
            missing: string[];
            ready: boolean;
        };
        OfferReportCreated: {
            id: string;
            status: string;
        };
        OfferReportDecision: {
            id: string;
            status: string;
        };
        OfferRevisionDecisionInput: {
            decision: string;
            expectedVersion: number;
            guidance?: string | null;
            reasonCode?: string | null;
        };
        OfferRevisionPhotoView: {
            altEn: string;
            altFr: string;
            fileName: string;
            id: string;
            isCover: boolean;
            liveMediaId?: string | null;
            mimeType: string;
            position: number;
            sizeBytes: number;
            sourcePropertyMediaId?: string | null;
            status: string;
            url?: string | null;
        };
        OfferRevisionSummaryView: {
            createdAt: string;
            decidedAt?: string | null;
            decidedByUserId?: string | null;
            decisionGuidance?: string | null;
            decisionReasonCode?: string | null;
            id: string;
            offerId: string;
            photoCount: number;
            price?: string | null;
            priceOnRequest: boolean;
            pricePeriod: string;
            proposedByUserId: string;
            recordNumber: string;
            status: string;
            submittedAt?: string | null;
            titleEn: string;
            titleFr: string;
            updatedAt: string;
            version: number;
        };
        OfferRevisionView: {
            addressLine: string;
            amenities: string[];
            areaSqm?: number | null;
            bathrooms?: number | null;
            bedrooms?: number | null;
            createdAt: string;
            decidedAt?: string | null;
            decidedByUserId?: string | null;
            decisionGuidance?: string | null;
            decisionReasonCode?: string | null;
            descriptionEn: string;
            descriptionFr: string;
            documentType?: string | null;
            houseRulesEn: string;
            houseRulesFr: string;
            id: string;
            latitude?: number | null;
            longitude?: number | null;
            neighborhood: string;
            offerId: string;
            offerKind: string;
            petsPolicy?: string | null;
            photos: components["schemas"]["OfferRevisionPhotoView"][];
            plotAreaSqm?: number | null;
            price?: string | null;
            priceOnRequest: boolean;
            pricePeriod: string;
            propertyId?: string | null;
            propertyType?: string | null;
            proposedByUserId: string;
            recordNumber: string;
            rooms?: number | null;
            smokingPolicy?: string | null;
            status: string;
            submittedAt?: string | null;
            titleEn: string;
            titleFr: string;
            updatedAt: string;
            version: number;
        };
        OfferSuggestions: {
            neighborhoods: components["schemas"]["SuggestNeighborhood"][];
            offers: components["schemas"]["SuggestOffer"][];
            propertyTypes: components["schemas"]["SuggestType"][];
        };
        OfferThreadMessages: {
            messages: components["schemas"]["Page_OfferMessageView"];
            thread: components["schemas"]["OfferThreadView"];
        };
        OfferThreadView: {
            buyerName: string;
            buyerUserId: string;
            createdAt: string;
            id: string;
            lastMessageAt: string;
            messageCount: number;
            offerId: string;
            ownerId: string;
            unreadCount: number;
        };
        OfferView: {
            accessibility: string[];
            bathroomCount: number;
            bedCount: number;
            bedroomCount: number;
            bookingMode: string;
            cancellation: components["schemas"]["CancellationView"];
            categoryCode?: string | null;
            mealPlan: string;
            nightly?: string | null;
            occupancyBasis: string;
            paymentCollection: string;
            propertyType: string;
            ratePlanId: string;
            remainingRooms?: number | null;
            total?: string | null;
            unitName: string;
            unitTypeId: string;
        };
        OfferWhatsappView: {
            whatsappNumber: string;
        };
        OpenCaseInput: {
            caseType: string;
            claimAmount?: string | null;
            ownerId?: string | null;
            reason: string;
            reservationId?: string | null;
        };
        OperationNotice: {
            message: string;
        };
        OperatorCancelInput: {
            expectedVersion: number;
            reason: string;
        };
        OperatorReservationCounts: {
            cancelled: number;
            checkedIn: number;
            checkedOut: number;
            confirmed: number;
            declined: number;
            expired: number;
            noShow: number;
            pendingPayment: number;
            requested: number;
            total: number;
        };
        OperatorReservationView: {
            adultCount: number;
            allowedActions: string[];
            approvalDeadlineAt?: string | null;
            assignedUnitCode?: string | null;
            assignmentId?: string | null;
            assignmentStart?: string | null;
            checkIn: string;
            checkOut: string;
            childCount: number;
            commissionAmount: string;
            commissionRateBps: number;
            createdAt: string;
            currency: string;
            guest?: null | components["schemas"]["GuestView"];
            id: string;
            itemId: string;
            netAmount: string;
            nights: components["schemas"]["NightLine"][];
            propertyId: string;
            propertyName: string;
            recordNumber: string;
            specialRequest?: string | null;
            specialRequestState: string;
            state: string;
            total: string;
            unitType?: Record<string, never> | null;
            unitTypeCoverUrl?: string | null;
            unitTypeId: string;
            unitTypeName: string;
            version: number;
        };
        Origin: {
            latitude: number;
            longitude: number;
        };
        OtpChannelResponse: {
            channel: string;
        };
        OverrideEffect: "ALLOW" | "DENY";
        OwnerAgreementView: {
            accepted: boolean;
            acceptedAt?: string | null;
            current?: null | components["schemas"]["AgreementView"];
        };
        OwnerContact: {
            guestContactEmail: string;
            guestContactPhone: string;
            ownerId: string;
            whatsappNumber?: string | null;
        };
        OwnerDecisionInput: {
            decision: string;
            reasonCode: string;
        };
        OwnerDocumentView: {
            createdAt: string;
            fileName: string;
            id: string;
            kind: string;
            mimeType: string;
            reasonCode?: string | null;
            sizeBytes: number;
            status: string;
        };
        OwnerFigures: components["schemas"]["DashboardFigures"] & {
            city: string;
            ownerId: string;
            ownerName: string;
        };
        OwnerMembership: {
            displayName: string;
            isPrimary: boolean;
            ownerId: string;
        };
        OwnerOverride: {
            effect: components["schemas"]["OverrideEffect"];
            id: string;
            ownerId: string;
            permission: string;
            userId: string;
        };
        OwnerReferenceView: {
            approveReasons: string[];
            documentKinds: string[];
            documentRejectReasons: string[];
            kinds: string[];
            reinstateReasons: string[];
            rejectReasons: string[];
            suspendReasons: string[];
        };
        OwnerReviewView: components["schemas"]["ReviewView"] & {
            guestName?: string | null;
        };
        OwnerStatusInput: {
            action: string;
            reasonCode: string;
        };
        OwnerStatusView: {
            ownerId: string;
            status: string;
        };
        Page_Amendment: {
            items: {
                createdAt: string;
                deltaAmount: string;
                expiresAt?: string | null;
                id: string;
                recordNumber: string;
                respondedAt?: string | null;
                state: string;
            }[];
            page: number;
            pageSize: number;
            total: number;
        };
        Page_Case: {
            items: {
                caseType: string;
                deadlineAt: string;
                id: string;
                recordNumber: string;
                state: string;
            }[];
            page: number;
            pageSize: number;
            total: number;
        };
        Page_ChatMessageView: {
            items: {
                body: string;
                createdAt: string;
                id: string;
                kind: string;
                senderAvatarUrl?: string | null;
                senderName?: string | null;
                senderSide: string;
            }[];
            page: number;
            pageSize: number;
            total: number;
        };
        Page_Guest: {
            items: {
                contactEmail?: string | null;
                contactPhone?: string | null;
                fullName: string;
                itemId: string;
                role: string;
            }[];
            page: number;
            pageSize: number;
            total: number;
        };
        Page_Image: {
            items: {
                altEn: string;
                altFr: string;
                id: string;
                isCover: boolean;
                url: string;
            }[];
            page: number;
            pageSize: number;
            total: number;
        };
        Page_Item: {
            items: {
                adultCount: number;
                checkIn: string;
                checkOut: string;
                childCount: number;
                id: string;
                quantity: number;
                subtotalAmount: string;
                unitCode?: string | null;
                unitTypeCoverUrl?: string | null;
                unitTypeId: string;
                unitTypeNameEn: string;
                unitTypeNameFr: string;
            }[];
            page: number;
            pageSize: number;
            total: number;
        };
        Page_OfferMessageView: {
            items: {
                body: string;
                createdAt: string;
                id: string;
                readAt?: string | null;
                senderRole: string;
                senderUserId: string;
                threadId: string;
            }[];
            page: number;
            pageSize: number;
            total: number;
        };
        Page_Timeline: {
            items: {
                action: string;
                createdAt: string;
                id: string;
                reason?: string | null;
            }[];
            page: number;
            pageSize: number;
            total: number;
        };
        PasswordChangeInput: {
            currentPassword: string;
            newPassword: string;
        };
        PaymentSchedule: {
            dueAtProperty: string;
            dueLater: string;
            dueNow: string;
        };
        PayoutAccountInput: {
            accountName: string;
            accountNumber: string;
            branch?: string | null;
            expectedVersion?: number | null;
            method: string;
            provider?: string | null;
        };
        PayoutAccountView: {
            accountName: string;
            accountNumber: string;
            branch?: string | null;
            method: string;
            ownerId: string;
            provider?: string | null;
            updatedAt: string;
            version: number;
        };
        PayoutInput: {
            payoutRef?: string | null;
            payoutState: string;
        };
        PayoutResult: {
            caseId: string;
            payoutState: string;
        };
        PendingAmendmentView: {
            checkIn: string;
            checkOut: string;
            delta: string;
            discount?: null | components["schemas"]["DiscountView"];
            expiresAt: string;
            id: string;
            nights: components["schemas"]["NightLine"][];
            recordNumber: string;
            total: string;
        };
        PermissionGrantView: {
            ownerId?: string | null;
            permission: string;
            scopeId?: string | null;
            scopeType: string;
        };
        PermissionView: {
            delegable: boolean;
            domain: string;
            name: string;
        };
        PlanPaymentActionInput: {
            expectedVersion: number;
        };
        PlanPaymentDecisionView: {
            id: string;
            status: string;
            subscriptionId?: string | null;
            version: number;
        };
        PlanPaymentRequestInput: {
            note?: string | null;
            paymentRef: string;
            planId: string;
        };
        PlanPaymentView: {
            amountCdf: number;
            createdAt: string;
            decidedAt?: string | null;
            id: string;
            note?: string | null;
            ownerId: string;
            ownerName: string;
            paymentRef?: string | null;
            planCode: string;
            planId: string;
            planNameEn: string;
            planNameFr: string;
            reasonCode?: string | null;
            recordNumber: string;
            status: string;
            version: number;
        };
        PlanQuotaView: {
            limit: number;
            pendingPayment?: null | components["schemas"]["PlanPaymentView"];
            plan: components["schemas"]["SubscriptionPlanView"];
            remaining: number;
            subscriptionEndsAt?: string | null;
            used: number;
        };
        PlanView: {
            bookingMode: string;
            cancellationPolicyVersionId: string;
            childNightlyAmount: string;
            id: string;
            mealPlan: string;
            occupancyBasis: string;
            paymentPolicyVersionId: string;
            status: string;
            unitTypeId: string;
            version: number;
        };
        PlatformCancelInput: {
            expectedVersion: number;
            reasonCode: string;
        };
        PolicyView: {
            content: Record<string, never>;
            id: string;
            kind: string;
            versionNumber: number;
        };
        PreferenceList: {
            items: components["schemas"]["PreferenceView"][];
        };
        PreferenceView: {
            email: boolean;
            eventKey: string;
            inApp: boolean;
            push: boolean;
        };
        PreferencesInput: {
            preferences: Record<string, never>;
        };
        PresetView: {
            audience: string;
            code: string;
            permissions: string[];
        };
        PreviewNight: {
            amount: string;
            explanation: components["schemas"]["NightExplanation"];
        };
        PricePreviewView: {
            currency: string;
            discount?: null | components["schemas"]["DiscountView"];
            nights: components["schemas"]["PreviewNight"][];
            propertyId: string;
            ratePlanId: string;
            subtotal: string;
            total: string;
            unitTypeId: string;
        };
        PriceStats: {
            average: string;
            currency: string;
            max: string;
            median: string;
            min: string;
        };
        ProductModules: {
            commissions: boolean;
            inventory: boolean;
            pricing: boolean;
            reservations: boolean;
            stays: boolean;
        };
        ProductOfferView: {
            code: string;
            icon: string;
            nameEn: string;
            nameFr: string;
            sortOrder: number;
        };
        ProductView: {
            modules: components["schemas"]["ProductModules"];
            offerKinds: components["schemas"]["ProductOfferView"][];
            propertyTypes: components["schemas"]["PropertyTypePublicView"][];
            stayEnabled: boolean;
        };
        ProfileInput: {
            firstName?: string | null;
            lastName?: string | null;
            preferredLanguage?: string | null;
        };
        PromotionView: {
            capAmount?: string | null;
            discountPercent: string;
            endDate?: string | null;
            id: string;
            minNights: number;
            priority: number;
            ratePlanId?: string | null;
            redeemed: number;
            redemptionLimit?: number | null;
            startDate?: string | null;
            status: string;
        };
        ProofResponse: {
            proof: string;
        };
        PropertyCompleteness: {
            missing: components["schemas"]["CompletenessIssue"][];
            percentage: number;
        };
        PropertyDetailView: {
            amenities: string[];
            city: string;
            description: string;
            id: string;
            media: components["schemas"]["MediaView"][];
            name: string;
            ownerName?: string | null;
            ratePlans: components["schemas"]["RatePlanView"][];
            recordNumber: string;
            timezone: string;
            unitTypes: components["schemas"]["UnitTypeView"][];
            verificationStatus: string;
        };
        PropertyDraftView: {
            form: Record<string, never>;
            id: string;
            ownerId: string;
            photos: components["schemas"]["DraftPhotoView"][];
            updatedAt: string;
        };
        PropertyFacts: {
            coverMediaId?: string | null;
            coverMediaMime?: string | null;
            coverMediaVersion?: number | null;
            fromAmount?: string | null;
            openReservations: number;
            pendingRequests: number;
            photoCount: number;
            unitCount: number;
            unitTypeCount: number;
        };
        PropertyGrantView: {
            permission: string;
            propertyId: string;
            userId: string;
        };
        PropertyMediaContent: {
            media: components["schemas"]["PropertyMediaView"];
            url: string;
        };
        PropertyMediaRemoved: {
            mediaId: string;
            status: string;
        };
        PropertyMediaView: {
            altEn: string;
            altFr: string;
            createdAt: string;
            fileName: string;
            id: string;
            isCover: boolean;
            mimeType: string;
            ownerId: string;
            rejectionReason?: string | null;
            sizeBytes: number;
            sortOrder: number;
            status: string;
            updatedAt: string;
            version: number;
        };
        PropertyTypeInput: {
            active?: boolean | null;
            fields?: string[];
            icon: string;
            nameEn: string;
            nameFr: string;
            offerKinds?: string[];
            requiredFields?: string[];
            sortOrder?: number | null;
        };
        PropertyTypePublicView: {
            code: string;
            fields: string[];
            icon: string;
            nameEn: string;
            nameFr: string;
            offerKinds: string[];
            requiredFields: string[];
            sortOrder: number;
        };
        PropertyTypeView: {
            active: boolean;
            code: string;
            fields: string[];
            icon: string;
            nameEn: string;
            nameFr: string;
            offerKinds: string[];
            propertyCount: number;
            requiredFields: string[];
            sortOrder: number;
            updatedAt: string;
        };
        PropertyView: {
            addressLine: string;
            amenities: unknown;
            areaSqm?: number | null;
            availableFrom?: string | null;
            bathrooms?: number | null;
            bedrooms?: number | null;
            buildingCondition?: string | null;
            checkInFrom?: string | null;
            checkInUntil?: string | null;
            checkOutBy?: string | null;
            city: string;
            completeness: components["schemas"]["PropertyCompleteness"];
            coverMediaId?: string | null;
            coverMediaMime?: string | null;
            coverMediaVersion?: number | null;
            createdAt: string;
            depositMonths?: number | null;
            descriptionEn: string;
            descriptionFr: string;
            distanceToMainRoadM?: number | null;
            documentType?: string | null;
            effectiveGuestContactEmail: string;
            effectiveGuestContactPhone: string;
            electricitySupply?: string | null;
            fencedPlot?: boolean | null;
            floorNumber?: number | null;
            fromAmount?: string | null;
            furnishedState?: string | null;
            guestContactEmail: string;
            guestContactPhone: string;
            hasCamera?: boolean | null;
            hasFence?: boolean | null;
            hasGuard?: boolean | null;
            houseRulesEn: string;
            houseRulesFr: string;
            id: string;
            latitude?: number | null;
            longitude?: number | null;
            minimumLeaseMonths?: number | null;
            nameEn: string;
            nameFr: string;
            neighborhood: string;
            openReservations: number;
            ownerId: string;
            parkingSpaces?: number | null;
            pendingRequests: number;
            petsPolicy?: string | null;
            photoCount: number;
            plotAreaSqm?: number | null;
            propertyType?: string | null;
            publishedRevision: number;
            recordNumber: string;
            roadAccess?: string | null;
            rooms?: number | null;
            smokingPolicy?: string | null;
            status: string;
            timezone: string;
            totalFloors?: number | null;
            unitCount: number;
            unitTypeCount: number;
            updatedAt: string;
            verificationStatus: string;
            version: number;
            waterSupply?: string | null;
            yearBuilt?: number | null;
        };
        ProposeInput: {
            checkIn: string;
            checkOut: string;
        };
        PublicAmenityView: {
            code: string;
            groupCode: string;
            groupNameEn: string;
            groupNameFr: string;
            icon: string;
            nameEn: string;
            nameFr: string;
        };
        PublicOfferDetail: {
            amenities: components["schemas"]["PublicAmenityView"][];
            areaSqm?: number | null;
            availableFrom?: string | null;
            bathrooms?: number | null;
            bedrooms?: number | null;
            buildingCondition?: string | null;
            city: string;
            contactMask?: string | null;
            depositMonths?: number | null;
            descriptionEn: string;
            descriptionFr: string;
            distanceToMainRoadM?: number | null;
            documentType?: string | null;
            electricitySupply?: string | null;
            expiresAt?: string | null;
            fencedPlot?: boolean | null;
            floorNumber?: number | null;
            furnishedState?: string | null;
            hasCamera?: boolean | null;
            hasFence?: boolean | null;
            hasGuard?: boolean | null;
            houseRulesEn: string;
            houseRulesFr: string;
            id: string;
            latitude?: number | null;
            longitude?: number | null;
            minimumLeaseMonths?: number | null;
            neighborhood: string;
            offerKind: string;
            ownerDisplayName: string;
            ownerId: string;
            ownerSince?: string | null;
            ownerVerified: boolean;
            parkingSpaces?: number | null;
            petsPolicy?: string | null;
            photos: components["schemas"]["OfferPhotoView"][];
            plotAreaSqm?: number | null;
            price?: string | null;
            priceOnRequest: boolean;
            pricePeriod: string;
            propertyNameEn: string;
            propertyNameFr: string;
            propertyType?: string | null;
            publishedAt?: string | null;
            recordNumber: string;
            roadAccess?: string | null;
            rooms?: number | null;
            smokingPolicy?: string | null;
            titleEn: string;
            titleFr: string;
            totalFloors?: number | null;
            waterSupply?: string | null;
            yearBuilt?: number | null;
        };
        PublicOfferItem: {
            amenities: components["schemas"]["PublicAmenityView"][];
            areaSqm?: number | null;
            availableFrom?: string | null;
            bedrooms?: number | null;
            city: string;
            coverPhotoUrl?: string | null;
            descriptionEn: string;
            descriptionFr: string;
            furnishedState?: string | null;
            id: string;
            latitude?: number | null;
            longitude?: number | null;
            neighborhood: string;
            offerKind: string;
            parkingSpaces?: number | null;
            plotAreaSqm?: number | null;
            price?: string | null;
            priceOnRequest: boolean;
            pricePeriod: string;
            propertyNameEn: string;
            propertyNameFr: string;
            propertyType?: string | null;
            publishedAt?: string | null;
            recordNumber: string;
            titleEn: string;
            titleFr: string;
        };
        PushTokenInput: {
            appVersion?: string | null;
            deviceId: string;
            platform: string;
            token: string;
        };
        PushTokenRemoval: {
            token: string;
        };
        QueueItem: components["schemas"]["PropertyFacts"] & {
            changedFields: number;
            city: string;
            isFirstSubmission: boolean;
            neighborhood: string;
            ownerId: string;
            ownerName: string;
            propertyId: string;
            propertyNameEn: string;
            reviewStatus: string;
            revisionId: string;
            revisionNumber: number;
            submittedAt?: string | null;
        };
        QuoteRequest: {
            adultCount: number;
            checkIn: string;
            checkOut: string;
            childCount?: number;
            propertyId: string;
            ratePlanId: string;
            unitTypeId: string;
        };
        QuoteView: {
            adultCount: number;
            cancellationDeadline?: string | null;
            checkIn: string;
            checkOut: string;
            childCount: number;
            currency: string;
            discount?: null | components["schemas"]["DiscountView"];
            expired: boolean;
            expiresAt: string;
            id: string;
            nights: components["schemas"]["NightLine"][];
            paymentSchedule: components["schemas"]["PaymentSchedule"];
            policies: Record<string, never>;
            propertyId: string;
            ratePlanId: string;
            subtotal?: string | null;
            total: string;
            unitTypeCoverUrl?: string | null;
            unitTypeId: string;
        };
        RateInput: {
            note?: string | null;
            rate: string;
            reasonCode: string;
        };
        RatePlanView: {
            bookingMode: string;
            cancellation?: unknown;
            id: string;
            mealPlan: string;
            nightly?: string | null;
            occupancyBasis: string;
            payment?: unknown;
            unitTypeId: string;
        };
        RateRow: {
            changedByUserId: string;
            createdAt: string;
            effectiveFrom: string;
            id: string;
            note?: string | null;
            rateBps: number;
            reasonCode: string;
        };
        RateSet: {
            id: string;
            ownerId: string;
            rateBps: number;
        };
        ReadMessagesInput: {
            messageId: string;
        };
        ReadMessagesResult: {
            marked: boolean;
        };
        ReadView: {
            marked: boolean;
        };
        ReadinessView: {
            blockers: string[];
            ready: boolean;
        };
        RecordEngagementInput: {
            device?: string | null;
            events: components["schemas"]["EngagementEventInput"][];
            sessionId: string;
            source?: string | null;
            visitorId: string;
        };
        RefreshRequest: {
            refreshToken: string;
        };
        RegisterDeviceInput: {
            appVersion?: string | null;
            deviceId?: string | null;
            deviceKind?: string | null;
            locale?: string | null;
            platform: string;
            pushToken?: string | null;
            timezone?: string | null;
        };
        RegisterRequest: {
            botSolution?: string | null;
            botToken?: string | null;
            channel: string;
            cityCode: string;
            contact: string;
            firstName?: string | null;
            language?: string | null;
            lastName?: string | null;
            password: string;
            preferredLanguage?: string | null;
            proof: string;
            website?: string | null;
        };
        RemoveBlockInput: {
            expectedVersion: number;
        };
        RemoveMediaInput: {
            expectedVersion: number;
        };
        RemoveOfferMediaInput: {
            expectedVersion: number;
        };
        RemoveRevisionMediaInput: {
            expectedRevisionVersion: number;
        };
        RemovedRule: {
            id: string;
        };
        ReorderMediaInput: {
            mediaIds: string[];
        };
        ReorderOfferMediaInput: {
            expectedVersion: number;
            mediaIds: string[];
        };
        ReorderRevisionMediaInput: {
            expectedRevisionVersion: number;
            mediaIds: string[];
        };
        ReplyReviewInput: {
            reply: string;
        };
        ReservationRow: {
            bookingMode: string;
            checkIn?: string | null;
            checkOut?: string | null;
            city: string;
            commissionAmount: string;
            createdAt: string;
            guestName?: string | null;
            id: string;
            nights?: number | null;
            openCases: number;
            operatorId: string;
            operatorName: string;
            operatorNetAmount: string;
            propertyId: string;
            propertyNameEn: string;
            propertyNameFr: string;
            recordNumber: string;
            source: string;
            state: string;
            totalAmount: string;
            unitTypeCoverUrl?: string | null;
            unitTypeId?: string | null;
            unitTypeNameEn?: string | null;
            unitTypeNameFr?: string | null;
        };
        ReservationSummary: {
            awaitingPayment: number;
            cancelled: number;
            checkedIn: number;
            confirmed: number;
            noShow: number;
            requested: number;
            revenue: string;
            total: number;
        };
        ReservationView: {
            adultCount: number;
            approvalDeadlineAt?: string | null;
            checkIn: string;
            checkOut: string;
            childCount: number;
            currency: string;
            discount?: null | components["schemas"]["DiscountView"];
            guest: components["schemas"]["GuestView"];
            holdExpiresAt?: string | null;
            id: string;
            nights: components["schemas"]["NightLine"][];
            paymentRequired: boolean;
            propertyId: string;
            ratePlanId: string;
            recordNumber: string;
            specialRequest?: string | null;
            specialRequestState: string;
            state: string;
            total: string;
            unitTypeCoverUrl?: string | null;
            unitTypeId: string;
            unitTypeImages: components["schemas"]["TripImageView"][];
            version: number;
        };
        RestrictionOperation: {
            action: string;
            basis?: string | null;
            endDate?: string | null;
            kind?: string | null;
            restrictionId?: string | null;
            startDate?: string | null;
            unitTypeId?: string | null;
            value?: number | null;
        };
        RestrictionView: {
            basis: string;
            createdAt: string;
            endDate?: string | null;
            id: string;
            kind: string;
            propertyId: string;
            removedAt?: string | null;
            startDate?: string | null;
            unitTypeId?: string | null;
            value?: number | null;
            version: number;
        };
        ReviewView: {
            comment?: string | null;
            createdAt: string;
            id: string;
            operatorRepliedAt?: string | null;
            operatorReply?: string | null;
            propertyId: string;
            rating: number;
            status: string;
            unitTypeCoverUrl?: string | null;
            unitTypeId?: string | null;
            unitTypeNameEn?: string | null;
            unitTypeNameFr?: string | null;
        };
        RevisionAction: {
            expectedVersion: number;
        };
        RevisionMediaFromPropertyInput: {
            expectedRevisionVersion: number;
            propertyMediaIds: string[];
        };
        RevisionMediaInput: {
            altEn?: string;
            altFr?: string;
            contentBase64: string;
            expectedRevisionVersion: number;
            fileName: string;
            mimeType: string;
        };
        RevisionSummary: {
            authorUserId: string;
            createdAt: string;
            id: string;
            propertyId: string;
            reviewGuidance?: string | null;
            reviewReasons: unknown;
            reviewStatus: string;
            reviewedAt?: string | null;
            revisionNumber: number;
            submittedAt?: string | null;
            updatedAt: string;
            version: number;
        };
        RevisionView: components["schemas"]["RevisionSummary"] & {
            content: components["schemas"]["ListingContent"];
        };
        RuleUse: {
            adjustment: string;
            amount: string;
            priority: number;
            reason?: string | null;
            ruleId: string;
            status: string;
        };
        RuleView: {
            adjustmentType: string;
            amount: string;
            endDate?: string | null;
            id: string;
            priority: number;
            ratePlanId: string;
            startDate?: string | null;
            weekdays: number[];
        };
        SaveDraftInput: {
            form: Record<string, never>;
        };
        SavedCatalogItem: {
            code: string;
        };
        SavedSearchRemoved: {
            removedAt: string;
            savedSearchId: string;
        };
        SavedSearchView: {
            alertConsent: boolean;
            createdAt: string;
            id: string;
            parameters: unknown;
        };
        SearchHit: {
            amenities: string[];
            best: components["schemas"]["OfferView"];
            cover?: null | components["schemas"]["CoverView"];
            distanceKm?: number | null;
            id: string;
            instantBooking: boolean;
            name: string;
            offers: components["schemas"]["OfferView"][];
            reviewCount: number;
            verificationStatus: string;
            verifiedRating?: number | null;
        };
        SearchQuery: {
            accessibility: string[];
            adults: number;
            amenities: string[];
            categories: string[];
            checkIn?: string | null;
            checkOut?: string | null;
            childAges: number[];
            children: number;
            instantBooking: boolean;
            maxDistanceKm?: number | null;
            maxPenaltyPercent?: number | null;
            mealPlans: string[];
            minFreeCancellationHours?: number | null;
            origin?: null | components["schemas"]["Origin"];
            page: number;
            pageSize: number;
            paymentCollections: string[];
            priceMaxMinor?: number | null;
            priceMinMinor?: number | null;
            propertyId?: string | null;
            propertyTypes: string[];
            search?: string | null;
            sort: string;
        };
        SearchResponse: {
            dataAsOf: string;
            engineVersion: number;
            facets: components["schemas"]["Facets"];
            fingerprint: string;
            items: components["schemas"]["SearchHit"][];
            meta: components["schemas"]["Meta"];
            page: number;
            pageSize: number;
            query: components["schemas"]["SearchQuery"];
            stats: components["schemas"]["Stats"];
            total: number;
        };
        SellerProfile: {
            city: string;
            contactMask?: string | null;
            displayName: string;
            followers: number;
            id: string;
            kind: string;
            liveOffers: number;
            logoUrl?: string | null;
            memberSince: string;
            verified: boolean;
        };
        SendMessage: {
            body: string;
        };
        SendMessageInput: {
            body: string;
        };
        SendOfferMessageInput: {
            body: string;
        };
        SessionOwner: {
            displayName: string;
            isPrimary: boolean;
            logoUrl?: string | null;
            ownerId: string;
        };
        SessionUser: {
            avatarUrl?: string | null;
            city: string;
            email?: string | null;
            firstName?: string | null;
            id: string;
            lastName?: string | null;
            phone?: string | null;
            preferredLanguage: string;
            role: string;
        };
        SessionView: {
            owners: components["schemas"]["SessionOwner"][];
            permissions: components["schemas"]["PermissionGrantView"][];
            user: components["schemas"]["SessionUser"];
        };
        SetImageInput: {
            content: string;
            mimeType: string;
        };
        SetMemberPermissions: {
            permissions: string[];
        };
        SetOwnerOverride: {
            effect: components["schemas"]["OverrideEffect"];
            permission: string;
        };
        SetPlatformPermissions: {
            permissions: string[];
        };
        SetPropertyGrants: {
            permissions: string[];
            propertyId: string;
        };
        SetStatus: {
            status: string;
        };
        SettingView: {
            changed: boolean;
            defaultValue: number;
            key: string;
            max: number;
            min: number;
            unit: string;
            updatedAt?: string | null;
            updatedByUserId?: string | null;
            value: number;
        };
        SettingsView: {
            city: string;
            items: components["schemas"]["SettingView"][];
        };
        SettlementActionInput: {
            expectedVersion: number;
            paymentRef?: string | null;
            reasonCode?: string | null;
        };
        SettlementDetailView: components["schemas"]["SettlementView"] & {
            items: components["schemas"]["SettlementItemView"][];
        };
        SettlementItemView: {
            baseAmount: string;
            commissionAmount: string;
            earnedAt: string;
            id: string;
            rateBps: number;
            reservationId: string;
            reservationReference?: string | null;
        };
        SettlementView: {
            commissionTotal: string;
            createdAt: string;
            id: string;
            paymentRef?: string | null;
            periodFrom: string;
            periodTo: string;
            reasonCode?: string | null;
            recordNumber: string;
            reservationCount: number;
            state: string;
            updatedAt: string;
            version: number;
        };
        SpecialRequestDecisionInput: {
            decision: string;
            expectedVersion: number;
        };
        StartConversation: {
            body?: string | null;
            kind: string;
            ownerId?: string | null;
            subjectId?: string | null;
            userId?: string | null;
        };
        StatementInput: {
            body: string;
            party: string;
        };
        StatementRow: {
            body: string;
            createdAt: string;
            id: string;
            party: string;
            recordNumber: string;
        };
        Stats: {
            distance?: null | components["schemas"]["DistanceStats"];
            instantBookingCount: number;
            offerCount: number;
            price?: null | components["schemas"]["PriceStats"];
            pricedCount: number;
            resultCount: number;
        };
        SubmitReviewInput: {
            comment?: string | null;
            rating: number;
        };
        SubscriptionPlanView: {
            activeOfferLimit: number;
            code: string;
            createdAt: string;
            id: string;
            isFree: boolean;
            nameEn: string;
            nameFr: string;
            periodDays?: number | null;
            position: number;
            priceCdf: number;
            status: string;
            version: number;
        };
        SuggestNeighborhood: {
            count: number;
            value: string;
        };
        SuggestOffer: {
            id: string;
            neighborhood: string;
            titleEn: string;
            titleFr: string;
        };
        SuggestType: {
            code: string;
            count: number;
            nameEn: string;
            nameFr: string;
        };
        TaskView: {
            assigneeUserId?: string | null;
            checklist: string[];
            completedAt?: string | null;
            createdAt: string;
            id: string;
            physicalUnitId?: string | null;
            priority: string;
            propertyId: string;
            recordNumber: string;
            reservationItemId?: string | null;
            state: string;
            taskType: string;
            updatedAt: string;
            version: number;
        };
        TemplateInput: {
            accessibility?: string[];
            baseNightlyAmount: string;
            bathroomCount?: number;
            bedCount?: number;
            bedroomCount?: number;
            categoryCode: string;
            descriptionEn?: string;
            descriptionFr?: string;
            expectedVersion?: number | null;
            inventoryModel: string;
            maxAdults: number;
            maxChildren?: number;
            nameEn: string;
            nameFr: string;
            ownerId: string;
            status?: string | null;
        };
        TemplateView: {
            accessibility: unknown;
            baseNightlyAmount: string;
            bathroomCount: number;
            bedCount: number;
            bedroomCount: number;
            categoryCode: string;
            cityId: string;
            coverUrl?: string | null;
            descriptionEn: string;
            descriptionFr: string;
            id: string;
            imageCount: number;
            inventoryModel: string;
            maxAdults: number;
            maxChildren: number;
            nameEn: string;
            nameFr: string;
            ownerId: string;
            status: string;
            unitTypeCount: number;
            updatedAt: string;
            version: number;
        };
        Timings: {
            candidates: number;
            pricing: number;
            total: number;
        };
        TokenResponse: {
            accessToken: string;
            refreshToken: string;
        };
        TopupInput: {
            amount: string;
            note?: string | null;
            paymentRef?: string | null;
            reasonCode: string;
        };
        TransferView: {
            expiresAt: string;
            fromName?: string | null;
            fromUserId: string;
            id: string;
            ownerId: string;
            requestedAt: string;
            resolvedAt?: string | null;
            status: string;
            toName?: string | null;
            toUserId: string;
        };
        TransitionInput: {
            action: string;
            expectedVersion: number;
        };
        TripImageView: {
            altEn: string;
            altFr: string;
            id: string;
            url: string;
        };
        UnitOptionView: {
            id: string;
            localCode: string;
        };
        UnitType: {
            id: string;
            images: components["schemas"]["Page_Image"];
            nameEn: string;
            nameFr: string;
        };
        UnitTypeView: {
            bathroomCount: number;
            bedCount: number;
            bedroomCount: number;
            coverUrl?: string | null;
            description: string;
            id: string;
            images: components["schemas"]["ImageView"][];
            maxAdults: number;
            maxChildren: number;
            name: string;
        };
        UnreadCount: {
            unread: number;
        };
        UnreadView: {
            unreadConversations: number;
        };
        UpdateMediaInput: {
            altEn?: string | null;
            altFr?: string | null;
            expectedVersion: number;
            isCover?: boolean | null;
            sortOrder?: number | null;
        };
        UpdateOfferInput: {
            addressLine?: string | null;
            amenities?: string[] | null;
            areaSqm?: number | null;
            bathrooms?: number | null;
            bedrooms?: number | null;
            clearFields?: string[];
            descriptionEn?: string | null;
            descriptionFr?: string | null;
            documentType?: string | null;
            expectedVersion: number;
            houseRulesEn?: string | null;
            houseRulesFr?: string | null;
            latitude?: number | null;
            longitude?: number | null;
            neighborhood?: string | null;
            offerKind?: string | null;
            petsPolicy?: string | null;
            plotAreaSqm?: number | null;
            price?: string | null;
            priceOnRequest?: boolean | null;
            propertyId?: string | null;
            propertyType?: string | null;
            rooms?: number | null;
            smokingPolicy?: string | null;
            titleEn?: string | null;
            titleFr?: string | null;
        };
        UpdateOfferMediaInput: {
            altEn?: string | null;
            altFr?: string | null;
            expectedVersion: number;
            isCover?: boolean | null;
            position?: number | null;
        };
        UpdateOfferRevisionInput: {
            addressLine?: string | null;
            amenities?: string[] | null;
            areaSqm?: number | null;
            bathrooms?: number | null;
            bedrooms?: number | null;
            clearFields?: string[];
            descriptionEn?: string | null;
            descriptionFr?: string | null;
            documentType?: string | null;
            expectedVersion: number;
            houseRulesEn?: string | null;
            houseRulesFr?: string | null;
            latitude?: number | null;
            longitude?: number | null;
            neighborhood?: string | null;
            offerKind?: string | null;
            petsPolicy?: string | null;
            plotAreaSqm?: number | null;
            price?: string | null;
            priceOnRequest?: boolean | null;
            propertyType?: string | null;
            rooms?: number | null;
            smokingPolicy?: string | null;
            titleEn?: string | null;
            titleFr?: string | null;
        };
        UpdateOwnerContact: {
            guestContactEmail: string;
            guestContactPhone: string;
            whatsappNumber?: string | null;
        };
        UpdatePlanInput: {
            bookingMode?: string | null;
            childNightlyAmount?: string | null;
            expectedVersion: number;
            idempotencyKey?: string | null;
            mealPlan?: string | null;
            status?: string | null;
        };
        UpdatePromotionInput: {
            idempotencyKey?: string | null;
            redemptionLimit?: number | null;
            status?: string | null;
        };
        UpdateRevision: {
            content: components["schemas"]["ListingContent"];
            expectedVersion: number;
        };
        UpdateRevisionMediaInput: {
            altEn?: string | null;
            altFr?: string | null;
            expectedRevisionVersion: number;
            isCover?: boolean | null;
            position?: number | null;
        };
        UpdateSettingInput: {
            reasonCode: string;
            value: number;
        };
        UpdateSubscriptionPlanInput: {
            activeOfferLimit?: number | null;
            expectedVersion: number;
            nameEn?: string | null;
            nameFr?: string | null;
            periodDays?: number | null;
            position?: number | null;
            priceCdf?: number | null;
            status?: string | null;
        };
        UpdateUnitTypeInput: {
            accessibility?: string[];
            bathroomCount?: number;
            bedCount?: number;
            bedroomCount?: number;
            categoryCode: string;
            descriptionEn?: string;
            descriptionFr?: string;
            expectedVersion: number;
            idempotencyKey?: string | null;
            maxAdults: number;
            maxChildren?: number;
            nameEn: string;
            nameFr: string;
            sellableQuantity: number;
        };
        UpdateWishlist: {
            name?: string | null;
            visibility?: string | null;
        };
        UpdatedSetting: {
            key: string;
            value: number;
        };
        VerifyOtpInput: {
            channel: string;
            code: string;
            contact: string;
        };
        VersionedAction: {
            expectedVersion: number;
        };
        ViewRecorded: {
            offerId: string;
            viewCount: number;
        };
        Violation: {
            code: string;
            params: unknown;
        };
        WishlistItem: {
            addedAt: string;
            name: string;
            propertyId: string;
        };
        WishlistView: {
            createdAt: string;
            id: string;
            itemCount: number;
            name: string;
            visibility: string;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    admin_accommodation_categories_list: {
        parameters: {
            query?: {
                search?: string;
                status?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_CategoryView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_accommodation_categories_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CategoryInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_CategoryView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_accommodation_categories_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                code: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CategoryInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_CategoryView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_accommodation_templates_list: {
        parameters: {
            query?: {
                ownerId?: string;
                search?: string;
                status?: string;
                categoryCode?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_TemplateView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_accommodation_templates_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TemplateInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_TemplateView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_accommodation_templates_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                templateId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TemplateInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_TemplateView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_template_media_list: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                templateId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_PropertyMediaView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_template_media_add: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                templateId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyMediaView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_template_media_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                templateId: string;
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RemoveMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyMediaRemoved"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_template_media_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                templateId: string;
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyMediaView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_template_media_content: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                templateId: string;
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyMediaContent"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_agent_consumption_owners: {
        parameters: {
            query?: {
                q?: string;
                sort?: string;
                descending?: boolean;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AgentConsumptionOwnerView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_agent_consumption_ledger: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AgentLedgerRowView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_agent_consumption_tasks: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AgentConsumptionTaskView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_agent_consumption_summary: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentConsumptionSummaryView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_agent_credit_adjust: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AgentAdjustmentInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentAdjustmentView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_agent_credit_packs_list: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_AgentAdminPackView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_agent_credit_packs_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AgentPackCreateInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentAdminPackView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_agent_credit_packs_order: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AgentPackOrderInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_AgentAdminPackView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_agent_credit_packs_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                credits: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AgentPackUpdateInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentAdminPackView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_agent_credit_purchases_list: {
        parameters: {
            query?: {
                status?: string;
                q?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AgentPurchaseView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_agent_credit_purchases_decide: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                purchaseId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AgentPurchaseDecisionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentPurchaseDecisionView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_agent_owner_terms_list: {
        parameters: {
            query?: {
                q?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AgentOwnerTermsView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_agent_owner_terms_set: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AgentOwnerTermsInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentOwnerTermsResult"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_agent_pricing_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentPricingView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_agent_pricing_set: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AgentPricingInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentPricingView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_agreements_list: {
        parameters: {
            query?: {
                status?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AgreementView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_agreements_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AgreementInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgreementView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_agreements_publish: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                agreementId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgreementView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_agreements_retire: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                agreementId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgreementView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_amenities_list: {
        parameters: {
            query?: {
                locale?: string;
                search?: string;
                status?: string;
                groupCode?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_Amenity"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_amenities_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AmenityWrite"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_SavedCatalogItem"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_amenities_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                code: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AmenityWrite"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_SavedCatalogItem"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_amenity_groups_list: {
        parameters: {
            query?: {
                locale?: string;
                search?: string;
                status?: string;
                groupCode?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AmenityGroup"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_amenity_groups_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GroupWrite"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_SavedCatalogItem"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_amenity_groups_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                code: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GroupWrite"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_SavedCatalogItem"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_analytics: {
        parameters: {
            query?: {
                days?: number;
                ownerId?: string;
                propertyId?: string;
                offerId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AnalyticsView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_inventory_blocks_list: {
        parameters: {
            query?: {
                propertyId?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_BlockView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_inventory_blocks_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateBlockInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_BlockView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_inventory_blocks_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                blockId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RemoveBlockInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_BlockView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_inventory_calendar_get: {
        parameters: {
            query: {
                propertyId: string;
                from: string;
                to: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_InventoryCalendarView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_cases_list: {
        parameters: {
            query?: {
                state?: string;
                caseType?: string;
                ownerId?: string;
                overdue?: boolean;
                escalated?: boolean;
                assignee?: string;
                search?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AdminCaseItem"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_cases_open: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AdminOpenCaseInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AdminCaseItem"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_case_assignees_list: {
        parameters: {
            query?: {
                search?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_CaseAssignee"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_cases_evidence: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                evidenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AdminEvidenceContent"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_cases_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                caseId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AdminCaseDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_cases_assign: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                caseId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AssignCaseInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AdminCaseItem"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_cases_close: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                caseId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CloseCaseInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AdminCaseItem"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_cases_escalate: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                caseId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EscalateCaseInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AdminCaseItem"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_chat_list: {
        parameters: {
            query?: {
                ownerId?: string;
                kind?: string;
                status?: string;
                unread?: boolean;
                search?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_ChatConversationView"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_chat_start: {
        parameters: {
            query?: {
                ownerId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StartConversation"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ChatConversationView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_chat_assign: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                conversationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AssignStaff"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ChatConversationView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_chat_messages: {
        parameters: {
            query?: {
                ownerId?: string;
                afterId?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                conversationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ConversationMessages"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_chat_send: {
        parameters: {
            query?: {
                ownerId?: string;
            };
            header?: never;
            path: {
                conversationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SendMessage"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ChatMessageView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_chat_read: {
        parameters: {
            query?: {
                ownerId?: string;
            };
            header?: never;
            path: {
                conversationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReadView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_chat_status: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                conversationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetStatus"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ChatConversationView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_chat_unread: {
        parameters: {
            query?: {
                ownerId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_UnreadView"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_claims_list: {
        parameters: {
            query?: {
                status?: string;
                ownerId?: string;
                search?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_ClaimRow"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_claims_summary: {
        parameters: {
            query?: {
                status?: string;
                ownerId?: string;
                search?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ClaimSummary"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_claims_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                caseId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ClaimDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_claims_decide: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                caseId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DecideInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ClaimDecisionResult"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_claims_payout: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                caseId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PayoutInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PayoutResult"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_claims_statement: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                caseId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StatementInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_StatementRow"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_commission_settlements_list: {
        parameters: {
            query?: {
                ownerId?: string;
                state?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_SettlementView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_commission_settlements_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateSettlementInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_SettlementDetailView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_commission_settlements_approve: {
        parameters: {
            query: {
                ownerId: string;
            };
            header?: never;
            path: {
                batchId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SettlementActionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_SettlementView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_commission_settlements_fail: {
        parameters: {
            query: {
                ownerId: string;
            };
            header?: never;
            path: {
                batchId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SettlementActionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_SettlementView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_commission_settlements_pay: {
        parameters: {
            query: {
                ownerId: string;
            };
            header?: never;
            path: {
                batchId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SettlementActionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_SettlementView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_commission_settlements_get: {
        parameters: {
            query: {
                ownerId: string;
            };
            header?: never;
            path: {
                settlementId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_SettlementDetailView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_commission_rate_current: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_CurrentRate"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_commission_rate_set: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RateInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_RateSet"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_commission_rate_history: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_RateRow"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_credit_accounts_list: {
        parameters: {
            query?: {
                ownerId?: string;
                status?: string;
                search?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AccountRow"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_credit_detail: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_CreditDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_credit_adjust: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AdjustInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_BalanceView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_credit_ledger: {
        parameters: {
            query?: {
                type?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AdminLedgerRow"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_credit_topup: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TopupInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_BalanceView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_credit_summary: {
        parameters: {
            query?: {
                ownerId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_CreditSummary"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_dashboard_summary: {
        parameters: {
            query?: {
                from?: string;
                to?: string;
                ownerId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_DashboardSummary"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_dashboard_owners: {
        parameters: {
            query?: {
                from?: string;
                to?: string;
                ownerId?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_OwnerFigures"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_admin_documents: {
        parameters: {
            query?: {
                kind?: string;
                entityId?: string;
                page?: number;
                pageSize?: number;
            };
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_DocumentView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_admin_document_preview: {
        parameters: {
            query?: {
                locale?: string;
            };
            header?: never;
            path: {
                kind: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/pdf": number[];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_admin_document_download: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/pdf": number[];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_guests_list: {
        parameters: {
            query?: {
                search?: string;
                flag?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_GuestItem"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_guest_detail: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_GuestItem"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_guest_bookings: {
        parameters: {
            query?: {
                city?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_GuestBooking"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_inventory_defaults_update: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["InventoryDefaultsInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_InventoryDefaultsResult"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_listing_queue: {
        parameters: {
            query?: {
                status?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_QueueItem"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_listing_revision_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                revisionId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AdminRevisionView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_listing_decide: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                revisionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ListingDecisionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_RevisionView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_property_media_content: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyMediaContent"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_admin_preferences: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PreferenceList"];
                };
            };
        };
    };
    notifications_admin_set_preference: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PreferenceView"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PreferenceView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_admin_list: {
        parameters: {
            query?: {
                locale?: string;
                unreadOnly?: boolean;
                page?: number;
                pageSize?: number;
            };
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_NotificationView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_admin_mark_all_read: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MarkedCount"];
                };
            };
        };
    };
    notifications_admin_unread_count: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_UnreadCount"];
                };
            };
        };
    };
    notifications_admin_mark_read: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MarkedCount"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_offer_kinds_list: {
        parameters: {
            query?: {
                search?: string;
                status?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_OfferKindView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_offer_kinds_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OfferKindInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferKindView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_offer_kinds_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                code: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OfferKindInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferKindView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_offer_reports_list: {
        parameters: {
            query?: {
                status?: string;
                reasonCode?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AdminReportItem"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_offer_reports_decide: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reportId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DecideReportInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferReportDecision"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_offers_list: {
        parameters: {
            query?: {
                propertyId?: string;
                status?: string;
                offerKind?: string;
                owner?: string;
                q?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AdminOfferItem"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_offers_bulk_decide: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BulkDecisionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_BulkDecisionResult"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_offers_summary: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AdminOffersSummary"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_offers_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                offerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AdminOfferDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_offers_decide: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                offerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OfferDecisionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferActionView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_offer_revision_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                offerId: string;
                revisionId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferRevisionView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_offer_revision_decide: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                offerId: string;
                revisionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OfferRevisionDecisionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferRevisionView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_owner_applications_list: {
        parameters: {
            query?: {
                status?: string;
                search?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AdminApplicationView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_owner_application_detail: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                applicationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ApplicationView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_owner_application_decide: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                applicationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OwnerDecisionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ApplicationView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_owner_document_review: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                applicationId: string;
                documentId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DocumentReview"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OwnerDocumentView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_owners_list: {
        parameters: {
            query?: {
                status?: string;
                search?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AdminOwnerView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_payout_account_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Option_PayoutAccountView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_owner_status_change: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OwnerStatusInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OwnerStatusView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_plan_payments_list: {
        parameters: {
            query?: {
                status?: string;
                q?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_PlanPaymentView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_plan_payments_decide: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                paymentId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DecidePlanPaymentInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PlanPaymentDecisionView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_plans_list: {
        parameters: {
            query?: {
                status?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_SubscriptionPlanView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_plans_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateSubscriptionPlanInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_SubscriptionPlanView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_plans_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                planId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateSubscriptionPlanInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_SubscriptionPlanView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_properties_list: {
        parameters: {
            query?: {
                status?: string;
                ownerId?: string;
                search?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AdminPropertyItem"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_properties_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePropertyInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_properties_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AdminPropertyDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_properties_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AdminUpdateInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_properties_lifecycle: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LifecycleInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_property_media_list: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_PropertyMediaView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_property_media_add: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyMediaView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_property_media_reorder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReorderMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_PropertyMediaView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_property_media_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RemoveMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyMediaRemoved"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_property_media_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyMediaView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_price_preview: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["QuoteRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PricePreviewView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_promotions_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AdminPromotionView"];
                };
            };
        };
    };
    admin_promotions_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
                promotionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdatePromotionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PromotionView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_promotions_funding_set: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
                promotionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FundingInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AdminPromotionView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_rate_plans_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_PlanView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_rate_plans_create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePlanInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PlanView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_rate_plans_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
                ratePlanId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdatePlanInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PlanView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_rate_rules_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                propertyId: string;
                ratePlanId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_RuleView"];
                };
            };
        };
    };
    admin_rate_rules_create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
                ratePlanId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateRuleInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_RuleView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_rate_rules_remove: {
        parameters: {
            query?: {
                idempotencyKey?: string;
            };
            header?: never;
            path: {
                propertyId: string;
                ratePlanId: string;
                ruleId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_RemovedRule"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_properties_reinstate: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ModerationInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_properties_revisions: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_RevisionSummary"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_properties_suspend: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ModerationInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_inventory_unit_types_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_UnitTypeView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_inventory_unit_types_create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateUnitTypeInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_UnitTypeView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_inventory_unit_types_archive: {
        parameters: {
            query?: {
                expectedVersion?: number;
            };
            header?: never;
            path: {
                propertyId: string;
                unitTypeId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_UnitTypeView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_inventory_unit_types_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
                unitTypeId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateUnitTypeInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_UnitTypeView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_property_types_list: {
        parameters: {
            query?: {
                search?: string;
                status?: string;
                offerKind?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_PropertyTypeView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_property_types_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PropertyTypeInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyTypeView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_property_types_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                code: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PropertyTypeInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyTypeView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_admin_register_token: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PushTokenInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MarkedCount"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_admin_remove_token: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PushTokenRemoval"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MarkedCount"];
                };
            };
        };
    };
    admin_rate_policies_list: {
        parameters: {
            query?: {
                kind?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_PolicyView"];
                };
            };
        };
    };
    admin_reports_summary: {
        parameters: {
            query?: {
                from?: string;
                to?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AnalyticsSummary"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_reservations_list: {
        parameters: {
            query?: {
                state?: string;
                ownerId?: string;
                propertyId?: string;
                checkInFrom?: string;
                checkInTo?: string;
                search?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_ReservationRow"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_reservations_export: {
        parameters: {
            query?: {
                state?: string;
                ownerId?: string;
                propertyId?: string;
                checkInFrom?: string;
                checkInTo?: string;
                search?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_ReservationRow"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_reservations_summary: {
        parameters: {
            query?: {
                state?: string;
                ownerId?: string;
                propertyId?: string;
                checkInFrom?: string;
                checkInTo?: string;
                search?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReservationSummary"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_reservations_detail: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Detail"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_reservations_cancel: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlatformCancelInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReservationView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_reservations_cancel_preview: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_CancelPreview"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_inventory_restrictions_bulk: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BulkRestrictionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_BulkRestrictionResult"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reviews_admin_list: {
        parameters: {
            query?: {
                status?: string;
                rating?: number;
                search?: string;
                page?: number;
                pageSize?: number;
            };
            header?: {
                "x-city"?: string | null;
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "x-request-id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AdminReviewItem"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reviews_admin_queue: {
        parameters: {
            query?: {
                status?: string;
                page?: number;
                pageSize?: number;
            };
            header?: {
                "x-city"?: string | null;
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "x-request-id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_ReviewView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reviews_admin_decide: {
        parameters: {
            query?: never;
            header?: {
                "x-city"?: string | null;
                "x-request-id"?: string | null;
            };
            path: {
                reviewId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DecideReviewInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    "x-request-id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReviewView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_settings_list: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_SettingsView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_settings_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                key: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateSettingInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_UpdatedSetting"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_tasks_list: {
        parameters: {
            query?: {
                state?: string;
                taskType?: string;
                priority?: string;
                ownerId?: string;
                propertyId?: string;
                assignee?: string;
                search?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AdminTaskItem"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_tasks_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateTaskInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AdminTaskItem"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_tasks_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                taskId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AdminTaskItem"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_tasks_transition: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                taskId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TransitionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AdminTaskItem"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_users_list: {
        parameters: {
            query?: {
                role?: string;
                search?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AdminUserList"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_users_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AdminUserDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    admin_users_set_platform_permissions: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetPlatformPermissions"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AdminUserDetail"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_account_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AccountView"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_account_delete: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DeleteAccountInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_DeletionView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    amendments_accept: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                amendmentId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReservationView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    amendments_decline: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                amendmentId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReservationView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    cases_open_guest: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OpenCaseInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_CaseView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    cases_evidence_get_guest: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                evidenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_EvidenceContent"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    cases_mine: {
        parameters: {
            query?: {
                state?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_CaseView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    cases_get_guest: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                caseId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_CaseView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    cases_close_guest: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                caseId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CloseCaseInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_CaseView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    cases_evidence_list_guest: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                caseId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_EvidenceView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    cases_evidence_add_guest: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                caseId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddEvidenceInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_EvidenceView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_chat_list: {
        parameters: {
            query?: {
                ownerId?: string;
                kind?: string;
                status?: string;
                unread?: boolean;
                search?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_ChatConversationView"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_chat_start: {
        parameters: {
            query?: {
                ownerId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StartConversation"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ChatConversationView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_chat_messages: {
        parameters: {
            query?: {
                ownerId?: string;
                afterId?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                conversationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ConversationMessages"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_chat_send: {
        parameters: {
            query?: {
                ownerId?: string;
            };
            header?: never;
            path: {
                conversationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SendMessage"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ChatMessageView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_chat_read: {
        parameters: {
            query?: {
                ownerId?: string;
            };
            header?: never;
            path: {
                conversationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReadView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_chat_unread: {
        parameters: {
            query?: {
                ownerId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_UnreadView"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_device_link: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                deviceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_LinkState"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_device_unlink: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                deviceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_LinkState"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_guest_documents: {
        parameters: {
            query?: {
                kind?: string;
                entityId?: string;
                page?: number;
                pageSize?: number;
            };
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_DocumentView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_guest_document_download: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/pdf": number[];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_invitations_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_MyInvitationView"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_invitation_accept: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                invitationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_InvitationView"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_guest_preferences: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PreferenceList"];
                };
            };
        };
    };
    notifications_guest_set_preference: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PreferenceView"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PreferenceView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_guest_list: {
        parameters: {
            query?: {
                locale?: string;
                unreadOnly?: boolean;
                page?: number;
                pageSize?: number;
            };
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_NotificationView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_guest_mark_all_read: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MarkedCount"];
                };
            };
        };
    };
    notifications_guest_unread_count: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_UnreadCount"];
                };
            };
        };
    };
    notifications_guest_mark_read: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MarkedCount"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_offer_contact_reveal: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                offerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferWhatsappView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_offer_report_create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                offerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateOfferReportInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferReportCreated"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_offer_thread_get: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                offerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferThreadMessages"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_offer_thread_send: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                offerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SendOfferMessageInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferMessageView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_offer_thread_start: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                offerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferThreadView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    auth_profile_update: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ProfileInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MessageResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_avatar_set: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetImageInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ImageView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_avatar_remove: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ImageView"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    auth_contact_update: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ContactChangeInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MessageResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    auth_contact_otp: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ContactOtpInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MessageResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    auth_password_update: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PasswordChangeInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MessageResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_guest_register_token: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PushTokenInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MarkedCount"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_guest_remove_token: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PushTokenRemoval"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MarkedCount"];
                };
            };
        };
    };
    guest_quotes_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["QuoteRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_QuoteView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_quotes_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                quoteId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_QuoteView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reservations_hold: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["HoldRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReservationView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reservations_mine: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
                tab?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MyReservationsPage"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reservations_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReservationView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reservation_amendments_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AmendmentListItem"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reservation_amendments_propose: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ProposeInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AmendmentProposal"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reservations_cancel: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CancelStayInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_CancelledStayView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reservations_cancellation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_CancellationView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reservation_messages_list_guest: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_MessageView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reservation_messages_send_guest: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SendMessageInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MessageView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reviews_submit: {
        parameters: {
            query?: never;
            header?: {
                "x-city"?: string | null;
                "x-request-id"?: string | null;
            };
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SubmitReviewInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    "x-request-id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReviewView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reservations_withdraw: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["VersionedAction"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReservationView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guests_saved_searches_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_SavedSearchView"];
                };
            };
        };
    };
    guests_saved_searches_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateSavedSearch"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_SavedSearchView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guests_saved_searches_delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                savedSearchId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_SavedSearchRemoved"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_sellers_following: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_SellerProfile"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_seller_contact: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferWhatsappView"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_seller_follow_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_FollowState"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_seller_follow: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_FollowState"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guest_seller_unfollow: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_FollowState"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    auth_session: {
        parameters: {
            query?: never;
            header?: {
                "x-city"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_SessionView"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    auth_logout: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MessageResponse"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guests_wishlists_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_WishlistView"];
                };
            };
        };
    };
    guests_wishlists_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateWishlist"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_WishlistView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guests_wishlists_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                wishlistId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateWishlist"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_WishlistView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guests_wishlist_items_list: {
        parameters: {
            query?: {
                propertyIds?: string;
                locale?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                wishlistId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_WishlistItem"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guests_wishlist_items_add: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                wishlistId: string;
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_WishlistView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guests_wishlist_items_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                wishlistId: string;
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_WishlistView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_accommodation_templates_list: {
        parameters: {
            query?: {
                ownerId?: string;
                search?: string;
                status?: string;
                categoryCode?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_TemplateView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_accommodation_templates_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TemplateInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_TemplateView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_accommodation_templates_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                templateId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TemplateInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_TemplateView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_template_media_list: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                templateId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_PropertyMediaView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_template_media_add: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                templateId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyMediaView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_template_media_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                templateId: string;
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RemoveMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyMediaRemoved"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_template_media_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                templateId: string;
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyMediaView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_template_media_content: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                templateId: string;
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyMediaContent"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agent_credit_ledger: {
        parameters: {
            query: {
                ownerId: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AgentLedgerRowView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agent_credit_packs: {
        parameters: {
            query: {
                ownerId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentCreditOffersView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agent_credit_purchases_list: {
        parameters: {
            query: {
                ownerId: string;
                status?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AgentPurchaseView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agent_credit_purchases_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AgentPurchaseInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentPurchaseView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agent_credit_purchases_cancel: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                purchaseId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentPurchaseView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agent_evidence_list: {
        parameters: {
            query: {
                recordType: string;
                recordId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_AgentEvidenceView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agent_evidence_confirm: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                evidenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentEvidenceAckView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agent_evidence_reject: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                evidenceId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AgentRejectInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentEvidenceAckView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agent_field_assist: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AgentFieldAssistInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentFieldAssistView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agent_status: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentStatusView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agent_tasks_list: {
        parameters: {
            query?: {
                status?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AgentTaskView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agent_tasks_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AgentCreateTaskInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentTaskView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agent_tasks_batch: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AgentBatchInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_AgentTaskView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agent_tasks_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                taskId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentTaskDetailView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agent_tasks_forget: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                taskId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentForgottenView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agent_tasks_answer: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                taskId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AgentAnswerInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentTaskDetailView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agent_tasks_cancel: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                taskId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentTaskDetailView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agent_tasks_retry: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                taskId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentTaskDetailView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agent_usage: {
        parameters: {
            query: {
                ownerId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AgentUsageView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_analytics_summary: {
        parameters: {
            query: {
                ownerId: string;
                propertyId?: string;
                from?: string;
                to?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AnalyticsSummary"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_applications_mine: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_ApplicationView"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_application_save: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ApplicationInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ApplicationView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_application_document_add: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                applicationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddDocumentInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OwnerDocumentView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_application_document_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                applicationId: string;
                documentId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OperationNotice"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_application_submit: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                applicationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ApplicationView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_application_withdraw: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                applicationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ApplicationView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_availability_get: {
        parameters: {
            query: {
                propertyId: string;
                unitTypeId: string;
                checkIn: string;
                checkOut: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AvailabilityView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_blocks_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateBlockInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_BlockView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_blocks_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                blockId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_BlockView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_blocks_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                blockId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RemoveBlockInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_BlockView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_calendar_get: {
        parameters: {
            query: {
                propertyId: string;
                from: string;
                to: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_InventoryCalendarView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_feed_tokens_list: {
        parameters: {
            query: {
                propertyId: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_FeedTokenView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_feed_tokens_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateFeedTokenInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_FeedTokenCreated"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_feed_tokens_revoke: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                tokenId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_FeedTokenRevoked"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_calendar_feed: {
        parameters: {
            query: {
                propertyId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/calendar": string;
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_defaults_update: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["InventoryDefaultsInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_InventoryDefaultsResult"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    cases_list_owner: {
        parameters: {
            query?: {
                ownerId?: string;
                state?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_CaseView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    cases_open_owner: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OpenCaseInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_CaseView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    cases_evidence_get_owner: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                evidenceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_EvidenceContent"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    cases_get_owner: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                caseId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_CaseView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    cases_close_owner: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                caseId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CloseCaseInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_CaseView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    cases_evidence_list_owner: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                caseId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_EvidenceView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    cases_evidence_add_owner: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                caseId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddEvidenceInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_EvidenceView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_chat_list: {
        parameters: {
            query?: {
                ownerId?: string;
                kind?: string;
                status?: string;
                unread?: boolean;
                search?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_ChatConversationView"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_chat_start: {
        parameters: {
            query?: {
                ownerId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StartConversation"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ChatConversationView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_chat_messages: {
        parameters: {
            query?: {
                ownerId?: string;
                afterId?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                conversationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ConversationMessages"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_chat_send: {
        parameters: {
            query?: {
                ownerId?: string;
            };
            header?: never;
            path: {
                conversationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SendMessage"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ChatMessageView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_chat_read: {
        parameters: {
            query?: {
                ownerId?: string;
            };
            header?: never;
            path: {
                conversationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReadView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_chat_unread: {
        parameters: {
            query?: {
                ownerId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_UnreadView"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_commission_settlements_list: {
        parameters: {
            query?: {
                ownerId?: string;
                state?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_SettlementView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_commission_settlements_get: {
        parameters: {
            query: {
                ownerId: string;
            };
            header?: never;
            path: {
                settlementId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_SettlementDetailView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_credits_summary: {
        parameters: {
            query: {
                ownerId: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MineSummary"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_credits_ledger: {
        parameters: {
            query: {
                ownerId: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_MineLedgerRow"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_dashboard_summary: {
        parameters: {
            query: {
                ownerId: string;
                from?: string;
                to?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_DashboardFigures"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_owner_documents: {
        parameters: {
            query?: {
                kind?: string;
                entityId?: string;
                page?: number;
                pageSize?: number;
            };
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_DocumentView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_owner_document_download: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/pdf": number[];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_property_media_content: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyMediaContent"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_message_conversations: {
        parameters: {
            query: {
                ownerId: string;
                search?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_ConversationView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_owner_preferences: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PreferenceList"];
                };
            };
        };
    };
    notifications_owner_set_preference: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PreferenceView"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PreferenceView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_owner_list: {
        parameters: {
            query?: {
                locale?: string;
                unreadOnly?: boolean;
                page?: number;
                pageSize?: number;
            };
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_NotificationView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_owner_mark_all_read: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MarkedCount"];
                };
            };
        };
    };
    notifications_owner_unread_count: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_UnreadCount"];
                };
            };
        };
    };
    notifications_owner_mark_read: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MarkedCount"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                offerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferOwnerView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_analytics: {
        parameters: {
            query?: {
                days?: number;
            };
            header?: never;
            path: {
                offerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AnalyticsView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_owners_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: {
                "x-city"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_OwnerMembership"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agreement_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OwnerAgreementView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_agreement_accept: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                versionId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OwnerAgreementView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_analytics: {
        parameters: {
            query?: {
                days?: number;
                propertyId?: string;
                offerId?: string;
            };
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AnalyticsView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_contact_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OwnerContact"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_contact_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateOwnerContact"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OwnerContact"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_invitations_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_InvitationView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_invitation_create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateInvitation"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_InvitationView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_invitation_revoke: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                invitationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MessageResponse"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_logo_set: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetImageInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ImageView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_logo_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ImageView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_members_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_MemberView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_member_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                userId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MessageResponse"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_member_override_set: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                userId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetOwnerOverride"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OwnerOverride"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_member_override_clear: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                userId: string;
                overrideId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MessageResponse"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_member_permissions_set: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                userId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetMemberPermissions"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MemberView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_property_grants_set: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                userId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetPropertyGrants"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_PropertyGrantView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offers_list: {
        parameters: {
            query?: {
                status?: string;
                offerKind?: string;
                propertyId?: string;
                q?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_OfferOwnerView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offers_create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateOfferInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferOwnerView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offers_kind_availability: {
        parameters: {
            query: {
                propertyId: string;
            };
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_KindAvailability"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offers_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferOwnerView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offers_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateOfferInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferOwnerView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_contact_count: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferContactCountView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_media_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_OfferMediaView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_media_add: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddOfferMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferMediaView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_media_attach: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AttachPropertyMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_OfferMediaView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_media_reorder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReorderOfferMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_OfferMediaView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_media_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RemoveOfferMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferMediaRemoved"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_media_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateOfferMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferMediaView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offers_pause: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OfferActionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferActionView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offers_readiness: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferReadiness"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offers_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OfferActionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferActionView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offers_renew: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OfferActionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferActionView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offers_resume: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OfferActionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferActionView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_revisions_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_OfferRevisionSummaryView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_revisions_create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateOfferRevisionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferRevisionView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_revisions_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
                revisionId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferRevisionView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_revisions_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
                revisionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateOfferRevisionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferRevisionView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_revisions_cancel: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
                revisionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OfferActionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferRevisionView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_revision_media_add: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
                revisionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RevisionMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferRevisionPhotoView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_revision_media_attach: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
                revisionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RevisionMediaFromPropertyInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_OfferRevisionPhotoView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_revision_media_reorder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
                revisionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReorderRevisionMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_OfferRevisionPhotoView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_revision_media_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
                revisionId: string;
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RemoveRevisionMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferRevisionView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_revision_media_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
                revisionId: string;
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateRevisionMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferRevisionPhotoView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offers_submit: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OfferActionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferActionView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_threads_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_OfferThreadView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_thread_get: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
                threadId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferThreadMessages"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_offer_thread_send: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                offerId: string;
                threadId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SendOfferMessageInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferMessageView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_payout_account_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Option_PayoutAccountView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_payout_account_set: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PayoutAccountInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PayoutAccountView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_plan_quota: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PlanQuotaView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_plan_payments_list: {
        parameters: {
            query?: {
                status?: string;
                q?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_PlanPaymentView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_plan_payments_request: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlanPaymentRequestInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PlanPaymentView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_plan_payments_cancel: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                paymentId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlanPaymentActionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PlanPaymentView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_plans_list: {
        parameters: {
            query?: {
                status?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_SubscriptionPlanView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_property_grants_list: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_PropertyGrantView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_transfers_list: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_TransferView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_transfers_create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateTransfer"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_TransferView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_transfers_accept: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                transferId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_TransferView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_transfers_cancel: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
                transferId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_TransferView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_post_drafts: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_OfferOwnerView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_price_preview: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["QuoteRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PricePreviewView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_properties_list: {
        parameters: {
            query?: {
                status?: string;
                ownerId?: string;
                search?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_PropertyView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_properties_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePropertyInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_properties_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_property_activity: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_ActivityView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_property_analytics: {
        parameters: {
            query?: {
                days?: number;
                offerId?: string;
            };
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AnalyticsView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_blocks_list: {
        parameters: {
            query?: {
                propertyId?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_BlockView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_property_lifecycle: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LifecycleInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_property_media_list: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_PropertyMediaView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_property_media_add: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyMediaView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_property_media_reorder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReorderMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_PropertyMediaView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_property_media_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RemoveMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyMediaRemoved"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_property_media_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateMediaInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyMediaView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_promotions_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_PromotionView"];
                };
            };
        };
    };
    owner_promotions_create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePromotionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PromotionView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_promotions_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
                promotionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdatePromotionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PromotionView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_rate_plans_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_PlanView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_rate_plans_create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePlanInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PlanView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_rate_plans_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
                ratePlanId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdatePlanInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PlanView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_rate_rules_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                propertyId: string;
                ratePlanId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_RuleView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_rate_rules_create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
                ratePlanId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateRuleInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_RuleView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_rate_rules_remove: {
        parameters: {
            query?: {
                idempotencyKey?: string;
            };
            header?: never;
            path: {
                propertyId: string;
                ratePlanId: string;
                ruleId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_RemovedRule"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_restrictions_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_RestrictionView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reviews_owner_list: {
        parameters: {
            query?: {
                status?: string;
                page?: number;
                pageSize?: number;
            };
            header?: {
                "x-city"?: string | null;
                "x-request-id"?: string | null;
            };
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "x-request-id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_OwnerReviewView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_revisions_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_RevisionSummary"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_revisions_create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateRevision"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_RevisionView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_revisions_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
                revisionId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_RevisionView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_revisions_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
                revisionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateRevision"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_RevisionView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_revisions_readiness: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
                revisionId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReadinessView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_revisions_submit: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
                revisionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RevisionAction"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_RevisionView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_revisions_withdraw: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
                revisionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RevisionAction"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_RevisionView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_unit_types_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_UnitTypeView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_unit_types_create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateUnitTypeInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_UnitTypeView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_unit_types_archive: {
        parameters: {
            query?: {
                expectedVersion?: number;
            };
            header?: never;
            path: {
                propertyId: string;
                unitTypeId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_UnitTypeView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_unit_types_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                propertyId: string;
                unitTypeId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateUnitTypeInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_UnitTypeView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_property_draft_photo_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                photoId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_DraftRemovedView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_property_drafts_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_DraftSummaryView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_property_draft_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateDraftInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyDraftView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_property_draft_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                draftId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyDraftView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_property_draft_save: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                draftId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SaveDraftInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyDraftView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_property_draft_discard: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                draftId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_DraftRemovedView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_property_draft_attach: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                draftId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AttachDraftInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_DraftAttachedView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_property_draft_photo_add: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                draftId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddDraftPhotoInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_DraftPhotoView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_owner_register_token: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PushTokenInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MarkedCount"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    notifications_owner_remove_token: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PushTokenRemoval"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MarkedCount"];
                };
            };
        };
    };
    owner_rate_policies_list: {
        parameters: {
            query?: {
                kind?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_PolicyView"];
                };
            };
        };
    };
    inventory_assignments_history: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                itemId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_AssignmentView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_assignments_options: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                itemId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_UnitOptionView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_reservations_list: {
        parameters: {
            query?: {
                ownerId?: string;
                propertyId?: string;
                state?: string;
                search?: string;
                checkInFrom?: string;
                checkInTo?: string;
                locale?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_OperatorReservationView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_reservations_export: {
        parameters: {
            query?: {
                ownerId?: string;
                propertyId?: string;
                state?: string;
                search?: string;
                checkInFrom?: string;
                checkInTo?: string;
                locale?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_OperatorReservationView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_reservations_summary: {
        parameters: {
            query?: {
                ownerId?: string;
                propertyId?: string;
                search?: string;
                checkInFrom?: string;
                checkInTo?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OperatorReservationCounts"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_reservations_get: {
        parameters: {
            query?: {
                locale?: string;
            };
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OperatorReservationView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_reservations_amend: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ProposeInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AmendmentProposal"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_reservations_cancel: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OperatorCancelInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReservationView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_reservations_check_in: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["VersionedAction"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReservationView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_reservations_check_out: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["VersionedAction"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReservationView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_reservations_decide: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DecisionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReservationView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reservation_messages_list_owner: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_MessageView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reservation_messages_send_owner: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SendMessageInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MessageView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_messages_mark_read: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReadMessagesInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReadMessagesResult"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_reservations_no_show: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["VersionedAction"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReservationView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_reservations_special_request: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SpecialRequestDecisionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReservationView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_restrictions_bulk: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BulkRestrictionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_BulkRestrictionResult"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reviews_reply: {
        parameters: {
            query?: never;
            header?: {
                "x-city"?: string | null;
                "x-request-id"?: string | null;
            };
            path: {
                reviewId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReplyReviewInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    "x-request-id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ReviewView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    operations_tasks_list_owner: {
        parameters: {
            query?: {
                propertyId?: string;
                state?: string;
                taskType?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_TaskView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    operations_tasks_create_owner: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateTaskInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_TaskView"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    operations_tasks_get_owner: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                taskId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_TaskView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    operations_tasks_transition_owner: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                taskId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TransitionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_TaskView"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_assignments_assign: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AssignUnitInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AssignmentView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_assignments_move: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                assignmentId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MoveUnitInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AssignmentView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    public_accommodation_categories: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_CategoryView"];
                };
            };
        };
    };
    amenities_list: {
        parameters: {
            query?: {
                locale?: string;
                groupCode?: string;
                page?: number;
                pageSize?: number;
            };
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "x-request-id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_Amenity"];
                };
            };
            400: {
                headers: {
                    "x-request-id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            500: {
                headers: {
                    "x-request-id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    amenity_groups_list: {
        parameters: {
            query?: {
                locale?: string;
                page?: number;
                pageSize?: number;
            };
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "x-request-id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_AmenityGroup"];
                };
            };
            400: {
                headers: {
                    "x-request-id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            500: {
                headers: {
                    "x-request-id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    auth_challenge: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ChallengeResponse"];
                };
            };
        };
    };
    auth_login: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_TokenResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    auth_otp_channel: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OtpChannelResponse"];
                };
            };
        };
    };
    auth_refresh: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RefreshRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_TokenResponse"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    auth_register: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RegisterRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_TokenResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    auth_register_otp: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["IssueOtpInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OtpChannelResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    auth_register_verify: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["VerifyOtpInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ProofResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    inventory_feed_by_token: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                city: string;
                token: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/calendar": string;
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    cities_list: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_CityView"];
                };
            };
        };
    };
    city_context: {
        parameters: {
            query?: never;
            header?: {
                "x-city"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_CityView"];
                };
            };
        };
    };
    guests_destinations_list: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_DestinationView"];
                };
            };
        };
    };
    public_device_register: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RegisterDeviceInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_DeviceView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    public_device_favorites: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                deviceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_DeviceOfferRef"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    public_device_favorite_add: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                deviceId: string;
                offerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_FavoriteState"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    public_device_favorite_remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                deviceId: string;
                offerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_FavoriteState"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    public_device_preferences: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                deviceId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PreferencesInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_DeviceView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    public_device_view_record: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                deviceId: string;
                offerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ViewRecorded"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    public_device_watched: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path: {
                deviceId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_DeviceOfferRef"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    health_get: {
        parameters: {
            query?: never;
            header?: {
                "x-request-id"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "x-request-id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HealthResponse"];
                };
            };
            503: {
                headers: {
                    "x-request-id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HealthResponse"];
                };
            };
        };
    };
    languages_list: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_String"];
                };
            };
        };
    };
    guests_media_content: {
        parameters: {
            query?: {
                locale?: string;
            };
            header?: never;
            path: {
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_MediaContentView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    public_offer_kinds: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_OfferKindView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    public_offers_list: {
        parameters: {
            query?: {
                seller?: string;
                offerKind?: string;
                propertyType?: string;
                q?: string;
                minPrice?: string;
                maxPrice?: string;
                bedroomsMin?: number;
                furnished?: string;
                parkingMin?: number;
                amenities?: string;
                areaMin?: number;
                areaMax?: number;
                plotAreaMin?: number;
                documentType?: string;
                plotAreaMax?: number;
                bathroomsMin?: number;
                roomsMin?: number;
                condition?: string;
                water?: string;
                electricity?: string;
                roadAccess?: string;
                pets?: string;
                smoking?: string;
                neighborhood?: string;
                guard?: boolean;
                fence?: boolean;
                camera?: boolean;
                fencedPlot?: boolean;
                verifiedOwner?: boolean;
                postedWithin?: number;
                sort?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_PublicOfferItem"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    public_offers_facets: {
        parameters: {
            query?: {
                seller?: string;
                offerKind?: string;
                propertyType?: string;
                q?: string;
                minPrice?: string;
                maxPrice?: string;
                bedroomsMin?: number;
                furnished?: string;
                parkingMin?: number;
                amenities?: string;
                areaMin?: number;
                areaMax?: number;
                plotAreaMin?: number;
                documentType?: string;
                plotAreaMax?: number;
                bathroomsMin?: number;
                roomsMin?: number;
                condition?: string;
                water?: string;
                electricity?: string;
                roadAccess?: string;
                pets?: string;
                smoking?: string;
                neighborhood?: string;
                guard?: boolean;
                fence?: boolean;
                camera?: boolean;
                fencedPlot?: boolean;
                verifiedOwner?: boolean;
                postedWithin?: number;
                sort?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferFacets"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    public_offers_suggest: {
        parameters: {
            query?: {
                q?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OfferSuggestions"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    public_offers_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                offerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PublicOfferDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    public_offer_engagement_record: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                offerId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RecordEngagementInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_EngagementRecorded"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    owner_reference: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_OwnerReferenceView"];
                };
            };
        };
    };
    permission_catalog: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_CatalogView"];
                };
            };
        };
    };
    public_product: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_ProductView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guests_properties_search: {
        parameters: {
            query?: {
                propertyId?: string;
                search?: string;
                checkIn?: string;
                checkOut?: string;
                adults?: string;
                children?: string;
                childAges?: string;
                instantBooking?: string;
                propertyTypes?: string;
                mealPlans?: string;
                paymentCollections?: string;
                accessibility?: string;
                amenities?: string;
                categories?: string;
                priceMin?: string;
                priceMax?: string;
                minFreeCancellationHours?: string;
                maxPenaltyPercent?: string;
                latitude?: string;
                longitude?: string;
                maxDistanceKm?: string;
                sort?: string;
                page?: string;
                pageSize?: string;
                analyticsConsent?: string;
                locale?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_SearchResponse"];
                };
            };
        };
    };
    guests_property_get: {
        parameters: {
            query?: {
                locale?: string;
            };
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_PropertyDetailView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guests_property_availability: {
        parameters: {
            query?: {
                checkIn?: string;
                checkOut?: string;
                adults?: string;
                children?: string;
            };
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_AvailabilityView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guests_property_calendar: {
        parameters: {
            query: {
                unitTypeId: string;
                from: string;
                to: string;
            };
            header?: never;
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_CalendarView"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reviews_public_list: {
        parameters: {
            query?: {
                page?: number;
                pageSize?: number;
            };
            header?: {
                "x-city"?: string | null;
                "x-request-id"?: string | null;
            };
            path: {
                propertyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "x-request-id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_ReviewView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    public_property_document_types: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Vec_DocumentTypeView"];
                };
            };
        };
    };
    public_property_types: {
        parameters: {
            query?: {
                offerKind?: string;
                page?: number;
                pageSize?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Page_PropertyTypePublicView"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    guests_search_catalog: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_Value"];
                };
            };
        };
    };
    public_seller_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Envelope_SellerProfile"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
}
