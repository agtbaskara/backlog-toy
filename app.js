// app.js
// The "main" file. It connects the buttons and forms on the page to the other files:
//   auth.js    → logging in and out
//   games.js   → reading and saving games in the database
//   render.js  → drawing the games on the page
// Read this file first, then follow the imports.

import { sendLoginLink, logOut, whenLoginChanges } from './auth.js';
import { getGames, countGamesByStatus, addGame, updateGame, deleteGame } from './games.js';
import { showGameList, showStats } from './render.js';

// Shortcut: find an element on the page by its id="..."
function byId(id) {
  return document.getElementById(id);
}

// ===== 1. Logging in and out =====

byId('login-form').addEventListener('submit', async function (event) {
  event.preventDefault(); // stop the browser from reloading the page
  const email = byId('login-email').value.trim();
  byId('login-msg').textContent = 'Sending…';

  // try/catch: try the code in `try`. If it throws an error, run `catch` instead.
  try {
    await sendLoginLink(email);
    byId('login-msg').textContent = 'Check your inbox for the login link.';
  } catch (error) {
    byId('login-msg').textContent = 'Error: ' + error.message;
  }
});

byId('logout-btn').addEventListener('click', logOut);

// Show the login screen or the app, depending on whether someone is logged in.
whenLoginChanges(function (user) {
  const loggedIn = user !== null;

  byId('auth-view').hidden = loggedIn;  // login screen: hide it when logged in
  byId('app-view').hidden = !loggedIn;  // the app: show it when logged in
  byId('user-bar').hidden = !loggedIn;

  if (loggedIn) {
    byId('user-email').textContent = user.email;
    refreshList();
  }
});

// ===== 2. Showing the list =====

// Load the games from the database and draw them. We call this after every change.
async function refreshList() {
  // The sort menu values look like "title:asc". Split it into "title" and "asc".
  const sortParts = byId('sort').value.split(':');
  const sortColumn = sortParts[0];
  const ascending = sortParts[1] === 'asc';

  try {
    const games = await getGames(
      byId('filter-status').value,
      byId('filter-platform').value,
      sortColumn,
      ascending
    );
    showGameList(games, {
      onEdit: startEditing,
      onStatusChange: changeStatus,
      onDelete: removeGame,
    });

    const counts = await countGamesByStatus();
    showStats(counts);
  } catch (error) {
    alert(error.message);
  }
}

// When a filter or the sort menu changes, reload the list.
byId('filter-status').addEventListener('change', refreshList);
byId('filter-platform').addEventListener('change', refreshList);
byId('sort').addEventListener('change', refreshList);

// ===== 3. The add / edit form =====
// The same form is used for adding AND editing.
// The hidden field "game-id" is empty when adding, and holds the game's id when editing.

byId('game-form').addEventListener('submit', async function (event) {
  event.preventDefault();

  const game = {
    title: byId('f-title').value.trim(),
    platform: byId('f-platform').value,
    status: byId('f-status').value,
    hours: Number(byId('f-hours').value) || 0,          // empty box → 0 hours
    rating: Number(byId('f-rating').value) || null,     // empty box → no rating
    notes: byId('f-notes').value.trim() || null,        // empty box → no notes
  };
  const id = byId('game-id').value;

  try {
    if (id === '') {
      await addGame(game);
    } else {
      await updateGame(id, game);
    }
    resetForm();
    refreshList();
  } catch (error) {
    alert(error.message);
  }
});

byId('cancel-btn').addEventListener('click', resetForm);

// Empty the form and go back to "add" mode.
function resetForm() {
  byId('game-form').reset();
  byId('game-id').value = '';
  byId('save-btn').textContent = 'Add game';
  byId('cancel-btn').hidden = true;
}

// Fill the form with a game so you can change it ("edit" mode).
function startEditing(game) {
  byId('game-id').value = game.id;
  byId('f-title').value = game.title;
  byId('f-platform').value = game.platform;
  byId('f-status').value = game.status;
  byId('f-hours').value = game.hours || '';
  byId('f-rating').value = game.rating || '';
  byId('f-notes').value = game.notes || '';

  byId('save-btn').textContent = 'Save changes';
  byId('cancel-btn').hidden = false;
  byId('game-form').scrollIntoView({ behavior: 'smooth' });
  byId('f-title').focus();
}

// ===== 4. Buttons on each game =====

async function changeStatus(game, newStatus) {
  try {
    await updateGame(game.id, { status: newStatus });
    refreshList();
  } catch (error) {
    alert(error.message);
  }
}

async function removeGame(game) {
  // confirm() shows an OK / Cancel popup. Stop if they click Cancel.
  if (!confirm('Delete "' + game.title + '"?')) return;

  try {
    await deleteGame(game.id);
    refreshList();
  } catch (error) {
    alert(error.message);
  }
}
