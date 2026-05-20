-- flights app schema

create extension if not exists "pgcrypto";

-- enums
create type flight_status as enum ('scheduled', 'boarding', 'departed', 'cancelled', 'delayed');
create type seat_class as enum ('economy', 'business', 'first');
create type booking_status as enum ('confirmed', 'cancelled', 'rescheduled', 'pending');

-- flights
create table public.flights (
  id uuid primary key default gen_random_uuid(),
  flight_no text not null unique,
  origin text not null,
  destination text not null,
  departs_at timestamptz not null,
  arrives_at timestamptz not null,
  aircraft_type text not null default 'A320',
  status flight_status not null default 'scheduled',
  base_price numeric(10,2) not null check (base_price >= 0),
  created_at timestamptz default now()
);

create index flights_route_date_idx on public.flights (origin, destination, departs_at);

-- seats
create table public.seats (
  id uuid primary key default gen_random_uuid(),
  flight_id uuid not null references public.flights(id) on delete cascade,
  seat_number text not null,
  class seat_class not null default 'economy',
  is_available boolean not null default true,
  extra_fee numeric(10,2) not null default 0,
  unique (flight_id, seat_number)
);

create index seats_flight_idx on public.seats (flight_id);

-- bookings
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  flight_id uuid not null references public.flights(id),
  seat_id uuid not null references public.seats(id),
  status booking_status not null default 'confirmed',
  booked_at timestamptz not null default now(),
  total_price numeric(10,2) not null,
  pnr_code text not null unique,
  created_at timestamptz default now()
);

create index bookings_user_idx on public.bookings (user_id);

-- passengers
create table public.passengers (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  full_name text not null,
  passport_no text not null,
  nationality text not null,
  dob date not null
);

-- reschedules
create table public.reschedules (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  old_flight_id uuid not null references public.flights(id),
  new_flight_id uuid not null references public.flights(id),
  requested_at timestamptz not null default now(),
  fee_charged numeric(10,2) not null default 50.00
);

-- helper: generate PNR
create or replace function public.generate_pnr()
returns text
language plpgsql
as $$
declare
  chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result text := '';
  i int;
begin
  for i in 1..6 loop
    result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
  end loop;
  return result;
end;
$$;

-- reserve seat RPC (prevents double booking)
create or replace function public.reserve_seat_and_book(
  p_flight_id uuid,
  p_seat_id uuid,
  p_total_price numeric,
  p_passenger_name text,
  p_passport_no text,
  p_nationality text,
  p_dob date
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_seat record;
  v_booking_id uuid;
  v_pnr text;
  v_attempts int := 0;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  -- lock the seat row
  select * into v_seat
  from public.seats
  where id = p_seat_id and flight_id = p_flight_id
  for update;

  if not found then
    raise exception 'Seat not found';
  end if;

  if v_seat.is_available = false then
    raise exception 'Seat already taken';
  end if;

  -- mark seat unavailable
  update public.seats set is_available = false where id = p_seat_id;

  -- unique PNR with retry
  loop
    v_pnr := public.generate_pnr();
    begin
      insert into public.bookings (user_id, flight_id, seat_id, total_price, pnr_code, status)
      values (v_user_id, p_flight_id, p_seat_id, p_total_price, v_pnr, 'confirmed')
      returning id into v_booking_id;
      exit;
    exception when unique_violation then
      v_attempts := v_attempts + 1;
      if v_attempts > 5 then
        -- rollback seat
        update public.seats set is_available = true where id = p_seat_id;
        raise exception 'Could not generate PNR';
      end if;
    end;
  end loop;

  insert into public.passengers (booking_id, full_name, passport_no, nationality, dob)
  values (v_booking_id, p_passenger_name, p_passport_no, p_nationality, p_dob);

  return json_build_object(
    'booking_id', v_booking_id,
    'pnr_code', v_pnr
  );
end;
$$;

-- cancel booking (2hr rule)
create or replace function public.cancel_booking(p_booking_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_booking record;
  v_departs_at timestamptz;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  select b.*, f.departs_at into v_booking
  from public.bookings b
  join public.flights f on f.id = b.flight_id
  where b.id = p_booking_id and b.user_id = v_user_id;

  if not found then
    raise exception 'Booking not found';
  end if;

  if v_booking.status = 'cancelled' then
    raise exception 'Already cancelled';
  end if;

  if v_booking.departs_at <= now() + interval '2 hours' then
    raise exception 'Cannot cancel within 2 hours of departure';
  end if;

  update public.bookings set status = 'cancelled' where id = p_booking_id;
  update public.seats set is_available = true where id = v_booking.seat_id;

  return json_build_object('success', true);
end;
$$;

-- reschedule booking
create or replace function public.reschedule_booking(
  p_booking_id uuid,
  p_new_flight_id uuid,
  p_new_seat_id uuid,
  p_fee numeric default 50.00
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_booking record;
  v_new_seat record;
  v_old_flight_id uuid;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  select * into v_booking
  from public.bookings
  where id = p_booking_id and user_id = v_user_id;

  if not found then
    raise exception 'Booking not found';
  end if;

  if v_booking.status not in ('confirmed', 'rescheduled') then
    raise exception 'Booking cannot be rescheduled';
  end if;

  select * into v_new_seat
  from public.seats
  where id = p_new_seat_id and flight_id = p_new_flight_id
  for update;

  if not found or v_new_seat.is_available = false then
    raise exception 'New seat not available';
  end if;

  v_old_flight_id := v_booking.flight_id;

  -- free old seat
  update public.seats set is_available = true where id = v_booking.seat_id;
  update public.seats set is_available = false where id = p_new_seat_id;

  update public.bookings
  set flight_id = p_new_flight_id,
      seat_id = p_new_seat_id,
      status = 'rescheduled',
      total_price = total_price + p_fee
  where id = p_booking_id;

  insert into public.reschedules (booking_id, old_flight_id, new_flight_id, fee_charged)
  values (p_booking_id, v_old_flight_id, p_new_flight_id, p_fee);

  return json_build_object('success', true);
end;
$$;

-- RLS
alter table public.flights enable row level security;
alter table public.seats enable row level security;
alter table public.bookings enable row level security;
alter table public.passengers enable row level security;
alter table public.reschedules enable row level security;

-- flights: anyone can read
create policy "flights_select_all" on public.flights
  for select using (true);

-- seats: anyone can read
create policy "seats_select_all" on public.seats
  for select using (true);

-- bookings: own rows only
create policy "bookings_select_own" on public.bookings
  for select using (auth.uid() = user_id);

create policy "bookings_insert_own" on public.bookings
  for insert with check (auth.uid() = user_id);

create policy "bookings_update_own" on public.bookings
  for update using (auth.uid() = user_id);

-- passengers via booking ownership
create policy "passengers_select_own" on public.passengers
  for select using (
    exists (
      select 1 from public.bookings b
      where b.id = booking_id and b.user_id = auth.uid()
    )
  );

-- reschedules: own bookings
create policy "reschedules_select_own" on public.reschedules
  for select using (
    exists (
      select 1 from public.bookings b
      where b.id = booking_id and b.user_id = auth.uid()
    )
  );

-- realtime for seats
alter publication supabase_realtime add table public.seats;

-- grant execute on RPCs
grant execute on function public.reserve_seat_and_book to authenticated;
grant execute on function public.cancel_booking to authenticated;
grant execute on function public.reschedule_booking to authenticated;
