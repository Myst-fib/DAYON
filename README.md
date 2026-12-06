# Dayon: Event Registration with QR Check-in

Dayon lets people register for an event, get a ticket with a QR code, and be checked in at the door by staff. It covers the full flow: event list, registration, QR ticket, staff sign-in, camera check-in, attendee list, waitlist, cancellations, dashboard, audit log, and email confirmation.

- **Live app:** https://dayon-theta.vercel.app
- **Live API:** https://dayon-api.onrender.com
- **Built by:** Patrick James A. Cantero, December 2026, for the CubeTech Web Development Assessment (Event Registration with QR Check-in intern activity)

> **First visit may be slow.** The API runs on a free Render instance that sleeps after about 15 minutes without traffic. The first request after a pause can take 50 seconds or more. Open the live app once and wait for the events to appear before testing.

## Level reached

| Level | Status |
|---|---|
| **Level 1** (core) | **Complete.** All 12 acceptance checks pass. |
| **Level 2** (intermediate) | **Complete.** All 10 acceptance checks pass. |
| **Level 3** (advanced) | **Complete.** All 6 items built (items 12 to 17), all 7 acceptance checks pass. See the note on rate limiting under [Known limitations](#known-limitations). |

## Try it

Attendee site: https://dayon-theta.vercel.app
Staff sign-in: https://dayon-theta.vercel.app/staff/login

### Demo staff logins

| Role | Username | Password | Can do |
|---|---|---|---|
| Organizer | `organizer` | `Organizer@2026` | Everything: create and edit events, promote from the waitlist, cancel registrations, export CSV, view the audit log, plus all door staff actions |
| Door staff | `doorstaff` | `DoorStaff@2026` | Check in tickets, undo a check-in, view the dashboard, event list, and attendee list |

These are demo accounts for reviewers only.

### Seeded events

| Event | Venue | Capacity | Notes |
|---|---|---|---|
| Cebu Dev Meetup 2026 | Ayala Center Cebu, Function Room 2 | 30 | Open for registration. |
| Intern Showcase Night | USC Talamban Campus, Room 301 | 3 | Seeded as **full** (3 confirmed registrations), so "Full" and the waitlist can be tested at once. |

Seeded tickets for the full event (handy for the "ticket from a different event" check): `DAYON-K7M3QX9P`, `DAYON-W4T8NB2R`, `DAYON-H5Y6CD3F`.

### Demo mode (event day)

Check-in only works on the event day (Asia/Manila time). So that a reviewer can test check-in on any date, the live deployment runs with `APP_DEMO_KEEP_MEETUP_TODAY=true`. This moves both seeded events to **today**: Cebu Dev Meetup 2026 starts at 9:00 AM and Intern Showcase Night at 10:00 AM, and both end at 11:59 PM. It runs on startup and again at 12:05 AM. The setting is off by default and is not used locally.

## Features

### Level 1: Core

- **Event list and details.** Upcoming events show title, date, start and end time (Cebu time, 12-hour AM/PM), venue, and spots left (for example "12 of 30 spots left"). A full event shows "Full" and its Register button is disabled. Ended events are not offered for registration.
- **Registration form.** Full name, email, and mobile number, validated in the form and again on the server (valid email, 11-digit mobile starting with `09`). Errors appear next to each field. The same email cannot register twice for the same event.
- **QR ticket page.** Shows event, date, time, venue, attendee name, ticket code, and a QR code containing the ticket code. Works on a phone screen.
- **Ticket lookup.** Find a ticket again with ticket code + email. A wrong combination shows "Ticket not found" and no details.
- **Staff sign-in.** Username and password, BCrypt-hashed, checked on the server for every staff endpoint.
- **Check-in screen.** Pick an event, type or scan a ticket code. Results: green **Checked in** with the name, yellow **Already checked in** with the first check-in time, red **Invalid ticket**. Each result uses text and color.
- **Attendee list.** Table with name, email, mobile, ticket code, registered time, and status. Totals for registered / capacity and checked in / registered. Search by name or ticket code.

### Level 2: Intermediate

- **Event management.** Organizers create, edit, and close events (title, description, venue, date, start, end, capacity, status Draft / Published / Closed). Only Published events are visible to attendees. Closed events stop taking registrations. End time must be after start time, capacity must be at least 1, and capacity cannot be lowered below the number already registered.
- **Waitlist.** When an event is full, attendees can join the waitlist and see their position ("You are #3 on the waitlist"). Waitlisted tickets have no working QR. Scanning one shows "On waitlist — not confirmed". An organizer can promote the first person when a spot opens.
- **Cancel a registration.** Attendees cancel from the ticket lookup page (ticket code + email). Organizers cancel any registration from the attendee list. A cancelled ticket frees one spot and shows "Cancelled" when scanned. Checked-in registrations cannot be cancelled.
- **Staff dashboard.** For each upcoming event: capacity, confirmed, waitlisted, cancelled, checked in, and no-shows (shown only after the event starts). The check-in screen has a live counter such as "18 / 25 checked in". The attendee list exports to CSV (opens correctly in Excel, with leading zeros kept on mobile numbers).
- **Undo check-in.** Staff can undo a mistaken check-in. The time and the staff member who undid it are recorded.

### Level 3: Advanced (all six)

- **12. Camera QR scanning.** The check-in screen opens the phone or laptop camera (`html5-qrcode`), shows the result for about 2 seconds, then is ready for the next scan. The same code is ignored for 5 seconds so a held ticket is not scanned twice. Manual code entry stays available as a fallback.
- **13. Race conditions.** See [How concurrency is handled](#how-concurrency-is-handled).
- **14. Secure QR content.** See [Security](#security).
- **15. Email confirmation.** A confirmation email with the QR code and a ticket link is sent after registration. A waitlist email (no QR) is sent when someone joins the waitlist, and a "You're in" email with the QR code is sent when someone is promoted. Emails go through the Mailtrap sandbox, are sent in the background after the database commit, and a mail failure never affects the registration. The API token is read from environment variables only.
- **16. Roles and audit log.** Two roles, Organizer and Door staff, enforced on the server. The audit log records who, what, and when for: event created, event edited, registration cancelled, waitlist promotion, check-in, and undo check-in. Only organizers can view it.
- **17. Deployment.** Frontend on Vercel, backend on Render (Docker), database on Supabase, all over HTTPS, so the camera works on a phone.

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React 19 (Vite), React Router, `qrcode.react`, `html5-qrcode` |
| Backend | Java 25, Spring Boot 4, Spring Security, Spring Data JPA, ZXing (QR images for email) |
| Database | Supabase (PostgreSQL 17), schema managed with Flyway migrations |
| Email | Mailtrap sandbox (HTTP API) |
| Hosting | Vercel (frontend), Render with Docker (backend), Supabase (database) |

## Project structure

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

## Run it locally

**Prerequisites:** Java 25, Node 22, Git, and a free [Supabase](https://supabase.com) project. A free [Mailtrap](https://mailtrap.io) account is optional (only needed to test emails).

### 1. Database and seed data

Create a Supabase project. Open **Connect** and copy the **Session pooler** host, port, and user. Keep the database password you chose.

You do not run any SQL by hand. When the backend starts, Flyway creates the tables and loads the seed data (`V2__seed_data.sql` adds the two staff accounts and two events, `V3__seed_full_event_and_staff_name.sql` adds the three registrations that make Intern Showcase Night full).

### 2. Backend

```bash
cd backend
cp src/main/resources/application-local.properties.example src/main/resources/application-local.properties
# edit application-local.properties: fill in your Supabase host, user, and password
./mvnw spring-boot:run -Dspring-boot.run.profiles=local      # Windows: .\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"
```

The API runs at http://localhost:8080. Health check: http://localhost:8080/actuator/health

`application-local.properties` is ignored by Git. Only the `.example` file with placeholder values is committed.

To test emails, set `app.mail.enabled=true` in `application-local.properties` and fill in your Mailtrap API token and inbox ID.

### 3. Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:5173. The default `VITE_API_URL` points to `http://localhost:8080`.

> Camera scanning needs HTTPS on a phone. On `localhost` it works in the browser, and on the deployed link it works everywhere.

### Configuration reference

| Variable | Where | Purpose |
|---|---|---|
| `SPRING_DATASOURCE_URL` | Backend | JDBC URL of the Supabase pooler |
| `SPRING_DATASOURCE_USERNAME` | Backend | Pooler user (`postgres.<project-ref>`) |
| `SPRING_DATASOURCE_PASSWORD` | Backend | Database password |
| `SPRING_DATASOURCE_HIKARI_MAXIMUM_POOL_SIZE` | Backend | Keep small on the free pooler (3) |
| `CORS_ALLOWED_ORIGINS` | Backend | Comma-separated list of allowed frontend origins |
| `APP_PUBLIC_URL` | Backend | Frontend URL, used for the ticket link in emails |
| `APP_MAIL_ENABLED` | Backend | `true` to send emails (off by default) |
| `APP_MAIL_FROM` | Backend | Sender address |
| `MAILTRAP_API_TOKEN` | Backend | Mailtrap sandbox API token |
| `MAILTRAP_INBOX_ID` | Backend | Mailtrap sandbox inbox ID |
| `APP_DEMO_KEEP_MEETUP_TODAY` | Backend | Demo mode, see above (off by default) |
| `VITE_API_URL` | Frontend | Base URL of the API |

## Data model

| Table | Purpose and key columns |
|---|---|
| `events` | `id`, `title`, `description`, `venue`, `start_at`, `end_at`, `capacity` (at least 1), `status` (DRAFT, PUBLISHED, CLOSED) |
| `registrations` | `id`, `event_id`, `full_name`, `email` (stored lowercase), `mobile`, `ticket_code` (unique), `qr_token` (unique), `status` (CONFIRMED, WAITLISTED, CANCELLED, CHECKED_IN), `registered_at`, `checked_in_at`, `checked_in_by`, `check_in_undone_at`, `check_in_undone_by`, `cancelled_at`, `cancelled_by` |
| `staff_users` | `id`, `name`, `username` (unique), `password_hash` (BCrypt), `role` (ORGANIZER, DOOR_STAFF) |
| `staff_sessions` | `token_hash` (SHA-256 of the login token), `staff_user_id`, `expires_at` |
| `audit_log` | `id`, `actor_id`, `action`, `entity_type`, `entity_id`, `details`, `created_at` |

Database rules:

- A **partial unique index** on `(event_id, email)` where the status is not CANCELLED: one active registration per email per event. A cancelled person may register again.
- Check constraints require `capacity >= 1` and `end_at > start_at`.
- Row-level security is enabled on every table, so Supabase's public API cannot read them. The backend connects with its own credentials.

## Ticket statuses

| Status | Counts toward capacity | What a scan shows |
|---|---|---|
| Confirmed | Yes | **Checked in** (green) |
| Checked in | Yes | **Already checked in** + first time (yellow) |
| Waitlisted | No | **On waitlist — not confirmed** (red) |
| Cancelled | No | **Cancelled** (red) |
| Code not found, or belongs to another event | — | **Invalid ticket** (red) |

Check-in also tells staff when a Confirmed ticket is scanned on a day other than the event day.

## API

| Method and path | Access | Purpose |
|---|---|---|
| `GET /api/public/events` | Public | Published events with spots left |
| `GET /api/public/events/{id}` | Public | One event |
| `POST /api/public/events/{id}/registrations` | Public | Register or join the waitlist (returns a ticket) |
| `POST /api/public/tickets/lookup` | Public | Find a ticket by ticket code **and** email |
| `POST /api/public/tickets/cancel` | Public | Cancel own registration (ticket code **and** email) |
| `POST /api/auth/login` | Public | Staff sign-in, returns a session token |
| `GET /api/staff/me`, `POST /api/staff/logout` | Staff | Current user, sign out |
| `GET /api/staff/events` | Staff | Events with registered and checked-in counts |
| `GET /api/staff/events/{id}/registrations?search=` | Staff | Attendee list with totals, search by name or ticket code |
| `POST /api/staff/events/{id}/check-in` | Staff | Check in a ticket code |
| `POST /api/staff/registrations/{id}/undo-check-in` | Staff | Undo a check-in |
| `GET /api/staff/dashboard` | Staff | Per-event counts and no-shows |
| `GET /api/staff/events/{id}` | Staff | One event for editing |
| `POST /api/staff/events`, `PUT /api/staff/events/{id}` | Organizer | Create and edit events |
| `POST /api/staff/events/{id}/waitlist/promote` | Organizer | Promote the first waitlisted person |
| `POST /api/staff/registrations/{id}/cancel` | Organizer | Cancel any registration |
| `GET /api/staff/events/{id}/export.csv` | Organizer | Attendee list as CSV |
| `GET /api/staff/audit-log` | Organizer | Audit log |

## Business rules

- **Capacity** counts Confirmed and Checked-in registrations only. Waitlisted and Cancelled do not count. The server re-checks capacity when saving.
- **Duplicate emails** are blocked per event. Emails are trimmed and lowercased. Cancelled registrations do not block re-registering.
- **Mobile numbers** must be exactly 11 digits starting with `09`. Checked in the form and again on the server.
- **Ticket codes** look like `DAYON-7K3P9QXM2B`: 10 random characters from an alphabet without look-alike characters (no 0, O, 1, I).
- **Ticket lookup** needs the ticket code and the email. A wrong combination returns "Ticket not found" and no details.
- **Check-in** runs two checks in order: does the code exist and belong to the selected event, then what is its status. Only a Confirmed ticket is checked in, and only on the event day.
- **Waitlist position** is the order of registration time among waitlisted people. Promotion needs a free spot, otherwise staff are told to raise the capacity or cancel a registration first.
- **Times** are stored in UTC and shown in Asia/Manila (UTC+8) in 12-hour format with AM/PM.

## How concurrency is handled

Two situations must never produce two winners: two people taking the last spot, and two staff phones scanning the same ticket. Dayon uses **pessimistic row locks inside database transactions**, with a unique index as a safety net.

- **Last spot.** `RegistrationService.register` runs in one transaction and starts by locking the event row (`SELECT ... FOR UPDATE`). A second request for the same event waits until the first commits. It then counts seats, sees the event is full, and is rejected with "This event is full" (or placed on the waitlist if the person chose that). The same event lock is taken when promoting from the waitlist and when editing capacity, so none of them can slip past each other.
- **Double scan.** `CheckInService.checkIn` locks the ticket's registration row (`findByTicketCodeForUpdate`) before reading its status. The second scan waits, then reads `CHECKED_IN` and shows "Already checked in" with the first time. Undo check-in and cancel use the same row lock.
- **Safety net.** The partial unique index on `(event_id, email)` rejects a duplicate registration even if the application check were bypassed. The service turns that database error into the friendly "already registered" message.

## Security

- **Passwords.** Staff passwords are stored as BCrypt hashes. Login errors use one message for a wrong username and a wrong password.
- **Sessions.** Staff sessions use random 256-bit tokens. Only a SHA-256 hash of each token is stored, tokens expire after 12 hours, and signing out removes the session.
- **Server-side access control.** Every staff endpoint is checked on the server by role. Hiding links or redirecting in the frontend is only a convenience. Door staff cannot call organizer endpoints even by crafting a request.
- **Unguessable tickets.** Ticket codes are random (about 50 bits, from a secure random generator), not sequential. A made-up or edited code such as `CDM-000001` never matches a ticket. Each registration also stores a separate 256-bit random `qr_token`.
- **Private lookup.** Ticket lookup and self-cancel need ticket code + email, and a miss reveals nothing about whether the code exists.
- **Injection.** All database access uses JPA with parameterized queries.
- **CSV safety.** Exported cells that start with `=`, `+`, `-`, or `@` are escaped so they cannot run as spreadsheet formulas.
- **Secrets.** No secrets are committed. `application-local.properties` and `.env.local` are ignored, and the `.example` files contain placeholders only.
- **CORS.** Only the configured frontend origins are allowed.
- **Rate limiting.** `RateLimitFilter` limits ticket lookup and self-cancel (20 per minute per IP, 300 per minute overall), check-in (60 per minute per staff member), and staff login (10 per minute per IP), and answers with HTTP 429 and a `Retry-After` header. See the note under [Known limitations](#known-limitations).

## Acceptance checklist

Run on the live link, https://dayon-theta.vercel.app, on a phone-sized screen and a desktop browser.

### Level 1

| # | Check | Result |
|---|---|---|
| 1 | Register for Cebu Dev Meetup 2026 on a phone-sized screen and see a ticket with a QR code | ✅ Pass |
| 2 | Scan the QR with a phone QR app: it shows the same ticket code | ✅ Pass |
| 3 | Refresh the browser, then find the ticket again with ticket code + email | ✅ Pass |
| 4 | A wrong ticket code or wrong email shows "Ticket not found" and no details | ✅ Pass |
| 5 | Register the same email twice for one event: the second attempt is blocked | ✅ Pass |
| 6 | Submit the form with a bad email and a 10-digit mobile number: both show errors | ✅ Pass |
| 7 | Open the seeded full event: it shows "Full" and the Register button is disabled | ✅ Pass |
| 8 | Open a staff page while signed out: you are sent to the sign-in page | ✅ Pass |
| 9 | Check in a valid ticket: green "Checked in" with the name | ✅ Pass |
| 10 | Check in the same ticket again: yellow "Already checked in" with the first time | ✅ Pass |
| 11 | A made-up code, and a real code from a different event, both show "Invalid ticket" | ✅ Pass |
| 12 | The attendee list shows correct registered and checked-in totals | ✅ Pass |

### Level 2

| # | Check | Result |
|---|---|---|
| 1 | Create a Draft event: attendees cannot see it. Publish it: it appears | ✅ Pass |
| 2 | Save an event whose end time is before its start time: blocked | ✅ Pass |
| 3 | Lower capacity below the number registered: blocked with a message | ✅ Pass |
| 4 | Fill an event, then join the waitlist and see your position | ✅ Pass |
| 5 | Scan a waitlisted ticket: "On waitlist — not confirmed" | ✅ Pass |
| 6 | Cancel one confirmed registration: spots left goes up by 1, and scanning it shows "Cancelled" | ✅ Pass |
| 7 | Promote the first waitlisted person: they now check in successfully | ✅ Pass |
| 8 | Try to cancel a checked-in registration: blocked | ✅ Pass |
| 9 | Undo a check-in: the ticket can be checked in again, and the undo is recorded | ✅ Pass |
| 10 | Dashboard counts match the attendee list. CSV export opens correctly in Excel | ✅ Pass |

### Level 3

| # | Check | Result |
|---|---|---|
| 1 | Scan a ticket from another phone's screen with the camera: correct result, then ready for the next scan | ✅ Pass |
| 2 | Two browsers register for the last spot at the same moment: only one gets it | ✅ Pass |
| 3 | Two devices check in the same ticket at the same moment: only one says "Checked in" | ✅ Pass |
| 4 | Guess a sequential or edited ticket code: never valid | ✅ Pass |
| 5 | Registration and waitlist-promotion emails arrive in the sandbox inbox with the QR or ticket link | ✅ Pass |
| 6 | Door staff cannot create or edit events; Organizer can | ✅ Pass |
| 7 | The deployed link works on a phone over HTTPS, including the camera | ✅ Pass |

## Known limitations

- **Rate limiting is not switched on yet.** `RateLimitFilter` is written, but it is not added to the Spring Security filter chain in `SecurityConfig`, so the limits above are not enforced at the moment. Adding `.addFilterAfter(new RateLimitFilter(), TokenAuthFilter.class)` to the security configuration turns it on. Once it is added, delete this note.
- The rate limiter keeps its counters in memory, so limits reset when the API restarts or sleeps, and they are not shared between multiple instances.
- The free API instance sleeps when idle (see the note at the top).
- There is no screen for managing staff accounts. The two demo accounts come from the seed data.
- Only Organizers can cancel a registration from the attendee list or promote someone from the waitlist. Door staff are limited to check-in and undo.
- Emails use the Mailtrap sandbox, so they land in a test inbox and are not delivered to real addresses.
- Tickets are for free events only. There are no payments.