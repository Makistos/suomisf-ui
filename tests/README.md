# E2E test suite

Playwright specs covering anonymous, logged-in-user, and admin flows against
a disposable test database restored from the backend's golden dump (see
`../suomisf/tests/TEST_DOCUMENTATION.md`, "Test data (golden dump)"). See `../TEST_PLAN.md` for the design
rationale; this file is about running and writing the tests.

## Running it

- `npm run test:e2e` — the normal run: chromium, then firefox, sequentially
  (see "Concurrency" below for why not in parallel).
- `npm run test:e2e:password-reset` — `tests/user/password-reset.spec.ts`
  only. It temporarily changes `Test User`'s password, which every other
  `userPage`-fixture test depends on being fixed, so it's excluded from the
  runs above and must be run alone.
- `npx playwright test tests/admin/work.spec.ts` — any single file/dir.

Each run's `globalSetup` (`tests/global-setup.ts`) restores `suomisf_test`
from the golden dump (never the live dev DB), seeds `Test Admin`/`Test User`, builds the frontend,
and starts a throwaway backend (`:5001`) + frontend (`:3100`) — your normal
dev servers on `:3000`/`:5000` are never touched.

## Fixtures (`tests/fixtures/`)

- `userPage` / `adminPage` (`auth.ts`) — pre-authenticated pages (API login +
  `localStorage` injection, not the login form) for `Test User` / `Test Admin`.
- Plain `page` (`guard.ts`) — anonymous, or used by the two specs that need
  to drive the real login form.
- `PAGES` and `watchApi()` (`pages.ts`): an address of every page type, and a
  check that no API request failed. Most pages show their frame and heading
  even without data. Used by `anon/a11y` (visitor) and `user/pages`; a new page
  type goes into both.
- All three are guarded by `guardPage()` (`guard.ts`): a test fails on any
  uncaught page error or unhandled rejection, React's "Maximum update depth
  exceeded", or the same API request (method + URL + body) 15 times within
  5 s — the signature of an effect re-running endlessly. Import `test` from
  `../fixtures/guard` (or `../fixtures/auth`), not `@playwright/test`, so new
  specs get it too.

## What each test does

`docs/e2e-tests/README.md` lists every test; each has a file of its own with
its aim, page, data, checks and steps. How to keep them up: "E2E test
descriptions" in `../CLAUDE.md`.

- `tests/anon/`: a visitor, read-only.
- `tests/user/`: a logged-in regular user (`Test User`).
- `tests/admin/`: a logged-in admin (`Test Admin`), and a few checks of what
  others see. These tests create data named `E2E_TEST_...` for debuggability.
  No cleanup logic is needed: the whole `suomisf_test` database is restored
  from the golden dump again before the next run.

## Coverage gaps

- External services (shops, Kirjasampo, award sources) are never called:
  `pricing`, `kirjasampo-import` and `award-admin` answer those requests
  with `page.route`. The face-detection image picker (face-api.js, to be
  replaced) has no test.
- `npm run test:e2e:coverage` (below) shows what else no test reaches.
- Award-winner *ISFDB* import has no frontend UI yet at all (still
  design-stage per project memory), so there's nothing to test.

## Concurrency

`playwright.config.ts` caps `workers` at 8 and runs chromium/firefox as two
sequential `playwright test` invocations rather than one concurrent run.
The E2E backend runs with `--workers 16` (tuned up from gunicorn's default
of 1 across this project). At these settings the suite is stable per run
(96/96 in both browsers, 2026-10-05); the residual occasional flake is `ownership.spec.ts` or
`profile.spec.ts` timing out mid-`Rating`-widget interaction under load —
a re-run resolves it. See the git log for the tuning history if this
degrades again as more specs get added.

## Accessibility checks

`expectAccessible(page, { include? })` (`tests/fixtures/axe.ts`) runs axe
with the WCAG 2.1 A and AA rules on the page as it is (after animations
finish) and fails on any violation, listing rule, element and markup.
Use it in new specs for new pages and dialogs. Two documented exceptions:

- PrimeReact's Menubar puts `aria-level` on menu items, and Quill's
  editor pickers have no names: library markup, filtered by exact match.
- `link-in-text-block` is off: links inside text lines (e.g. the publisher
  in "Otava 1990") differ from the text by colour only (1.1:1 where WCAG
  wants 3:1), because links have no resting underline. Open decision.

Most fixes are global, in `src/App.tsx`: Finnish `aria` labels and `close`
in the PrimeReact locale (PrimeReact's own locales lack `close`,
`expandLabel`, `collapseLabel`, `selectLabel`, `unselectLabel`), and
`PrimeReact.pt` defaults that name spinners, the SpeedDial button, dialog
maximise buttons and icon-only buttons with a tooltip.

## Frontend coverage from the E2E run

```bash
npm run test:e2e:coverage     # Chromium, 4 workers
```

Builds the E2E frontend with Istanbul counters (`vite-plugin-istanbul`,
only when `E2E_COVERAGE` is set) and collects `window.__coverage__` from
every test page (`tests/fixtures/coverage.ts`); monocart-coverage-reports
writes `coverage/e2e/index.html` plus `coverage-summary.json` and prints a
summary. Every `src/` file is listed, those no test loads at 0 %. Normal
E2E runs are not instrumented.

Each page load has its own counters, which disappear with it, so the
fixture hands them over on `beforeunload` (through a raw CDP binding:
Playwright's `exposeFunction` and Chromium's `pagehide`/`unload` both drop
the call) and again when the test ends. Chromium's built-in V8 coverage
can't be used for this: it only reports scripts of the page that is
loaded when it is read, so a test that ends on another page loses
everything before it.

2026-10-05: 69.9 % of lines, 65.7 % of functions, 54.9 % of branches
(was 58.6 / 53.0 / 44.5 before the search, history, person tab, pricing,
omnibus, site stats, registration, award and import specs).
