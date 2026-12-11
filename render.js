// render.js
// Draws things on the web page: the stats boxes and the list of games.
//
// Safety rule: we only ever put text on the page with `textContent`.
// Never use `innerHTML` with something a user typed. If someone named a game
// "<script>...</script>", innerHTML would run it as code. textContent just shows it as text.

import { STATUSES } from './supabase.js';

// Make a new HTML element, for example makeElement('div', 'title', 'Zelda')
// gives you <div class="title">Zelda</div>
function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

// 'playing' → 'Playing'
function capitalize(word) {
  return word[0].toUpperCase() + word.slice(1);
}

// Show the boxes at the top: how many games are in each status.
export function showStats(counts) {
  const stats = document.getElementById('stats');
  stats.replaceChildren(); // clear the old boxes

  for (const status of STATUSES) {
    const box = makeElement('div', 'stat');
    box.append(makeElement('b', '', String(counts[status])));
    box.append(makeElement('span', '', status));
    stats.append(box);
  }
}

// Show the list of games.
// `actions` holds the functions to run when a button is clicked:
//   actions.onEdit(game)
//   actions.onStatusChange(game, newStatus)
//   actions.onDelete(game)
export function showGameList(games, actions) {
  const list = document.getElementById('game-list');
  list.replaceChildren(); // clear the old list

  for (const game of games) {
    list.append(makeGameCard(game, actions));
  }

  // Show "No games here yet." only when the list is empty
  document.getElementById('empty-msg').hidden = games.length > 0;
}

// Build the card for one game.
function makeGameCard(game, actions) {
  const card = makeElement('li', 'game');
  card.dataset.status = game.status; // style.css uses this to color the card

  const title = makeElement('div', 'title', game.title);

  // The small grey line, e.g. "PC · 12h · ★ 8/10"
  let details = game.platform + ' · ' + game.hours + 'h';
  if (game.rating) {
    details = details + ' · ★ ' + game.rating + '/10';
  }
  const meta = makeElement('div', 'meta', details);

  // Dropdown to change the status right from the list
  const statusMenu = makeElement('select', 'small');
  for (const status of STATUSES) {
    const option = new Option(capitalize(status), status);
    option.selected = status === game.status;
    statusMenu.add(option);
  }
  statusMenu.addEventListener('change', function () {
    actions.onStatusChange(game, statusMenu.value);
  });

  const editButton = makeElement('button', 'ghost small', 'Edit');
  editButton.addEventListener('click', function () {
    actions.onEdit(game);
  });

  const deleteButton = makeElement('button', 'ghost small', '✕');
  deleteButton.title = 'Delete';
  deleteButton.addEventListener('click', function () {
    actions.onDelete(game);
  });

  const buttons = makeElement('div', 'actions');
  buttons.append(statusMenu, editButton, deleteButton);

  card.append(title, buttons, meta);

  if (game.notes) {
    card.append(makeElement('div', 'notes', game.notes));
  }
  return card;
}
