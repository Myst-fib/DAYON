CREATE TABLE staff_sessions (
    token_hash    VARCHAR(64) PRIMARY KEY,
    staff_user_id UUID        NOT NULL REFERENCES staff_users (id) ON DELETE CASCADE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at    TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_staff_sessions_expires ON staff_sessions (expires_at);

ALTER TABLE staff_sessions ENABLE ROW LEVEL SECURITY;