# Bangla Enterprise Transport — UI Audit & Complete Feature List

**Audit date:** 2026-12-01  
**Target:** `http://localhost:5173/schedules.html` & full Bangla Enterprise Transport web app  
**Method:** Static inspection of all 20 HTML pages, `src/ui/*`, `src/app.js`, `src/styles/main.css`, and cross-reference with [AUDIT.md](./AUDIT.md).  
**Note on live browser check:** Automated Chrome DevTools connection failed (`DevToolsActivePort` not found — Chrome remote debugging is not enabled), so live pixel-level rendering on `http://localhost:5173/schedules.html` was not captured in this pass.

---

## 1. UI & Functional Issues Found

### Broken UI / Functional Flows

1. **Public Feedback & Contact Forms (`index.html`):**
   - `src/app.js` sends a `date` field (`feedback` and `messages`), which does not exist in Supabase (`created_at` is used instead), causing `400 PGRST204`.
   - The UI still shows a fake success toast (`"Thank you..."` / `"Message sent."`) because `{ ok, error }` is not checked.
2. **Registration Flow (`register.html` → `login.html`):**
   - Supabase Auth has email confirmation enabled, but there is no "check your email" or resend-confirmation UI.
   - New users are redirected to `login.html` with `"Registration successful. Please sign in."`, and immediately fail to log in.
   - Duplicate emails return HTTP 200 with `identities: []` and are treated as success.
3. **Home `"Demo Passenger Accounts"` Stat (`index.html`):**
   - Always displays `0` to logged-out visitors because `profiles` is protected by RLS.
4. **Admin Bus & Route Deletion (`admin/buses.html`, `admin/routes.html`):**
   - Deleting any bus or route that has schedule history fails in Postgres (`ON DELETE RESTRICT`), even after cancelling schedules.
   - The UI ignores the error and still shows `"Bus deleted."` / `"Route deleted."`.
5. **Silent Write Failures (Global):**
   - Almost all `store.add(...)` / `store.remove(...)` calls in `src/app.js` ignore `{ ok, error }` and toast success unconditionally.

### Partial / Visual & UX Issues

1. **Schedules Page (`schedules.html` & `index.html`):**
   - **Swap (`⇄`) button:** Swapping `From` and `To` produces empty results because all seeded routes are inbound to `Dhaka`.
   - **Sort order:** Home "Upcoming trips" preview is ordered by `id` instead of `trip_date` / `trip_time`.
   - **Seed expiry:** Seeded schedules cover Dec 2–8, 2026; after Dec 8, public/student schedules will show `"No upcoming trips."` and the home stat falls back to a hardcoded `"12+"`.
2. **Admin Booking Activity Chart (`admin/index.html`):**
   - Labelled `"Last 7 days"` but plots `bookings.trip_date` (future dates) instead of `created_at`, so all bars render as `0`.
3. **Past Schedules in Admin (`admin/schedules.html`):**
   - Past schedules remain marked `"Scheduled"` with a `"Cancel"` button.
4. **Bangla (`বাংলা`) Language Toggle (Global):**
   - Partial translation: major headings (e.g. hero headline, `"Passenger Login"`, `"Admin Login"`) and user-generated content remain in English.
5. **Responsive / Mobile Navigation (Global):**
    - `main.css` includes breakpoints at `1100px`, `1000px`, `760px`, and `400px`, plus `.tw { overflow-x: auto }` for `min-width: 640px` tables and `body { overflow-x: hidden }`. Mobile nav (`data-a="tognav"`) is wired in code/CSS but needs device-width click verification.

---

## 2. Complete Feature List (All 20 Pages)

### Public Site (7 pages)

- **`index.html` (Home):**
  - Top navbar with brand, links, language toggle (`EN / বাংলা`), Login/Register or Portal/Logout.
  - Hero section with primary CTAs (`/register.html`, `/schedules.html`).
  - Live stats cards (Daily Trips, Routes, Buses, Demo Passenger Accounts).
  - Trip search bar (`From`, `To`, `Date`, `Swap ⇄` button).
  - Upcoming trips preview (4 trips).
  - How it works (steps) & FAQ accordion/list.
  - Notices preview.
  - Feedback display, average rating (`★ 4.8`), and submit feedback form.
  - Contact section & submit contact message form.
- **`schedules.html` (Bus Schedules):**
  - Trip search/filter bar (`From`, `To`, `Date`, `route` query param).
  - Upcoming schedules table (Bus, Route, Date/Time, Available Seats).
- **`routes.html` (Routes):**
  - Route cards showing start, end, stops, and fare.
- **`notices.html` (Notices):**
  - Full list of transport announcements (newest first).
- **`about.html` (About):**
  - Project overview, How it works steps, and FAQ.
- **`login.html` (Login):**
  - Passenger / Admin role tabs (enforces role on login).
  - Email & password form with client-side 5-attempt limit.
- **`register.html` (Register):**
  - Passenger registration form (Name, Passenger ID, Email, Phone, Password).

### Passenger Portal (5 pages — `user/*.html`)

- **`user/schedules.html`:**
  - Upcoming live trips table + `"Book Seat"` action.
  - Interactive Seat Map modal (shows available vs. taken seats, legend).
  - Payment method selector (`bKash`, `Nagad`, `Cash`) + Transaction ID validation (6+ chars for mobile banking).
  - Duplicate active booking guard per trip.
- **`user/bookings.html`:**
  - Status counters (Pending, Approved, Cancelled).
  - `"My Bookings"` table with route, date/time, seat, fare, payment, status, and `"Cancel"` button for Pending rows (restores seat).
- **`user/routes.html`:**
  - Route cards with stops and fares.
- **`user/notices.html`:**
  - Transport announcements list.
- **`user/profile.html`:**
  - View read-only Email and Passenger ID; edit and save Name and Phone.

### Admin Portal (8 pages — `admin/*.html`)

- **`admin/index.html` (Overview):**
  - KPI cards (Buses, Routes, Live Trips, Bookings, Revenue).
  - Booking activity chart & Booking status donut.
  - Recent booking activity list.
- **`admin/buses.html`:**
  - Bus list with search filter, Add Bus modal/form, Activate/Deactivate toggle, Delete Bus.
- **`admin/routes.html`:**
  - Route list with search filter, Add Route form, Delete Route.
- **`admin/schedules.html`:**
  - All schedules table (including past/cancelled) with search filter, Create Schedule form, Cancel Schedule (cancels linked bookings & restores seats).
- **`admin/bookings.html`:**
  - All bookings table with search filter, Approve / Cancel / Restore status actions, Mark Paid/Unpaid toggle.
- **`admin/students.html`:**
  - Read-only passenger profiles list with search filter.
- **`admin/notices.html`:**
  - Publish notice form, notices list, Delete notice.
- **`admin/messages.html`:**
  - Contact messages inbox (read-only) and Feedback list with Delete feedback.

---

## 3. Fix status (2026-12-01, after this audit)

The issues below were fixed after the audit above and verified against the live Supabase project and the built app.

| Issue from section 1 | Status | Verification |
|---|---|---|
| Feedback and contact forms send a non-existent `date` column | **Fixed** | Both payloads no longer include `date`. Anon `POST /feedback` and `POST /messages` return `201`. The contact insert also stopped asking PostgREST to return the row, which was failing on the admin-only `messages` select policy. |
| Forms show a fake success toast | **Fixed** | Every `store.add/update/remove` result is checked in `src/app.js`; failures show the real error toast and leave the form filled. Verified by submitting both forms through the real UI. |
| Registration reports success then cannot sign in | **Improved** | Duplicate emails now show “This email is already registered.” If Supabase returns no session, the app redirects to a “check your email” message instead of claiming the user can sign in. Real auth errors (for example the email rate limit) are surfaced. Email confirmation itself is still enabled in Supabase Auth, so a new user must confirm by email before login. |
| Home “Demo Passenger Accounts” always shows 0 | **Fixed** | Added a `student_count()` security-definer RPC readable by `anon`; the stat is now “Registered Passengers” and shows the real count (4 at audit time). The trips stat is now the real upcoming count instead of a hardcoded `12+` fallback. |
| Bus/route deletion fails on schedule history | **Fixed** | `schedules.bus_id`, `schedules.route_id`, and `bookings.schedule_id` now cascade on delete. The confirmation dialog warns that schedule and booking history will be removed, and the real error is shown if deletion fails. Verified through the admin UI. |
| Write errors are silent | **Fixed** | All write paths (`bus`, `route`, `schedule`, `notice`, `booking`, `mark paid`, status change, profile, feedback, contact) check `{ ok, error }` and show an error toast. |
| Home upcoming trips ordered by `id` | **Fixed** | All upcoming lists are sorted by `trip_date` then `trip_time`. Rendered order is now Dec 2 08:00, Dec 2 16:30, Dec 3 08:00, Dec 3 16:30. |
| Swap produces unexplained empty results | **Improved** | The schedules page now explains that no trips run in that direction and that all current trips are inbound to Dhaka. |
| Booking activity chart plots future trip dates | **Fixed** | The chart now uses `bookings.created_at` (with a demo fallback). |
| Bangla translation is partial | **Improved** | Added home, stats, auth, navigation, footer, empty-state, and toast strings. Coverage is substantially better but still not full parity, especially user-generated content and some admin detail text. |
| Missing success toasts for some actions | **Fixed** | Added toasts for bus activate/deactivate, notice delete, and feedback delete. |

Still open (not changed in this pass):

- Email confirmation is enabled on the Supabase project. Disable it in the dashboard for an instant demo signup, or keep the new “check your email” state.
- `bookings_read` still lets any logged-in user read every booking. Tightening it needs a safe seat-occupancy view/RPC first.
- No unique constraint on `(schedule_id, seat)`, so concurrent double-booking is still possible.
- Admin messages are read-only (no delete or reply).
- Seeded schedules still expire after Dec 8, 2026, and past schedules still show as `Scheduled` in the admin table.
- The Vite build still copies `.opencode`/`.agents` skill files into `dist`.

**Verification run:** `npm run build` passed. Public pages were rendered with headless Edge. Feedback, contact, duplicate-email registration, admin login, bus deletion, the student count RPC, and cascade deletion were exercised against the live project. All probe rows and the probe bus were removed; the database is back to 5 profiles, 5 buses, 8 routes, 22 schedules, 4 bookings, 4 notices, 3 messages, and 5 feedback.
