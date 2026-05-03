ALTER TABLE user_profiles
    ADD COLUMN status VARCHAR(30) NOT NULL DEFAULT 'APPROVED'
        CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED'));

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
