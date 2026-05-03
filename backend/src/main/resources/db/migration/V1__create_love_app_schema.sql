CREATE TABLE auth_users (
    id UUID PRIMARY KEY,
    email VARCHAR(320) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL CHECK (role IN ('ADMIN', 'USER')),
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_auth_users_email_lower ON auth_users (LOWER(email));

CREATE TABLE user_profiles (
    id UUID PRIMARY KEY,
    email VARCHAR(320) NOT NULL UNIQUE,
    display_name VARCHAR(120) NOT NULL,
    role VARCHAR(30) NOT NULL CHECK (role IN ('ADMIN', 'USER')),
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_user_profiles_email_lower ON user_profiles (LOWER(email));

CREATE TABLE connections (
    id UUID PRIMARY KEY,
    sender_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
    receiver_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_connections_not_self CHECK (sender_id <> receiver_id),
    CONSTRAINT uk_connections_pair UNIQUE (sender_id, receiver_id)
);

CREATE INDEX idx_connections_sender_id ON connections (sender_id);
CREATE INDEX idx_connections_receiver_id ON connections (receiver_id);
CREATE INDEX idx_connections_status ON connections (status);

CREATE TABLE image_metadata (
    id UUID PRIMARY KEY,
    owner_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
    owner_email VARCHAR(320) NOT NULL,
    public_id VARCHAR(255) NOT NULL UNIQUE,
    url VARCHAR(2048) NOT NULL,
    secure_url VARCHAR(2048) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    content_type VARCHAR(120) NOT NULL,
    size_bytes BIGINT NOT NULL,
    width INTEGER,
    height INTEGER,
    format VARCHAR(40),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_image_metadata_owner_id ON image_metadata (owner_id);
CREATE INDEX idx_image_metadata_created_at ON image_metadata (created_at DESC);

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
