<div align="center">

# Dayon

**Register. Get a QR ticket. Skip the line at the door.**

Event registration with QR check-in for Cebu's developer community.

[Live app](https://dayon-theta.vercel.app) · [Staff sign-in](https://dayon-theta.vercel.app/staff/login) · [Live API](https://dayon-api.onrender.com/actuator/health)

</div>

> **First visit may be slow.** The API runs on a free Render instance that sleeps after about 15 minutes. The first request can take 50 seconds or more. Open the live app once and wait for the events to appear.

---

## Status

**Levels 1, 2 and 3 are complete.** All 29 acceptance checks pass (12 + 10 + 7). Level 3 includes all six items (12 to 17).

Built by Patrick James A. Cantero, December 2026, for the CubeTech Web Development Assessment.

## Demo logins

| Role | Username | Password |
|---|---|---|
| Organizer | `organizer` | `Organizer@2026` |
| Door staff | `doorstaff` | `DoorStaff@2026` |

Organizers can do everything. Door staff can check in tickets, undo a check-in, and view the dashboard, events, and attendee lists. These are demo accounts for reviewers only.

## Seed data

| Event | Venue | Capacity |
|---|---|---|
| Cebu Dev Meetup 2026 | Ayala Center Cebu, Function Room 2 | 30 |
| Intern Showcase Night | USC Talamban Campus, Room 301 | 3 (seeded **full**) |

Tickets for the full event, handy for the "ticket from a different event" check: `DAYON-K7M3QX9P`, `DAYON-W4T8NB2R`, `DAYON-H5Y6CD3F`.

**Demo mode.** Check-in only works on the event day (Asia/Manila). So reviewers can test on any date, the live deployment sets `APP_DEMO_KEEP_MEETUP_TODAY=true`, which moves both events to today (Meetup 9:00 AM, Showcase 10:00 AM, both ending 11:59 PM). It is off by default and not used locally.

## Features

**Level 1**
- Event list with spots left, "Full" state, and ended events marked
- Registration with validation on the form and the server, no duplicate emails
- QR ticket page that works on a phone, and ticket lookup by code + email
- Staff sign-in with hashed passwords
- Check-in: green *Checked in*, yellow *Already checked in*, red *Invalid ticket*
- Attendee list with totals and search

**Level 2**
- Create, edit, and close events (Draft, Published, Closed) with validation
- Waitlist with position, and promotion by an organizer
- Cancel by attendee or organizer, and undo check-in with who and when
- Dashboard with no-shows, a live check-in counter, and CSV export

**Level 3**
- Camera QR scanning with manual fallback
- Race-safe registration and check-in
- Unguessable ticket codes and rate limiting
- Email confirmation through the Mailtrap sandbox
- Organizer and Door staff roles with an audit log
- Deployed over HTTPS

## Tech stack

| | |
|---|---|
| Frontend | React 19 (Vite), React Router, `qrcode.react`, `html5-qrcode` |
| Backend | Java 25, Spring Boot 4, Spring Security, Spring Data JPA |
| Database | Supabase (PostgreSQL 17), Flyway migrations |
| Email | Mailtrap sandbox |
| Hosting | Vercel, Render (Docker), Supabase |

## Run it locally

**Needs:** Java 25, Node 22, Git, and a free [Supabase](https://supabase.com) project. [Mailtrap](https://mailtrap.io) is optional.

**1. Database.** Create a Supabase project, open **Connect**, and copy the **Session pooler** host, port, and user. Flyway creates the tables and loads the seed data when the backend starts, so no SQL is needed.

**2. Backend**

```bash
cd backend
cp src/main/resources/application-local.properties.example src/main/resources/application-local.properties
# fill in your Supabase host, user, and password
./mvnw spring-boot:run -Dspring-boot.run.profiles=local
# Windows: .\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"
```

API: http://localhost:8080 · Health: http://localhost:8080/actuator/health
To test emails, set `app.mail.enabled=true` and add your Mailtrap token and inbox ID.

**3. Frontend**

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

App: http://localhost:5173. Camera scanning on a phone needs HTTPS.

<details>
<summary><b>Configuration reference</b></summary>

| Variable | Where | Purpose |
|---|---|---|
| `SPRING_DATASOURCE_URL` | Backend | JDBC URL of the Supabase pooler |
| `SPRING_DATASOURCE_USERNAME` | Backend | Pooler user (`postgres.<project-ref>`) |
| `SPRING_DATASOURCE_PASSWORD` | Backend | Database password |
| `SPRING_DATASOURCE_HIKARI_MAXIMUM_POOL_SIZE` | Backend | Keep small on the free pooler (3) |
| `CORS_ALLOWED_ORIGINS` | Backend | Allowed frontend origins, comma-separated |
| `APP_PUBLIC_URL` | Backend | Frontend URL, used for ticket links in emails |
| `APP_MAIL_ENABLED` | Backend | `true` to send emails (off by default) |
| `APP_MAIL_FROM` | Backend | Sender address |
| `MAILTRAP_API_TOKEN` | Backend | Mailtrap sandbox API token |
| `MAILTRAP_INBOX_ID` | Backend | Mailtrap sandbox inbox ID |
| `APP_DEMO_KEEP_MEETUP_TODAY` | Backend | Demo mode (off by default) |
| `VITE_API_URL` | Frontend | Base URL of the API |

</details>

<details>
<summary><b>Project structure</b></summary>

```
DAYON/
├── backend/                 Spring Boot API
│   ├── src/main/java/com/example/dayon/backend/
│   │   ├── config/          Security rules, CORS, demo-mode date keeper
│   │   ├── controller/      REST controllers and error handling
│   │   ├── dto/             Request and response objects
│   │   ├── entity/          JPA entities and enums
│   │   ├── mail/            Mailtrap sender, QR image, ticket emails
│   │   ├── repository/      Spring Data repositories (including row locks)
│   │   ├── security/        Token filter, rate limit filter, staff principal
│   │   └── service/         Business rules
│   └── src/main/resources/db/migration/   Flyway SQL (V1 to V4)
└── frontend/                React app
    └── src/
        ├── api/             API client and endpoints
        ├── components/      Layout, forms, camera scanner, check-in result
        ├── lib/             Formatting and session helpers
        └── pages/           Public and staff pages
```

</details>

<details>
<summary><b>Data model</b></summary>

| Table | Key columns |
|---|---|
| `events` | `id`, `title`, `description`, `venue`, `start_at`, `end_at`, `capacity` (at least 1), `status` (DRAFT, PUBLISHED, CLOSED) |
| `registrations` | `id`, `event_id`, `full_name`, `email` (lowercase), `mobile`, `ticket_code` (unique), `qr_token` (unique), `status` (CONFIRMED, WAITLISTED, CANCELLED, CHECKED_IN), `registered_at`, `checked_in_at`, `checked_in_by`, `check_in_undone_at`, `check_in_undone_by`, `cancelled_at`, `cancelled_by` |
| `staff_users` | `id`, `name`, `username` (unique), `password_hash` (BCrypt), `role` (ORGANIZER, DOOR_STAFF) |
| `staff_sessions` | `token_hash` (SHA-256), `staff_user_id`, `expires_at` |
| `audit_log` | `id`, `actor_id`, `action`, `entity_type`, `entity_id`, `details`, `created_at` |

- A partial unique index on `(event_id, email)` where status is not CANCELLED allows one active registration per email per event. A cancelled person may register again.
- Check constraints require `capacity >= 1` and `end_at > start_at`.
- Row-level security is on for every table, so Supabase's public API cannot read them.

</details>

<details>
<summary><b>API</b></summary>

| Method and path | Access | Purpose |
|---|---|---|
| `GET /api/public/events` | Public | Published events with spots left |
| `GET /api/public/events/{id}` | Public | One event |
| `POST /api/public/events/{id}/registrations` | Public | Register or join the waitlist |
| `POST /api/public/tickets/lookup` | Public | Find a ticket by code **and** email |
| `POST /api/public/tickets/cancel` | Public | Cancel own registration |
| `POST /api/auth/login` | Public | Staff sign-in |
| `GET /api/staff/me`, `POST /api/staff/logout` | Staff | Current user, sign out |
| `GET /api/staff/events` | Staff | Events with counts |
| `GET /api/staff/events/{id}/registrations?search=` | Staff | Attendee list with totals |
| `POST /api/staff/events/{id}/check-in` | Staff | Check in a ticket code |
| `POST /api/staff/registrations/{id}/undo-check-in` | Staff | Undo a check-in |
| `GET /api/staff/dashboard` | Staff | Per-event counts and no-shows |
| `GET /api/staff/events/{id}` | Staff | One event for editing |
| `POST /api/staff/events`, `PUT /api/staff/events/{id}` | Organizer | Create and edit events |
| `POST /api/staff/events/{id}/waitlist/promote` | Organizer | Promote the first waitlisted person |
| `POST /api/staff/registrations/{id}/cancel` | Organizer | Cancel any registration |
| `GET /api/staff/events/{id}/export.csv` | Organizer | Attendee list as CSV |
| `GET /api/staff/audit-log` | Organizer | Audit log |

</details>

## Rules

| Status | Counts toward capacity | What a scan shows |
|---|---|---|
| Confirmed | Yes | **Checked in** (green) |
| Checked in | Yes | **Already checked in** + first time (yellow) |
| Waitlisted | No | **On waitlist — not confirmed** (red) |
| Cancelled | No | **Cancelled** (red) |
| Not found, or another event | — | **Invalid ticket** (red) |

- **Capacity** counts Confirmed and Checked-in registrations only. The server re-checks it when saving.
- **One active registration per email per event.** Emails are trimmed and lowercased.
- **Mobile numbers** are 11 digits starting with `09`, checked on the form and the server.
- **Ticket codes** look like `DAYON-7K3P9QXM2B`: 10 random characters, no look-alike letters.
- **Check-in** works only for a Confirmed ticket, for the selected event, on the event day.
- **Times** are stored in UTC and shown in Asia/Manila (UTC+8), 12-hour with AM/PM.

## How concurrency is handled

Two people must never win the last spot, and two phones must never check in the same ticket. Dayon uses **pessimistic row locks inside transactions**, with a unique index as a safety net.

- **Last spot.** Registration locks the event row (`SELECT ... FOR UPDATE`). A second request waits, then counts seats, sees the event is full, and is rejected or waitlisted. Waitlist promotion and capacity edits take the same lock.
- **Double scan.** Check-in locks the ticket's row before reading its status. The second scan waits, then reads `CHECKED_IN` and shows "Already checked in". Undo and cancel use the same lock.
- **Safety net.** The partial unique index rejects a duplicate email even if the application check were bypassed.

## Security

- **Passwords** are BCrypt hashes, and login errors give one message for a wrong username or password.
- **Sessions** use random 256-bit tokens. Only a SHA-256 hash is stored, tokens expire after 12 hours, and sign-out removes them.
- **Roles are enforced on the server** for every staff endpoint, not just in the UI.
- **Tickets are unguessable.** Codes are random (about 50 bits), never sequential, so a made-up code never matches. Each registration also stores a separate 256-bit `qr_token`.
- **Lookup is private.** It needs code + email, and a miss reveals nothing.
- **Rate limits:** ticket lookup and cancel at 20 per minute per IP (300 overall), check-in at 60 per minute per staff member, and login at 10 per minute per IP. Over the limit returns HTTP 429 with `Retry-After`.
- **Queries are parameterized** (JPA), and CSV cells starting with `=`, `+`, `-`, or `@` are escaped.
- **No secrets in Git.** `application-local.properties` and `.env.local` are ignored, and the `.example` files hold placeholders only. CORS allows only the configured origins.

<details>
<summary><b>Acceptance checklist (29 of 29 pass)</b></summary>

Run on the live link, on a phone-sized screen and a desktop browser.

**Level 1**

- [x] Register for Cebu Dev Meetup 2026 on a phone-sized screen and see a QR ticket
- [x] Scan the QR with a phone app: it shows the same ticket code
- [x] Refresh, then find the ticket again with code + email
- [x] A wrong code or email shows "Ticket not found" and no details
- [x] Registering the same email twice is blocked
- [x] A bad email and a 10-digit mobile number both show errors
- [x] The seeded full event shows "Full" and a disabled Register button
- [x] A staff page opened while signed out redirects to sign-in
- [x] A valid ticket shows green "Checked in" with the name
- [x] The same ticket again shows yellow "Already checked in" with the first time
- [x] A made-up code and a code from another event both show "Invalid ticket"
- [x] The attendee list shows correct totals

**Level 2**

- [x] A Draft event is hidden from attendees, and Publishing it makes it appear
- [x] An end time before the start time is blocked
- [x] Lowering capacity below the number registered is blocked with a message
- [x] Joining the waitlist of a full event shows your position
- [x] Scanning a waitlisted ticket shows "On waitlist — not confirmed"
- [x] Cancelling a registration frees one spot, and scanning it shows "Cancelled"
- [x] Promoting the first waitlisted person lets them check in
- [x] Cancelling a checked-in registration is blocked
- [x] Undoing a check-in allows checking in again, and the undo is recorded
- [x] Dashboard counts match the attendee list, and the CSV opens correctly in Excel

**Level 3**

- [x] Camera scan from another phone gives the right result, then is ready for the next scan
- [x] Two browsers registering for the last spot: only one gets it
- [x] Two devices checking in the same ticket: only one says "Checked in"
- [x] A guessed, sequential, or edited code is never valid
- [x] Registration and promotion emails arrive in the sandbox inbox
- [x] Door staff cannot create or edit events, and the Organizer can
- [x] The deployed link works on a phone over HTTPS, including the camera

</details>

## Known limitations

- Rate limit counters are in memory, so they reset when the API restarts or sleeps, and they are not shared across instances.
- The free API instance sleeps when idle.
- There is no screen for managing staff accounts. The two demo accounts come from the seed data.
- Only Organizers can cancel from the attendee list or promote from the waitlist. Door staff are limited to check-in and undo.
- Emails use the Mailtrap sandbox, so they are not delivered to real addresses.
- Free events only. There are no payments.