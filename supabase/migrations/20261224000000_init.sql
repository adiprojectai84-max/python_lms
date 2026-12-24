-- Skema LMS "Belajar Python for Data Science".
-- Jalankan sekali di Supabase: Dashboard > SQL Editor > tempel seluruh isi berkas ini > Run.

-- Profil ------------------------------------------------------------------

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null default '' check (char_length(full_name) <= 80),
  role        text not null default 'student' check (role in ('student', 'admin')),
  created_at  timestamptz not null default now()
);

-- Progres belajar -----------------------------------------------------------

create table public.lesson_progress (
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  lesson_id     text not null check (char_length(lesson_id) <= 120),
  completed_at  timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

-- Satu baris per kuis: nilai terbaik dan jumlah percobaan.
create table public.quiz_results (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  module_id   text not null check (char_length(module_id) <= 120),
  score       integer not null check (score >= 0),
  total       integer not null check (total > 0),
  attempts    integer not null default 1 check (attempts > 0),
  updated_at  timestamptz not null default now(),
  primary key (user_id, module_id),
  check (score <= total)
);

-- Log akses -----------------------------------------------------------------

create table public.access_logs (
  id               bigint generated always as identity primary key,
  user_id          uuid references auth.users (id) on delete set null,
  email            text not null,
  action           text not null default 'LOGIN',
  accessed_at      timestamptz not null default now(),
  -- Waktu yang sama dalam WIB, supaya mudah dibaca dan difilter per tanggal.
  accessed_at_wib  timestamp generated always as (accessed_at at time zone 'Asia/Jakarta') stored
);

create index access_logs_wib_idx on public.access_logs (accessed_at_wib desc);

-- Trigger: dijalankan oleh database, jadi tidak bisa dilewati dari browser -------

create schema if not exists private;

-- Setiap akun baru otomatis punya profil.
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 80));
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.handle_new_user();

-- Supabase Auth memperbarui last_sign_in_at setiap kali seseorang berhasil login.
create function private.handle_login() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.access_logs (user_id, email, action, accessed_at)
  values (new.id, coalesce(new.email, ''), 'LOGIN', new.last_sign_in_at);
  return new;
end;
$$;

create trigger on_auth_user_login
after update of last_sign_in_at on auth.users
for each row
when (new.last_sign_in_at is not null and new.last_sign_in_at is distinct from old.last_sign_in_at)
execute function private.handle_login();

-- Hak akses -----------------------------------------------------------------

create function private.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke all on all functions in schema private from public;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

alter table public.profiles        enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.quiz_results    enable row level security;
alter table public.access_logs     enable row level security;

revoke all on public.profiles, public.lesson_progress, public.quiz_results, public.access_logs from anon, authenticated;

-- Profil: pengguna hanya boleh mengubah namanya sendiri. Kolom role tidak bisa diubah lewat API.
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;
create policy "Baca profil sendiri" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "Ubah profil sendiri" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

grant select, insert, delete on public.lesson_progress to authenticated;
create policy "Kelola progres sendiri" on public.lesson_progress
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

grant select, insert, update on public.quiz_results to authenticated;
create policy "Kelola nilai kuis sendiri" on public.quiz_results
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Log akses: hanya bisa dibaca admin, dan tidak bisa ditulis atau dihapus lewat API.
grant select on public.access_logs to authenticated;
create policy "Admin membaca log akses" on public.access_logs
  for select to authenticated using ((select private.is_admin()));
