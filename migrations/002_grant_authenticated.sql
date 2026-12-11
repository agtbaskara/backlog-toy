-- Game Backlog: run once in Supabase → SQL Editor → New query
-- This project doesn't give table privileges to the API roles automatically.
-- Logged-in users get access to the table; RLS still limits each one to their own rows.
-- anon gets nothing on purpose.

grant select, insert, update, delete on public.games to authenticated;
