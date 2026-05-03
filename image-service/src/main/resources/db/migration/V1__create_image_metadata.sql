CREATE TABLE image_metadata (
    id UUID PRIMARY KEY,
    owner_id UUID NOT NULL,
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
