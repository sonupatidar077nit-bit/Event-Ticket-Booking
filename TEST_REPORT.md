# Test Suite Report — Event Ticket Booking System

Generated after final verification of both backend and frontend test suites.

## Summary

| Suite | Runner | Test Files | Tests Passed | Status |
| --- | --- | --- | --- | --- |
| Backend API & Integration | Vitest `3.2.7` + Supertest | 4 | 22 / 22 | **PASS** |
| Frontend SPA (React + RTL) | Vitest `3.2.7` + Testing Library | 4 | 5 / 5 | **PASS** |
| **Total** | — | **8** | **27 / 27** | **PASS** |

---

## 1. Backend Test Suite (`backend/`)

Command: `npm run test:coverage`

### Test Cases Verified (22 / 22 Passed)

- `tests/auth.test.ts` (6 tests):
  - Registers a new user and returns a JWT token without leaking `passwordHash`.
  - Rejects duplicate email registration with `409 Conflict`.
  - Rejects invalid registration input with `400 Bad Request`.
  - Logs in an existing user with valid credentials and returns JWT.
  - Rejects invalid credentials with `401 Unauthorized`.
  - Protects `/api/events` and `/api/bookings/me` when JWT is missing or invalid.
- `tests/events.test.ts` (7 tests):
  - Allows admin to create an event (`201`) and rejects regular users (`403`).
  - Rejects duplicate event codes with `409 Conflict`.
  - Rejects invalid event payloads (negative price, non-integer seats, invalid date) with `400`.
  - Lists only upcoming events ordered by `dateTime` ascending.
  - Searches events by `name`, `venue`, `category`, date range (`startDate`/`endDate`), and price range (`minPrice`/`maxPrice`).
  - Allows admin to update an event while enforcing unique `eventCode`.
  - Allows admin to delete an event and rejects regular users (`403`) or missing IDs (`404`).
- `tests/bookings.test.ts` (6 tests):
  - Books tickets, locks `totalPrice` at booking time, and decrements `seatsAvailable`.
  - Rejects invalid ticket counts (`0`, negative, decimal, non-numeric, exceeding seats) without altering `seatsAvailable`.
  - Rejects booking for past events with `400 Bad Request`.
  - Allows admin to add seats (`POST /api/events/:id/add-seats`) and rejects regular users (`403`).
  - Allows only the booking owner to cancel before the event starts, restores seats, and blocks double cancellation.
  - Prevents cancelling a booking once the event has started.
- `tests/edgeCases.test.ts` (3 tests):
  - Responds `{ status: "ok" }` on `GET /api/health`.
  - Seeds admin, demo user, and starter events idempotently.
  - Returns `400` on invalid numeric IDs and `404` on missing resources.

### Backend Code Coverage (V8)

| File / Module | % Stmts | % Branch | % Funcs | % Lines |
| --- | --- | --- | --- | --- |
| **All files** | **94.27** | **84.93** | **98.86** | **94.27** |
| `src/app.ts` | 100 | 100 | 100 | 100 |
| `src/config/env.ts` | 100 | 100 | 100 | 100 |
| `src/controllers/*` | 100 | 83.33 | 100 | 100 |
| `src/db/database.ts` | 94.44 | 87.50 | 100 | 94.44 |
| `src/db/seed.ts` | 100 | 100 | 100 | 100 |
| `src/errors/AppError.ts` | 100 | 100 | 100 | 100 |
| `src/middleware/*` | 87.50 | 81.25 | 100 | 87.50 |
| `src/repositories/*` | 94.71 | 89.28 | 95.83 | 94.71 |
| `src/routes/*` | 100 | 100 | 100 | 100 |
| `src/services/*` | 91.46 | 82.97 | 100 | 91.46 |
| `src/utils/validators.ts` | 81.81 | 73.91 | 100 | 81.81 |

---

## 2. Frontend Test Suite (`frontend/`)

Command: `npm test`

### Test Cases Verified (5 / 5 Passed)

- `tests/AuthPage.test.tsx` (1 test):
  - Switches between Sign In and Register views and signs in a user.
- `tests/DashboardPage.test.tsx` (2 tests):
  - Renders upcoming events and disables the `Book` button when an event is sold out.
  - Opens the booking modal, submits selected ticket quantity, and displays a confirmation banner.
- `tests/MyBookingsPage.test.tsx` (1 test):
  - Lists user bookings and renders the `Cancel` button only on cancellable confirmed upcoming bookings.
- `tests/AdminPage.test.tsx` (1 test):
  - Navigates to Admin Studio and submits seat additions for an event.
