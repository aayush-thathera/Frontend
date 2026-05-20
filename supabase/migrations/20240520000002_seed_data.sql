-- seed flights and seats

insert into public.flights (flight_no, origin, destination, departs_at, arrives_at, aircraft_type, status, base_price) values
('SK101', 'New York', 'London', (current_date + interval '3 days') + time '08:00', (current_date + interval '3 days') + time '20:30', 'B787', 'scheduled', 549.00),
('SK102', 'London', 'Paris', (current_date + interval '4 days') + time '10:15', (current_date + interval '4 days') + time '12:05', 'A320', 'scheduled', 129.00),
('SK103', 'Paris', 'Berlin', (current_date + interval '5 days') + time '14:00', (current_date + interval '5 days') + time '15:45', 'A320', 'scheduled', 99.00),
('SK104', 'Berlin', 'Dubai', (current_date + interval '6 days') + time '06:30', (current_date + interval '6 days') + time '14:20', 'A350', 'scheduled', 389.00),
('SK105', 'Dubai', 'Singapore', (current_date + interval '7 days') + time '16:00', (current_date + interval '8 days') + time '04:30', 'B777', 'scheduled', 459.00),
('SK106', 'Singapore', 'Tokyo', (current_date + interval '8 days') + time '09:00', (current_date + interval '8 days') + time '16:40', 'B787', 'scheduled', 329.00),
('SK107', 'Tokyo', 'Sydney', (current_date + interval '10 days') + time '11:30', (current_date + interval '10 days') + time '22:15', 'A350', 'scheduled', 599.00),
('SK108', 'Sydney', 'Los Angeles', (current_date + interval '12 days') + time '13:00', (current_date + interval '12 days') + time '08:30', 'B777', 'scheduled', 899.00),
('SK109', 'Los Angeles', 'New York', (current_date + interval '14 days') + time '07:45', (current_date + interval '14 days') + time '16:00', 'A321', 'scheduled', 219.00),
('SK110', 'New York', 'Miami', (current_date + interval '2 days') + time '18:20', (current_date + interval '2 days') + time '21:10', 'A320', 'scheduled', 149.00);

-- generate seats for each flight (simplified layout)
do $$
declare
  f record;
  row_num int;
  col_letter text;
  seat_num text;
  seat_cls seat_class;
  fee numeric;
  letters text[] := array['A','B','C','D','E','F'];
begin
  for f in select id from public.flights loop
    -- economy rows 1-20
    for row_num in 1..20 loop
      foreach col_letter in array letters loop
        seat_num := row_num::text || col_letter;
        seat_cls := 'economy';
        fee := case when col_letter in ('A','F') then 25 else 0 end;
        insert into public.seats (flight_id, seat_number, class, is_available, extra_fee)
        values (f.id, seat_num, seat_cls, true, fee);
      end loop;
    end loop;
    -- business rows 21-24
    for row_num in 21..24 loop
      foreach col_letter in array array['A','C','D','F'] loop
        seat_num := row_num::text || col_letter;
        insert into public.seats (flight_id, seat_number, class, is_available, extra_fee)
        values (f.id, seat_num, 'business', true, 80);
      end loop;
    end loop;
    -- first class row 25
    for row_num in 25..25 loop
      foreach col_letter in array array['A','D'] loop
        seat_num := row_num::text || col_letter;
        insert into public.seats (flight_id, seat_number, class, is_available, extra_fee)
        values (f.id, seat_num, 'first', true, 150);
      end loop;
    end loop;
  end loop;
end $$;

-- mark a few seats taken for demo realism
update public.seats set is_available = false
where id in (
  select s.id from public.seats s
  join public.flights f on f.id = s.flight_id
  where f.flight_no = 'SK101' and s.seat_number in ('5A', '5B', '12C')
  limit 3
);
