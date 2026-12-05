# CarePoint — AI Clinic Receptionist

A complete, responsive website for a fictional four-chair dental clinic in Indiranagar, Bengaluru: a bilingual (English / हिन्दी) marketing site, a dentist and treatment directory, an appointment request flow backed by SQLite, and a rule-based receptionist that answers administrative questions day or night.

> **Fictional demo.** CarePoint Clinic, its address, phone numbers, dentists, testimonials, fees and availability are invented. The dentist photographs are AI-generated stock images, not real people. No real patient information is included, and no external AI provider is called — the receptionist is a deterministic rules engine that runs locally.

![CarePoint homepage](screenshots/homepage-desktop.jpg)

---

## What it does

| Area | Notes |
| --- | --- |
| Public site | Home, dentists, treatments, appointment request, visit/contact — all responsive down to small phones |
| Bilingual UI | English and Hindi across navigation, forms, dentist bios and assistant replies; the choice is remembered |
| AI receptionist | Floating assistant that answers questions about hours, fees, services, parking and emergencies, and hands off to the booking form |
| Booking | Client and server share one validation layer; slots respect each dentist's weekly rota, closed days and existing bookings |
| Persistence | Bun server + SQLite (`bun:sqlite`); every request gets a `CP-XXXXXX` reference the patient can look up |
| Admin API | Overview stats, appointment list and status changes, dentists, treatments, FAQs and site settings — guarded to loopback |
| Accessibility | Semantic landmarks, labelled inputs, keyboard-reachable controls, visible focus states, reduced-motion support |

![Appointment request](screenshots/appointments-desktop.jpg)

---

## Screenshots

| File | Screen |
| --- | --- |
| `screenshots/homepage-desktop.jpg` | Homepage (1440 px, full page) |
| `screenshots/doctors-desktop.jpg` | Dentist directory |
| `screenshots/services-desktop.jpg` | Treatments |
| `screenshots/appointments-desktop.jpg` | Appointment request form |
| `screenshots/homepage-mobile.jpg` | Homepage at 390 px (2× capture) |

---

## Stack

- **Frontend:** React 19, TypeScript, Vite 7, Tailwind CSS 4, React Router 7
- **Backend:** Bun HTTP server (`Bun.serve`), SQLite through `bun:sqlite`, no ORM
- **Content:** editorial copy and the weekly rota live in `src/data/clinic.ts`; the database stores appointments and the editable admin content
- **Fonts:** Fraunces, Inter Tight, Tiro Devanagari Hindi and Noto Sans Devanagari from Google Fonts

No API keys, payment credentials, SMS or WhatsApp providers are required or included.

---

## Run it

Requires [Bun](https://bun.sh) 1.3+ (developed on 1.4.2). Node and npm are not enough — the server uses `bun:sqlite` and runs TypeScript directly.

```bash
bun install
bun run build      # type-check and build the frontend into dist/
bun run seed       # optional: add sample dentists, treatments, FAQs and one demo appointment
bun start          # serves the API and the built site on http://127.0.0.1:3000
```

For hot reload, use two terminals:

```bash
bun run dev:api        # API on http://127.0.0.1:3000
bun run dev            # Vite on http://127.0.0.1:5173 (proxies /api to the API)
```

`Start-CarePoint.bat` does both on Windows and opens the browser.

### Scripts

| Script | What it does |
| --- | --- |
| `bun run dev` | Vite dev server with HMR (port 5173) |
| `bun run dev:api` | API with hot reload (port 3000) |
| `bun run build` | Type-check both TS projects, then build `dist/` |
| `bun start` | Serves `dist/` plus the API from one process |
| `bun run seed` | Seeds dentists, treatments, FAQs, settings and a demo appointment |
| `bun run typecheck` | Type check only |

### Configuration

| Variable | Default | Notes |
| --- | --- | --- |
| `CAREPOINT_PORT` | `3000` | Deliberately not `PORT`, so a host that injects its own `PORT` cannot move the app |
| `HOST` | `127.0.0.1` | Keep loopback unless you knowingly want the demo on your LAN |

The SQLite file is created at `data/carepoint.db` on first run and is git-ignored. To start over, stop the server and delete that file, then run `bun start` (migrations recreate the schema) and optionally `bun run seed`.

---

## Routes

| Path | Screen |
| --- | --- |
| `/` | Home |
| `/doctors` | Dentist directory |
| `/services` | Treatments |
| `/appointments` | Appointment request |
| `/appointments/confirmed/:reference` | Confirmation and request lookup |
| `/contact` | Visit, hours and directions |
| `/admin` | Admin shell (placeholder screens — see limitations) |

### API

`GET /api/doctors`, `/api/services`, `/api/faqs`, `/api/stats`, `/api/availability?doctorId=&from=&days=`, `/api/appointments` (paged), `/api/appointments/:reference`, and `POST /api/appointments`.

Admin (loopback only): `GET /api/admin/overview`, `/api/admin/appointments`, `/api/admin/doctors`, `/api/admin/services`, `/api/admin/faqs`, `/api/admin/settings`, `/api/admin/notifications`, plus the matching `POST`/`PUT`/`DELETE` routes for status changes, reschedules and content edits.

---

## How the receptionist works

`src/lib/receptionist.ts` scores the visitor's message against bilingual intent patterns (hours, fees, treatments, dentists, parking, emergencies, booking) and returns the best matching answer, with a safety reply for anything that sounds like a medical emergency. Nothing leaves the browser for the chat itself; the only network call is the booking form.

It is deliberately not an LLM: no key, no cost, no hallucinations, and identical answers every time. Swapping in a hosted model later means replacing one module and keeping the same interface.

---

## Limitations

- **Admin screens are placeholders.** The admin HTTP API is implemented and tested, but the React screens behind `/admin` are stubs. The public site and the booking flow are complete.
- **No authentication.** The admin API trusts the loopback binding instead of users or roles; do not expose it beyond localhost.
- **No notifications.** Confirmation is a reference number on screen; no email or WhatsApp is sent.
- **No payment.** Appointments are requests, confirmed by a human at the front desk.
- **Single clinic.** Details are authored in `src/data/clinic.ts`, not a multi-tenant model.

## Data and privacy

All names, phone numbers and appointment records in this repository are fictional. The demo database (`data/`) is git-ignored and never committed. `.env.example` documents optional settings only — there are no secrets in this project.

---

Built by [Shahid](https://github.com/shahid0219) as a portfolio project. Licensed for demonstration use.
