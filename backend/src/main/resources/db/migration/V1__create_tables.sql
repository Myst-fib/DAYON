-- EVENTS
CREATE TABLE events (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title       VARCHAR(200) NOT NULL,
    description TEXT,
    venue       VARCHAR(200) NOT NULL,
    start_at    TIMESTAMPTZ  NOT NULL,
    end_at      TIMESTAMPTZ  NOT NULL,
    capacity    INTEGER      NOT NULL CHECK (capacity >= 1),
    status      VARCHAR(20)  NOT NULL DEFAULT 'DRAFT'
                CHECK (status IN ('DRAFT', 'PUBLISHED', 'CLOSED')),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT events_end_after_start CHECK (end_at > start_at)
);

-- STAFF USERS
CREATE TABLE staff_users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username      VARCHAR(50)  NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    role          VARCHAR(20)  NOT NULL CHECK (role IN ('ORGANIZER', 'DOOR_STAFF')),
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- REGISTRATIONS
CREATE TABLE registrations (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id           UUID         NOT NULL REFERENCES events (id),
    full_name          VARCHAR(150) NOT NULL,
    email              VARCHAR(254) NOT NULL CHECK (email = lower(email)),
    mobile             VARCHAR(30)  NOT NULL,
    ticket_code        VARCHAR(20)  NOT NULL UNIQUE,
    qr_token           VARCHAR(64)  NOT NULL UNIQUE,
    status             VARCHAR(20)  NOT NULL
                       CHECK (status IN ('CONFIRMED', 'WAITLISTED', 'CANCELLED', 'CHECKED_IN')),
    registered_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    checked_in_at      TIMESTAMPTZ,
    checked_in_by      UUID REFERENCES staff_users (id),
    check_in_undone_at TIMESTAMPTZ,
    check_in_undone_by UUID REFERENCES staff_users (id),
    cancelled_at       TIMESTAMPTZ,
    cancelled_by       UUID REFERENCES staff_users (id)
);

-- One active registration per email per event (cancelled ones don't block)
CREATE UNIQUE INDEX uq_registrations_active_email
    ON registrations (event_id, email)
    WHERE status <> 'CANCELLED';

CREATE INDEX idx_registrations_event_status
    ON registrations (event_id, status);

-- AUDIT LOG
CREATE TABLE audit_log (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    actor_id    UUID REFERENCES staff_users (id),
    action      VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id   UUID,
    details     JSONB,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- SECURITY: Supabase exposes public tables through its own API.
-- Enabling RLS with no policies blocks that API. Your Spring Boot
-- backend connects as the postgres role and is not affected.
ALTER TABLE events        ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_users   ENABLE ROW LEVEL SECURITY;
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log     ENABLE ROW LEVEL SECURITY;