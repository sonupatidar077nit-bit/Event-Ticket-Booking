<div align="center">

# 🎟️ EventHub

### Discover, book and manage live event tickets — beautifully.

A full-stack **Event Ticket Booking System** with JWT role-based auth, atomic seat booking,
an admin studio, and a modern glassmorphism UI.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-node:sqlite-003B57?logo=sqlite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-06B6D4?logo=tailwindcss&logoColor=white)
![Tests](https://img.shields.io/badge/tests-27%2F27%20passing-success)

</div>

---

## ✨ Features

**For attendees**
- 🔍 Browse upcoming events and filter by name, venue, category, date range and price range
- 🎫 Book tickets with live seat availability and an instant total price
- 📋 View all your bookings and cancel before the event starts (seats are restored automatically)
- 🔥 "Selling fast" hints and a seat-availability bar on every ticket card

**For admins (Admin Studio)**
- ➕ Create, edit and delete events
- 💺 Add more seats to an existing event
- 🔒 Admin-only endpoints protected by role-based access control

**UI / UX**
- 🎤 Interactive 3D stage microphone (drag to rotate, click to pulse) whose spotlight colour follows the category you pick
- 🌌 Animated aurora background with glass-style surfaces
- 🎟️ Poster-style ticket cards with a perforated tear line and category colours
- ⚡ Smooth hover, pop-in and shimmer-loading animations (respects reduced-motion settings)
- 📱 Fully responsive layout

---

## 🖼️ Screenshots

| Sign In | Events Dashboard |
| :---: | :---: |
| ![Login](./screenshots/01-login.png) | ![Dashboard](./screenshots/02-dashboard.png) |

| Booking Modal | My Bookings |
| :---: | :---: |
| ![Booking](./screenshots/03-booking-modal.png) | ![My Bookings](./screenshots/04-my-bookings.png) |

| Admin Studio |
| :---: |
| ![Admin](./screenshots/05-admin-studio.png) |

---

## 🧱 Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, three.js, Lucide Icons |
| Backend | Node.js, Express, TypeScript |
| Database | SQLite (file-backed, built-in `node:sqlite`) |
| Auth | JWT (`jsonwebtoken`) + `bcryptjs` password hashing |
| Testing | Vitest, Supertest, React Testing Library, V8 coverage |

---

## 🔐 Business Rules Enforced

1. **JWT & role-based access** — all `/api/events` and `/api/bookings` routes need a Bearer token; create / update / delete / add-seats are admin-only.
2. **Unique event codes** — case-insensitive; duplicates return `409 Conflict`.
3. **Strict ticket validation** — whole numbers, at least 1, and not more than the available seats.
4. **Atomic bookings** — seat deduction and booking record happen inside one SQLite `BEGIN IMMEDIATE` transaction.
5. **No past-event bookings** — events that already started cannot be booked.
6. **Immutable pricing & safe cancellation** — `totalPrice` is locked at booking time; only the owner can cancel, only once, and only before the event starts.

---

## 🔌 API Reference

| Method | Endpoint | Description | Access |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Create an account | Public |
| POST | `/api/auth/login` | Log in and receive a JWT | Public |
| GET | `/api/events` | List upcoming events | User |
| GET | `/api/events/search` | Filter by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` | User |
| POST | `/api/events` | Create an event | Admin |
| PUT | `/api/events/:id` | Update an event | Admin |
| DELETE | `/api/events/:id` | Delete an event | Admin |
| POST | `/api/events/:id/add-seats` | Add seats `{ "seats": n }` | Admin |
| POST | `/api/events/:id/book` | Book tickets `{ "tickets": n }` | User |
| GET | `/api/bookings/me` | My bookings | User |
| POST | `/api/bookings/:id/cancel` | Cancel my booking | User |
| GET | `/api/health` | Health check | Public |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v22 or newer (uses built-in `node:sqlite`)
- **npm** v10+
- **Git**

### 1. Clone the repository
```bash
git clone https://github.com/sonupatidar077nit-bit/Event-Ticket-Booking.git
cd Event-Ticket-Booking
```

### 2. Start the backend
```bash
cd backend
npm install
npm run dev
```
API runs on **http://localhost:4000**. The database and demo data are created automatically on first start.
Optional settings go in `backend/.env`: `PORT`, `DB_PATH`, `JWT_SECRET`.

### 3. Start the frontend
Open a **second terminal**:
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173** — requests to `/api/*` are proxied to the backend.

### 🔑 Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@eventhub.com` | `Admin123!` |
| User | `user@eventhub.com` | `User123!` |

---

## 🧪 Testing

```bash
# Backend (22 tests) + coverage
cd backend
npm test
npm run test:coverage

# Frontend (5 tests) + production build
cd ../frontend
npm test
npm run build
```

Full results: [TEST_REPORT.md](./TEST_REPORT.md) — **27 / 27 tests passing**.

---

## 📁 Project Structure

```
Event-Ticket-Booking/
├── backend/                  # Express + TypeScript API
│   ├── src/                  # controllers, services, repositories, validators
│   └── tests/                # Vitest + Supertest integration tests
├── frontend/                 # React + Tailwind SPA
│   ├── src/
│   │   ├── api/              # API client
│   │   ├── context/          # Auth context
│   │   ├── types/            # Shared TypeScript types
│   │   ├── components/
│   │   │   ├── layout/       # Navbar, animated Aurora background
│   │   │   ├── hero/         # StageHero + interactive 3D microphone (three.js)
│   │   │   ├── events/       # EventCard, SearchFilterBar, BookTicketsModal
│   │   │   ├── admin/        # AdminEventModal, AddSeatsModal
│   │   │   └── ui/           # Small reusable pieces (StatusBadge)
│   │   └── pages/            # Auth, Dashboard, My Bookings, Admin
│   └── tests/                # React Testing Library tests
├── prompts/                  # Full AI chat history (unedited)
├── screenshots/              # App screenshots used in this README
├── TEST_REPORT.md
└── README.md
```

---

## 🗺️ Roadmap

- [ ] Online payment integration
- [ ] Email confirmation with e-ticket / QR code
- [ ] Visual seat picker
- [ ] Event images and a featured-events carousel
- [ ] Dark / light theme toggle

---

## 🤖 My AI Usage

**Tools used:** Antigravity (Google Gemini) for the original backend, tests and UI; Claude (Anthropic) for the later UI redesign, the 3D hero and repository clean-up.

1. **Architecture & TDD planning** — structured the backend into SOLID layers (controllers, services, repositories, validators) and planned Red-Green-Refactor cycles.
2. **Test generation** — Vitest + Supertest API suites and React Testing Library page tests.
3. **Implementation & refactoring** — Express + `node:sqlite` transactions, and the React + Tailwind v4 SPA; shared parsing logic moved to `backend/src/utils/validators.ts`.
4. **Real bugs caught by tests** — Express v5 param typing, a Node v26 + jsdom `localStorage` issue (fixed with a test polyfill), and a controlled number-input bug in the booking modals.
5. **UI redesign (Claude)** — I asked Claude to restyle the app with an aurora / glass / ticket-card look, add a three.js interactive 3D microphone hero based on a reference video I recorded, and reorganise the frontend into feature folders. I reviewed the changes and verified them with the type-check, production build and the frontend test suite.

**Reflection:** AI sped up boilerplate and helped keep strict test discipline. Every generated change was verified by running the tests, type-checks and the live app rather than trusting the output blindly.

---

<div align="center">

Built by **Sonu Patidar** · If you like this project, give it a ⭐

</div>
