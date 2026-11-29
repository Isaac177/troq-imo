INSERT INTO owner_payout_accounts (owner_id, city_id, method, account_name, account_number, provider, branch, updated_by_user_id)
VALUES
    ('seed-owner-goma-lake', 'GOMA', 'MOBILE_MONEY', 'Lake Kivu Guesthouse', '0810000042', 'M-Pesa', NULL, 'seed-user-goma-owner'),
    ('seed-owner-kin-river', 'KIN', 'BANK_TRANSFER', 'River City Rooms', '00012345678901', 'Rawbank', 'Gombe', 'seed-user-kin-owner')
ON CONFLICT (owner_id) DO NOTHING;
