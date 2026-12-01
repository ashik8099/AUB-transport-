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

insert into public.buses (name, number, capacity, status)
values ('AUB Campus Express', 'DHAKA-METRO-CHA-1234', 40, 'Active'), ('AUB City Shuttle', 'DHAKA-METRO-CHA-5678', 30, 'Active')
on conflict (number) do nothing;

insert into public.routes (name, start_point, end_point, stops, fare)
values ('Mirpur – AUB Campus', 'Mirpur 10', 'AUB Campus', 'Kazipara, Shewrapara, Agargaon', 30),
       ('Uttara – AUB Campus', 'Uttara', 'AUB Campus', 'Airport, Banani, Mohakhali', 50)
on conflict (name) do nothing;

insert into public.schedules (bus_id, route_id, trip_date, trip_time, seats_available, status)
select b.id, r.id, current_date + 1, '08:00'::time, 40, 'Scheduled'
from public.buses b, public.routes r
where b.number = 'DHAKA-METRO-CHA-1234' and r.name = 'Mirpur – AUB Campus'
  and not exists (select 1 from public.schedules s where s.bus_id = b.id and s.route_id = r.id);

insert into public.schedules (bus_id, route_id, trip_date, trip_time, seats_available, status)
select b.id, r.id, current_date + 1, '08:30'::time, 30, 'Scheduled'
from public.buses b, public.routes r
where b.number = 'DHAKA-METRO-CHA-5678' and r.name = 'Uttara – AUB Campus'
  and not exists (select 1 from public.schedules s where s.bus_id = b.id and s.route_id = r.id);

insert into public.notices (title, body, publish_date)
select 'Welcome to AUB Transport', 'Use this portal to check bus schedules and reserve your seat.', current_date
where not exists (select 1 from public.notices where title = 'Welcome to AUB Transport');

-- Additional idempotent sample fleet and routes for a populated first run.
insert into public.buses (name, number, capacity, status)
values ('Green Campus Coach', 'DHAKA-METRO-GA-2468', 36, 'Active'),
       ('North Gate Shuttle', 'DHAKA-METRO-GHA-1357', 28, 'Active'),
       ('Evening Campus Link', 'DHAKA-METRO-KA-8642', 32, 'Active')
on conflict (number) do nothing;

insert into public.routes (name, start_point, end_point, stops, fare)
values ('Dhanmondi 27 – AUB Campus', 'Dhanmondi 27', 'AUB Campus', 'Shyamoli, Kallyanpur, Technical', 40),
       ('Mohammadpur – AUB Campus', 'Mohammadpur', 'AUB Campus', 'Shankar, Dhanmondi 15, Asad Gate', 35),
       ('Jatrabari – AUB Campus', 'Jatrabari', 'AUB Campus', 'Sayedabad, Gulistan, Shahbagh', 55),
       ('Badda – AUB Campus', 'Badda', 'AUB Campus', 'Rampura, Malibagh, Farmgate', 45),
       ('Savar Bus Stand – AUB Campus', 'Savar Bus Stand', 'AUB Campus', 'Hemayetpur, Amin Bazar, Gabtoli', 60),
       ('Khilgaon – AUB Campus', 'Khilgaon', 'AUB Campus', 'Basabo, Motijheel, Banglamotor', 45)
on conflict (name) do nothing;

-- Seed one morning trip per route and several afternoon return trips.
insert into public.schedules (bus_id, route_id, trip_date, trip_time, seats_available, status)
select b.id, r.id, current_date + case when r.name like 'Khilgaon%' then 2 else 1 end,
       case r.start_point
         when 'Mirpur 10' then '07:15'::time
         when 'Uttara' then '07:30'::time
         when 'Dhanmondi 27' then '07:45'::time
         when 'Mohammadpur' then '08:00'::time
         when 'Jatrabari' then '08:15'::time
         when 'Badda' then '08:30'::time
         when 'Savar Bus Stand' then '08:45'::time
         else '09:00'::time
       end,
       b.capacity, 'Scheduled'
from public.routes r
join public.buses b on b.number = case
  when r.start_point in ('Mirpur 10', 'Jatrabari') then 'DHAKA-METRO-CHA-1234'
  when r.start_point in ('Uttara', 'Badda') then 'DHAKA-METRO-CHA-5678'
  when r.start_point in ('Dhanmondi 27', 'Savar Bus Stand') then 'DHAKA-METRO-GA-2468'
  when r.start_point = 'Mohammadpur' then 'DHAKA-METRO-GHA-1357'
  else 'DHAKA-METRO-KA-8642' end
where not exists (
  select 1 from public.schedules s where s.bus_id = b.id and s.route_id = r.id
    and s.trip_date = current_date + case when r.name like 'Khilgaon%' then 2 else 1 end
);

insert into public.notices (title, body, publish_date)
select sample.title, sample.body, current_date - sample.age
from (values
  ('Schedule update: Route 3', 'The Dhanmondi morning departure leaves at 7:45 AM. Check your trip details before travel.', 0),
  ('Weekend campus shuttle', 'A limited Saturday shuttle is available to reserve from the schedules page.', 1),
  ('Seat reservation guidelines', 'Please arrive at your pickup point 10 minutes early and keep your booking confirmation ready.', 3)
) as sample(title, body, age)
where not exists (select 1 from public.notices n where n.title = sample.title);

insert into public.feedback (name, rating, text)
select sample.name, sample.rating, sample.text
from (values
  ('Demo rider · Rahim', 5, 'Booking my seat takes seconds, and I always know when the bus leaves.'),
  ('Demo rider · Nusrat', 5, 'The route map and fares are clear. No more waiting in long queues.'),
  ('Demo rider · Tanvir', 4, 'Notices about schedule changes are quick and helpful.'),
  ('Demo rider · Ayesha', 5, 'I can compare departure times and choose a convenient route.'),
  ('Demo rider · Mehedi', 5, 'The booking status and payment record are easy to find.')
) as sample(name, rating, text)
where not exists (select 1 from public.feedback f where f.name = sample.name and f.text = sample.text);
