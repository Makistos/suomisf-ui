Application uses PrimeReact component library. Always suggest components in it if suitable components are available.

## Architecture

- This is the frontend (React + TypeScript + Vite). The backend is a separate
  checkout at `../suomisf` (Flask + PostgreSQL).
- Dev servers: frontend on http://localhost:3000 (`npm start`), backend API on
  http://localhost:5000. The frontend reads `VITE_API_URL` / `VITE_IMAGE_URL`
  from `.env.development`.
- Run the backend with gunicorn against `wsgi:app` (the `suomisf:app` entrypoint
  is stale and fails to import). It does not auto-reload — after backend `.py`
  changes run `kill -HUP $(cat /tmp/gunicorn.pid)`.
- Backend DB is PostgreSQL, tables in the `suomisf` schema. Schema changes are
  hand-written numbered SQL files in `../suomisf/migrations/NNN_*.sql`, applied
  manually against the dev DB (not Alembic autogenerate).

## Conventions

- Feature-based structure under `src/features/<feature>` (components, routes,
  types, hooks). Shared UI in `src/components`, API helpers in `src/services`
  (`getApiContent` / `postApiContent` / … in `user-service.tsx`) and `src/api`.
- Run `npx tsc --noEmit` to typecheck before committing.
- Lint with `npm run lint` (oxlint, config in `.oxlintrc.json`; ESLint/typescript-eslint
  can't parse with TypeScript 7). Unit tests: `npm test` (Vitest, `src/**/*.test.ts(x)` and `scripts/**/*.test.ts`);
  E2E: `npm run test:e2e` (Playwright, `tests/`). All checks run locally, no hosted CI.
- Admin-only UI is gated with `isAdmin(user)` (role === 'admin').

## E2E test descriptions

- Every Playwright test has a description, `docs/e2e-tests/<role>/<spec>/<test>.md`
  (aim, page, data, checks, steps). Adding, changing, renaming or deleting a test
  includes its file, in the same commit; `npm test` fails when they differ.
- New or renamed test: `npm run docs:e2e new` writes a skeleton to fill in (after a
  rename move the old text over and delete the old file). Changed test: correct the
  text, then `npm run docs:e2e accept <file>`. Deleted test: delete its file.
- `npm run docs:e2e` rewrites the index (`docs/e2e-tests/README.md`) and lists what
  is missing. Before writing a test, look in the index for one that already does it.

## Search

- The main search bar (`src/components/mainmenu.tsx`) calls
  `GET /api/search/<term>`; `?titles=1` restricts matching to title/name fields
  (the "Vain nimet" checkbox, on by default, persisted in localStorage). The
  backend uses PostgreSQL full-text search with the Finnish `voikko` config, so
  terms are morphologically stemmed and compounds split (e.g. "maailma" →
  "ilma"). Results carry an author line for works, editions and short stories.

## Pricing (second-hand book prices)

- Price sources are pluggable via the backend provider registry
  `../suomisf/app/price_providers.py` (each source wires search / fetch /
  scrape_single). Current sources: Antikvaari, Antikka, Antikvariaatti,
  Lukuhetki, Kampin kirjakauppa. Oranssi Planeetta's scraper stays registered
  but is hidden from both source pickers (`HIDDEN_SOURCES` in
  antikvaari-product-picker.tsx; filtered by name in
  edition-prices-dialog.tsx). WooCommerce shops (antikka, oranssiplaneetta)
  share `_scrape_woocommerce` / `_woocommerce_search`.
- The work-page picker is
  `src/features/work/components/antikvaari-product-picker.tsx` (source selector
  order in `SOURCE_ORDER`); stored prices show in
  `src/features/edition/components/edition-prices-dialog.tsx`.

## Wiki (user and admin documentation)

- The user documentation is the GitHub wiki, cloned at `../suomisf-ui.wiki`:
  `SuomiSF‐ohje.md` (user guide), `Ylläpito.md` (admin guide) and `Home.md`.
  Server-side admin tasks are in `docs/ADMIN_GUIDE.md`.
- Every time a change alters UI or logic that the wiki describes (labels,
  buttons, dialogs, workflows, what a search or filter returns, limits,
  who can do what), update the wiki as part of the same task: grep the wiki
  for the feature's Finnish labels, fix the text, and retake affected
  screenshots (`images/ohje/`, `images/yllapito/`, from the E2E stack logged
  in as Test Admin). Commit and push the wiki; no need to ask first.
- Also add new user-visible features to the right section. In the final
  summary say what was updated in the wiki, or that nothing needed it.
