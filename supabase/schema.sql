-- =====================================================================
-- ÍMPAR BARBEARIA — esquema do banco (Supabase / PostgreSQL)
-- Execute no Supabase: SQL Editor > New query > cole tudo > Run.
-- É seguro rodar mais de uma vez.
-- Fuso fixo: America/Bahia (UTC-3, sem horário de verão).
-- =====================================================================

create extension if not exists btree_gist;
create extension if not exists pgcrypto;

-- ---------- Tabelas ----------
create table if not exists public.services (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(name) between 2 and 80),
  description  text not null default '',
  price_text   text not null default 'R$ 00,00',   -- texto livre e editável
  duration_min integer not null default 30 check (duration_min between 10 and 480),
  icon         text not null default 'scissors',
  active       boolean not null default true,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now()
);

create table if not exists public.professionals (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 2 and 80),
  active      boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

-- Horário de funcionamento por dia da semana (0 = domingo ... 6 = sábado)
create table if not exists public.business_hours (
  weekday     smallint primary key check (weekday between 0 and 6),
  is_open     boolean not null default false,
  open_time   time not null default '09:00',
  close_time  time not null default '19:00',
  break_start time,
  break_end   time,
  check (close_time > open_time)
);

create table if not exists public.settings (
  key   text primary key,
  value text not null
);

-- Bloqueios de data/horário (profissional nulo = barbearia inteira)
create table if not exists public.blocks (
  id              uuid primary key default gen_random_uuid(),
  professional_id uuid references public.professionals(id) on delete cascade,
  starts_at       timestamptz not null,
  ends_at         timestamptz not null,
  reason          text not null default '',
  created_at      timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table if not exists public.bookings (
  id              uuid primary key default gen_random_uuid(),
  code            text not null unique default upper(substr(encode(gen_random_bytes(4), 'hex'), 1, 6)),
  service_id      uuid not null references public.services(id),
  professional_id uuid not null references public.professionals(id),
  customer_name   text not null check (char_length(customer_name) between 2 and 80),
  customer_phone  text not null check (customer_phone ~ '^[0-9]{10,13}$'),
  starts_at       timestamptz not null,
  ends_at         timestamptz not null,
  status          text not null default 'confirmed' check (status in ('confirmed','cancelled')),
  created_at      timestamptz not null default now(),
  check (ends_at > starts_at),
  -- GARANTIA FINAL contra reserva duplicada/sobreposta, mesmo com 2 clientes ao mesmo tempo:
  constraint bookings_no_overlap exclude using gist (
    professional_id with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  ) where (status = 'confirmed')
);

create index if not exists bookings_starts_idx on public.bookings (starts_at);
create index if not exists bookings_phone_idx  on public.bookings (customer_phone);
create index if not exists blocks_range_idx    on public.blocks (starts_at, ends_at);

-- ---------- Segurança (RLS) ----------
-- Tudo bloqueado para chaves públicas (anon/authenticated). O site acessa o banco
-- apenas pelo servidor (Cloudflare Worker) usando a service_role key (secret).
alter table public.services       enable row level security;
alter table public.professionals  enable row level security;
alter table public.business_hours enable row level security;
alter table public.settings       enable row level security;
alter table public.blocks         enable row level security;
alter table public.bookings       enable row level security;

-- ---------- Disponibilidade (fonte única da verdade) ----------
create or replace function public.get_available_slots(
  p_date date, p_service uuid, p_professional uuid default null
) returns table (slot_time text, professional_id uuid)
language plpgsql stable security invoker set search_path = public as $$
declare
  v_dur int; v_step int; v_notice int; v_horizon int;
  h public.business_hours;
  v_open timestamptz; v_close timestamptz; v_s timestamptz; v_e timestamptz;
  v_tz constant text := 'America/Bahia';
  v_now timestamptz := now();
  pr record;
begin
  select duration_min into v_dur from services where id = p_service and active;
  if v_dur is null then return; end if;

  select coalesce((select value::int from settings where key='slot_interval_min'), 30),
         coalesce((select value::int from settings where key='min_notice_min'), 60),
         coalesce((select value::int from settings where key='max_days_ahead'), 45)
    into v_step, v_notice, v_horizon;

  if p_date < (v_now at time zone v_tz)::date
     or p_date > (v_now at time zone v_tz)::date + v_horizon then return; end if;

  select * into h from business_hours where weekday = extract(dow from p_date)::smallint;
  if h is null or not h.is_open then return; end if;

  v_open  := (p_date + h.open_time)  at time zone v_tz;
  v_close := (p_date + h.close_time) at time zone v_tz;

  for pr in
    select p.id from professionals p
    where p.active and (p_professional is null or p.id = p_professional)
    order by p.sort_order, p.created_at
  loop
    v_s := v_open;
    while v_s + make_interval(mins => v_dur) <= v_close loop
      v_e := v_s + make_interval(mins => v_dur);
      if v_s >= v_now + make_interval(mins => v_notice)
         and not (h.break_start is not null and h.break_end is not null
                  and tstzrange(v_s, v_e, '[)') &&
                      tstzrange((p_date + h.break_start) at time zone v_tz,
                                (p_date + h.break_end)   at time zone v_tz, '[)'))
         and not exists (select 1 from bookings b
                         where b.professional_id = pr.id and b.status = 'confirmed'
                           and tstzrange(b.starts_at, b.ends_at, '[)') && tstzrange(v_s, v_e, '[)'))
         and not exists (select 1 from blocks k
                         where (k.professional_id is null or k.professional_id = pr.id)
                           and tstzrange(k.starts_at, k.ends_at, '[)') && tstzrange(v_s, v_e, '[)'))
      then
        slot_time := to_char(v_s at time zone v_tz, 'HH24:MI');
        professional_id := pr.id;
        return next;
      end if;
      v_s := v_s + make_interval(mins => v_step);
    end loop;
  end loop;
end $$;

-- Um horário por linha; no modo "sem preferência" devolve o 1º profissional livre.
create or replace function public.get_slots(
  p_date date, p_service uuid, p_professional uuid default null
) returns table (slot_time text, professional_id uuid)
language sql stable set search_path = public as $$
  select distinct on (slot_time) slot_time, professional_id
  from public.get_available_slots(p_date, p_service, p_professional)
  order by slot_time;
$$;

-- Dias do intervalo que têm ao menos 1 horário livre (para o calendário)
create or replace function public.get_available_days(
  p_from date, p_days int, p_service uuid, p_professional uuid default null
) returns table (day date)
language plpgsql stable set search_path = public as $$
declare d date;
begin
  for d in select generate_series(p_from, p_from + least(p_days, 62) - 1, interval '1 day')::date loop
    if exists (select 1 from get_available_slots(d, p_service, p_professional)) then
      day := d; return next;
    end if;
  end loop;
end $$;

-- ---------- Criação de agendamento (atômica) ----------
create or replace function public.create_booking(
  p_service uuid, p_professional uuid, p_name text, p_phone text,
  p_date date, p_time text
) returns table (id uuid, code text, starts_at timestamptz, ends_at timestamptz,
                 professional_id uuid, professional_name text, service_name text)
language plpgsql security invoker set search_path = public as $$
declare
  v_pro uuid; v_dur int; v_start timestamptz; v_end timestamptz; v_tz constant text := 'America/Bahia';
  v_phone text := regexp_replace(coalesce(p_phone,''), '\D', '', 'g');
  v_name text := btrim(coalesce(p_name,''));
  r public.bookings;
begin
  if char_length(v_name) < 2 or char_length(v_name) > 80 then raise exception 'invalid_name'; end if;
  if v_phone !~ '^[0-9]{10,13}$' then raise exception 'invalid_phone'; end if;
  if p_time !~ '^[0-2][0-9]:[0-5][0-9]$' then raise exception 'invalid_time'; end if;

  -- limite anti-abuso: no máximo 3 reservas futuras por telefone
  if (select count(*) from bookings b
      where b.customer_phone = v_phone and b.status = 'confirmed' and b.starts_at > now()) >= 3 then
    raise exception 'too_many_bookings';
  end if;

  -- o horário precisa existir na lista de disponíveis (valida expediente, pausa, bloqueios, antecedência)
  select s.professional_id into v_pro
  from get_available_slots(p_date, p_service, p_professional) s
  where s.slot_time = p_time
  order by s.professional_id
  limit 1;
  if v_pro is null then raise exception 'slot_taken'; end if;

  select duration_min into v_dur from services where services.id = p_service;
  v_start := (p_date + p_time::time) at time zone v_tz;
  v_end   := v_start + make_interval(mins => v_dur);

  begin
    insert into bookings (service_id, professional_id, customer_name, customer_phone, starts_at, ends_at)
    values (p_service, v_pro, v_name, v_phone, v_start, v_end)
    returning * into r;
  exception when exclusion_violation then
    raise exception 'slot_taken';   -- outro cliente reservou no mesmo instante
  end;

  return query
    select r.id, r.code, r.starts_at, r.ends_at, r.professional_id,
           (select name from professionals where professionals.id = r.professional_id),
           (select name from services where services.id = r.service_id);
end $$;

-- Somente o servidor (service_role) pode executar as funções
revoke all on function public.get_available_slots(date, uuid, uuid) from public, anon, authenticated;
revoke all on function public.get_slots(date, uuid, uuid)            from public, anon, authenticated;
revoke all on function public.get_available_days(date, int, uuid, uuid) from public, anon, authenticated;
revoke all on function public.create_booking(uuid, uuid, text, text, date, text) from public, anon, authenticated;
grant execute on function public.get_available_slots(date, uuid, uuid) to service_role;
grant execute on function public.get_slots(date, uuid, uuid)            to service_role;
grant execute on function public.get_available_days(date, int, uuid, uuid) to service_role;
grant execute on function public.create_booking(uuid, uuid, text, text, date, text) to service_role;

-- ---------- Dados iniciais (todos EDITÁVEIS no painel admin) ----------
insert into public.settings (key, value) values
  ('slot_interval_min', '30'), ('min_notice_min', '60'), ('max_days_ahead', '45')
on conflict (key) do nothing;

-- Horário PROVISÓRIO: ajuste em Admin > Horários.
insert into public.business_hours (weekday, is_open, open_time, close_time) values
  (0, false, '09:00', '13:00'), (1, true, '09:00', '19:00'), (2, true, '09:00', '19:00'),
  (3, true, '09:00', '19:00'),  (4, true, '09:00', '19:00'), (5, true, '09:00', '19:00'),
  (6, true, '08:00', '17:00')
on conflict (weekday) do nothing;

insert into public.professionals (name, sort_order)
select 'Equipe Ímpar', 0 where not exists (select 1 from public.professionals);

-- Preços PROVISÓRIOS (R$ 00,00): altere em Admin > Serviços.
insert into public.services (name, description, price_text, duration_min, icon, sort_order)
select * from (values
  ('Corte masculino',  'Estilo e precisão em cada detalhe.',               'R$ 00,00', 30, 'scissors', 1),
  ('Corte degradê (fade)', 'Transições limpas e acabamento milimétrico.',  'R$ 00,00', 40, 'layers',   2),
  ('Barba',            'Contorno, toalha quente e cuidado completo.',      'R$ 00,00', 30, 'flame',    3),
  ('Corte + barba',    'O pacote completo para sair alinhado.',            'R$ 00,00', 60, 'sparkles', 4),
  ('Acabamento',       'Pezinho, contornos e finalização.',                'R$ 00,00', 15, 'ruler',    5)
) as v(name, description, price_text, duration_min, icon, sort_order)
where not exists (select 1 from public.services);
