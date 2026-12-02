# Bangla Enterprise Transport — Features

A plain list of what the app can do today.

## Public site (any visitor)

- Home page with hero, CTAs, and navigation
- Live stats: upcoming trips, active routes, registered passengers, coaches in the fleet
- Trip search by From, To, and Date
- Swap button in the search form
- Upcoming trips preview (4 trips, sorted by date/time)
- How it works steps and FAQ
- Latest notices preview
- Feedback display with average rating
- Submit feedback form
- Contact section with a message form
- Full schedules page with filters
- Routes page with stops and fares
- Notices page (newest first)
- About page
- Login page with separate User and Admin tabs
- Passenger registration page
- Logout
- Language toggle (English / Bangla)
- Mobile navigation

## Passenger portal (logged-in passengers)

- Portal access guard (role checked)
- Upcoming schedules list
- Seat map modal with available, selected, and taken seats
- Payment method selector (bKash, Nagad, Cash)
- Transaction ID validation (6+ characters for mobile banking)
- Book a seat (with duplicate active booking guard)
- My bookings list with Pending / Approved / Cancelled counters
- Cancel a pending booking (restores the seat)
- Routes page
- Notices page
- Profile view and update (name, phone; email and user ID read-only)

## Admin portal (logged-in admins)

- Portal access guard (role checked)
- Overview dashboard with KPIs (buses, routes, live trips, bookings, revenue)
- Booking activity chart and booking status donut
- Recent booking activity list
- Add, activate/deactivate, and delete buses
- Add and delete routes
- Create and cancel schedules (cancels linked bookings and restores seats)
- View all schedules, including past and cancelled
- View all bookings with search
- Approve, cancel, and restore booking status
- Mark a booking as paid
- Users list (read-only)
- Publish and delete notices
- Messages inbox (contact form messages)
- Feedback list with delete

## Shared / global

- Loading skeletons per page type
- Success and error toasts
- Role-based login enforcement
- Client-side login attempt limit
- Logout from both portals
- Bangla / English language toggle
- Mobile navigation
- Demo mode (localStorage) when no Supabase is configured
- Live mode (Supabase) when configured
- Email-confirmed registration flow with a "check your email" message
- Cascading delete of buses/routes (removes their schedules and bookings) with a warning
