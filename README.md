# Game Backlog

A static game tracker built with Supabase and hosted on GitHub Pages.

New to this? Read [GUIDE.md](GUIDE.md) for the full walkthrough and an explanation of the code.

## Setup

1. **Create a Supabase project** at supabase.com (the free tier is enough).
2. **Create the table:** open SQL Editor → New query, paste `schema.sql`, and run it.
3. **Add your keys:** go to Project Settings → API and copy the Project URL and the anon (publishable) key into the top of `supabase.js`. Never use the service_role / secret key.
4. **Push to GitHub:** create a repo, push all the files, then turn on Settings → Pages → Deploy from branch → `main` / root.
5. **Allow the redirect:** in Supabase, open Authentication → URL Configuration.
   - Set **Site URL** to `https://YOUR-USER.github.io/YOUR-REPO/`
   - Add the same URL under **Redirect URLs**. For local testing, also add `http://localhost:8000/`.
6. Open the site, enter your email, and click the magic link.

## How the code is organized

Start reading at `app.js`. It imports everything else.

| File | What it does |
|---|---|
| `index.html` | The page itself: login box, add/edit form, filters, game list |
| `style.css` | Colors and layout. Each status gets its own color |
| `app.js` | The main file. Connects buttons and forms to the other files |
| `auth.js` | Logging in with a magic link, and logging out |
| `games.js` | Reading and saving games in the database |
| `render.js` | Drawing the stats and the game list on the page |
| `supabase.js` | The database connection (project URL and public key) |
| `schema.sql` | Creates the `games` table and its security rules. Run it once in Supabase |
| `migrations/` | Later changes to the database. Run each one once, in order |

## Local testing

ES modules don't load from `file://`, so serve the folder:

```
python3 -m http.server 8000
```

## Ideas to extend it

- Add GitHub login: `sb.auth.signInWithOAuth({ provider: 'github' })`. You'll need to enable the provider under Authentication → Providers.
- Add cover art with Supabase Storage.
- Add a public "now playing" page using a `public` boolean column and an extra select policy.
- Add realtime sync across devices with `sb.channel(...).on('postgres_changes', ...)`.
