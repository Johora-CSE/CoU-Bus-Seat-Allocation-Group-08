# Group 8 - Notification & Alert System

## Task Distribution Among 5 Members

| Member | Assigned Tasks |
|---|---|
| Member 1 | Booking confirmation and cancellation notifications |
| Member 2 | Trip departure reminders and trip cancellation/rescheduling alerts |
| Member 3 | Waitlist notifications and available seat offer alerts with deadlines |
| Member 4 | Notification history and user notification settings (enable/disable non-critical alerts) |
| Member 5 | Web email notification integration |

## Notification Types

| Notification Type | Critical | Triggered By |
|---|---|---|
| `BOOKING_CONFIRMED` | Yes | Booking module (Member 1) |
| `BOOKING_CANCELLED` | Yes | Cancellation module (Member 1) |
| `TRIP_REMINDER` | No | Scheduler (Member 2) |
| `TRIP_CANCELLED` | Yes | Trip management (Member 2) |
| `TRIP_RESCHEDULED` | Yes | Trip management (Member 2) |
| `WAITLIST_SEAT_OFFER` | Yes | Waitlist module (Member 3) |
| `WAITLIST_OFFER_EXPIRED` | Yes | Scheduler (Member 3) |
| `GENERAL_UPDATE` | No | Admin or other modules |

## Alert System

| Alert | Sent When | Sent To | Key Content | Critical |
|---|---|---|---|---|
| Booking confirmation | A booking is successfully completed | Rider | Trip information, seat number, boarding point | Yes |
| Booking cancellation | A booking is cancelled | Rider | Cancellation confirmation and whether the seat was reassigned to a waitlisted rider | Yes |
| Trip reminder | Before the scheduled departure time (timing is configurable) | Confirmed riders | Trip time, boarding point, seat | No |
| Trip cancelled | A trip is cancelled | All confirmed riders | Cancelled trip details | Yes |
| Trip rescheduled | A trip is rescheduled | All confirmed riders | Old and new departure time | Yes |
| Waitlist seat offer | A seat becomes available | Waitlisted rider | Seat offer details and acceptance deadline | Yes |
| Waitlist offer expired | The offer deadline passes without acceptance | Waitlisted rider | Expired offer information | Yes |
| General update | Admin or another module sends an update | Relevant users | Update message | No |
