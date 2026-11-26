-- Run in Supabase SQL Editor (safe to re-run: drops policies before recreate)

insert into storage.buckets (id, name, public)
values ('profile-images', 'profile-images', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Profile images read own" on storage.objects;
drop policy if exists "Profile images insert own" on storage.objects;
drop policy if exists "Profile images update own" on storage.objects;
drop policy if exists "Profile images delete own" on storage.objects;
drop policy if exists "Profile images public read" on storage.objects;

create policy "Profile images read own"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'profile-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Profile images insert own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'profile-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Profile images update own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'profile-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Profile images delete own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'profile-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Profile images public read"
  on storage.objects for select
  to public
  using (bucket_id = 'profile-images');
