# Supabase Schema

Alle produktiven Daten müssen user-bezogen sein. Row Level Security ist Pflicht.

## SQL

```sql
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  make text not null,
  model text not null,
  generation text,
  body_style text,
  year integer not null,
  color text not null,
  fuel_type text not null,
  horsepower integer not null,
  current_odometer_km integer not null default 0,
  initial_odometer_km integer not null default 0,
  license_plate text not null,
  last_inspection_date date not null,
  purchase_date date,
  purchase_price numeric(12,2),
  vin text,
  insurance_provider text,
  notes text,
  image_url text,
  image_status text check (image_status in ('found', 'generated', 'fallback')),
  image_prompt text,
  image_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  category text not null,
  amount numeric(12,2) not null check (amount > 0),
  date date not null,
  odometer_km integer,
  vendor text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  type text not null,
  title text not null,
  due_date date not null,
  due_odometer_km integer,
  completed_at date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  type text not null,
  title text not null,
  file_name text,
  file_size integer,
  mime_type text,
  uploaded_at timestamptz not null default now(),
  expires_at date,
  notes text
);
```

## RLS

```sql
alter table public.profiles enable row level security;
alter table public.vehicles enable row level security;
alter table public.expenses enable row level security;
alter table public.reminders enable row level security;
alter table public.documents enable row level security;

create policy "profiles own rows" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "vehicles own rows" on public.vehicles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "expenses own rows" on public.expenses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "reminders own rows" on public.reminders
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "documents own rows" on public.documents
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

