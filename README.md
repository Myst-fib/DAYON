# Dayon: Event Registration with QR Check-in

Dayon lets people register for an event, get a ticket with a QR code, and be checked in at the door by staff.

- **Live app:** https://dayon-theta.vercel.app
- **Live API:** https://dayon-api.onrender.com
- **Built by:** Patrick James A. Cantero, started December 2026 for the CubeTech Web Development Assessment

> **First visit may be slow.** The API runs on a free Render instance that sleeps after about 15 minutes without traffic. The first request after a pause can take 50 seconds or more. Please open the live app once and wait for the events to appear before testing.

## Level reached

| Level | Status |
|---|---|
| **Level 1** (required) | **Complete.** All 12 acceptance checks pass on the live link (see the checklist below). |
| Level 2 | In progress |
| Level 3 | In progress (target: roles and audit log, secure QR with rate limiting, check-in race handling, deployment) |

_This section is updated as each level is finished._

## Try it (demo logins)

Staff sign-in page: https://dayon-theta.vercel.app/staff/login

| Role | Username | Password |
|---|---|---|
| Organizer | `organizer` | `Organizer@2026` |
| Door staff | `doorstaff` | `DoorStaff@2026` |

These are demo accounts for reviewers only.

**Seeded events**

| Event | Capacity | Notes |
|---|---|---|
| Cebu Dev Meetup 2026 | 30 | Open for registration. |
| Intern Showcase Night | 3 | Seeded as **full** (3 confirmed registrations). |

**Seeded tickets for the full event** (useful for the "ticket from a different event" check):
`DAYON-K7M3QX9P`, `DAYON-W4T8NB2R`, `DAYON-H5Y6CD3F`

**Demo mode (event day).** Check-in only works on the event day (Asia/Manila time). So that a reviewer can test check-in on any date, the live deployment runs with `APP_DEMO_KEEP_MEETUP_TODAY=true`. This keeps the Meetup dated **today, 9:00 AM to 11:59 PM**. It is set on startup and again at 12:05 AM. The setting is off by default and is not used locally.

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React (Vite), React Router, `qrcode.react` |
| Backend | Java 25, Spring Boot 4, Spring Security, Spring Data JPA |
| Database | Supabase (PostgreSQL 17), schema managed with Flyway migrations |
| Hosting | Vercel (frontend), Render with Docker (backend), Supabase (database) |

## Project structure

```
DAYON/
├── backend/                 Spring Boot API
│   ├── src/main/java/com/example/dayon/backend/
│   │   ├── config/          Security, CORS, demo-mode date keeper
│   │   ├── controller/      REST controllers and error handling
│   │   ├── dto/             Request and response objects
│   │   ├── entity/          JPA entities and enums
│   │   ├── repository/      Spring Data repositories
│   │   ├── security/        Token filter and staff principal
│   │   └── service/         Business rules
│   └── src/main/resources/db/migration/   Flyway SQL (V1 to V4)
└── frontend/                React app
    └── src/
        ├── api/             API client and endpoints
        ├── components/      Layout, forms, icons, check-in result
        ├── lib/             Formatting and session helpers
        └── pages/           Public and staff pages
```

## Run it locally

**Prerequisites:** Java 25, Node 22, Git, and a free [Supabase](https://supabase.com) project.

### 1. Database

Create a Supabase project. Open **Connect** and copy the **Session pooler** host, port, and user. Keep the database password you chose. The tables are created automatically when the backend starts (Flyway), so no SQL needs to be run by hand.

### 2. Backend

```bash
cd backend
cp src/main/resources/application-local.properties.example src/main/resources/application-local.properties
# edit application-local.properties and fill in your Supabase host, user, and password
./mvnw spring-boot:run -Dspring-boot.run.profiles=local      # Windows: .\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"
```

The API runs at http://localhost:8080. Health check: http://localhost:8080/actuator/health

`application-local.properties` is ignored by Git. Only the `.example` file with placeholder values is committed.

### 3. Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:5173. The default `VITE_API_URL` points to `http://localhost:8080`.

### Configuration reference

| Variable | Where | Purpose |
|---|---|---|
| `SPRING_DATASOURCE_URL` | Backend | JDBC URL of the Supabase pooler |
| `SPRING_DATASOURCE_USERNAME` | Backend | Pooler user (`postgres.<project-ref>`) |
| `SPRING_DATASOURCE_PASSWORD` | Backend | Database password |
| `SPRING_DATASOURCE_HIKARI_MAXIMUM_POOL_SIZE` | Backend | Keep small on the free pooler (3) |
| `CORS_ALLOWED_ORIGINS` | Backend | Comma-separated list of allowed frontend origins |
| `APP_DEMO_KEEP_MEETUP_TODAY` | Backend | Demo mode, see above (off by default) |
| `VITE_API_URL` | Frontend | Base URL of the API |

## Data model

| Table | Purpose and key columns |
|---|---|
| `events` | `id`, `title`, `description`, `venue`, `start_at`, `end_at`, `capacity` (at least 1), `status` (DRAFT, PUBLISHED, CLOSED) |
| `registrations` | `id`, `event_id`, `full_name`, `email` (stored lowercase), `mobile`, `ticket_code` (unique), `qr_token` (unique), `status` (CONFIRMED, WAITLISTED, CANCELLED, CHECKED_IN), `registered_at`, `checked_in_at`, `checked_in_by`, and columns for undo and cancel |
| `staff_users` | `id`, `name`, `username` (unique), `password_hash` (BCrypt), `role` (ORGANIZER, DOOR_STAFF) |
| `staff_sessions` | `token_hash` (SHA-256 of the login token), `staff_user_id`, `expires_at` |
| `audit_log` | `id`, `actor_id`, `action`, `entity_type`, `entity_id`, `details`, `created_at` |

Database rules:

- A **partial unique index** on `(event_id, email)` where the status is not CANCELLED: one active registration per email per event. A cancelled person may register again.
- A check constraint requires `capacity >= 1`, and another requires `end_at > start_at`.
- Row-level security is enabled on every table, so Supabase's public API cannot read them. The backend connects with its own credentials.

## API

| Method and path | Access | Purpose |
|---|---|---|
| `GET /api/public/events` | Public | Published events with spots left |
| `GET /api/public/events/{id}` | Public | One event |
| `POST /api/public/events/{id}/registrations` | Public | Register (returns a ticket) |
| `POST /api/public/tickets/lookup` | Public | Find a ticket by ticket code **and** email |
| `POST /api/auth/login` | Public | Staff sign-in, returns a session token |
| `GET /api/staff/me`, `POST /api/staff/logout` | Staff | Current user, sign out |
| `GET /api/staff/events` | Staff | Events with registered and checked-in counts |
| `GET /api/staff/events/{id}/registrations?search=` | Staff | Attendee list with totals, search by name or ticket code |
| `POST /api/staff/events/{id}/check-in` | Staff | Check in a ticket code |

## Business rules

- **Capacity** counts Confirmed and Checked-in registrations only. The server re-checks capacity when saving and locks the event row during registration, so two people cannot take the last seat at the same time.
- **Duplicate emails** are blocked per event. Emails are trimmed and lowercased.
- **Mobile numbers** must be exactly 11 digits starting with `09`. This is checked in the form and again on the server.
- **Ticket codes** look like `DAYON-7K3P9QXM`: random, from an alphabet without look-alike characters. The QR code contains the ticket code.
- **Ticket lookup** needs the ticket code and the email. A wrong combination returns "Ticket not found" and no details.
- **Check-in** checks, in order: the code exists and belongs to the selected event, then its status. Only a Confirmed ticket can be checked in, and only on the event day. Results: Checked in, Already checked in (with the first time), Invalid ticket, plus clear messages for waitlisted, cancelled, and not-the-event-day. The ticket row is locked while checking in, so two scans of one ticket cannot both succeed.
- **Times** are stored in UTC and shown in Asia/Manila with AM/PM.

## Security

- Staff passwords are stored as BCrypt hashes. Login errors use one message for a wrong username and a wrong password.
- Staff sessions use random tokens. Only a SHA-256 hash of each token is stored, tokens expire after 12 hours, and signing out removes the session.
- Every staff endpoint is checked on the server. The frontend redirect is only a convenience.
- Database access uses JPA with parameterized queries.
- No secrets are committed. `application-local.properties` and `.env.local` are ignored, and `.example` files contain placeholders only.
- CORS only allows the configured frontend origins.

## Acceptance checklist (Level 1)

Tested on the live link, https://dayon-theta.vercel.app, on a phone-sized screen and a desktop browser.

- [x] 1. Register for an event on a phone-sized screen and see a ticket with a QR code
- [x] 2. Scan the QR with a phone app: it shows the same ticket code
- [x] 3. Refresh the browser, then find the ticket again with ticket code + email
- [x] 4. A wrong ticket code or wrong email shows "Ticket not found" and no details
- [x] 5. Register the same email twice for the same event: the second attempt is blocked
- [x] 6. Submit the form with a bad email and a 10-digit mobile number: both show errors
- [x] 7. The seeded full event shows "Full" and the Register button is disabled
- [x] 8. Open a staff page while signed out: you are sent to the sign-in page
- [x] 9. Check in a valid ticket: green "Checked in" with the name
- [x] 10. Check in the same ticket again: yellow "Already checked in" with the first time
- [x] 11. A made-up code, and a real code from a different event, both show "Invalid ticket"
- [x] 12. The attendee list shows correct totals and search works

## Known limitations

- The free API instance sleeps when idle (see the note at the top).
- Levels 2 and 3 are not complete yet. The database already includes the columns and tables they need (waitlist, cancel and undo fields, audit log).
