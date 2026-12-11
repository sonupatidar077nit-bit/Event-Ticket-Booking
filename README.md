# EventHub — Event Ticket Booking System

A full-stack Event Ticket Booking System built using **Test-Driven Development (TDD)**, clean SOLID architecture, a persistent SQLite database, JWT role-based authentication, and a modern React + Tailwind CSS single-page application.

---

## Project Overview

EventHub lets attendees discover upcoming live events, filter by multiple criteria, book tickets with atomic seat inventory checks, and manage or cancel their bookings before an event begins. Administrators get a dedicated **Admin Studio** to create, update, and delete events and replenish available seats.

### Tech Stack

- **Backend:** Node.js (`v26.15.0`), TypeScript, Express, SQLite (`node:sqlite` file-backed database), `bcryptjs`, `jsonwebtoken`
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Testing:** Vitest, Supertest (HTTP integration tests against temporary file-backed SQLite DBs), React Testing Library, V8 Coverage

### Key Business Rules Enforced

1. **JWT & Role-Based Access Control:** All `/api/events` and `/api/bookings` endpoints require a valid Bearer JWT. Event creation, updates, deletion, and seat additions are restricted to `admin` users.
2. **Unique Event Codes:** Case-insensitive unique constraint enforced on `eventCode` during both creation and updates (`409 Conflict` on duplicates).
3. **Strict Ticket Validation & Atomic Transactions:** Ticket quantities must be whole numbers `>= 1` and `<= seatsAvailable`. Bookings run inside SQLite `BEGIN IMMEDIATE` transactions so seat deductions and booking records stay consistent.
4. **No Past-Event Bookings:** Events whose `dateTime` has already passed cannot be booked (`400 Bad Request`).
5. **Immutable Booking Pricing & Safe Cancellation:** Each booking records `totalPrice = ticketPrice * tickets` at booking time, `bookedAt`, and `status` (`confirmed` / `cancelled`). Only the booking owner can cancel before the event starts; cancellation restores seats atomically and cannot be performed twice.

---

## API Endpoints

- **Auth**
  - `POST /api/auth/register` — Register a new user account
  - `POST /api/auth/login` — Authenticate and receive a JWT token
- **Events (Protected)**
  - `GET /api/events` — List all upcoming events
  - `GET /api/events/search` — Filter by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`
  - `POST /api/events` — Create a new event *(Admin only)*
  - `PUT /api/events/:id` — Update event details *(Admin only)*
  - `DELETE /api/events/:id` — Delete an event *(Admin only)*
- **Bookings & Seats (Protected)**
  - `POST /api/events/:id/book` — Book `{ "tickets": number }` for an upcoming event
  - `POST /api/events/:id/add-seats` — Add `{ "seats": number }` to an event *(Admin only)*
  - `GET /api/bookings/me` — View the logged-in user's bookings
  - `POST /api/bookings/:id/cancel` — Cancel an eligible booking owned by the logged-in user

---

## Local Setup & Running Instructions

### Prerequisites

- **Node.js** `v22+` (built and verified on `v26.15.0` with built-in `node:sqlite`)
- **npm** `v10+`
- **Git**

### 1. Start the Backend API

```bash
cd backend
npm install
npm run build
npm start
# Or for development hot-reload:
# npm run dev
```

The backend initializes a persistent SQLite database at `backend/data/event_booking.sqlite` (configurable via `DB_PATH` / `PORT` / `JWT_SECRET` in `backend/.env`) and automatically seeds starter events and demo accounts on first startup:

- **Demo Admin:** `admin@eventhub.com` / `Admin123!`
- **Demo User:** `user@eventhub.com` / `User123!`

The API listens on `http://localhost:4000` (health check at `GET /api/health`).

### 2. Start the Frontend SPA

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests directly to `http://127.0.0.1:4000`.

### 3. Run Tests & Coverage

```bash
# Backend tests + coverage
cd backend
npm test
npm run test:coverage

# Frontend tests + production build
cd ../frontend
npm test
npm run build
```

Full test results and coverage metrics are documented in [TEST_REPORT.md](./TEST_REPORT.md).

---

## Screenshots

### Sign In / Registration
![Login Screen](./screenshots/01-login.png)

### Upcoming Events Dashboard & Multi-Criteria Search
![Upcoming Events Dashboard](./screenshots/02-dashboard.png)

### Ticket Booking Modal
![Ticket Booking Modal](./screenshots/03-booking-modal.png)

### My Bookings & Cancellation
![My Bookings Page](./screenshots/04-my-bookings.png)

### Admin Studio (Event Management & Seat Inventory)
![Admin Studio](./screenshots/05-admin-studio.png)

---

## My AI Usage

### AI Tools Used

- **Antigravity (Google Gemini):** Used directly inside the development workspace for planning, TDD test authoring, backend/frontend implementation, debugging, and documentation.

### How I Used AI

1. **Architecture & TDD Planning:** Structured the backend into SOLID layers (controllers, services, repository interfaces, SQLite repositories, error classes, and shared validators) and planned Red-Green-Refactor commit cycles across authentication, event management, and atomic ticket bookings.
2. **Test Generation & Verification:** Drafted integration test suites in Vitest + Supertest (`auth.test.ts`, `events.test.ts`, `bookings.test.ts`, `edgeCases.test.ts`) and React Testing Library component/page tests (`AuthPage.test.tsx`, `DashboardPage.test.tsx`, `MyBookingsPage.test.tsx`, `AdminPage.test.tsx`).
3. **Implementation & Refactoring:** Implemented the Express TypeScript backend using `node:sqlite` transactions and built the Tailwind CSS v4 + React SPA. During refactoring, consolidated duplicate parameter/input parsing into `backend/src/utils/validators.ts`.
4. **Debugging Real Edge Cases:**
   - Resolved Express v5 `@types/express` parameter typing (`string | string[]`) in route ID validation.
   - Diagnosed a Node v26 + jsdom `localStorage` initialization issue in frontend tests by adding a clean in-memory `Storage` polyfill in `frontend/tests/setup.ts`.
   - Caught and fixed a controlled `<input type="number">` bug in `BookTicketsModal` and `AddSeatsModal` revealed by React Testing Library (`user.clear` + `user.type`), switching to string-backed numeric input state with submit-time validation.
5. **Screenshot Automation & Verification:** Built a temporary headless Chrome CDP script to exercise the live full-stack application end-to-end and visually inspect rendered screenshots.

### Reflection on AI Impact

Using an AI assistant accelerated boilerplate setup and helped maintain discipline around Red-Green-Refactor commits and edge-case test coverage. More importantly, running real integration tests, TypeScript checks, React Testing Library assertions, and headless browser checks caught concrete bugs (input clamping, Express v5 types, Node v26 jsdom globals) early rather than relying on assumptions. Every generated module and test output was verified directly by executing the suites and inspecting the running UI.
