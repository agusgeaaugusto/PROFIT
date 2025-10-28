-- policies.sql — Políticas de acceso por propietario
-- Owner = auth.uid()

-- Perfiles
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles for select using ( id = auth.uid() );
drop policy if exists "profiles_insert" on public.profiles;
create policy "profiles_insert" on public.profiles for insert with check ( id = auth.uid() );
drop policy if exists "profiles_update" on public.profiles;
create policy "profiles_update" on public.profiles for update using ( id = auth.uid() );

-- Clients
drop policy if exists "clients_all" on public.clients;
create policy "clients_all" on public.clients
  for all using ( owner = auth.uid() ) with check ( owner = auth.uid() );

-- Services
drop policy if exists "services_all" on public.services;
create policy "services_all" on public.services
  for all using ( owner = auth.uid() ) with check ( owner = auth.uid() );

-- Appointments
drop policy if exists "appointments_all" on public.appointments;
create policy "appointments_all" on public.appointments
  for all using ( owner = auth.uid() ) with check ( owner = auth.uid() );
