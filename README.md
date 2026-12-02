<div align="center">
  <img src="public/logo.png" alt="Bangla Enterprise Transport logo" width="104" />
  <h1>Bangla Enterprise Transport</h1>
  <p><strong>Intercity coach schedules, seat requests, and trip management in one place.</strong></p>
</div>

This repository contains a responsive transport booking demo built with vanilla
JavaScript, Vite, and Supabase. It supports two data modes: a browser-only demo
for trying the interface, and Supabase Auth plus a PostgreSQL database for a
connected deployment.

> **Demo notice:** Sample routes, accounts, bookings, reviews, and payment
> records are fictional. bKash, Nagad, and cash selections are stored as demo
> records; the project does not collect money or connect to a payment provider.

## Contents

- [What you can do](#what-you-can-do)
- [Accounts and passwords](#accounts-and-passwords)
- [Passenger journey](#passenger-journey)
- [Admin journey](#admin-journey)
- [Run the project](#run-the-project)
- [Use Supabase](#use-supabase)
- [Project structure](#project-structure)
- [Build and deploy](#build-and-deploy)
- [Troubleshooting](#troubleshooting)

## What you can do

### Public website

| Feature | What it does |
| --- | --- |
| Home | Introduces the service, shows summary counts and notices, and lets visitors search by origin, destination, and date. |
| Trip search | Opens matching scheduled trips with coach, route, departure, seats remaining, and fare. Signed-in passengers can choose a seat from the results. |
| Routes | Shows each route’s name, origin, destination, fare, and intermediate stops. |
| Notices | Displays service announcements and boarding reminders. |
| About and FAQ | Explains the service and answers common booking questions. |
| Contact | Saves a message for the admin to review. |
| Rider feedback | Collects a star rating and comment, and displays sample or submitted reviews. |

### Passenger portal

| Feature | What it does |
| --- | --- |
| Register and sign in | Creates a passenger account and opens the passenger portal. Registration checks required fields and password length. |
| Bus schedules | Lists upcoming trips, seats remaining, and fares. Choose a trip to open its seat map. |
| Seat selection | Shows available and occupied seats; a passenger can select one seat for a trip. |
| Booking request | Records the trip, seat, fare, and selected payment method. New requests have **Pending** status until an admin reviews them. |
| My bookings | Shows the passenger’s requests, trip details, seat, payment record, and status. A passenger can cancel a Pending request. |
| Routes and notices | Lets passengers review route stops, fares, and the latest announcements. |
| Profile | Updates the passenger’s name and phone number. |
| Logout | Ends the current sign-in session. |

### Admin portal

| Feature | What it does |
| --- | --- |
| Overview | Summarizes coaches, routes, upcoming trips, bookings, recorded payments, booking activity, and booking statuses. |
| Coaches | Adds coaches with a registration number and capacity; activates, deactivates, or removes them. |
| Routes | Adds routes with origin, destination, stops, and fare; reviews and removes existing routes. |
| Schedules | Creates a future departure for an active coach and route, with a date, time, and available seat count. Admins can cancel a schedule. |
| Bookings | Searches requests, marks demo payments as received, and changes Pending, Approved, or Cancelled status. |
| Passengers | Lists registered passenger profiles. |
| Notices | Publishes or removes announcements shown on the public and passenger pages. |
| Messages | Reviews submissions from the public contact form. |
| Feedback | Reviews and removes rider comments. |

The admin pages include searchable lists. The search field filters while you
type; the search icon applies the text, Enter applies it, and the X clears it.

### Shared interface and data features

- English and Bangla language toggle.
- Responsive layouts for desktop and mobile.
- Route Navy and Coach Orange interface colors, with green status indicators.
- SVG interface icons, accessible form labels, screen-reader announcements, and
  temporary toast notifications.
- Seat counts update when a booking is created or cancelled.
- In demo mode, records are saved in the current browser’s local storage.
- In Supabase mode, Auth sessions are managed by `@supabase/supabase-js`; table
  access is controlled by Row Level Security policies in `supabase/schema.sql`.

## Accounts and passwords

### Built-in demo mode

These accounts are included in a clean browser when Supabase mode is not active:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@banglaenterprise.com` | `password` |
| Passenger | `passenger@banglaenterprise.com` | `password` |

There are also fictional passenger accounts in the local demo seed. Their email
addresses follow the `firstname.lastname@banglaenterprise.com` pattern and use
the same demo password: `password`.

### Supabase Auth seed accounts

If you run `npm run seed:users` with a valid server-side service key, it creates
these Auth accounts (or skips accounts that already exist):

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@banglaenterprise.com` | `password` |
| Passenger | `passenger@banglaenterprise.com` | `password` |
| Passenger | `rahim@banglaenterprise.com` | `password` |
| Passenger | `nusrat@banglaenterprise.com` | `password` |
| Passenger | `tanvir@banglaenterprise.com` | `password` |

These are shared demo credentials. Change them and use proper account policies
before making a real service available to the public. A valid Supabase `.env`
switches the app to Supabase mode; the local-storage demo passwords are not used
in that mode.

## Passenger journey

```mermaid
flowchart LR
    A[Search trips] --> B[Review route, time, fare, seats]
    B --> C{Signed in as passenger?}
    C -- No --> D[Register or sign in]
    D --> B
    C -- Yes --> E[Choose seat]
    E --> F[Choose payment record type]
    F --> G[Send booking request]
    G --> H[Request is Pending]
    H --> I[Admin approves or cancels]
    I --> J[Track status in My bookings]
```

1. Search for a trip from Home or Schedules.
2. Review its route, departure time, seats remaining, and fare.
3. If signed in as a passenger, choose a seat. If not, sign in or register first.
4. Choose bKash, Nagad, or cash on board. For bKash or Nagad, the demo form
   asks for a transaction reference; this does not initiate a payment.
5. Submit the request. It appears as **Pending**, and the seat is held in the
   schedule’s availability count.
6. The admin approves or cancels the request. See the result under **My bookings**.

Passengers may cancel a request while it is Pending. A cancellation frees the
seat. Approved requests must be handled by the admin.

## Admin journey

```mermaid
flowchart LR
    A[Sign in as admin] --> B[Review overview]
    B --> C[Maintain coaches and routes]
    C --> D[Create future schedule]
    D --> E[Passengers request seats]
    E --> F[Review bookings]
    F --> G[Approve or cancel]
    G --> H[Record payment status and publish notices]
```

1. Sign in with the admin account and open **Overview**.
2. Add or maintain active coaches and route details.
3. Create future schedules by choosing an active coach, route, departure date,
   time, and seat count. The seat count must not exceed coach capacity.
4. Review incoming requests under **Bookings**. Approve or cancel each request
   and mark a demo payment as received when appropriate.
5. Publish notices, review contact messages, and moderate feedback.

Cancelling a schedule also cancels its active bookings. Deleting a coach or
route removes related schedules and booking history in the demo data layer.

## Run the project

Requirements: Node.js and npm.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

### Choose a data mode

**Demo mode:** leave `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` empty or
omit `.env`. The app uses local storage in that browser. Changes in one browser
do not sync to another browser.

**Supabase mode:** set a valid Supabase project URL and public anon key in `.env`
and restart Vite. Sign-in and records then use the configured Supabase project.

To reset the local demo dataset, clear these browser local-storage keys and
refresh:

- `bangla_enterprise_tms_v2` — demo records
- `bangla_enterprise_me` — demo sign-in
- `aub_tms_lang` — language preference

## Use Supabase

1. Create a Supabase project.
2. Review `supabase/schema.sql`, then run it in the project’s SQL Editor. It
   creates the tables, user-profile trigger, seat-sync trigger, Row Level
   Security policies, helper function, and sample routes, coaches, schedules,
   notices, and reviews.
3. Copy `.env.example` to `.env`; set `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY` from the project settings.
4. Choose whether email confirmation should be on. If it is on, passengers must
   confirm their email before signing in.
5. To create the included demo Auth accounts, add `SUPABASE_SERVICE_ROLE_KEY`
   to `.env` and run:

   ```sh
   npm run seed:users
   ```

   The script creates/promotes the admin profile and seeds the passenger test
   accounts shown above. The service-role key is for this server-side script
   only: never put it in a `VITE_` variable or frontend code.
6. Restart the app. The admin Overview identifies whether it is in Demo or Live
   mode.

Standard passenger registration creates a student/passenger account. It does
not grant admin access. Admin access is assigned to the seeded admin account.

## Project structure

```text
├── index.html, schedules.html, routes.html, notices.html, about.html
├── login.html, register.html
├── admin/                 Admin dashboard and management pages
├── user/                  Passenger portal pages
├── src/
│   ├── app.js              Page startup, actions, validation, and form flows
│   ├── config.js           Supabase client and data-mode detection
│   ├── store.js            Supabase and local-storage data adapters
│   ├── state.js            Shared app state and helpers
│   ├── i18n.js             English and Bangla text
│   ├── ui/                 Page layouts and feature components
│   └── styles/main.css     Responsive design system
├── supabase/schema.sql     Database tables, policies, triggers, and seed data
├── scripts/seed-users.mjs  Server-side demo Auth account seeder
├── .env.example            Environment-variable template
└── FEATURES_AND_FLOW.txt   Plain-text feature and workflow guide
```

## Build and deploy

```sh
npm run build
npm run preview
```

The build output is written to `dist/`. For Vercel, import the repository as a
Vite project, configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the
project environment settings, and redeploy. Never configure the service-role
key as a frontend variable.

There is no separate automated test script configured. `npm run build` is the
available project verification command.

## Troubleshooting

| Issue | Check |
| --- | --- |
| Demo credentials do not sign in | Check whether valid Supabase variables are present. Demo accounts work only in Demo mode. |
| New account cannot sign in | Check whether Supabase email confirmation is enabled and confirm the address. |
| Admin login opens the passenger portal or is rejected | Choose the Admin role and use the seeded admin account. Normal registration creates passenger accounts only. |
| No trips appear | Check that schedules are future-dated, not cancelled, and that the app is connected to the expected data mode. |
| Changes are not shared between browsers | This is expected in Demo mode; local data is saved only in that browser. Use Supabase mode for shared records. |
| A passenger cannot request a seat | Confirm the passenger is signed in, the trip is upcoming, and the seat is available. |


vercel push line
