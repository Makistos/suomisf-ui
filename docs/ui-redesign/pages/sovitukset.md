# Sovitukset (adaptations) page

**Route:** `/sovitukset` · **Code:** `src/features/adaptations/` (new), backend `app/impl_adaptations.py` (new)
**Status:** Implemented 2026-12-05 on `feature/sovitukset` (both repos); `TMDB_API_KEY` holds TMDb's API read access token; Wikipedia links and the edit form planned 2026-12-06 · **Updated:** 2026-12-06
**Sample data:** none yet: on 2026-12-05 no work has a TMDb, Wikidata or IMDb link (dev database), so the page starts empty and fills as admins add links.
**Mockups:** brainstorm screens (layout A, work page B, icons A), not in the repo; this text is the reference.

## Why

Films and TV series made from (or connected to) the books in the bibliography, in one place, and on each book's own page: a reader
can browse what has been adapted and see whether a book they look at was filmed. Admins already tag such works *elokuva* (tag 401,
243 works) or *tv-sarja* (424, 58 works); the links to TMDb or Wikidata that admins add give the film and series details.

## Decided (owner, 2026-12-03…05)

- **Which works:** a work tagged *elokuva* or *tv-sarja* that has at least one TMDb, Wikidata or IMDb link. More tags later
  (*näytelmä* 3094, *musikaali* 141) with their own chip, and more sources later.
  **Film novelizations are included** (Terry Brooks' *Star Wars: Episode I*, *Mars hyökkää!*): the book came from the film, but a film
  is connected to the work all the same.
- **Short stories: not now.** They have no links at all (no story link table); stories come later with their own link table and form field.
- **Sources:** **TMDb is the main source** (a TMDb item is always a film or series, so it can't collide with the book like a Wikidata
  item might). A **Wikidata** link is read only for an adaptation without a TMDb link, and only when its item is a film or a series.
  **IMDb is never read** (no API; its terms forbid automated reading): an IMDb link is only shown.
- **What is read:** a film's director(s) and year; a series' channel(s) and years (first and last).
- **When it is read:** when an admin's save makes a work both tagged and linked: a TMDb or Wikidata link added to a tagged work, or the
  tag added to a linked work. An item already read is not read again, except **running series once a month** until they have an end
  year, by a **job on the owner's workstation** (as the similarity jobs, `docs/similarity-timer.md` in the backend).
- **Public from the start** (a partly filled list is fine), in the identity style from the start (no old version, so no trial switch).
- **Sovitukset page, layout A:** grouped by author, then work, each work's adaptations under it; filters: work year, adaptation year,
  genre, director, author; sorted by author and work.
- **A book series sharing one adaptation** (Game of Thrones: every book of *Tulen ja jään laulu* links the same TMDb series) is shown
  **once, under the series**, with "Perustuu teoksiin:" listing the books (each linked, with its year).
- **Work page: its own "Sovitukset" section under the printings** (option B), and a one-line "N sovitusta ↓" in the facts that jumps to it.
- **Icons:** film `pi-video`; TV series our own small TV icon (screen with antennas, PrimeIcons' line weight; PrimeIcons 7 has none).
- **TMDb credit** wherever TMDb data is shown (TMDb's terms): the page's foot and the work section.

## Proposed layout

```
SuomiSF  Kirjat  Lehdet  Novellit  Muut ▾ (Sovitukset)  Palaute

Sovitukset
Elokuvat ja tv-sarjat, jotka liittyvät bibliografian kirjoihin.
[Kaikki 412] [Elokuvat 338] [Tv-sarjat 74]
[Kirjailija…] [Ohjaaja…] [Genre ▾] [Teoksen vuosi 1800–2025] [Sovituksen vuosi 1920–2025]
301 teosta, 412 sovitusta

Douglas Adams
[cover] Linnunradan käsikirja liftareille  1979 · SF
        [tv] Linnunradan käsikirja liftareille (The Hitchhiker's Guide to the Galaxy) · BBC Two · 1981   TMDb IMDb
        [🎬] Linnunradan käsikirja liftareille (The Hitchhiker's Guide to the Galaxy) · Garth Jennings · 2005
                                                                       TMDb Wikidata IMDb
George R. R. Martin
[cover] Tulen ja jään laulu  kirjasarja · F
        [tv] Game of Thrones · HBO · 2011–2019                                TMDb IMDb
             Perustuu teoksiin: Valtaistuinpeli 1996, Kuninkaiden koitos 1998, …
Stephen King
[cover] Hohto  1977 · K
        [🎬] Hohto (The Shining) · Stanley Kubrick · 1980                      TMDb IMDb
        [?]  IMDb-linkki, ei tietoja                                           IMDb
──
[TMDb logo] Elokuvien ja sarjojen tiedot: The Movie Database (TMDb). Tämä palvelu käyttää TMDb:n rajapintaa,
mutta TMDb ei ole hyväksynyt tai sertifioinut sitä.
```

1. **Menu:** "Sovitukset" in the Muut menu (my call).
2. **Chips:** Kaikki / Elokuvat / Tv-sarjat with counts of adaptations (my call; later Näytelmät, Musikaalit). The adaptation's own kind
   decides (TMDb movie/tv, Wikidata film/series), not the tag.
3. **Filters** (URL state, as the other new pages): author (text, matches the work's author names), director (text; both titles of an
   adaptation are kept for a later title search), genre (the work's
   genres, the same dropdown values as elsewhere), work year range, adaptation year range (a series matches if any of its years falls in
   the range). The count line counts what is shown.
4. **Author heading** (natural name order, "Douglas Adams"), sorted by surname as stored ("Adams, Douglas"), then works by title in
   Finnish order. A work with several authors sorts under its first author.
5. **Work row:** the cover thumbnail (opens the shared cover gallery, as on the person page), the work title (link to `/works/:id`),
   its first-publication year and genre abbreviations.
6. **Adaptation line:** icon, title in the same format as works: the **Finnish title with the original in brackets** when both exist and
   differ ("Dyyni: Osa kaksi (Dune: Part Two)"), else the one there is ("The Shining" when no Finnish title is known), then for a film the director(s) and
   year, for a series the channel(s) and years ("2011–2019"; "2019–" while running), then the links that exist (TMDb, Wikidata, IMDb),
   each opening the outside page in a new tab. Lines in year order.
7. **Grouping of links into one adaptation:** a TMDb or Wikidata item is one adaptation; an IMDb link joins the adaptation whose stored
   IMDb id matches; a Wikidata link joins a TMDb adaptation with the same IMDb id (shown as its Wikidata link, its data not used). An IMDb
   link that matches nothing is its own line, "IMDb-linkki, ei tietoja". A TMDb or Wikidata link not read yet (or failed) shows as
   "Tietoja ei ole vielä haettu" with its link (my call).
8. **Series block:** when two or more works of the same book series (`work.bookseries`) share an adaptation (the same stored item), the
   block is the series name (link to `/bookseries/:id`, "kirjasarja" and the genres of its books) with the shared adaptation and
   "Perustuu teoksiin:" listing those works. A work of that series with an adaptation of its own still has its own row. The block sorts
   by the series name among the author's works.
9. **Credit:** TMDb logo (from TMDb's own logo files, smaller than the site's name) and the text above, at the foot.
10. **Phone:** rows as on the person page; links wrap under the line; filters in a "Suodata" sheet as on the person page.

**Work page section** (old and new work page, my call: the page is public and the new work page is still the admin trial):

```
Painokset
  (printings table as now)
Sovitukset
  [🎬] Dyyni (Dune) · David Lynch · 1984            TMDb IMDb
  [tv] Frank Herbert's Dune · Sci Fi Channel · 2000   TMDb
  [🎬] Dyyni: Osa kaksi (Dune: Part Two) · Denis Villeneuve · 2024   TMDb
  [TMDb] Tiedot: The Movie Database (TMDb).   Kaikki sovitukset →
```

Shown only when the work has adaptation lines (no empty heading); the facts get "Sovitukset: N sovitusta ↓" linking to `#sovitukset`.
A shared series adaptation shows on every book's own page. The credit line only when a line uses TMDb data.

## Data and backend (repo `suomisf`)

- **Links:** no new link table. Adaptation links are the work's existing `WorkLink` rows, recognised by address:
  `themoviedb.org/movie/<id>[-slug]`, `themoviedb.org/tv/<id>[-slug]`, `wikidata.org/wiki/Q<id>` (also `/entity/Q<id>`), and
  `imdb.com/title/tt<id>` (with or without `www.`, `m.`, a language path or a trailing slash). Anything else is ignored.
- **Derived, not copied:** which works and links are listed is worked out from the current tags and links on every request, so removing
  a link or the tag takes the work off the page at once; the `adaptation` rows only cache what the sources said.
- **Lead text** says "liittyvät" (connected to), not "perustuvat" (based on), because novelizations are included (my call).
- **Which tags:** `ADAPTATION_TAGS` in the backend, tag id → kind label: `{401: "elokuva", 424: "tv-sarja"}`; adding *näytelmä* later is
  one line here (and its chip).
- **Table `adaptation`** (migration `055_adaptation.sql`, read grant for the app user as the other tables):
  `id`, `source` (`tmdb` | `wikidata`), `source_id` (`movie/603`, `tv/1399`, `Q123`), `kind` (`film` | `tv`), `orig_title`, `title_fi` (null when none is known or it equals the original),
  `year_start`, `year_end` (null for films and running series), `running` (bool), `directors` (text array), `channels` (text array),
  `imdb_id` (`tt…`, from the source), `fetched_at`, `error` (text: why the last read failed or why the item was rejected, e.g.
  "ei elokuva eikä sarja"), unique (`source`, `source_id`). Rows are per source item, shared by every work that links it.
- **Reading TMDb** (API key `TMDB_API_KEY` in `.env`, read-access v3 key or v4 token):
  `GET /3/movie/{id}?append_to_response=credits,external_ids,translations,alternative_titles` → `original_title`, `release_date` year,
  directors (`credits.crew` with `job == "Director"`), `external_ids.imdb_id`;
  `GET /3/tv/{id}?append_to_response=external_ids,translations,alternative_titles` → `original_name`, `first_air_date` and
  `last_air_date` years, `networks[].name`, running when `status` is "Returning Series", "In Production" or "Planned" (then `year_end`
  null), `external_ids.imdb_id`.
  **Finnish title:** the `fi` translation's title (`translations.translations[]` with `iso_639_1 == "fi"`, `data.title` / `data.name`),
  else an alternative title with `iso_3166_1 == "FI"`; empty or equal to the original counts as none. (Answered from the API's
  documented shape, not yet tried: check on the first real key.)
- **Reading Wikidata:** `https://www.wikidata.org/wiki/Special:EntityData/Q<id>.json` (no key; a User-Agent naming the site, not a person):
  accepted when P31 is a film (Q11424 or a subclass such as animated film Q202866, television film Q506240) or a series
  (Q5398426, miniseries Q1259759, animated series Q581714, animated television series Q117467246 and the rest of `WIKIDATA_TV`); original title = P1476 in the work's original language, else the English
  label, else any; Finnish title = the `fi` label (equal to the original counts as none); P57 director labels,
  P577 earliest year (film), P449 broadcaster labels, P580/P582 years (series; running when P580 and no P582), P345 IMDb id.
  Not a film or series: stored with `error` and never shown.
- **Finnish title from both:** when an adaptation has a TMDb row without a Finnish title and a Wikidata link joined to it (same IMDb id),
  the Wikidata item's Finnish label fills it: the Wikidata item is then read for the title only.
- **When:** after `PUT /api/works` and `PUT /api/work/:id/tags/:tagid` have committed: if the work has an adaptation tag, read each of
  its TMDb or Wikidata links that has no `adaptation` row yet, with a 5 s timeout per request. A failure is stored in `error` and logged;
  **the save itself never fails because of it**. Admins see the result on the work page.
- **Workstation job** `scripts/adaptations_refresh.py` (+ `scripts/systemd/suomisf-adaptations.{service,timer}`, daily, through the
  SSH tunnel and the same advisory-lock pattern as the similarity jobs): re-reads running series whose `fetched_at` is over 30 days old,
  and reads any adaptation link of a tagged work that has no row or whose last read failed (so a TMDb outage during a save heals itself).
  Prints what it did; a run with nothing to do takes seconds.
- **API** (new routes; existing responses unchanged):
  - `GET /api/adaptations`: every listed work with id, title, year, author names (stored and natural), genres, bookseries (id, name),
    cover thumbnail, and its adaptation lines (kind, Finnish and original titles, years, running, directors, channels, links with their source, whether read);
    the frontend does the grouping, filtering and series blocks (all in memory: a few hundred works).
  - `GET /api/works/:id/adaptations`: the same lines for one work (empty list when none).

## Lisää sovitus (owner, 2026-12-05; implemented 2026-12-05, plan `../implementation/2026-12-05-lisaa-sovitus.md`)

An admin adds an adaptation to a work from its **Wikidata id**:

- **Button** "Lisää sovitus": on the new work page in the Sovitukset section (or the admin box while the work has none),
  on the old page in the admin SpeedDial. A dialog takes `Q114819` or a Wikidata address.
- **Read:** the Wikidata item (it must be a film or series, else the dialog says so and saves nothing): its details as
  today, and its **TMDb** (P4947 / P4983; an item with both takes the id of its own kind: P4983 for a series), **IMDb** (P345), **Elonet** (P2346) and **Internet Archive** (P724) ids. For IA
  only one item: a free copy (public domain or Creative Commons, or in IA's curated `feature_films`, where classics
  often have no licence field), licensed first, then the most downloaded (IA's search API, no key); none without.
- **Preview** before saving: "Dyyni (Dune), elokuva 1984, David Lynch — lisätään linkit: Wikidata, TMDb, …".
- **Already there:** an adaptation of the work whose Wikidata, TMDb or IMDb id matches is the same one: only the missing
  links are added (nothing is replaced or removed).
- **Saved as** ordinary work links (so the work's history shows them) with the source's own address, then read into
  `adaptation` like any save. The work gets the tag **elokuva** (film) or **tv-sarja** (series) if it has neither
  (owner: automatically).
- **Elonet and IA links** are adaptation links too: recognised by address (`elonet.finna.fi/Record/kavi.elonet_elokuva_<id>`,
  `archive.org/details/<id>`), joined to the line whose Wikidata item has that id (ids stored from the Wikidata read:
  new column `adaptation.ext_ids`), shown on the line, and left out of the work's own link list like the others.
- Yle Areena (P3414) later: one entry in the same source list.

## Wikipedia links and Muokkaa sovituksia (owner, 2026-12-06; planned, plan `../implementation/2026-12-06-sovitukset-wikipedia-edit.md`)

**Wikipedia instead of Wikidata** (owner):

- Lisää sovitus stores the item's **Finnish Wikipedia article**, else the **English** one (Wikidata sitelinks `fiwiki`, `enwiki`),
  instead of the Wikidata link; description `Wikipedia`. An item with neither keeps the **Wikidata link** (owner: fallback).
- The dialog also takes a Wikipedia address (`fi.` or `en.wikipedia.org/wiki/…`): its page's Wikidata item is read as before.
- **A Wikipedia link is an adaptation link only when it was stored as one** (owner, 2026-12-06): Lisää sovitus, the edit
  dialog and the conversion script store the article together with its film or series row (`wikipedia`, id
  `fi:Dyyni_(elokuva,_1984)`, data from the Wikidata item). A work's Wikipedia link joins a line only when such a row exists
  for it. Any other Wikipedia link (usually the book's own article, added in the work form) is an ordinary link: never read,
  kept in the work's link list. Work saves and the workstation job never read Wikipedia links.
- **Given by hand:** a Wikipedia address in Lisää sovitus or the edit dialog is resolved at once (`pageprops.wikibase_item`,
  redirects followed) and its item read; not a film or series → refused with the message, nothing saved.
  Only `fi` and `en` are recognised; a fragment (`#Elokuva`) is no part of the id.
- **Canonical address** = Wikipedia's own form: `https://<lang>.wikipedia.org/wiki/<title>`, spaces as `_`, UTF-8 percent-encoded
  except `A–Z a–z 0–9 - _ . ~ ; @ $ ! * ( ) , / :` (MediaWiki's `wfUrlencode`). Backend and frontend share one test-vector file.
- **Joining:** a Wikipedia line joins a TMDb line as a Wikidata one does (same IMDb or TMDb id); a Wikidata link joins the line
  whose Wikipedia page has that item. The line shows every link it has (Wikipedia, Wikidata, TMDb, …).
- **Existing Wikidata links** (owner: convert, keep reading): a one-off script swaps each adaptation's Wikidata link for its fi / en
  Wikipedia link, logged in the work's history; dry run by default, the owner runs it on production. Wikidata links stay recognised,
  so anything not converted keeps working.

**Muokkaa sovituksia** (owner: add, remove, update; update = links and details by hand):

```
Muokkaa sovituksia — Dyyni                                            [×]
[+ Lisää Wikidatasta / Wikipediasta]  [+ Lisää linkillä]
┌──────────────────────────────────────────────────────────────────────┐
│ 🎬 Dyyni (Dune) · David Lynch · 1984     Wikipedia TMDb IMDb  [Muokkaa]│
├──────────────────────────────────────────────────────────────────────┤
│ 🎬 Dyyni: Osa kaksi (Dune: Part Two) · Denis Villeneuve · 2024        │
│   Linkit   [https://www.themoviedb.org/movie/693134      ] [🗑]      │
│            [https://fi.wikipedia.org/wiki/Dyyni:_Osa_kaksi] [🗑]      │
│            [+ Linkki]                                                 │
│   Tyyppi        [Elokuva|Tv-sarja|Ei tietoa]    Lähde: elokuva        │
│   Suomeksi      [Dyyni: Osa kaksi   ]           Lähde: Dyyni: Osa kaksi│
│   Alkuperäinen  [Dune: Part Two     ]           Lähde: Dune: Part Two │
│   Ohjaajat      [Denis Villeneuve          ]    Lähde: Denis Villeneuve│
│   Vuodet        [2024] – [    ]  ☐ Käynnissä    Lähde: 2024           │
│   Muutokset näkyvät kaikilla teoksilla, joilla on tämä sovitus (1).   │
│   [Poista sovitus]                               [Peruuta] [Tallenna] │
└──────────────────────────────────────────────────────────────────────┘
```

- **Where:** admin only. New work page: "Muokkaa sovituksia" beside "Lisää sovitus" in the Sovitukset heading row; old page:
  a SpeedDial item. Shown only when the work has adaptation lines (Lisää sovitus covers the first one).
- **Tools on top:** the two add buttons in a row above the list (memory: admin tools on top). "Lisää Wikidatasta / Wikipediasta"
  is the existing Lisää sovitus flow; "Lisää linkillä" opens an empty card whose links must each be an adaptation link (TMDb,
  Wikipedia, Wikidata, IMDb, Elonet, IA), for a film with no Wikidata item.
- **Update, links:** change, add or remove the line's links. Each must be an adaptation link, else the card names it and saves
  nothing; a new Wikipedia link is resolved on save and must be a film or series. Saved as work links (the work's history shows
  them); new items are read as on any save.
- **Update, details by hand** (owner): type, Finnish title, original title, directors (film) / channels (series), first and last year,
  running. A field left as the source gives it is no override; a changed field is one, with "↺ Palauta lähteen tieto" beside it.
  Each field shows the source's value ("Lähde: …", or "Lähteessä ei tietoa"). Built 2026-12-06: the type is three buttons
  (PrimeReact's Dropdown trigger has no accessible name) and directors / channels one text field, names separated by commas
  (PrimeReact's Chips fails axe); "Käynnissä" shows for a series only, and leaving Tv-sarja puts it back to the source's value. **Overrides are shared**: they belong to the
  adaptation, not the work, so the card says how many works show it. The monthly re-read never touches them.
  A line with no read data (an IMDb-only line) can get details this way; it then shows them instead of "IMDb-linkki, ei tietoja".
- **Remove:** "Poista sovitus" removes all the line's links from this work (every stored variant of each address), after a
  confirmation. Other works and the shared details are untouched. When it is the work's last adaptation and the work has the
  elokuva / tv-sarja tag, the confirmation has "Poista myös tagi *elokuva*", **checked by default** (owner: ask in the dialog).
- **Stale dialog:** a save or removal of a line the work no longer has (another admin changed it) answers 409 "Sovitus on
  muuttunut, avaa lomake uudelleen" and the dialog reloads.

## Not now

Short stories; plays and musicals (the design leaves room: a tag in `ADAPTATION_TAGS`, a chip); an admin "read again" button; other
sources; a sort control on the page.

## Implementation steps

1. **Backend: table and link parsing.** `055_adaptation.sql`, the ORM model, `parse_adaptation_link(url)` with tests on real link shapes.
2. **Backend: readers.** `read_tmdb(source_id)` and `read_wikidata(qid)` returning the row's fields; tests on **captured** TMDb and
   Wikidata responses (small JSON fixtures in `tests/fixtures/`: a film, a running series, an ended series, a miniseries, a Wikidata book
   item that is rejected), no network in the default tests; one live test behind a marker.
3. **Backend: fetch on save** in the work save and tag routes, and the two GET routes, with tests (a save with TMDb down still saves).
4. **Workstation job** and its systemd units, documented in `docs/adaptations-job.md` (backend), like `docs/similarity-timer.md`.
5. **Frontend: grouping rules** (`src/features/adaptations/utils/`): link grouping, series blocks, filters, sort; Vitest.
6. **Frontend: the page** (identity style, prefix `sv`), menu entry, TV icon component, TMDb credit; Playwright on seeded E2E data
   (every control opened, URL state, a series block, an IMDb-only line, the gallery, phone, axe).
7. **Frontend: the work page section** on the old and new work pages; Playwright.

## Tests that must keep passing

Backend: the new adaptation tests and the existing work save tests. Frontend: Vitest for the grouping rules; Playwright
`tests/anon/adaptations.spec.ts` (page and work section) on E2E seed rows for a film, a running series, a shared series adaptation
(Game of Thrones on two books of one series), an IMDb-only link and an unread link.
