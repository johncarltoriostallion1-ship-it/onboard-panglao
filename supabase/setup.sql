-- Onboard Panglao — admin panel setup
-- Run once in Supabase > SQL Editor. Safe to re-run.

-- 1) Who is an admin (only users listed here can edit the site)
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins for select to authenticated using (user_id = auth.uid());

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Every user that exists right now (the login you created) becomes an admin.
insert into public.admins (user_id) select id from auth.users on conflict do nothing;

-- 2) Site content: one row per section (rooms, packages, gallery, reels, reviews, contact, photos, ...)
create table if not exists public.content (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.content enable row level security;
drop policy if exists "content public read" on public.content;
drop policy if exists "content admin write" on public.content;
create policy "content public read" on public.content for select to anon, authenticated using (true);
create policy "content admin write" on public.content for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 3) Guest review submissions (from the website form) — admin approves before they show
create table if not exists public.review_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  location text check (char_length(location) <= 80),
  rating int not null default 5 check (rating between 1 and 5),
  text text not null check (char_length(text) between 1 and 2000),
  photo text,
  status text not null default 'pending' check (status in ('pending')),
  created_at timestamptz not null default now()
);
alter table public.review_submissions enable row level security;
drop policy if exists "guests submit" on public.review_submissions;
drop policy if exists "admin manage submissions" on public.review_submissions;
create policy "guests submit" on public.review_submissions for insert to anon, authenticated with check (status = 'pending');
create policy "admin manage submissions" on public.review_submissions for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 4) Media storage (photos + videos). Public can view; only admins upload/replace/delete.
insert into storage.buckets (id, name, public, file_size_limit)
values ('media', 'media', true, 52428800)
on conflict (id) do update set public = true, file_size_limit = 52428800;

drop policy if exists "media public read" on storage.objects;
drop policy if exists "media admin insert" on storage.objects;
drop policy if exists "media admin update" on storage.objects;
drop policy if exists "media admin delete" on storage.objects;
drop policy if exists "media guest review photo" on storage.objects;
create policy "media public read" on storage.objects for select to anon, authenticated using (bucket_id = 'media');
create policy "media admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
create policy "media admin update" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_admin());
create policy "media admin delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());
-- guests may attach one photo to a review, only inside review-uploads/
create policy "media guest review photo" on storage.objects for insert to anon
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = 'review-uploads');

select 'Setup complete. Admins: ' || count(*) as result from public.admins;

-- 5) Live updates: let open website pages hear admin saves instantly
do $$ begin
  alter publication supabase_realtime add table public.content;
exception when duplicate_object then null; end $$;
