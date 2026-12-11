// games.js
// Everything that reads or changes games in the database.
// None of these functions touch the web page. That's render.js's job.
//
// About `await`: asking the database takes a moment, because it's on the internet.
// `await` means "wait here until the answer comes back".
// Every answer has `data` (what we asked for) and `error` (filled in if something went wrong).
// If there's an error, we `throw` it so app.js can show it to the user.

import { supabase } from './supabase.js';

// Get the games to show in the list.
//   status:     'playing', 'finished', ...  or '' for all statuses
//   platform:   'PC', 'PS5', ...            or '' for all platforms
//   sortColumn: which column to sort by, e.g. 'title' or 'hours'
//   ascending:  true for A→Z / low→high, false for Z→A / high→low
export async function getGames(status, platform, sortColumn, ascending) {
  let query = supabase.from('games').select('*');

  if (status !== '') {
    query = query.eq('status', status); // .eq means "equals"
  }
  if (platform !== '') {
    query = query.eq('platform', platform);
  }
  // nullsFirst: false puts games with no rating at the bottom
  query = query.order(sortColumn, { ascending: ascending, nullsFirst: false });

  const result = await query;
  if (result.error) throw result.error;
  return result.data;
}

// Count how many of your games have each status (ignores the filters).
// Returns something like { backlog: 4, playing: 1, finished: 7, dropped: 0 }
export async function countGamesByStatus() {
  const result = await supabase.from('games').select('status');
  if (result.error) throw result.error;

  const counts = { backlog: 0, playing: 0, finished: 0, dropped: 0 };
  for (const game of result.data) {
    counts[game.status] = counts[game.status] + 1;
  }
  return counts;
}

// Add a new game. We don't send user_id: the database fills it in
// with the logged-in user automatically (see schema.sql).
export async function addGame(game) {
  const result = await supabase.from('games').insert(game);
  if (result.error) throw result.error;
}

// Change some fields of one game, e.g. updateGame(5, { status: 'finished' })
export async function updateGame(id, changes) {
  const result = await supabase.from('games').update(changes).eq('id', id);
  if (result.error) throw result.error;
}

export async function deleteGame(id) {
  const result = await supabase.from('games').delete().eq('id', id);
  if (result.error) throw result.error;
}
