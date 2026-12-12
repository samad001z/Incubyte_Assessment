# Matinee Row

An event ticket booking system, built test-first. Customers sign up, search for events, book tickets and cancel them. Admins add, edit, restock and delete events.

![The What's on page with a search bar and an event drawn as a cinema ticket](docs/screenshots/events.png)

| Part | Built with |
| --- | --- |
| Backend | Node, Express 5, TypeScript, Prisma, SQLite, JWT |
| Frontend | React 19, Vite, TypeScript, Tailwind CSS 4, React Router, anime.js |
| Tests | Jest and Supertest (backend), Vitest and React Testing Library (frontend) |

## Run it

You need Node 24 (the version used to build and test it) and npm.

### 1. Backend

From the repository root, install dependencies and create a local configuration file. Skip the copy if you already have a `backend/.env` file.

```sh
cd backend
npm install
cp .env.example .env
```

Configure `backend/.env` using the table below. Keep credentials in this ignored file and out of the frontend.

| Variable | What to enter |
| --- | --- |
| `DATABASE_URL` | Keep `"file:./dev.db"` for local development |
| `JWT_SECRET` | A long, random secret for signing login tokens |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | The admin account to create with `npm run seed` |
| `OPENWEBNINJA_API_KEY` | Optional. Leave blank unless you want to import events by city |

Initialize SQLite, apply the schema, seed the admin and start the API on [localhost:3000](http://localhost:3000/api/health).

```sh
npm run db:setup
npx prisma db push
npm run seed
npm run dev
```

The database persists across restarts. Running `npm run seed` again updates the account matching `ADMIN_EMAIL`, including its name, password hash and admin role. Use a dedicated admin email.

### 2. Frontend

Open a second terminal at the repository root.

```sh
cd frontend
npm install
npm run dev
```

Open [Matinee Row](http://localhost:5173). Vite forwards `/api` requests to the backend. On subsequent starts, run `npm run dev` in each directory.

### 3. Try it

A new database starts with no events. [Log in](http://localhost:5173/login) with the seeded admin credentials to open the [admin dashboard](http://localhost:5173/admin). Add an upcoming event there or use the optional import below. Then log out, [create a customer account](http://localhost:5173/signup) and book tickets. Open [My bookings](http://localhost:5173/bookings) to try cancellation.

### Optional: Import events by city

Set `OPENWEBNINJA_API_KEY` in `backend/.env` using a key from [OpenWeb Ninja](https://app.openwebninja.com/api/realtime-events-data/overview). From `backend/`, run the following command, replacing Hyderabad with your preferred city.

```sh
npm run seed:events -- Hyderabad
```

Refresh the event list after the command finishes. Each run makes one search request and saves upcoming listings with a source ID, name, venue and valid UTC start time. The importer uses the source category when available and falls back to `Other`.

**Demo bookings only.** Each imported event starts at ₹499 per ticket with 50 available seats. These are local test values. Bookings do not reserve tickets with the organizer.

The importer skips existing event codes, preserving local edits, bookings and remaining seats. It runs only on demand. The app and tests work without an API key.

## Run the tests

Complete the database setup above first. Jest resets the separate SQLite database `backend/prisma/test.db` before each run. Run each command block from the repository root.

```sh
cd backend
npm test
```

```sh
cd frontend
npm test
```

### Test report

Results from a clean clone on 12 December 2026:

| Suite | Files | Tests | Result |
| --- | --- | --- | --- |
| Backend | 4 | 65 | All passed |
| Frontend | 13 | 69 | All passed |

Backend coverage is 97.5% of statements and 92.3% of branches. For the full report, run `npm test -- --coverage` in `backend`.

## Screenshots

**Booking prints a ticket**

![A confirmation dialog printing a ticket for two](docs/screenshots/booked.png)

**Cancelling tears it**

![My bookings, with one cancelled ticket torn in two](docs/screenshots/bookings.png)

**Admin**

![A table of events with edit, add seats and delete actions](docs/screenshots/admin.png)

**Login**

![The login form beside a cinema screen and rows of seats](docs/screenshots/login.png)

**Phone**

<img src="docs/screenshots/phone.png" alt="The What's on page on a phone" width="320">

## API

Every route starts with `/api`. Send the token from login as `Authorization: Bearer <token>`. Errors come back as `{ "error": "message" }`.

| Method | Route | Who | What it does |
| --- | --- | --- | --- |
| GET | `/health` | Anyone | Checks that the API is running |
| POST | `/auth/register` | Anyone | Creates a customer account |
| POST | `/auth/login` | Anyone | Returns a token that lasts one day |
| GET | `/auth/me` | Logged in | Returns your profile |
| GET | `/events` | Logged in | Lists upcoming events |
| GET | `/events/search` | Logged in | Filters by `name`, `venue`, `category`, `from`, `to`, `minPrice` and `maxPrice` |
| POST | `/events/:id/book` | Logged in | Books `{ "tickets": 2 }` |
| GET | `/bookings/me` | Logged in | Lists your bookings, newest first |
| POST | `/bookings/:id/cancel` | Logged in | Cancels your booking and returns its seats |
| POST | `/events` | Admin | Adds an event |
| PUT | `/events/:id` | Admin | Edits an event |
| POST | `/events/:id/add-seats` | Admin | Adds `{ "seats": 20 }` to the seats left |
| DELETE | `/events/:id` | Admin | Deletes an event that has no bookings |

## Design decisions

- **No overselling.** Checking and taking seats is a single database update inside a transaction, so two people cannot both get the last seat.
- **Prices are fixed when you book.** A booking stores its own total, so a later price change does not affect it.
- **Editing leaves the seat count alone.** The edit form does not send it, because an old number could overwrite bookings made in the meantime. "Add seats" increases the current count instead.
- **The API enforces access.** The frontend hides pages people cannot use, but the backend checks every request.
- **Accessibility.** The app uses native dialogs, labelled fields and visible focus, and turns animation off for people who ask for reduced motion.

## Known limits

- The API checks that event details are present, but not that they make sense. Past dates, negative prices and zero seats are stopped only by the admin form.
- Categories match exactly, so "Music" and "music" are two different categories.
- Admins can add seats but not remove them in the app.
- An expired login returns you to the login page without saying why.

## My AI usage

### Tools

| Tool | What I used it for |
| --- | --- |
| Claude | The backend test plan, and most of the frontend: tests, code, design and browser checks |
| ChatGPT (Codex) | Most of the backend, the first frontend setup and the optional event importer |

Commits made with AI name the tool in a `Co-authored-by` line. The Codex sessions are saved in [`prompts/codex`](prompts/codex).

### How I worked with it

- **One small step at a time.** The AI wrote a failing test and showed me the failure. Then it wrote the least code to pass, and refactored separately. The commit history follows that order.
- **I set the direction.** I chose the features, gave the design references and approved each step before the next one started.
- **I changed its suggestions.** For duplicate emails, Codex suggested returning `null`. I asked for an `AppError` class with a status code instead, because the same approach then worked for every 400, 401, 403 and 404 that came later.
- **Checks went beyond the tests.** Each frontend page was also tried in a real browser against the real backend. That caught problems the tests missed, such as a login error that stayed on screen during a retry.

### Where it went wrong

Commit `32732ce` was pushed with one failing test, because the AI checked the types but not the test result before committing. I kept the history as it was, and `4e9bafe` fixes it.
