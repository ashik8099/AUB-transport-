BANGLA ENTERPRISE TRANSPORT
Vanilla HTML/CSS/JS + Vite + Supabase (with a localStorage demo fallback)

PROJECT STRUCTURE
  index.html, about.html, login.html, register.html, schedules.html, routes.html, notices.html
  admin/   admin overview and management pages (8 pages)
  user/    passenger portal pages (5 pages)
  src/
    app.js                page routing, events, validation and rendering
    config.js             Supabase client from VITE_ environment variables
    store.js              data layer: Supabase adapter and demo adapter
    state.js              shared state and small helpers
    i18n.js               English/Bangla translation
    ui/                   layout, public, admin, passenger and component renderers
    styles/main.css       design system and responsive layout
  supabase/schema.sql     tables, RLS policies, trigger and seed data
  .env.example            copy to .env to enable Supabase mode

RUN LOCALLY
  1. npm install
  2. npm run dev
  3. open the URL printed by Vite (usually http://localhost:5173)

DEMO MODE (no setup required)
  With no .env file the app uses localStorage. Demo accounts:
  Admin:   admin@banglaenterprise.com   / password
  Passenger: passenger@banglaenterprise.com / password
  All bookings, buses, routes and notices are stored only in the current browser.

SWITCH TO SUPABASE
  1. Create a Supabase project.
  2. In the SQL Editor, run the whole contents of supabase/schema.sql.
  3. In Supabase Authentication settings, disable email confirmation for easier testing.
  4. Create your admin user with Supabase Auth (or sign up through register.html).
  5. Running supabase/schema.sql seeds 8 buses, 8 routes, schedules, notices and rider reviews.
  6. To seed users automatically, add SUPABASE_SERVICE_ROLE_KEY to .env and run: npm run seed:users
     Use the Secret key from Project Settings > API > Project API keys (new projects), or the
     legacy service_role key if your project shows one. Both work for the server-side seed script.
     This creates one admin and four passenger accounts. If promotion is denied, run this in
     the SQL Editor: update public.profiles set role = 'admin' where email = 'admin@banglaenterprise.com';
     The service role key is server-side only. Never use it in frontend code or VITE_ variables.
  7. Copy .env.example to .env and fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.
  8. Restart npm run dev. The Overview page will show "Live mode".
  Only the public anon key belongs in frontend code. Never use the service_role key here.

VERCEL DEPLOYMENT
  Import the repository into Vercel; the Vite preset is detected automatically.
  Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY under Project Settings > Environment Variables.
  Redeploy so the values are injected at build time.

FEATURES (28)
  Public site: home, schedules with search, routes and route maps, notices, about/FAQ, contact form.
  Feedback: rated reviews, average score, admin moderation.
  Auth: registration with validation, role-based sign-in, session guard and logout.
  Passenger: live trips, seat map booking with bKash/Nagad/cash record, my bookings and cancellation, profile.
  Admin: dashboard stats, buses, routes, schedules, booking approval and payment status, users, notices, messages.
  Platform: English/Bangla, persistent data, responsive layout, dark mode and keyboard focus styles.
  UI: transit-dashboard theme, SVG icon set, sidebar+topbar admin shell, split-screen auth,
  dashboard charts, loading skeletons, searchable admin tables and a mobile navigation drawer.

SECURITY NOTES
  Supabase mode uses real Auth sessions; passwords are never stored by the app.
  Row Level Security in schema.sql enforces admin and passenger permissions on the server.
  Bookings are readable by signed-in users so the seat map can show taken seats.
  Payments are recorded only; no money is processed. This remains an academic demo.

RESET DEMO DATA
  Clear the localStorage keys bangla_enterprise_tms_v2, bangla_enterprise_me and aub_tms_lang, then refresh.

EXPANDED DEMO CONTENT
  A clean demo browser starts with 8 routes, 8 buses, 12 upcoming trips, 9 demo accounts,
  example reservations in pending/approved/cancelled states, 4 notices and 5 sample reviews.
  The added rider names and reviews are fictional examples for UI previews, not real user activity.
  All seeded demo passenger accounts use password: password. Sample addresses follow the
  firstname.lastname@banglaenterprise.com pattern; the default rider remains passenger@banglaenterprise.com.
  The current demo data uses the v2 storage key so the updated Bangladesh routes load on first visit.
