# CoU Bus — Group 8 Notification & Alert System
<<<<<<< HEAD
React, Node.js 24, XAMPP MySQL/MariaDB, JWT, and optional Firebase Cloud Messaging. Scope: only Group 8 from SRS section 4.8. The five dedicated screens provide simulated booking/trip/waitlist source events, not the other groups' full systems.

## Windows setup in VS Code
1. Install XAMPP from https://www.apachefriends.org/download.html and start **MySQL** in the XAMPP Control Panel. Apache is only needed if you want to use phpMyAdmin.
2. Open http://localhost/phpmyadmin, select the SQL tab, and run `server/create-database.sql` to create `group8_notifications`.
3. Open this repository folder (the one containing `package.json`) in VS Code. Stop any previous project terminals with Ctrl+C.
4. Run node -v (24+) and npm install in the VS Code terminal.
5. Run Copy-Item .env.example .env in PowerShell.
6. The example uses XAMPP's default `root` user with a blank password. If you set a MySQL root password, put it in `DB_PASSWORD` in `.env`. If it contains `#` or spaces, wrap the value in double quotes. Do not commit `.env`.
7. Run npm run server, keep this terminal open. Tables and sample notifications are created automatically.
8. Open a second terminal and run npm run dev.
9. Open http://localhost:5173. The API is http://localhost:8080.
10. In phpMyAdmin, select `group8_notifications` to inspect its tables and data.
No separate PostgreSQL server, Java, or Firebase credentials are needed for the in-app demo.
=======
React, Node.js 24, XAMPP MariaDB, JWT, optional Firebase Cloud Messaging. Scope: only Group 8 from SRS section 4.8. The five dedicated screens provide simulated booking/trip/waitlist source events, not the other groups' full systems.

## Windows setup in VS Code
1. Install XAMPP and start **MySQL** from the XAMPP Control Panel. XAMPP MariaDB uses port 3306 by default.
2. Open http://localhost/phpmyadmin and create a database named `group8_notifications` with `utf8mb4_unicode_ci` collation. Alternatively execute `server/create-database.sql` in phpMyAdmin's SQL tab. The default XAMPP account is `root` with no password.
3. Open the project folder in VS Code. Stop any previous project terminals with Ctrl+C.
4. Run node -v (24+) and npm install in the VS Code terminal.
5. Run Copy-Item .env.example .env in PowerShell.
6. If your MariaDB root account has a password, set `DB_PASSWORD` in `.env`. Do not commit `.env`.
7. Run npm run server, keep this terminal open. Tables and sample notifications are created automatically.
8. Open a second terminal and run npm run dev.
9. Open http://localhost:5173. The API is http://localhost:8080.
10. In phpMyAdmin, open `group8_notifications` to view the tables. The backend creates tables automatically on startup.
No PostgreSQL, Java, or Firebase credentials are needed for the in-app demo.
>>>>>>> d81f5947a74269fbc18b83a2659f75bf36b212a3

## SRS traceability
| Requirement | Implementation | Demonstration |
|---|---|---|
| FR-G8-01 | Booking confirmation template, in-app record, optional FCM push | Booking > Confirm booking, open notification; configure FCM for actual push |
| FR-G8-02 | Scheduled reminder, preference timing 15/30/60/120 minutes, deduplication | Settings > set timing, book a seat; scheduler every 10 seconds; Send reminder now is a test trigger |
| FR-G8-03 | Trip cancellation/rescheduling alerts for confirmed bookings matching sample route/departure | Book, Reschedule, Cancel trip; integration uses actual trip IDs |
| FR-G8-04 | Waitlist offer with deadline, accept/decline, expiry job | Create offer, inspect countdown, accept/decline or let expire |
| FR-G8-05 | Cancellation with reassignment indicator | Cancel booking (with or without sample reassignment) |
| FR-G8-06 | JWT-scoped paged history, detail and unread status | Notifications > filters/detail, badge |
| FR-G8-07 | All enabled defaults, server-side locked categories, disabled optional types suppressed | Settings > disable General Updates, save, then send general update (SKIPPED) |
| FR-G8-08 | Web in-app delivery and optional actual Firebase Android push, logs and retries | Simulate failure/retry locally; configure Firebase for live device test |

## Code structure
src/main.jsx: history, detail, badge, preferences
src/Demo.jsx: group workflow demo, live offer countdown, delivery log
src/api.js: notification types, HTTP adapter
src/style.css: responsive design
server/server.mjs: main server, JWT authentication, history/preferences APIs, send()
<<<<<<< HEAD
server/database.mjs: XAMPP MySQL connection and parameter binding
=======
server/database.mjs: MariaDB connection and parameter binding
>>>>>>> d81f5947a74269fbc18b83a2659f75bf36b212a3
server/schema.sql: notification, notification_preference, notification_log, device_token, booking, offer, event_key
server/workflows.mjs: event templates, reminder/expiry jobs, sample delivery retry
server/push.mjs: actual FCM provider integration, pending/failed push retry and invalid-token cleanup

## Firebase Android push (optional but required for full FR-G8-01/08 acceptance)
This project includes a server-side FCM adapter; it does not include an Android app because the requested UI is React. Obtain a Firebase project and Android app integration from the team. Use a development Firebase project and your own devices. Configure the Android app with the Firebase SDK and notification permissions. After authenticated sign-in, it must register its FCM token with POST /api/devices/register (JSON {"token":"<actual FCM token>","platform":"ANDROID"}, Authorization Bearer JWT). Update the token after refresh. The client must handle opening notifications using the notificationId/type/referenceId payload. Configure Application Default Credentials or set GOOGLE_APPLICATION_CREDENTIALS to a private service-account JSON path in .env (outside Git); set FCM_ENABLED=true and restart. Booking notifications enqueue push to registered Android devices; scheduler attempts delivery and retries failed push up to 3 times. The log records PUSH status; invalid registration tokens are removed. In-app is always available for web-only users, sufficient for the SRS's in-app OR email alternative. The Delivery module's simulated email retry is only a test feature, not actual email. Real FCM delivery requires credentials, a real token and a device; not tested here.

## API and integration
All notification routes require Authorization: Bearer JWT, and use authenticated user id. Demo login is POST /api/demo/login and is local-only.
GET /api/notifications?page=0&size=5&unreadOnly=false&type=TRIP_REMINDER
GET /api/notifications/{id}
PATCH /api/notifications/{id}/read
GET /api/notifications/unread-count
GET /api/notifications/preferences
PUT /api/notifications/preferences {"categories":[{"category":"GENERAL_UPDATE","enabled":false}]}
PUT /api/notifications/preferences/reminder-time {"reminderMinutesBefore":30}
POST /api/devices/register {"token":"<token>","platform":"ANDROID"}
Local demo: GET /api/demo/state, POST /api/demo/action {"action":"book"}, POST /api/demo/offer {"offerId":1,"decision":"ACCEPTED"}.
Trusted internal Node calls use async send({userId,type,title,message,referenceId}) and isAllowed(userId,type). Integrate with committed booking, trip and waitlist events from other groups; no unrestricted public send endpoint. Actual other-group event hookup, user foreign keys, real trip IDs and seat allocation are not part of the demo. Demo trip matching uses route and departure; reassignment is simulated. Use proper event IDs, transaction boundaries/outbox and real auth/role checks in shared production deployment. The backend runs loopback only, local demo login has no password and must be disabled before deploying. Set DEMO_MODE=false and VITE_LOCAL_LOGIN=false; adapt JWT validation to team identity provider, including issuer/audience and keys. Never expose local demo or service credentials publicly.

The preferences PUT also accepts an optional `reminderMinutesBefore` field. The alert switches and timing save together. Trip reminders and general updates can be disabled independently. Critical alerts stay enabled, and changes apply to future notifications.

## Testing
<<<<<<< HEAD
npm test runs logic unit tests. A running XAMPP MySQL service is required to verify the database connection and API locally; Firebase and SMTP also require their own optional credentials.
=======
npm test runs logic unit tests. Firebase and SMTP delivery require their optional credentials.
>>>>>>> d81f5947a74269fbc18b83a2659f75bf36b212a3
Try each SRS row above. Check counts and read flags in notification, locked preferences via PUT, delivery logs, user isolation, reminder duplication and offer expiry. Stop both servers with Ctrl+C. To restart, rerun commands; database is persistent.

## Version 2: all five modules
Stop the old backend/frontend. Open this project folder, copy your existing private `.env` into the project root (do not overwrite with `.env.example`), run `npm install`, then run `npm run server` and `npm run dev` in two terminals. XAMPP MySQL tables are initialized at startup. PostgreSQL data is not automatically migrated; export/import it separately if you need to keep it.

Use the five module tabs. Booking accepts route, seat, boarding and departure offset. Trip alerts operate on a selected confirmed booking. Waitlist offers have configurable deadlines and an acceptance countdown. History and settings retain the original functionality. Delivery shows channel attempts and errors. These are notification-focused demonstration tools, not a complete booking or waitlist allocation engine.

### Member 2: trip reminders and schedule alerts

Member 2 owns the following notification behavior:

- `TRIP_REMINDER` is sent from the local scheduler or the Trip module test button. The reminder preference supports 15, 30, 60 or 120 minutes before departure. Duplicate reminder events are prevented with a booking, departure and event-key check.
- `TRIP_RESCHEDULED` is sent to every confirmed rider whose route and original departure match the selected trip. The system updates each matching booking to the new departure and stores one deduplicated notification per rider.
- `TRIP_CANCELLED` is sent to every confirmed rider whose route and departure match the selected trip. The system marks each matching confirmed booking as cancelled and stores one deduplicated notification per rider.
- Trip cancellations and rescheduling alerts are critical and cannot be disabled through notification preferences.
- Trusted upstream trip services may publish trip events through `POST /internal/notifications/events`. Published events require `INTERNAL_EVENT_KEY`, verified rider IDs and the data fields listed below.

Trip module verification:

1. Create a confirmed booking in the Booking module.
2. Open the Trip module and select that booking.
3. Set the reminder timing in Notification preferences.
4. Use **Send test reminder** to verify in-app notification history.
5. Use **Reschedule trip** and confirm that all matching rider bookings receive `TRIP_RESCHEDULED`.
6. Use **Cancel trip** and confirm that all matching rider bookings receive `TRIP_CANCELLED` and change to `TRIP_CANCELLED`.

### Integration events
For local integration, set a random INTERNAL_EVENT_KEY of at least 32 characters in .env. Trusted backend callers use POST /internal/notifications/events with X-Integration-Key and Content-Type: application/json. Do not expose the key in browser code. Each recipient needs a distinct userId; retries with the same eventId and userId are deduplicated. The caller must publish after committing its source transaction and supply verified user and reference IDs. Example payload:
```json
{
  "eventId": "booking-123-confirmed",
  "userId": 1,
  "type": "BOOKING_CONFIRMED",
  "referenceId": 123,
  "data": {
    "route": "CoU Campus to Kandirpar",
    "seat": "B4",
    "boarding": "Main gate",
    "departure": "2027-01-01T08:00:00+06:00"
  }
}
```
Use BOOKING_CANCELLED (route, seat, reassigned boolean), TRIP_REMINDER (route, seat, boarding, departure), TRIP_CANCELLED (route, departure), TRIP_RESCHEDULED (route, oldDeparture, departure), WAITLIST_SEAT_OFFER (route, seat, deadline), WAITLIST_OFFER_EXPIRED (route, seat), GENERAL_UPDATE (message). The trusted upstream trip/waitlist service must publish real reminders and expiry events; local scheduler operates on local demo tables, not external group databases.

### Optional real SMTP fallback
Set SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASSWORD and SMTP_FROM in .env using your development mail provider. A trusted integration caller can supply an optional verified email field in an event; the server stores it in notification_contact. When no push log is queued, email is queued for that recipient. The scheduler sends using Nodemailer with TLS and retries failed messages up to three attempts. No real emails are sent until configuration and a verified contact exist. Simulated failure is separately labeled and never sent to SMTP. Use a development inbox for testing.

### Verification
<<<<<<< HEAD
Run `npm install`, `npm test`, and `npm run build` locally. Start MySQL in XAMPP before `npm run server`, then use phpMyAdmin to inspect `notification`, `notification_preference`, `notification_log`, `booking`, `offer`, `device_token`, and `notification_contact` in `group8_notifications`. Firebase and SMTP delivery require their own optional credentials.
=======
Use phpMyAdmin to inspect notification, notification_preference, notification_log, booking, offer, device_token, and notification_contact.
>>>>>>> d81f5947a74269fbc18b83a2659f75bf36b212a3
