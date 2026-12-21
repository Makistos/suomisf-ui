# Sovitukset (adaptations) page

**Route:** `/sovitukset` · **Code:** `src/features/adaptations/` (new), backend `app/impl_adaptations.py` (new)
**Status:** Implemented 2026-12-05 on `feature/sovitukset` (both repos); `TMDB_API_KEY` holds TMDb's API read access token; Wikipedia links and the edit form implemented 2026-12-06; short stories and book series designed 2026-12-06 · **Updated:** 2026-12-06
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
- **Short stories: not now** (superseded 2026-12-06: see "Short stories and book series" below).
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

## Short stories and book series (owner, 2026-12-06; Parts 1 and 2 live, Part 3 built 2026-12-07, not deployed; plan `../implementation/2026-12-06-sovitukset-stories-series.md`)

### Why

Many films are made from a book series rather than one book (Game of Thrones, True Blood, Silo) or from a short story
(*Rita Hayworth ja Shawshankin vankila* → The Shawshank Redemption). Today an admin can only link such a film to single
works: on production only *Siilo* (the first book of *Siilon saaga*) has Silo; *Tulen ja jään laulu* and *Sookie Stackhouse*
have nothing. Linking the film once to the series or the story, and showing it everywhere it belongs, fixes that.

### Decided (owner)

- **Book series can have adaptations**, and a series adaptation shows on **every work of the series, and of its sub-series**
  (all levels down: `bookseries.parent_id`).
- **Short stories can have adaptations**, and a story adaptation shows on the page of **every collection the story is in**
  (the `work_shortstory` view: a work any edition of which contains the story).
- **Book series get tags, now** (a new tag table), so all three use the same rule: an item tagged *elokuva* or *tv-sarja* with
  at least one adaptation link (owner corrected my "series have no tags" proposal).
- **Approach A** (owner): links stay the truth for all three owners (work, story, series); which adaptations an item has is
  worked out from tags and links on every request, as for works today. Rejected: a separate adaptation–owner table (links would
  stop being the truth; history, link lists and the conversion would need rework); copying series links onto each work (drifts
  when a work is added to the series or a link removed).
- Examples to test with: series *Siilon saaga* (364), *Sookie Stackhouse* (368), *Tulen ja jään laulu* (425); story
  *Rita Hayworth ja Shawshankin vankila* (935) in the collection *Kauhun vuodenajat* (work 3658). Ids from the dev database.
- The rest of this section (layout, wording, the parts) is my proposal, accepted by the owner as a whole on 2026-12-06.

### Three parts, shipped in order

1. **Series tags.** 2. **Series adaptations** (with inheritance). 3. **Story links and story adaptations.**
Each part is usable alone and deployed alone (migration → backend → frontend).

### Part 1: book series tags

- **Table** `bookseriestag (bookseries_id, tag_id)`, primary key both, as `worktag` / `storytag`; ORM `BookseriesTag`,
  `Bookseries.tags`. Next free migration number (059 at the time of writing).
- **Form:** the book series form gets the tag field the work form has (same component, same tag search).
- **Series page** (old and new): its tags, shown as on the work page.
- **Tag page** (`/tags/:id`, old and new): a "Kirjasarjat" list next to works and stories; tag counts (`impl_tags.py`
  `workcount` / `storycount` query) get `seriescount`. Tag merge and delete move or remove `bookseriestag` rows as they do
  `worktag` / `storytag`; a tag used only by series still counts as used.
- **Saving tags** on a series is logged in its history (`log_changes`, as the series save already does).

### Part 2: book series adaptations

- **Links:** series already have links (`bookserieslink`). The same address rules as works decide which are adaptation links
  (TMDb, Wikidata, IMDb, Elonet, IA, and a Wikipedia link only when its stored row exists). A series' own Wikipedia article
  (all 30 series Wikipedia links in dev) is an ordinary link and stays in its link list.
- **Listed when** the series is tagged *elokuva* or *tv-sarja* and has an adaptation link. Reading the sources happens after a series
  save or tag change, as for works; the workstation job also reads unread links of tagged series.
- **Series page:** a "Sovitukset" section like the work page's, with Lisää sovitus and Muokkaa sovituksia for admins (the same
  dialogs, now taking a series as the owner; Lisää sovitus adds the tag; "Poista sovitus" offers removing the tag). Old page:
  the admin menu items, as on the old work page.
- **Inheritance:** a work shows the adaptations of its series and every parent series. On the work page:

  ```
  Sovitukset
    [tv] Silo · Apple TV+ · 2023–                  TMDb Wikipedia
         Kirjasarjan sovitus: Siilon saaga
  ```

  "Kirjasarjan sovitus:" links to the series. An inherited line is not editable from the work's Muokkaa sovituksia (it is
  listed there greyed with "Muokkaa kirjasarjan sivulla"); edits happen on the series page.
- **The same adaptation twice** (the work and its series link the same item, as *Siilo* and Silo would, possibly through
  different links: TMDb on the work, Wikipedia on the series): the work's own links, its series chain's links and its stories'
  links are joined **in one pass** of the existing line building, so the usual joining (same item, same IMDb / TMDb id) finds
  them. The joined line shows every link once and is marked as the series' (or the story's) line when any series (or story) link
  is in it. The work's own links stay (nothing is removed automatically). In the work's Muokkaa sovituksia such a line shows the
  work's own links editable (removable, e.g. Siilo's now redundant Silo links) and the inherited ones greyed with "Muokkaa
  kirjasarjan sivulla" / "Muokkaa novellin sivulla"; details (overrides) are edited where the inherited link lives (my call).
  A link the work and the series both hold is shown greyed as the series' link, with "Poista teoksen oma linkki" removing only
  the work's copy; the details are locked whenever the line is the series' (or story's), also when its every series link is
  the work's too. Lisää sovitus of a film shown through the series says "Sovitus näkyy jo kirjasarjan kautta. Muokkaa sitä
  kirjasarjan sivulla." ("novellin kautta" / "novellin sivulla") and adds nothing. The series page builds its lines like the
  series' Sovitukset block: its works' and sub-series' own links join its lines, so one film looks the same in both places.
- **No tag needed on the inheriting work** (follows from the owner's "every work of the series"): an untagged work of a tagged
  series, or an untagged collection of a tagged story, shows the inherited lines, the section and "N sovitusta ↓". Only the item
  that holds the links needs the tag.
- **"N sovitusta ↓"** in the work facts counts inherited lines too.
- **Sovitukset page:** a series adaptation is always a series block (the existing block: series name, "kirjasarja", genres,
  the adaptation, "Perustuu teoksiin:" listing every work of the series and its sub-series, each linked with its year). The
  block sorts under the series' first work's first author, as now. A sub-series' own adaptation is its own block.

### Part 3: short story links and adaptations

- **Table** `storylink (id, shortstory_id, link, description)` as `worklink`; ORM `StoryLink`, `ShortStory.links`. The story
  form gets the links field the work form has; the story page (old and new) shows non-adaptation links as the work page does.
  Link changes are logged in the story's history.
- **Listed when** the story is tagged *elokuva* or *tv-sarja* (stories already have tags) and has an adaptation link; read
  after the story save or tag change, and by the workstation job.
- **Story page:** the "Sovitukset" section and both admin dialogs, as on the series page.
- **Collection page:** every collection containing the story shows it:

  ```
  [🎬] Rita Hayworth – avain pakoon (The Shawshank Redemption) · Frank Darabont · 1994    TMDb Wikipedia
       Novellista: Rita Hayworth ja Shawshankin vankila
  ```

  "Novellista:" links to the story. Several stories of one collection each give their own lines; not editable from the work.
- **Sovitukset page:** a story row under its author, as a work row: title (link to `/shorts/:id`), year, "novelli", then
  "Kokoelmissa:" listing its collections (linked, with year), then its adaptation lines. Sorted with the author's works by title.
- **Chips:** a second chip row **Kaikki / Kirjat / Novellit** (what the adaptation is based on: works and series count as
  Kirjat). Counts as the type chips. URL state as the other filters.

### Backend shape (my proposal)

- One owner abstraction in `impl_adaptations.py`: an owner is `(kind, id)` with kind `work` | `story` | `bookseries`; its links
  and tags come from `worklink` / `storylink` / `bookserieslink` and `worktag` / `storytag` / `bookseriestag`. The existing
  line building (`_lines`, joining, overrides) runs unchanged on any owner's links.
- `work_adaptation_lines` becomes: own lines + lines of the series chain (`via: {kind: "bookseries", id, name}`) + lines of
  contained stories (`via: {kind: "story", id, title}`), all joined in one `_lines` pass over the combined links, each link remembering its owner; a line's `via` is the series
  (nearest first) if any of its links is a series link, else the story, else none.
- **API:** `GET /api/adaptations` returns owners of all three kinds (`owner_kind`, works keep today's fields); new
  `GET /api/bookseries/:id/adaptations`, `GET /api/shorts/:id/adaptations`, and the edit, save, remove and Wikidata routes for
  both, mirroring the work routes. `GET /api/works/:id/adaptations` keeps its shape, lines gain an optional `via`.
- Overrides stay per adaptation row, so an edit on the series page shows on every work, as the card's count already says
  (the count includes every work that shows it: own links, series inheritance and collections through a story; my call).
  "N sovitusta ↓" counts every line the work page shows, inherited ones included.

### Sovitukset page: duplicates and filters (my calls, after the builder check)

- **No repeats:** an adaptation shown in a series block is not repeated on the rows of that series' works (or its sub-series'
  works), and one shown on a story row is not repeated on its collections' rows; a work row whose only lines are such repeats
  disappears. A sub-series block and its parent's block linking the same item: shown once, in the parent's block. The listing API
  sends each series' work ids (sub-series included) and each story's collection ids so the frontend can do this.
- **Filters on a series block:** author = any author of the block's works; genre = any genre of its works; work year = any of its
  works' years. **On a story row:** the story's own authors, genres (`storygenre`) and year. The API sends these per owner.

### Left to the builder

- Component names and how the dialogs get their owner (a prop with kind and id).
- Whether the story form's link field reuses the work form's component directly or through a small wrapper.
- Query shape for the listing (a few hundred owners: in-memory joining is fine).

Rulings made while building Part 3 (2026-12-07):

- **Same film, same look:** the story page builds its lines like the story's Sovitukset item (own links + the tagged
  collections' own links + their series chains), as the series page does.
- **Series wins:** a line holding a series link and a story link belongs to the series item. A story whose film is also linked
  by a tagged series of one of its collections shows only in that series block (no story row), and that story link appears in
  the story's ordinary link list.
- **Anthology film on two stories:** shown on both story items (each owner its own lines).
- **Author headings** key on the stored author string (`author_str`), for works and stories alike; the "first author" wording
  above is replaced.
- **Finnish copy chosen during the build:** count line "N novellia" ("1 novelli"), leaving out "teosta" when only stories are
  shown; story remove confirmation "Kokoelmat eivät enää näytä sitä, ellei kokoelmalla ole omaa linkkiä siihen."; chip group
  accessible name "Pohja".

Follow-up 1 (owner, 2026-12-07, after the Part 3 deploy):

- **Lisää sovitus suggests a book's films:** an item that is no film or series (a book or story, also given as its Wikipedia
  article) is refused with the films and TV series among its derivative works (Wikidata P4969, one batched read, at most 10):
  "<label> (<qid>) ei ole elokuva eikä sarja. Siihen perustuvat:" and one button "<label> (<year>, <kind>)" each (no year
  when unknown); a click puts the item's id in the field and previews it at once. Without suggestions: "<label> (<qid>) ei
  ole elokuva eikä sarja.". All owners (work, series, story).
- **A series block lists no books:** a series adaptation is based on the series as a whole, so its block has no "Perustuu
  teoksiin" list; the heading counts them instead, "kirjasarja · 8 teosta · nF" (works with sub-series', "1 teos"). The
  shared-works block (works of one series sharing their own film) keeps its list; merged into the series' own block, only
  those shared works are listed. Filters still use the works' authors, genres and years.
- **Series cover:** a series block shows the cover of the first book in the series that has one (2026-12-08, owner: the
  series' own books by series order, then year, then id; number 0 is outside the numbering (omnibus, companion book) and
  sorts with the unnumbered after 1, 2, …; a sub-series' books only when none of its own has a
  cover), as a work's cover (alt text the series name, opens the gallery); the grey box only when no book has a cover.
- **Story rows** (2026-12-08, owner: the grey box looked like a failed image): a framed box with a page icon (a sheet with
  text lines, the TV icon's line weight), hidden from screen readers (the row says "novelli"). Works without covers keep
  the grey box.

## Single TV episodes (owner, 2026-12-09; built 2026-12-09, not deployed)

A work can be adapted as one episode of a series, not the whole series: Fritz Leiber's *Conjure Wife* (work 6016) as
*Moment of Fear: The Accomplice* (1960, Wikidata Q142121972).

- **Kind `ep`:** a Wikidata item of class *television series episode* (Q21191270) or *two-part episode* (Q21664088). The row
  stores the series' name (P179) in `adaptation.series` (migration 061); the year is the air date (P577), people are its
  directors (P57). No TMDb id is taken from an episode item: a TV id would be its series', and the line would join the whole
  series.
- **Line (owner):** episode first, then its series: "The Accomplice · jakso sarjasta Moment of Fear · 1960", with the TV icon
  ("Tv-jakso"). Without a known series: "The Accomplice · 1960".
- **Filter (owner):** no new chip; *Tv-sarjat* shows series and single episodes.
- **Tag (owner):** adding an episode adds *tv-sarja*, as a series does.
- Lisää sovitus suggests episodes among a book's derivative works ("(1960, tv-jakso)"); Muokkaa sovituksia offers *Tv-jakso*
  as a type, with a **Sarja** field (an override like the others, shown only for *Tv-jakso*).
- **Not on Wikidata (owner, 2026-12-09):** add the episode's IMDb link and type the details in Muokkaa sovituksia: *Tv-jakso*,
  title, Sarja, year. TMDb episode addresses are not adaptation links.

## Radio plays (owner, 2026-12-09; built 2026-12-09, not deployed)

One play (*The War of the Worlds* 1938, Wikidata Q24958) or a radio drama series (*The Hitchhiker's Guide to the Galaxy* 1978,
Q3521267).

- **One kind `rad`, "Kuunnelma" (owner):** Wikidata classes *radio drama* (Q2635894) and *radio drama series* (Q3511312).
  The year is the first broadcast (P1191, else P577 or P580); an end year only when Wikidata gives one (P582), and a radio play
  is never "running". Channels: P449, else the distributor (P750: CBS Radio). A play in a radio series names it (P179) like a
  TV episode. No TMDb id.
- **Line:** radio icon; "Maailmojen sota (The War of the Worlds) · jakso sarjasta The Mercury Theatre on the Air · CBS Radio ·
  1938", "Linnunradan käsikirja liftareille (The Hitchhiker's Guide to the Galaxy) · BBC Radio 4 · 1978".
- **Tag (owner):** a new list tag **kuunnelma** (migration 062), an adaptation tag like *elokuva* and *tv-sarja*; Lisää sovitus
  adds it. Its id differs between databases, so the backend finds it by name (`ADAPTATION_TAGS`). The older tag *kuunnelmat*
  (id 10) is left as it is.
- **Filter (owner):** a chip **Kuunnelmat** (`?tyyppi=kuunnelmat`).
- Muokkaa sovituksia: type *Kuunnelma* shows Sarja and Kanavat (no Käynnissä).

## Links joined by hand (owner report, 2026-12-10; fixed 2026-12-10, not deployed)

Lines are built on every request and joined only by the ids the sources give (IMDb, TMDb). A link added on a card whose
item names neither stood as a line of its own: Les Chapardeurs on Kätkijät (series 185) showed its TMDb link
(tv/313383) and its Wikidata item (Q135968437, no TMDb or IMDb id) as two adaptations.

- Saving a card whose links make several lines joins them: each extra line's row gets `joined_to` = the key of the line built
  first (TMDb, Wikipedia, Wikidata, IMDb, Elonet, Internet Archive), migration 063. A never-read link (IMDb) gets a row for it.
  A re-read keeps the join.
- **Not joined** when the lines name different items of the same source (another IMDb title than the TMDb item's, another
  TMDb film or Wikidata item): those stay separate, as before.
- Dropping a link from the card splits it off again (its join points at a line it is no longer on).
- Rows are shared, so a join holds on every work and series that has both links.

## First adaptation without Wikidata (owner report, 2026-12-12)

A work, series or story without adaptations offered only Lisää sovitus, which takes a Wikidata id or Wikipedia address; Lisää
linkillä sat in Muokkaa sovituksia, shown only once there is an adaptation, and the backend refused a link save on an owner
without the elokuva / tv-sarja / kuunnelma tag.

- Lisää sovitus has **Lisää linkillä** under the Wikidata field: the dialog shows the Muokkaa sovituksia card for a new line (TMDb,
  IMDb, Elonet or Internet Archive links, details typed by hand); Peruuta goes back to the Wikidata field. Inside Muokkaa
  sovituksia the nested Lisää sovitus leaves it out (the dialog has its own Lisää linkillä).
- Saving a new line on an untagged owner adds the tag of the line's type: the Tyyppi typed, else the source's (a TMDb address says
  film or tv). An IMDb, Elonet or IA link with no Tyyppi has no type: refused with "Valitse sovitukselle tyyppi…", nothing saved.


Plays and musicals (the design leaves room: a tag in `ADAPTATION_TAGS`, a chip); an admin "read again" button; other
sources; a sort control on the page.

## Person page (owner, 2026-12-21, issue #112)

The person page has a Sovitukset tab among the Tuotanto tabs (after Sarjat) and a facts line "Sovitukset: N sovitusta ↓" that
opens it (each adaptation once):
the items of `GET /api/people/:id/adaptations` (works and stories the person or a pen name of theirs wrote, role Kirjoittaja;
book series with such a work) in this page's rows (`blocksOf`, `AdaptationBlocks`), without author headings; the TMDb credit and
"Kaikki sovitukset →" at the foot. No admin controls there. Plan: `../implementation/2026-12-21-person-adaptations.md`.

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
