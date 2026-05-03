INSERT INTO user_profiles (id, email, display_name, role, status, created_at, updated_at)
VALUES (
    '00000000-0000-0000-0000-000000000001',
    'admin@test.com',
    'Admin',
    'ADMIN',
    'APPROVED',
    NOW(),
    NOW()
)
ON CONFLICT (email) DO UPDATE SET
    id = EXCLUDED.id,
    display_name = EXCLUDED.display_name,
    role = 'ADMIN',
    status = 'APPROVED',
    updated_at = NOW();
