-- Birigas Barber — schema Supabase/Postgres. Rode no SQL Editor do seu projeto.
create extension if not exists btree_gist;
create extension if not exists pgcrypto;

create table public.services(
 id text primary key, name text not null, price_cents int not null check(price_cents>=0),
 duration_min int not null default 60 check(duration_min>0), active boolean not null default true);
insert into public.services(id,name,price_cents) values
 ('corte','Corte',3500),('barba','Barba',2500),('sobrancelha','Sobrancelha',1500),
 ('pezinho','Pezinho',1500),('pigmentacao','Pigmentação',3000),('corte-barba','Corte + Barba',6000),
 ('corte-barba-pigmentacao','Corte + Barba + Pigmentação',8500),('corte-sobrancelha','Corte + Sobrancelha',4500)
on conflict(id) do nothing;

create table public.clients(
 id uuid primary key default gen_random_uuid(), name text not null,
 phone text not null unique, -- normalizado: 55+DDD+numero
 created_at timestamptz not null default now(), updated_at timestamptz not null default now());

create table public.bookings(
 id uuid primary key default gen_random_uuid(),
 client_id uuid not null references public.clients(id),
 service_id text not null references public.services(id),
 starts_at timestamptz not null, ends_at timestamptz not null,
 period tstzrange generated always as (tstzrange(starts_at,ends_at,'[)')) stored,
 price_cents int not null, payment_method text not null check(payment_method in('pix','dinheiro','debito','credito')),
 payment_confirmed_at timestamptz, -- null = escolhido, ainda nao confirmado
 status text not null default 'confirmado'
   check(status in('pendente','confirmado','em_atendimento','concluido','cancelado','nao_compareceu')),
 source text not null default 'publico' check(source in('publico','admin','importado')),
 google_event_id text, token_hash text, notes text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check(ends_at>starts_at),
 -- ANTI-DUPLICIDADE transacional: dois ativos nunca se sobrepoem, mesmo simultaneos.
 exclude using gist(period with &&) where(status in('pendente','confirmado','em_atendimento')));

create table public.slot_holds(
 id uuid primary key default gen_random_uuid(), starts_at timestamptz not null, ends_at timestamptz not null,
 period tstzrange generated always as (tstzrange(starts_at,ends_at,'[)')) stored,
 expires_at timestamptz not null,
 exclude using gist(period with &&));
create table public.blocks(
 id uuid primary key default gen_random_uuid(), starts_at timestamptz not null, ends_at timestamptz not null,
 period tstzrange generated always as (tstzrange(starts_at,ends_at,'[)')) stored, reason text,
 exclude using gist(period with &&));
create table public.settings(key text primary key, value jsonb not null);
insert into public.settings values
 ('business_hours','{"0":null,"1":[480,1080],"2":[480,1200],"3":[480,1260],"4":[480,1260],"5":[420,1260],"6":[420,1020]}'),
 ('payment_methods','["pix","dinheiro","debito","credito"]'),('hold_minutes','10')
on conflict(key) do nothing;
create table public.audit_log(id bigint generated always as identity primary key,
 entity text not null, entity_id text, action text not null, payload jsonb, created_at timestamptz not null default now());

-- Reserva atomica: cliente por telefone + booking; a exclusion constraint decide a corrida.
create or replace function public.reserve_booking(
 p_name text,p_phone text,p_service_id text,p_starts_at timestamptz,
 p_payment_method text,p_token_hash text)
returns public.bookings language plpgsql security definer set search_path=public as $$
declare v_client public.clients; v_service public.services; v_booking public.bookings;
begin
 select * into v_service from services where id=p_service_id and active;
 if not found then raise exception 'servico invalido'; end if;
 insert into clients(name,phone) values(p_name,p_phone)
  on conflict(phone) do update set name=excluded.name,updated_at=now() returning * into v_client;
 -- hold/bloqueio vigente impede; booking ativo e barrado pela constraint abaixo.
 if exists(select 1 from blocks where period && tstzrange(p_starts_at,p_starts_at+make_interval(mins=>v_service.duration_min),'[)'))
 then raise exception 'horario bloqueado'; end if;
 if exists(select 1 from slot_holds where expires_at>now()
   and period && tstzrange(p_starts_at,p_starts_at+make_interval(mins=>v_service.duration_min),'[)'))
 then raise exception 'horario reservado temporariamente'; end if;
 insert into bookings(client_id,service_id,starts_at,ends_at,price_cents,payment_method,token_hash)
 values(v_client.id,v_service.id,p_starts_at,p_starts_at+make_interval(mins=>v_service.duration_min),
        v_service.price_cents,p_payment_method,p_token_hash) returning * into v_booking;
 insert into audit_log(entity,entity_id,action) values('booking',v_booking.id::text,'created');
 return v_booking;
exception when exclusion_violation then raise exception 'horario ocupado';
end $$;

create or replace function public.cancel_booking_by_token(p_id uuid,p_token_hash text)
returns boolean language plpgsql security definer set search_path=public as $$
declare n int; begin
 update bookings set status='cancelado',updated_at=now()
  where id=p_id and token_hash=p_token_hash and status in('pendente','confirmado');
 get diagnostics n=row_count;
 if n>0 then insert into audit_log(entity,entity_id,action) values('booking',p_id::text,'cancelled_by_client'); end if;
 return n>0; end $$;

-- RLS: publico le servicos; todo o resto so via funcoes/servidor (service role).
alter table public.services enable row level security;
alter table public.clients enable row level security;
alter table public.bookings enable row level security;
alter table public.slot_holds enable row level security;
alter table public.blocks enable row level security;
alter table public.settings enable row level security;
alter table public.audit_log enable row level security;
create policy "servicos publicos" on public.services for select using(active);
-- Admin autenticado (Supabase Auth) com papel no JWT: app_metadata.role='admin'
create policy "admin bookings" on public.bookings for all
 using((auth.jwt()->'app_metadata'->>'role')='admin') with check((auth.jwt()->'app_metadata'->>'role')='admin');
create policy "admin clients" on public.clients for all
 using((auth.jwt()->'app_metadata'->>'role')='admin') with check((auth.jwt()->'app_metadata'->>'role')='admin');
create policy "admin blocks" on public.blocks for all
 using((auth.jwt()->'app_metadata'->>'role')='admin') with check((auth.jwt()->'app_metadata'->>'role')='admin');
