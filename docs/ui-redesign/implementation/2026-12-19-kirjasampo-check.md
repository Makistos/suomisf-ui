# Kirjasampo check: have the missing works been added?

**Goal:** works tagged *puuttuu_kirjasammosta* (206 on 2026-12-19) are
checked against kirjasampo.fi now and then. An admin starts a check; it runs
slowly in the backend (one call to kirjasampo.fi a minute) and lists the
works that Kirjasampo now has. Every admin sees whether a check is running
and when the last one ran. Nothing is changed in the works: the admin adds
the link and removes the tag.

**Decisions (owner, 2026-12-19):** one call a minute; the job runs inside
the backend on the server; search by author first, because many tagged
works share an author who is missing from Kirjasampo; a person once found
is remembered, so they are not searched again.

## Kirjasampo has no search API

- The open SPARQL endpoint (`https://ldf.fi/kirjasampo/sparql`) lags
  behind the site: on 2026-12-19 two of our six newest linked works
  (*Noitakutsu*, *Merenlaulaja*) were missing from it. Not used.
- The site search `https://www.kirjasampo.fi/fi/search/kulsa/<words>` is
  current. Its result page groups hits (`result-group-author` for people,
  `result-group-work` for novels, and further groups for other work types).
- A person's page (`/fi/kulsa/<actor uri>`) lists their works under
  *Teokset*. Matching by author avoids false hits: a title search for
  *Verenperintö* finds another author's book of that name.

## How a check runs

1. **Start** (admin, `POST /api/kirjasampo/check`): refused with 409 if a
   check is running. Builds the run's items from the tagged works:
   one *person* item per distinct author (role Kirjoittaja), one *work*
   item per tagged work with no author. 126 + 25 items on 2026-12-19.
2. **Person item:**
   - The person has a Kirjasampo link (link source *Kirjasampo*, 2533 people
     have one): read that page (1 call).
   - No link: search the person's name, "First Last" (1 call). A hit in
     the people group whose name equals ours ("Last, First", or the
     alt name) is the person: save it as the person's Kirjasampo link
     (logged like an admin's edit), then read the page (1 more call, a
     minute later). No hit: the person's works stay missing; nothing is
     saved, and the next check searches again.
   - On the page, each tagged work of the person whose title matches a
     title under *Teokset* is a finding (Kirjasampo work address).
     Titles match case-insensitively, ignoring quote marks; a subtitle
     after ":" may be missing on either side.
3. **Work item** (no author): search the title (1 call). A work hit with
   the same title is a finding, marked *vain nimi* (not checked by author).
4. **Pace:** at most one call to kirjasampo.fi a minute, the same
   User-Agent as the tag import, 30 s timeout. A failed call (timeout,
   5xx) marks the item failed and the run goes on.
5. **Progress:** saved after each item, so the page shows *57 / 151* and
   the running item's name.

A run of ~150 items with ~40 found people takes about 3 hours.

## Running in the backend

- `POST` starts a daemon thread in the worker that took the request.
- Only one runner: the thread holds a PostgreSQL session advisory lock
  (`pg_try_advisory_lock`, new key) on its own connection. If the
  process dies, the lock goes with it.
- Restarts (deploy, `kill -HUP`): the thread dies with its worker. Every
  worker starts a watcher thread when the app starts; once a minute it
  checks for a run with status *running* and takes the lock if free, then
  carries on from the first pending item. So a restart costs at most a
  minute or two.
- **Keskeytä** (admin) sets the run *stopped*; the runner checks it
  before each call.
- Production gunicorn (2026-12-19): `--workers 5`, default sync workers,
  no `--preload`, no `max_requests`, default 30 s timeout. Each worker
  loads the app itself after the fork, so each starts its own watcher;
  the lock keeps the runner to one. The thread doesn't block requests,
  so the timeout doesn't apply to it. If `--preload` is ever added,
  threads started at import die at the fork: the watcher must then start
  in gunicorn's `post_fork` hook or lazily on the first request.

## Data (migration 066)

- `kirjasampo_check` (run): `id`, `started_at`, `started_by` (user),
  `finished_at`, `status` (*running*, *done*, *stopped*), `total`,
  `done`, `current`, `error`.
- `kirjasampo_check_item`: `id`, `check_id`, `person_id` or `work_id`,
  `status` (*pending*, *done*, *failed*), `note` (e.g. "ei Kirjasammossa",
  "linkki tallennettu").
- `kirjasampo_check_finding`: `id`, `check_id`, `work_id`, `url`,
  `kirjasampo_title`, `title_only` (bool).

## Admin page

New tool on the admin page (`/admin?tyokalu=kirjasampo-puuttuvat`),
title *Kirjasampo: puuttuvat*, next to *Kirjasampo-asiasanat tuomatta*:

- **Running:** "Tarkistus käynnissä: 57 / 151 (Laulumaa, Jarkko).
  Aloittanut Matti, 19.12. klo 14.02." and *Keskeytä*. The page re-reads
  the status every 30 s.
- **Always:** "Tarkistettavana 206 teosta ja 126 tekijää. Tekijättömiä
  teoksia 25; ne haetaan nimellä." (owner, 2026-12-19; status
  `to_check`, counted now, as a check started now would build its items).
- **Not running:** "Edellinen tarkistus: 19.12. klo 14.02–17.10,
  151 tarkistettu, 3 löytyi." and *Aloita tarkistus* (disabled while
  running).
- **Findings of the last run:** work (link to the work page), author,
  Kirjasampo title (link to Kirjasampo), *vain nimi* where so.
- **Lisää linkki ja poista asiasana** (owner, 2026-12-19) on each finding
  not yet handled: `POST /api/kirjasampo/check/findings/<id>/apply` adds
  the found link to the work (unless it has a Kirjasampo link) and removes
  the tag, both logged as the admin who pressed it; again changes nothing.
  On a *vain nimi* finding the button's tooltip says to check Kirjasampo
  first. A handled finding (linked, tag gone) is struck out, "(käsitelty)".
- People whose link was saved during the run: a count, with names.

## Tests

- Parsers on small captured pages (`tests/fixtures/kirjasampo/`): search
  page (people and work groups), person page (*Teokset*), empty search.
- Runner with a fake fetcher and clock (no sleeping, no network): person
  with link, person found by search (link saved, logged), person not found,
  work without author, failed call, stop, resume after a restart
  (pending items only), one call a minute.
- API: start is admin-only, 409 while running; status for any admin.
- Apply: link added and tag removed with logs; twice changes nothing; an
  existing Kirjasampo link kept; admin-only, 404 for an unknown finding.
- Frontend: running and idle states, start disabled while running,
  findings list, the apply button and its failure (Vitest); E2E opens the
  tool (applying is covered by the backend and Vitest tests: the E2E data
  has no findings).

## Docs

Wiki *Ylläpito*: the new tool. suomisf `docs/`: how the runner and its
lock work (for the next developer).
