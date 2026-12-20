# SuomiSF UI redesign

Plans for improving the SuomiSF user interface, one page at a time, with shared rules so the pages end up
looking and working like one site. Written for admins and contributors, so anyone can review a plan before it's built.

Nothing here is built yet unless the status table says so. Each change still goes through normal review.

## Rules for every redesigned page (decided 2026-11-24)

These apply to every page in this rewrite, not only the ones built so far:

1. **The identity style** ("identity" for short; decided 2026-11-26 as the name for all pages). Every redesigned page uses the visual identity defined in
   [work-identity.md](pages/work-identity.md#design-plan): Literata and Schibsted Grotesk (self-hosted, `src/components/identity-fonts/`),
   ink and catalogue-blue tokens with light and dark values, the site's own page background, rules and space instead of boxes,
   labelled facts and text lists instead of chips. A page plan that was agreed in the older style (indigo, Roboto, cards) is built in the
   identity style; its behaviour stays as agreed. The person and work pages are the reference implementations.
   "Write a page in identity style" means exactly this. When a page reaches a new stage, its **Identity** column in the
   status table is updated in the same change.
2. **An admin-only trial first (until 2026-12-20).** The new page was reached only by admins, with the shared switch
   (`src/components/page-version-switch.tsx`): a button at the bottom left and **Shift+U**, the choice kept per page type in the browser.
   Visitors and other users kept getting the current page, and the new page's code was lazy-loaded so they never downloaded it.
   The switch went with the old pages (rule 6).
3. **The current page must not break (until 2026-12-20).** It kept working for everyone, unchanged except for bug fixes. If the new page needs an API change
   that would break the current page, it gets a new route instead. Tests prove both: Playwright specs for the new page (`tests/admin/<page>-new.spec.ts`),
   and for visitors and users that they still get the current page (`tests/anon|user/<page>-version.spec.ts`); the full test suites
   (backend, Vitest, Playwright in Chromium and Firefox) pass before a trial is called done.
4. **The admin tools look as on the current page.** If the current page has the admin SpeedDial, the new page keeps it with the same
   colours, size and place. Its actions are links, so a page's link rule turns their white icons link-blue; this happened twice (person,
   work and short story 2026-11-25, publisher page 2026-11-27). So every identity stylesheet writes its root link rule as
   `.xx a:where(:not(.p-speeddial-action))`, its button reset as `.xx button:where(:not(.p-button))` (a plain `.xx button { color:
   inherit }` turned the dial's white "+" page ink on eleven trials, 2026-12-07), and sizes `.xx .fixed-dial .p-speeddial-button` as the
   current page does (3rem on person and work pages, PrimeReact's 4rem elsewhere). `src/components/identity-css.test.ts` checks every
   identity stylesheet for all three, and a page with a dial is added to `tests/admin/identity-dial.spec.ts`, which checks the dial
   (closed and open) against the values the old pages had: 48 px on person, work, short story, magazine and issue pages, 64 px elsewhere,
   the theme's colours, fixed in the bottom right corner.
5. **Making it the default:** on 2026-12-08 the owner made every new page the default at once (branch `feature/new-ui-default`):
   `PageVersionSwitch` showed everyone the new page, admins could still switch to the old one with Shift+U (remembered per page
   type), and the switch button was gone. Removing the old pages and the switch was a later, separate step (rule 6).
6. **Old pages removed:** on 2026-12-20 the old pages, the switch and Shift+U were removed, with the backend endpoints only they
   called ([implementation/2026-12-20-retire-old-pages.md](implementation/2026-12-20-retire-old-pages.md)). The last commit with
   them is tagged `old-ui-last`.

## How to read and comment

- Start with [principles.md](principles.md): the rules every page follows (colours, type, chips, tabs, lists, mobile), and the build rules above.
- Each page has its own plan in [pages/](pages/). A plan has before/after screenshots, the problems found,
  the proposed layout, implementation steps and **open questions**. The open questions are where input is most useful.
- Mockups in [mockups/](mockups/) are static HTML pages with real data. Download one and open it in a browser;
  they don't need the app running. The yellow bar at the top switches between visitor, logged-in user and admin,
  and between the light and dark theme (by default they follow your system setting, like the site).
  Every plan's before/after table shows the mockup in both the light and the dark theme.
- Comment by opening a GitHub issue that names the plan (for example "UI redesign: person page"), or by commenting on the pull request that changes the plan.

## Status

| Page | Route | Plan | Status | Identity |
|---|---|---|---|---|
| Sovitukset (new) | `/sovitukset` | [sovitukset.md](pages/sovitukset.md) | Implemented 2026-12-05 on feature/sovitukset; book series adaptations built 2026-12-06 | Identity from the start (new page) |
| Person | `/people/:id` | [person.md](pages/person.md) | Agreed; new page in admin-only trial (Shift+U), 2026-11-24; Lehdet tab rebuilt 2026-12-03 | Old page removed, 2026-12-20; before: Default, 2026-12-08; Admin trial, 2026-11-24 (Lehdet tab 2026-12-03) |
| Work | `/works/:id` | [work.md](pages/work.md) | Agreed (revised 2026-11-23) | Old page removed, 2026-12-20; before: Default, 2026-12-08; Admin trial, 2026-11-24 |
| Person: visual identity (alternative) | `/people/:id` | [person-identity.md](pages/person-identity.md) | Proposal; implemented for the admin trial | Style plan; see Person |
| Work: visual identity (alternative) | `/works/:id` | [work-identity.md](pages/work-identity.md) | New page in admin-only trial (Shift+U), 2026-11-24 | Style plan; see Work |
| Front page: visual identity (alternative) | `/` | [front-identity.md](pages/front-identity.md) | New page in admin-only trial (Shift+U), 2026-11-25 | Style plan; see Front page |
| Edition link | `/editions/:id` | Part of [work.md](pages/work.md) (no separate page: it opens the work page with that edition highlighted) | Agreed | Old page removed, 2026-12-20; before: Default, 2026-12-08; Admin trial, with the work page |
| Short story | `/shorts/:id` | [short.md](pages/short.md) | Agreed; new page in admin-only trial (Shift+U) in the identity style, 2026-11-25 | Old page removed, 2026-12-20; before: Default, 2026-12-08; Admin trial, 2026-11-25 |
| Front page | `/` | [front-page.md](pages/front-page.md) | Agreed (revised 2026-11-23) | Old page removed, 2026-12-20; before: Default, 2026-12-08; Admin trial, 2026-11-25 |
| Search (menu dropdown and results page) | `/search` | [search.md](pages/search.md) | Agreed; menu search box live for everyone, results page in admin-only trial, 2026-11-28 | Old page removed, 2026-12-20; before: Default, 2026-12-08; Search box live; results page admin trial, 2026-11-28 |
| People list | `/people` | [people-list.md](pages/people-list.md) | Agreed; in admin-only trial, 2026-11-28 | Old page removed, 2026-12-20; before: Default, 2026-12-08; Admin trial, 2026-11-28 |
| Book index, works by type, non-fiction | `/bookindex`, `/nonfiction` | [book-index.md](pages/book-index.md) | Agreed; `/bookindex` in admin-only trial, 2026-11-26 | Old page removed, 2026-12-20; before: Default, 2026-12-08; Admin trial: `/bookindex` 2026-11-26, `/nonfiction` 2026-11-28 |
| Short story index | `/shortstoryindex` | [short-index.md](pages/short-index.md) | Agreed; in admin-only trial, 2026-11-28 | Old page removed, 2026-12-20; before: Default, 2026-12-08; Admin trial, 2026-11-28 |
| Magazines, magazine, issue | `/magazines`, `/magazines/:id`, `/issues/:id` | [magazines.md](pages/magazines.md) | Agreed; all three in admin-only trial, 2026-11-28 | Old page removed, 2026-12-20; before: Default, 2026-12-08; Admin trial, 2026-11-28 |
| Book series | `/bookseries`, `/bookseries/:id` | [bookseries.md](pages/bookseries.md) | Agreed; both in admin-only trial, 2026-11-28 | Old page removed, 2026-12-20; before: Default, 2026-12-08; Admin trial, 2026-11-28 |
| Publisher series | `/pubseries`, `/pubseries/:id` | [pubseries.md](pages/pubseries.md) | Agreed; both in admin-only trial, 2026-11-28 | Old page removed, 2026-12-20; before: Default, 2026-12-08; Admin trial, 2026-11-28 |
| Publishers | `/publishers`, `/publishers/:id` | [publishers.md](pages/publishers.md) | Agreed; `/publishers` and `/publishers/:id` in admin-only trial, 2026-11-26 | Old page removed, 2026-12-20; before: Default, 2026-12-08; Admin trial, 2026-11-26 |
| Awards | `/awards`, `/awards/:id` | [awards.md](pages/awards.md) | Agreed; both in admin-only trial, 2026-11-28 | Old page removed, 2026-12-20; before: Default, 2026-12-08; Admin trial, 2026-11-28 |
| Tags | `/tags`, `/tags/:id` | [tags.md](pages/tags.md) | Agreed; both in admin-only trial, 2026-11-28 | Old page removed, 2026-12-20; before: Default, 2026-12-08; Admin trial, 2026-11-28 |
| Latest additions, changes | `/latest`, `/changes` | [latest-changes.md](pages/latest-changes.md) | Agreed; both in admin-only trial, 2026-11-28 | Old page removed, 2026-12-20; before: Default, 2026-12-08; Admin trial, 2026-11-28 |
| Statistics | `/stats` | [../stats-plan.md](../stats-plan.md) | Done 2026-10-13; identity frame in admin-only trial, 2026-11-28 | Old page removed, 2026-12-20; before: Default, 2026-12-08; Admin trial, 2026-11-28 |
| Users, profile, admin | `/users`, `/users/:id`, `/admin` | [users-admin.md](pages/users-admin.md) | Agreed; all three in admin-only trial, 2026-11-28 | Old page removed, 2026-12-20; before: Default, 2026-12-08; Admin trial, 2026-11-28 |
| Login, password, FAQ | `/login`, `/register`, `/forgot-password`, `/faq` | [misc.md](pages/misc.md) | Agreed; account pages live for everyone, FAQ in admin-only trial, 2026-11-28 | Old page removed, 2026-12-20; before: Default, 2026-12-08; Account pages live; FAQ admin trial, 2026-11-28 |
| Book suggestions (Kirjaehdotukset) | `/suggestions` | [suggestions.md](pages/suggestions.md) | Agreed 2026-11-28 | Old page removed, 2026-12-20; before: Default, 2026-12-08; Admin trial, 2026-11-28 |
| Palaute (messages to the admins) | dialog on every page, `/omat-viestit`, admin tool | [feedback.md](pages/feedback.md) | Built on branch `feature/palaute` 2026-11-30, not released | New feature (identity look), for everyone on release |
| Work card (hover popup) | on `/suggestions`, front page latest additions | [work-popup.md](pages/work-popup.md) | Agreed and built 2026-11-29 (#102) | Old page removed, 2026-12-20; before: Default, 2026-12-08; Admin trial, 2026-11-29 (on the trial pages) |
| Admin edit dialogs (forms) | dialogs on work, edition, person, story and other pages | [forms.md](pages/forms.md) | Done 2026-11-29 (steps 1–6: no lost edits; labels, rows, editor; every form regrouped; pickers and prices; identity look and footer; wiki) | Default, 2026-11-29 (no trial, decided) |

Status values: **Not started** → **Reviewed** (current page looked at, problems listed) → **Proposal** (layout and mockup) →
**Agreed** (open questions answered) → **In progress** → **Done** (with the commit or PR).

Identity values (how far the page is in the identity style): **Not started** → **Admin trial** (built in identity style behind the
admin-only switch, with the date) → **Default** (everyone gets it, with the date; until 2026-12-20 the old page stayed behind Shift+U for admins) →
**Old page removed** (with the date). The statistics page was
finished in the older style and is still **Not started** here.

## Order of work

1. Agree on [principles.md](principles.md) using the person page as the first example.
2. Fix the site-wide issues listed there first (nav width, tab style, chip styles), since every page benefits.
3. Then the pages people visit most: person, work, edition, search, front page.
4. Then lists and indexes, then admin pages.

## TODO (from the trials, 2026-11-25)

Owner's notes on the person and work page trials, not done yet. The work page items are planned in
[work-identity.md, "Revision plan"](pages/work-identity.md#revision-plan-2026-11-25-the-record-and-the-printings-first):

- ~~**Work page title a bit smaller in general**~~ done 2026-11-25 (46 px).
- ~~**Descriptions closed by default**~~ done 2026-11-25 on both pages (the work page's button is "Asiasanat ja kuvaus").
- ~~**The work page's bookshelf closed by default**~~ the shelf was removed instead (owner, 2026-11-25).
- ~~**The person page's publication timeline closed by default**~~ the timeline was removed instead (owner, 2026-11-25).

## Later

Things agreed for after the redesign is implemented:

- **User settings page** (asked 2026-12-02, parked before planning): a logged-in user can change their user name and password,
  choose a colour scheme, and choose whether ownership marks show in lists. Open question: why hide ownership marks, and should it be
  one switch for the site or one per list? Findings from the first look:
  - **Colour scheme:** follow the browser / always light / always dark, saved with the account, overriding the browser setting
    (see the dark theme rule in [principles.md](principles.md)). Today dark mode is OS-only: 36 `prefers-color-scheme` queries in 27 CSS files,
    the two PrimeReact theme `<link media>` tags in `index.html` and `use-chart-theme.ts`. An override has to reach all of them: the largest part.
  - **User name:** login is by name and the JWT claims carry it, so a rename needs a new token and a uniqueness check;
    the `demo_admin` role is keyed on the name in `impl_users.py`.
  - **Password:** `password_error` and the forgot/reset e-mail flow exist; no change-while-logged-in endpoint. Ask for the current password.
  - **Storage:** the `user` table has no settings columns (migration needed).
  - **Ownership marks today:** book index rows (star), person page ("Omistat: …"), work card, work page "Omat" column, publisher and series pages.
- ~~**Work popup on the suggestions page**~~ planned 2026-11-29 as the shared work card ([work-popup.md](pages/work-popup.md), #102).
- **Change history for short stories,** like works and people have (see [short.md](pages/short.md)).
- **Original-year differences between translations:** find out why translations of the same story have different original years
  (e.g. *The Tell-Tale Heart* 1843 vs 1850). If they aren't errors, remove the admin note added by the short story plan.

## Adding a plan

Copy [_template.md](_template.md) to `pages/<page>.md`, take screenshots of the current page at 1400 px and 390 px wide
into `images/<page>/`, and update the status table above.
