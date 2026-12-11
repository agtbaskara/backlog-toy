// supabase.js
// Connects our website to the database (Supabase).
// Every other file imports `supabase` from here.

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// The address of our Supabase project and its public key.
// This key is safe to put on the internet: the rules in schema.sql
// (called "Row Level Security") make sure each person can only see their own games.
// NEVER put the "service_role" or "secret" key here. That one can read everything.
const SUPABASE_URL = 'https://ghshxhycczhytbynemdx.supabase.co';
const SUPABASE_KEY = 'sb_publishable_XBzqfafURcdyWtp0SLf83w_NWfoF4Xv';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// The four statuses a game can have. This must match the list in schema.sql.
export const STATUSES = ['backlog', 'playing', 'finished', 'dropped'];
