-- Staff names (the brief's data model includes name)
ALTER TABLE staff_users ADD COLUMN name VARCHAR(100);
UPDATE staff_users SET name = 'Demo Organizer' WHERE username = 'organizer';
UPDATE staff_users SET name = 'Demo Door Staff' WHERE username = 'doorstaff';
ALTER TABLE staff_users ALTER COLUMN name SET NOT NULL;

-- Seed a FULL event: Intern Showcase Night has capacity 3
INSERT INTO registrations (event_id, full_name, email, mobile, ticket_code, qr_token, status)
SELECT e.id, v.full_name, v.email, v.mobile, v.ticket_code,
       replace(gen_random_uuid()::text, '-', ''), 'CONFIRMED'
FROM events e
CROSS JOIN (VALUES
    ('Maria Santos', 'maria.santos@example.com', '09171110001', 'DAYON-K7M3QX9P'),
    ('Juan Dela Cruz', 'juan.delacruz@example.com', '09171110002', 'DAYON-W4T8NB2R'),
    ('Ana Lopez', 'ana.lopez@example.com', '09171110003', 'DAYON-H5Y6CD3F')
) AS v(full_name, email, mobile, ticket_code)
WHERE e.title = 'Intern Showcase Night'
  AND NOT EXISTS (SELECT 1 FROM registrations r WHERE r.event_id = e.id);