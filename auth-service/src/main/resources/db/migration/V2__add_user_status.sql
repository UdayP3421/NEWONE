ALTER TABLE auth_users
    ADD COLUMN status VARCHAR(30) NOT NULL DEFAULT 'APPROVED'
        CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED'));

UPDATE auth_users SET status = 'APPROVED' WHERE enabled = TRUE;
UPDATE auth_users SET status = 'REJECTED' WHERE enabled = FALSE;
