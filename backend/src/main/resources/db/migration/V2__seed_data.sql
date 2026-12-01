-- Demo staff accounts (passwords are BCrypt-hashed)
-- organizer / Organizer@2026
-- doorstaff / DoorStaff@2026
INSERT INTO staff_users (username, password_hash, role) VALUES
    ('organizer', '$2a$10$219mP4L8dINqsirra1SzsumrBFiFRYs50vJ9W4c9PCObOU/.fbdX.', 'ORGANIZER'),
    ('doorstaff', '$2a$10$ehU9WyaWLiEgPTSdWP3.puIAE1AW8RGhxspWaQMGn9optPmEG4M8K', 'DOOR_STAFF');

-- Demo events (Asia/Manila, UTC+8)
INSERT INTO events (title, description, venue, start_at, end_at, capacity, status) VALUES
    ('Cebu Dev Meetup 2026',
     'An evening of talks and networking for Cebu developers.',
     'Ayala Center Cebu, Function Room 2',
     '2026-12-18 14:00:00+08', '2026-12-18 18:00:00+08', 30, 'PUBLISHED'),
    ('Intern Showcase Night',
     'Interns present their projects. Small capacity, handy for testing the waitlist.',
     'USC Talamban Campus, Room 301',
     '2026-12-20 18:00:00+08', '2026-12-20 21:00:00+08', 3, 'PUBLISHED');