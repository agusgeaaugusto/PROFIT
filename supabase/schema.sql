-- schema.sql — Tablas base y vista
-- Requiere: habilitar extensión pgcrypto para gen_random_uuid()
create extension if not exists pgcrypto;

-- Perfiles (uno por usuario de auth)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text default 'owner',
  created_at timestamptz default now()
);

-- Clientes
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  notes text,
  created_at timestamptz default now()
);

-- Servicios
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users(id) on delete cascade,
  name text not null,
  price numeric(12,2) default 0,
  duration int default 0,
  active boolean default true,
  created_at timestamptz default now()
);

-- Citas
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete cascade,
  date timestamptz not null,
  status text default 'scheduled',
  created_at timestamptz default now()
);

-- Vista amigable para citas (join de nombres)
create or replace view public.appointments_view as
select a.id, a.date, a.status,
       c.name as client_name, s.name as service_name,
       a.owner, a.created_at
from public.appointments a
join public.clients c on c.id = a.client_id
join public.services s on s.id = a.service_id;

-- Habilitar RLS
alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.services enable row level security;
alter table public.appointments enable row level security;
