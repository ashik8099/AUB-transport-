create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  role text not null default 'student' check (role in ('admin', 'student')),
  student_id text unique,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.buses (
  id bigint generated always as identity primary key,
  name text not null,
  number text not null unique,
  capacity integer not null check (capacity between 1 and 100),
  status text not null default 'Active' check (status in ('Active', 'Inactive')),
  created_at timestamptz not null default now()
);

create table if not exists public.routes (
  id bigint generated always as identity primary key,
  name text not null unique,
  start_point text not null,
  end_point text not null,
  stops text,
  fare numeric(10,2) not null default 0 check (fare >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.schedules (
  id bigint generated always as identity primary key,
  bus_id bigint not null references public.buses(id) on delete cascade,
  route_id bigint not null references public.routes(id) on delete cascade,
  trip_date date not null,
  trip_time time not null,
  seats_available integer not null check (seats_available >= 0),
  status text not null default 'Scheduled' check (status in ('Scheduled', 'Cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  student_name text not null,
  student_id text,
  schedule_id bigint not null references public.schedules(id) on delete cascade,
  bus_name text not null,
  route_name text not null,
  trip_date date not null,
  trip_time time not null,
  seat integer not null check (seat between 1 and 100),
  fare numeric(10,2) not null default 0,
  pay_method text not null default 'cash' check (pay_method in ('bkash', 'nagad', 'cash')),
  trx text,
  paid boolean not null default false,
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.notices (
  id bigint generated always as identity primary key,
  title text not null,
  body text not null,
  publish_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  name text not null,
  rating integer not null default 5 check (rating between 1 and 5),
  text text not null,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role, student_id, phone)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), split_part(new.email, '@', 1)),
    new.email,
    'student',
    nullif(new.raw_user_meta_data->>'student_id', ''),
    nullif(new.raw_user_meta_data->>'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.student_count()
returns integer
language sql
security definer
stable
set search_path = public
as $$
  select count(*)::int from public.profiles where role = 'student';
$$;

create or replace function public.sync_seats()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' and new.status <> 'Cancelled' then
    update public.schedules set seats_available = greatest(0, seats_available - 1) where id = new.schedule_id;
  elsif tg_op = 'DELETE' and old.status <> 'Cancelled' then
    update public.schedules set seats_available = seats_available + 1 where id = old.schedule_id;
  elsif tg_op = 'UPDATE' and old.status is distinct from new.status then
    if old.status <> 'Cancelled' and new.status = 'Cancelled' then
      update public.schedules set seats_available = seats_available + 1 where id = new.schedule_id;
    elsif old.status = 'Cancelled' and new.status <> 'Cancelled' then
      update public.schedules set seats_available = greatest(0, seats_available - 1) where id = new.schedule_id;
    end if;
  end if;
  return null;
end;
$$;

drop trigger if exists bookings_seat_sync on public.bookings;
create trigger bookings_seat_sync
after insert or update or delete on public.bookings
for each row execute function public.sync_seats();

alter table public.profiles enable row level security;
alter table public.buses enable row level security;
alter table public.routes enable row level security;
alter table public.schedules enable row level security;
alter table public.bookings enable row level security;
alter table public.notices enable row level security;
alter table public.messages enable row level security;
alter table public.feedback enable row level security;

do $$
declare r record;
begin
  for r in
    select policyname, tablename from pg_policies
    where schemaname = 'public'
      and tablename in ('profiles','buses','routes','schedules','bookings','notices','messages','feedback')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

create policy "profiles_read" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles_update_self" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid() and role = 'student');
create policy "profiles_update_admin" on public.profiles for update using (public.is_admin()) with check (public.is_admin());

create policy "buses_read" on public.buses for select using (true);
create policy "buses_write" on public.buses for all using (public.is_admin()) with check (public.is_admin());
create policy "routes_read" on public.routes for select using (true);
create policy "routes_write" on public.routes for all using (public.is_admin()) with check (public.is_admin());
create policy "schedules_read" on public.schedules for select using (true);
create policy "schedules_write" on public.schedules for all using (public.is_admin()) with check (public.is_admin());
create policy "notices_read" on public.notices for select using (true);
create policy "notices_write" on public.notices for all using (public.is_admin()) with check (public.is_admin());

create policy "bookings_read" on public.bookings for select using (auth.role() = 'authenticated');
create policy "bookings_insert" on public.bookings for insert with check (auth.uid() = user_id);
create policy "bookings_cancel" on public.bookings for update using (auth.uid() = user_id) with check (auth.uid() = user_id and status = 'Cancelled');
create policy "bookings_admin" on public.bookings for all using (public.is_admin()) with check (public.is_admin());

create policy "messages_insert" on public.messages for insert with check (true);
create policy "messages_admin" on public.messages for select using (public.is_admin());
create policy "feedback_read" on public.feedback for select using (true);
create policy "feedback_insert" on public.feedback for insert with check (true);
create policy "feedback_admin" on public.feedback for delete using (public.is_admin());

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
grant execute on function public.student_count() to anon, authenticated;

-- Update known starter data from the earlier university demo in place.
-- Route and bus IDs stay the same, so existing bookings continue to reference them.
with route_branding(old_start, destination, stops, fare) as (values
  ('Uttara', 'Chattogram', 'Cumilla, Feni, Sitakunda', 900),
  ('Mirpur 10', 'Cox''s Bazar', 'Cumilla, Chattogram, Ramu', 1800),
  ('Dhanmondi 27', 'Sylhet', 'Bhairab, Brahmanbaria, Habiganj', 1000),
  ('Mohammadpur', 'Rajshahi', 'Tangail, Natore', 850),
  ('Jatrabari', 'Khulna', 'Mawa, Faridpur, Magura', 900),
  ('Badda', 'Rangpur', 'Tangail, Bogura, Gaibandha', 1000),
  ('Savar Bus Stand', 'Barishal', 'Mawa, Bhanga, Barishal Sadar', 750),
  ('Khilgaon', 'Cumilla', 'Daudkandi, Chandina', 700)
)
update public.routes r
set name = 'Dhaka – ' || b.destination, start_point = 'Dhaka', end_point = b.destination,
    stops = b.stops, fare = b.fare
from route_branding b
where r.start_point = b.old_start and r.end_point in ('AUB Campus', 'Dhaka');

update public.buses
set name = case number
  when 'DHAKA-METRO-CHA-1234' then 'Bangla Enterprise Executive Coach'
  when 'DHAKA-METRO-CHA-5678' then 'Bangla Enterprise City Coach'
  when 'DHAKA-METRO-GA-2468' then 'Greenline Intercity Coach'
  when 'DHAKA-METRO-GHA-1357' then 'North Star Coach'
  when 'DHAKA-METRO-KA-8642' then 'Night Journey Coach'
end
where number in ('DHAKA-METRO-CHA-1234','DHAKA-METRO-CHA-5678','DHAKA-METRO-GA-2468','DHAKA-METRO-GHA-1357','DHAKA-METRO-KA-8642');

update public.bookings booking
set route_name = route.name, bus_name = bus.name
from public.schedules schedule
join public.routes route on route.id = schedule.route_id
join public.buses bus on bus.id = schedule.bus_id
where booking.schedule_id = schedule.id
  and route.start_point = 'Dhaka'
  and route.end_point in ('Cox''s Bazar','Chattogram','Sylhet','Rajshahi','Khulna','Rangpur','Barishal','Cumilla');
update public.notices set title = 'Welcome to Bangla Enterprise Transport',
  body = 'Browse intercity routes, check coach schedules and reserve your seat online.'
where title = 'Welcome to AUB Transport';
insert into public.buses (name, number, capacity, status)
values ('Bangla Enterprise Executive Coach', 'DHAKA-METRO-CHA-1234', 40, 'Active'),
       ('Bangla Enterprise City Coach', 'DHAKA-METRO-CHA-5678', 36, 'Active'),
       ('Greenline Intercity Coach', 'DHAKA-METRO-GA-2468', 40, 'Active'),
       ('North Star Coach', 'DHAKA-METRO-GHA-1357', 32, 'Active'),
       ('Night Journey Coach', 'DHAKA-METRO-KA-8642', 36, 'Active'),
       ('Riverland Coach', 'DHAKA-METRO-CHA-9753', 40, 'Active'),
       ('Northern Express Coach', 'DHAKA-METRO-RAJ-4826', 36, 'Active'),
       ('Coastal Comfort Coach', 'DHAKA-METRO-CTG-7315', 40, 'Active')
on conflict (number) do nothing;

insert into public.routes (name, start_point, end_point, stops, fare)
values ('Dhaka – Chattogram', 'Dhaka', 'Chattogram', 'Cumilla, Feni, Sitakunda', 900),
       ('Dhaka – Cox''s Bazar', 'Dhaka', 'Cox''s Bazar', 'Cumilla, Chattogram, Ramu', 1800),
       ('Dhaka – Sylhet', 'Dhaka', 'Sylhet', 'Bhairab, Brahmanbaria, Habiganj', 1000),
       ('Dhaka – Rajshahi', 'Dhaka', 'Rajshahi', 'Tangail, Natore', 850),
       ('Dhaka – Khulna', 'Dhaka', 'Khulna', 'Mawa, Faridpur, Magura', 900),
       ('Dhaka – Rangpur', 'Dhaka', 'Rangpur', 'Tangail, Bogura, Gaibandha', 1000),
       ('Dhaka – Barishal', 'Dhaka', 'Barishal', 'Mawa, Bhanga, Barishal Sadar', 750),
       ('Dhaka – Cumilla', 'Dhaka', 'Cumilla', 'Daudkandi, Chandina', 700)
on conflict (name) do nothing;

with trips(bus_number, destination, trip_time, trip_day) as (values
  ('DHAKA-METRO-CHA-1234', 'Chattogram', '07:00'::time, 1),
  ('DHAKA-METRO-CHA-5678', 'Cox''s Bazar', '07:30'::time, 1),
  ('DHAKA-METRO-GA-2468', 'Sylhet', '08:00'::time, 1),
  ('DHAKA-METRO-GHA-1357', 'Rajshahi', '08:30'::time, 1),
  ('DHAKA-METRO-KA-8642', 'Khulna', '09:00'::time, 1),
  ('DHAKA-METRO-CHA-9753', 'Rangpur', '09:30'::time, 1),
  ('DHAKA-METRO-RAJ-4826', 'Barishal', '10:00'::time, 1),
  ('DHAKA-METRO-CTG-7315', 'Cumilla', '10:30'::time, 1),
  ('DHAKA-METRO-KA-8642', 'Chattogram', '20:00'::time, 2),
  ('DHAKA-METRO-CHA-9753', 'Cox''s Bazar', '20:30'::time, 2),
  ('DHAKA-METRO-RAJ-4826', 'Sylhet', '21:00'::time, 2),
  ('DHAKA-METRO-CTG-7315', 'Rangpur', '21:30'::time, 2)
)
insert into public.schedules (bus_id, route_id, trip_date, trip_time, seats_available, status)
select b.id, r.id, current_date + t.trip_day, t.trip_time, b.capacity, 'Scheduled'
from trips t
join public.buses b on b.number = t.bus_number
join public.routes r on r.end_point = t.destination and r.start_point = 'Dhaka'
where not exists (
  select 1 from public.schedules s
  where s.bus_id = b.id and s.route_id = r.id
    and s.trip_date = current_date + t.trip_day and s.trip_time = t.trip_time
);

insert into public.notices (title, body, publish_date)
select sample.title, sample.body, current_date - sample.age
from (values
  ('Cox''s Bazar morning departure', 'The first coach to Cox''s Bazar leaves at 7:30 AM. Please arrive 15 minutes before departure.', 0),
  ('Overnight coach service', 'Selected intercity routes have evening departures. Reserve your seat from the schedules page.', 1),
  ('Passenger boarding reminder', 'Keep your booking confirmation ready and arrive at your pickup point before departure.', 3),
  ('Welcome to Bangla Enterprise Transport', 'Browse intercity routes, check coach schedules and reserve your seat online.', 5)
) as sample(title, body, age)
where not exists (select 1 from public.notices n where n.title = sample.title);

insert into public.feedback (name, rating, text)
select sample.name, sample.rating, sample.text
from (values
  ('Demo rider · Rahim', 5, 'Booking my seat takes seconds, and I always know when the coach leaves.'),
  ('Demo rider · Nusrat', 5, 'The route list and fares make it easy to plan my journey.'),
  ('Demo rider · Tanvir', 4, 'Departure notices are quick and helpful.'),
  ('Demo rider · Ayesha', 5, 'I can compare departure times and choose a route before I travel.'),
  ('Demo rider · Mehedi', 5, 'My booking status and payment record are easy to find.')
) as sample(name, rating, text)
where not exists (select 1 from public.feedback f where f.name = sample.name and f.text = sample.text);
