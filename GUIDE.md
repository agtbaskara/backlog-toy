# Game Backlog: setup and code guide

This guide shows you how to build and publish a game backlog website, starting from a brand-new Supabase account. Then it explains how the code works. You only need basic programming knowledge: variables, `if`, loops and functions.

## Contents

1. [What you'll build](#what-youll-build)
2. [Step 1: Create a Supabase project](#step-1-create-a-supabase-project)
3. [Step 2: Create the database table](#step-2-create-the-database-table)
4. [Step 3: Add your keys and run the site locally](#step-3-add-your-keys-and-run-the-site-locally)
5. [Step 4: Save your code with Git and put it on GitHub](#step-4-save-your-code-with-git-and-put-it-on-github)
6. [Step 5: Put the site online with GitHub Pages](#step-5-put-the-site-online-with-github-pages)
7. [How the code works](#how-the-code-works)
8. [Troubleshooting](#troubleshooting)
9. [Ideas to try next](#ideas-to-try-next)

---

## What you'll build

You'll build a website where you log in with your email and keep a list of games: what you want to play, what you're playing, what you finished and what you gave up on. It costs nothing to run and needs no server of your own.

It uses three pieces:

| Piece | What it is | Its job in this project |
| --- | --- | --- |
| HTML, CSS, JavaScript | The three languages every web browser understands | The page you see and click on |
| Supabase | A free online database with logins built in | Stores the games and handles logging in |
| GitHub Pages | Free website hosting from GitHub | Puts your page on the internet |

**Before you start, you need:**

- A GitHub account (free, at github.com)
- Git installed on your computer (git-scm.com)
- Python 3 installed (python.org). We only use it to run a tiny test server
- A code editor, for example VS Code
- The project files: `index.html`, `style.css`, `app.js`, `auth.js`, `games.js`, `render.js`, `supabase.js`, `schema.sql`, and the `migrations` folder

---

## Step 1: Create a Supabase project

Supabase gives you a database and a login system. The free plan is enough for this project.

1. Go to supabase.com and click **Start your project**. Sign up with your GitHub account, so you have one less password to remember.
2. Click **New project** and fill in:
   - **Name:** anything, for example `game-backlog`
   - **Database password:** click Generate and save it somewhere safe. You won't need it for this project, but you can't see it again later.
   - **Region:** the one closest to you, so the site feels fast
3. Click **Create new project** and wait a minute or two while Supabase sets it up.
4. Open **Project Settings** and find the API settings. Copy two values into a note:
   - **Project URL**, which looks like `https://abcdefghijk.supabase.co`
   - **Publishable key**, which starts with `sb_publishable_` (older projects call it the **anon** key)

> **Two keys, two very different jobs.** The publishable key is meant to be public, and it goes into your website. The **secret** key (also called `service_role`) can read and delete everything in your database. Never put the secret key in your code or on GitHub.

---

## Step 2: Create the database table

A database table is like a spreadsheet: each **row** is one game and each **column** is one fact about it. The file `schema.sql` creates the table for you.

1. In Supabase, open **SQL Editor** in the left menu and click **New query**.
2. Open `schema.sql` in your code editor, copy everything, and paste it into the query box.
3. Click **Run**. You should see "Success. No rows returned".
4. Check it worked: open **Table Editor**. You should see a table called `games`.

Run `schema.sql` only once. If you run it a second time you get an error saying a policy "already exists". That's harmless: it means the table is already there.

The table has these columns:

| Column | Holds | Example |
| --- | --- | --- |
| `id` | A number the database gives each game | `7` |
| `user_id` | Who owns the game, filled in automatically | (a long code) |
| `title` | The game's name, 1 to 200 characters | `Hollow Knight` |
| `platform` | Where you play it | `PC` |
| `status` | `backlog`, `playing`, `finished` or `dropped` | `playing` |
| `hours` | Hours played | `12.5` |
| `rating` | Your score from 1 to 10, or empty | `9` |
| `notes` | Anything you want to remember | `Stuck on the last boss` |
| `created_at`, `updated_at` | When it was added and last changed, filled in automatically | `2026-12-12 10:30` |

### How your games stay private

Your website is public and so is the publishable key, so anyone could try to read the database. Two things in `schema.sql` stop them:

- **Row Level Security (RLS)** is a set of rules the database checks on every request. Ours say: a logged-in user may only read, add, change or delete rows where `user_id` is their own id.
- **Grants** decide which kinds of visitor may use the table at all. Only logged-in users get access. Visitors who aren't logged in get nothing.

This means the security lives in the database, not in your JavaScript. Even if someone changed the website's code in their own browser, the database would still refuse to show them your games.

> **The `migrations` folder** holds database changes made after `schema.sql` was first written. A fresh setup doesn't need them, because `schema.sql` already includes them. If your table was created with an older `schema.sql`, run each migration once, in number order.

---

## Step 3: Add your keys and run the site locally

First, tell the website which Supabase project to use.

1. Put all the project files in one folder, for example `backlog-toy`.
2. Open `supabase.js` and replace the two values near the top with the ones you copied in Step 1:

```js
const SUPABASE_URL = 'https://abcdefghijk.supabase.co';
const SUPABASE_KEY = 'sb_publishable_...';
```

Next, allow logins from your own computer. In Supabase, open **Authentication → URL Configuration** and add `http://localhost:8000/` under **Redirect URLs**. Without this, the login email will send you to the wrong place.

Now start a small web server. Open a terminal in the project folder and run:

```bash
python -m http.server 8000
```

On a Mac, or if `python` isn't found, type `python3` instead. Open http://localhost:8000/ in your browser.

**Why not just double-click `index.html`?** Our JavaScript files use `import` to load each other. For safety, browsers block that for files opened straight from your disk, so the page needs a server, even a tiny one.

**Test it:** type your email, click **Send link**, open the email and click the link. You should land back on the page, logged in. Add a game to check that saving works. Press Ctrl+C in the terminal to stop the server.

---

## Step 4: Save your code with Git and put it on GitHub

**Git** keeps a history of your code: each save point is called a **commit**, and you can always go back to one. **GitHub** is a website that stores a copy of that history online.

**Tell Git who you are** (only needed once per computer):

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

**Make the first commit.** In a terminal, inside the project folder:

```bash
git init -b main
git add -A
git commit -m "Game backlog: first version"
```

- `git init -b main` turns the folder into a Git repository (a "repo") with a main branch called `main`.
- `git add -A` picks every file to go into the next commit.
- `git commit -m "..."` saves the commit with a short message saying what changed.

**Create the repo on GitHub.**

1. On github.com, click **+** (top right) → **New repository**.
2. Name it, for example `backlog-toy`, and choose **Public**. Free GitHub Pages needs a public repo.
3. Don't tick "Add a README". Your folder already has files, and an extra commit on GitHub would clash with yours.
4. Click **Create repository**.

**Push your code.** Replace `YOUR-USER` with your GitHub username:

```bash
git remote add origin https://github.com/YOUR-USER/backlog-toy.git
git push -u origin main
```

- `git remote add origin ...` tells Git where your GitHub repo is. `origin` is just the usual nickname for it.
- `git push` uploads your commits. The first time, a browser window asks you to log in to GitHub.

**Later changes** always follow the same three steps:

```bash
git add -A
git commit -m "Describe what you changed"
git push
```

---

## Step 5: Put the site online with GitHub Pages

GitHub Pages takes the files in your repo and serves them as a website. It only serves files: it can't run Python or any other server code. That's why our site is plain HTML, CSS and JavaScript, and Supabase does the server work.

**Turn on Pages.**

1. In your repo on GitHub, open **Settings → Pages**.
2. Under **Build and deployment**, set Source to **Deploy from a branch**.
3. Pick branch `main` and folder `/ (root)`, then click **Save**.
4. Wait a minute or two and refresh. The page shows your address, which looks like `https://YOUR-USER.github.io/backlog-toy/`.

Every `git push` updates the site automatically, usually within a minute.

**Allow logins from the new address.** The login email contains a link back to your site, and Supabase only sends people to addresses on its allowed list. In Supabase, open **Authentication → URL Configuration**:

- **Site URL:** `https://YOUR-USER.github.io/backlog-toy/`
- **Redirect URLs:** add the same address. Keep `http://localhost:8000/` there too, for testing on your computer.

**Test the live site:**

- [ ] The page loads at your `github.io` address
- [ ] The login email arrives and its link logs you in
- [ ] You can add a game
- [ ] You can edit it
- [ ] Changing its status changes the card's color
- [ ] Filters and sorting work
- [ ] You can delete it
- [ ] Logged in as a different email, you can't see the first person's games

---

## How the code works

### The files

Each JavaScript file has one job. Start reading at `app.js`: it imports the others.

| File | Job |
| --- | --- |
| `index.html` | The page: login box, add/edit form, filters, game list. It loads `app.js` |
| `style.css` | Colors and layout. Each status gets its own color |
| `app.js` | The main file. Connects buttons and forms to the other files |
| `auth.js` | Logging in with a magic link, and logging out |
| `games.js` | Reading and saving games in the database. Never touches the page |
| `render.js` | Drawing the stats and the game list. Never talks to the database |
| `supabase.js` | The database connection: project URL and publishable key |
| `schema.sql` | Creates the table and its security rules (runs in Supabase, not in the browser) |

```mermaid
flowchart LR
    html[index.html] --> app[app.js]
    app --> auth[auth.js]
    app --> games[games.js]
    app --> render[render.js]
    auth --> sb[supabase.js]
    games --> sb
    render -. list of statuses .-> sb
    sb <--> db[(Supabase database)]
```

Why split the code like this? When something is wrong with how the list *looks*, you only open `render.js`. When saving fails, you only open `games.js`. Each file is short enough to read in a few minutes.

### What happens when you use the site

1. **The page loads.** `index.html` shows the login box and the app, both hidden. It loads `app.js`.
2. **`app.js` checks whether you're logged in.** It calls `whenLoginChanges(...)` from `auth.js`. Supabase answers once right away, and again every time you log in or out.
3. **You log in.** You type your email and `sendLoginLink(email)` asks Supabase to email you a link. Clicking the link brings you back to the page with a login session, so `whenLoginChanges` fires with your user.
4. **The app appears.** `app.js` hides the login box, shows the app, and calls `refreshList()`.
5. **`refreshList()` loads and draws your games.** It reads the filter and sort menus, asks `games.js` for the matching games, and hands them to `render.js` to draw.
6. **You change something** (add, edit, change status, delete). `app.js` calls the matching function in `games.js`, then `refreshList()` again so the page shows the latest data.

### `supabase.js`: the connection

```js
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
export const STATUSES = ['backlog', 'playing', 'finished', 'dropped'];
```

`createClient` comes from the Supabase library, which we load straight from the internet (a CDN), so there's nothing to install. `export` makes a value usable in other files, which bring it in with `import`.

### `auth.js`: logging in

We use a **magic link** instead of a password: Supabase emails you a link, and clicking it proves you own that email.

```js
export async function sendLoginLink(email) {
  const result = await supabase.auth.signInWithOtp({
    email: email,
    options: { emailRedirectTo: location.origin + location.pathname },
  });
  if (result.error) throw result.error;
}
```

- `async` and `await`: talking to the database takes a moment, because it's on the internet. `await` means "wait here until the answer comes back". You can only use `await` inside a function marked `async`.
- `emailRedirectTo` is where the link in the email sends you: this same page. That's why the address must be in Supabase's Redirect URLs list.
- `throw` reports an error to whoever called the function. In `app.js`, a `try/catch` catches it and shows the message.

### `games.js`: talking to the database

Every function here follows the same pattern: build a request, `await` the answer, `throw` if there's an error.

```js
export async function getGames(status, platform, sortColumn, ascending) {
  let query = supabase.from('games').select('*');

  if (status !== '') {
    query = query.eq('status', status);
  }
  if (platform !== '') {
    query = query.eq('platform', platform);
  }
  query = query.order(sortColumn, { ascending: ascending, nullsFirst: false });

  const result = await query;
  if (result.error) throw result.error;
  return result.data;
}
```

Read it like a sentence: *from* the `games` table, *select* every column, keep rows where status *equals* the chosen one, *order* them by the chosen column. Nothing is sent until the `await`.

Notice what's missing: there's no "only this user's games" anywhere. The database adds that rule itself (RLS, from Step 2), so even a bug here can't show someone else's games.

The other functions are shorter:

| Function | What it asks the database |
| --- | --- |
| `countGamesByStatus()` | Get the status of every game, then count each kind with a loop |
| `addGame(game)` | Insert one new row. `user_id` is filled in by the database |
| `updateGame(id, changes)` | Change some columns of the row with this `id` |
| `deleteGame(id)` | Delete the row with this `id` |

### `render.js`: drawing the page

Instead of writing HTML text, we build elements with JavaScript:

```js
function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}
```

`makeElement('div', 'title', 'Zelda')` gives you `<div class="title">Zelda</div>`.

> **Safety rule: `textContent`, never `innerHTML`.** `innerHTML` treats text as HTML code. If someone named a game `<img src=x onerror="...">`, `innerHTML` would run that code. `textContent` always shows text as plain text, so a game title can never turn into code.

`showGameList(games, actions)` clears the list and adds one card per game. Each card gets `data-status="playing"` (or another status), and `style.css` uses that to pick the card's color:

```css
.game[data-status="playing"] { border-left-color: var(--playing); }
```

`actions` is an object holding three functions from `app.js`: `onEdit`, `onStatusChange` and `onDelete`. When you click a button on a card, `render.js` calls the matching one. This keeps `render.js` from needing to know anything about the database.

### `app.js`: tying it together

`app.js` has four numbered sections:

1. **Logging in and out:** handles the login form and the logout button, and shows or hides parts of the page with `.hidden = true/false`.
2. **Showing the list:** `refreshList()`, plus listeners so changing a filter or the sort menu reloads the list.
3. **The add/edit form:** one form does both. A hidden field, `game-id`, decides which:

   ```js
   const id = byId('game-id').value;
   if (id === '') {
     await addGame(game);       // empty: we're adding a new game
   } else {
     await updateGame(id, game); // has an id: we're editing that game
   }
   ```

   Clicking **Edit** on a card runs `startEditing(game)`, which fills the form and puts the game's id in the hidden field. **Cancel** or a successful save runs `resetForm()`, which empties it again.
4. **Buttons on each game:** `changeStatus` and `removeGame`. `removeGame` asks first with `confirm(...)`, a built-in OK/Cancel popup.

Two patterns appear all over this file:

- `addEventListener('submit', ...)` or `('click', ...)` means "when this happens, run this function".
- `event.preventDefault()` stops a form's default behavior, which is to reload the page.

---

## Troubleshooting

| What you see | Likely cause | Fix |
| --- | --- | --- |
| Blank page, and the browser console (F12) shows a "CORS" or module error | You opened `index.html` by double-clicking it | Run `python -m http.server 8000` and open http://localhost:8000/ |
| The login link opens the wrong page, or an error page | The address isn't in Supabase's Redirect URLs | Add it under Authentication → URL Configuration, with the slash at the end |
| No login email arrives | Spam folder, or the free plan's email limit (a few emails per hour) | Check spam, or wait an hour and try again |
| "Could not find the table 'public.games'" | `schema.sql` hasn't been run | Run it in the SQL Editor (Step 2) |
| "permission denied for table games" | Logged-in users don't have access to the table | Run `migrations/002_grant_authenticated.sql` in the SQL Editor |
| "new row violates row-level security policy" | You aren't logged in, or `user_id` was set by hand | Log in again; don't send `user_id` from the code |
| The site on github.io still shows old code | Pages takes a minute to update, or your browser cached the old files | Wait a minute, then reload with Ctrl+Shift+R |
| GitHub Pages shows 404 | Pages isn't on yet, or the repo is private | Check Settings → Pages, and make the repo public |

To see the real error message, open the browser's developer tools (F12 or right-click → Inspect) and look at the **Console** tab.

---

## Ideas to try next

- **Add a platform:** add an `<option>` to both platform menus in `index.html` (in the form and in the filters), and keep the two lists the same.
- **Log in with GitHub:** turn on the GitHub provider in Supabase under Authentication → Providers, then call `supabase.auth.signInWithOAuth({ provider: 'github' })`.
- **Cover art:** store images in Supabase Storage. A new bucket needs its own access rules, like the table's.
- **A public "now playing" page:** add an `is_public` column and an RLS policy that lets logged-out visitors read only those rows.
- **Live sync:** with Supabase Realtime, a change on your phone shows up on your laptop without reloading.

Any new table needs RLS turned on and its own policies before the website uses it. Put the SQL in a new file in `migrations/`, such as `003_add_is_public.sql`, and run it in the SQL Editor.
