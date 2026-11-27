INSERT INTO host_payout_accounts (host_id, city_id, method, account_name, account_number, provider, branch, updated_by_user_id)
VALUES
    ('seed-host-goma-lake', 'GOMA', 'MOBILE_MONEY', 'Lake Kivu Guesthouse', '0810000042', 'M-Pesa', NULL, 'seed-user-goma-host'),
    ('seed-host-kin-river', 'KIN', 'BANK_TRANSFER', 'River City Rooms', '00012345678901', 'Rawbank', 'Gombe', 'seed-user-kin-host')
ON CONFLICT (host_id) DO NOTHING;
