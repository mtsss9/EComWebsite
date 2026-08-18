-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- Creates a `profiles` table for per-user app data (display name, preferred niche).
-- Does NOT store passwords or login timestamps -- Supabase's built-in auth.users already
-- handles those securely; duplicating them here would be a security downgrade, not a feature.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  preferred_niche text check (preferred_niche in ('mobile-cases', 'fashion', 'beauty')),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

-- Auto-creates a profiles row the moment a new auth user is created, using the display_name
-- passed at signup. Runs as `security definer` so it can bypass RLS for this one insert --
-- necessary because the new user isn't "logged in" yet at the instant this trigger fires.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data->>'display_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
