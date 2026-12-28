# Local end-to-end test

Runs the site against a throwaway Postgres on your own machine (PGlite, no
Docker), with every migration in the checkout applied and three test people.
It never touches the live database or Google sign-in: `setup.mjs` and
`token.mjs` refuse any database that isn't on this machine.

## Run it

Install the site's own packages first (`npm install` at the repo root).

1. `scripts/local-e2e/start-db.sh`: the database, on 127.0.0.1:54329. Leave it running.
2. `scripts/local-e2e/setup.sh`: `db/schema.sql`, then every migration, then the seed.
   Add `--reset` to start again from empty.
3. `scripts/local-e2e/app.sh`: the site, on http://localhost:3124.
4. `node scripts/local-e2e/token.mjs member@local.test`: prints one line. Paste it in
   the browser console on localhost:3124 and reload; you're signed in.

| Person | Use |
|---|---|
| `admin@local.test` | /admin |
| `member@local.test` (Mei Tan) | makes family links on Profile |
| `custodian@local.test` | Hokkien checker: /custodian/listen |

To sign out, run `localStorage.removeItem('auth_token')` and reload.

## How sign-in is faked

The site only checks that a session token is signed with `JWT_SECRET`.
`env.sh` sets a local-only secret, and `token.mjs` signs with it. No app code
is changed, and the token is useless on the live site.

## Recording without a microphone

Paste this in the console before tapping "Tap and speak"; it records a tone:

```js
navigator.mediaDevices.getUserMedia = async () => {
  const ac = new AudioContext(); await ac.resume();
  const o = ac.createOscillator(), d = ac.createMediaStreamDestination();
  o.connect(d); o.start(); return d.stream;
};
```

## Good to know

- **Two people or sessions on one machine:** set `E2E_DB_PORT` and `E2E_PORT` (for
  example 54330 and 3125) for every command, so you don't share a database.

- `schema-fixes.sql` holds places where `db/schema.sql` differs from what the
  app expects (now one: `users.last_daily_date` must be a DATE).
- Restart `app.sh` at least once while clips are waiting: work done on server
  start only shows then. That is how #130's bug was found.
- To test several unmerged PRs together, merge them into a local branch first.
- Vercel, the CDN cache and real phone microphones are not covered.

## Design prescription, Part 5

`./part5.sh` builds this checkout, serves it on this computer with its own empty database, and checks every Part 5 assertion at 1280x800, 1440x900 and 390x844. It takes about 90 seconds plus the build, uses the Chrome already installed, and drops every request to any other address. Results go to `.data/part5/results.md`, screenshots of failures to `.data/part5/shots/`. `./part5.sh -g "5.7"` runs only matching tests; `PART5_KEEP=1` reuses the last build.
