-- Mosslog v1 initial schema
-- Safe to run in Supabase SQL Editor or via Supabase CLI migrations.

create extension if not exists pgcrypto;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 40),
  created_at timestamptz not null default now()
);

create unique index if not exists categories_user_lower_name_idx
  on public.categories (user_id, lower(trim(name)));

create table if not exists public.reflections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  content text not null check (char_length(trim(content)) > 0),
  reflection_date date not null,
  created_at timestamptz not null default now()
);

create index if not exists reflections_user_date_idx
  on public.reflections (user_id, reflection_date desc, created_at desc);

alter table public.categories enable row level security;
alter table public.reflections enable row level security;

-- Categories policies: users can only manage their own categories
drop policy if exists "Users can view own categories" on public.categories;
create policy "Users can view own categories"
  on public.categories for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own categories" on public.categories;
create policy "Users can insert own categories"
  on public.categories for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own categories" on public.categories;
create policy "Users can update own categories"
  on public.categories for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own categories" on public.categories;
create policy "Users can delete own categories"
  on public.categories for delete
  using (auth.uid() = user_id);

-- Reflections policies: users can only manage their own reflections
drop policy if exists "Users can view own reflections" on public.reflections;
create policy "Users can view own reflections"
  on public.reflections for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own reflections" on public.reflections;
create policy "Users can insert own reflections"
  on public.reflections for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own reflections" on public.reflections;
create policy "Users can update own reflections"
  on public.reflections for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own reflections" on public.reflections;
create policy "Users can delete own reflections"
  on public.reflections for delete
  using (auth.uid() = user_id);
