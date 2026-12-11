-- Game Backlog: run this once in Supabase → SQL Editor → New query

create table if not exists public.games (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 200),
  platform    text not null default 'Other',
  status      text not null default 'backlog'
              check (status in ('backlog', 'playing', 'finished', 'dropped')),
  hours       numeric(6,1) not null default 0 check (hours >= 0),
  rating      smallint check (rating between 1 and 10),
  notes       text check (char_length(notes) <= 2000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists games_user_id_idx on public.games (user_id);

-- Keep updated_at fresh on every edit
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists games_touch on public.games;
create trigger games_touch
  before update on public.games
  for each row execute function public.touch_updated_at();

-- Row Level Security: each user sees and edits only their own games.
-- This is what makes it safe to put the anon key in a public GitHub Pages site.
alter table public.games enable row level security;

-- Table privileges for logged-in users (RLS below still limits them to their own rows).
-- Same as migrations/002_grant_authenticated.sql. anon gets nothing on purpose.
grant select, insert, update, delete on public.games to authenticated;

create policy "read own games"   on public.games for select
  to authenticated using ((select auth.uid()) = user_id);

create policy "insert own games" on public.games for insert
  to authenticated with check ((select auth.uid()) = user_id);

create policy "update own games" on public.games for update
  to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "delete own games" on public.games for delete
  to authenticated using ((select auth.uid()) = user_id);
