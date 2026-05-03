INSERT INTO auth_users (id, email, password_hash, role, enabled, status, created_at)
VALUES (
    '00000000-0000-0000-0000-000000000001',
    'admin@test.com',
    '$2a$12$txo36qTIiP0gIfgI/ocJJOXmIiXfeGcNT0jpOULHmdxKG8HL2Txwi',
    'ADMIN',
    TRUE,
    'APPROVED',
    NOW()
)
ON CONFLICT (email) DO UPDATE SET
    id = EXCLUDED.id,
    password_hash = EXCLUDED.password_hash,
    role = 'ADMIN',
    enabled = TRUE,
    status = 'APPROVED';
