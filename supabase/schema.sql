-- CampusOS Supabase schema (run in SQL Editor or via CLI migration)
-- Requires: Auth enabled, Storage bucket `profile-images` (see SETUP.md)

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text not null,
  phone text not null,
  profile_image_url text,
  father_name text not null default '',
  college_name text not null default '',
  university text not null default '',
  academic_year text,
  year_of_study text not null default '',
  semester text not null default '',
  branch text not null default '',
  section text not null default '',
  enrollment_number text,
  profile_complete boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_phone_unique unique (phone),
  constraint profiles_email_unique unique (email)
);

create index if not exists profiles_user_id_idx on public.profiles (user_id);
create index if not exists profiles_phone_idx on public.profiles (phone);

-- ---------------------------------------------------------------------------
-- Subjects (per student)
-- ---------------------------------------------------------------------------
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  subject_name text not null,
  subject_code text not null,
  semester text not null,
  created_at timestamptz not null default now(),
  constraint subjects_user_code_semester_unique unique (user_id, subject_code, semester)
);

create index if not exists subjects_user_id_idx on public.subjects (user_id);

-- ---------------------------------------------------------------------------
-- Updated_at trigger
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Phone availability check (registration; avoids exposing full profile rows)
-- ---------------------------------------------------------------------------
create or replace function public.is_phone_registered(p_phone text)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles where phone = p_phone
  );
$$;

revoke all on function public.is_phone_registered(text) from public;
grant execute on function public.is_phone_registered(text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Optional: auto-create profile row on signup (metadata from auth.users)
-- Client may also upsert profile after signUp; trigger keeps data in sync.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_phone text;
begin
  v_phone := coalesce(new.raw_user_meta_data->>'phone', '');
  if v_phone = '' then
    return new;
  end if;
  insert into public.profiles (user_id, full_name, email, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.email, ''),
    v_phone
  )
  on conflict (user_id) do update
  set
    full_name = excluded.full_name,
    email = excluded.email,
    phone = excluded.phone,
    updated_at = now();
  return new;
exception
  when unique_violation then
    raise exception 'PHONE_ALREADY_REGISTERED' using errcode = '23505';
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.subjects enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "subjects_select_own" on public.subjects;
create policy "subjects_select_own"
  on public.subjects for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "subjects_insert_own" on public.subjects;
create policy "subjects_insert_own"
  on public.subjects for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "subjects_update_own" on public.subjects;
create policy "subjects_update_own"
  on public.subjects for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "subjects_delete_own" on public.subjects;
create policy "subjects_delete_own"
  on public.subjects for delete
  to authenticated
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Storage policies (bucket: profile-images, private)
-- Run after creating the bucket in Dashboard:
-- ---------------------------------------------------------------------------
-- create policy "Profile images read own"
--   on storage.objects for select to authenticated
--   using (bucket_id = 'profile-images' and (storage.foldername(name))[1] = auth.uid()::text);
--
-- create policy "Profile images insert own"
--   on storage.objects for insert to authenticated
--   with check (bucket_id = 'profile-images' and (storage.foldername(name))[1] = auth.uid()::text);
--
-- create policy "Profile images update own"
--   on storage.objects for update to authenticated
--   using (bucket_id = 'profile-images' and (storage.foldername(name))[1] = auth.uid()::text);
--
-- create policy "Profile images delete own"
--   on storage.objects for delete to authenticated
--   using (bucket_id = 'profile-images' and (storage.foldername(name))[1] = auth.uid()::text);
