# Retiring the old pages

**Status (2026-12-20):** carried out the same day on `feature/retire-old-pages`
in both repos (the owner: "remove the old version now"), merged to master
the same day (ui `a1d6dc5`, suomisf `7e8a2bd1`).
Steps 1 and 4 went into the deletion (old-only CSS deleted, not moved).
The owned-books PDF export moved to the new profile page as *Lataa PDF*
(every list, the CSV's columns, an embedded font).

**Goal:** remove the old pages and the version switch once the new identity
pages have proven themselves. Since 2026-12-08 (merge `691b06e`) the new
pages are the default for everyone and the old ones are only an admin
fallback behind Shift+U, but they still cost: about 56 files / 8,400 lines
(17 % of the frontend) are reachable only through them, including the
largest copy-paste cluster (the three contributor editors and
image-gallery), and changes such as Sovitukset were made to both work pages.

**Decision (owner, 2026-12-20, morning):** keep the old pages for now;
plan the deletion. **Later the same day:** remove them now. Steps 1–5 can
be done any time and keep the old pages working; steps 6–12 are the
deletion, on one branch per repo (`feature/retire-old-pages`).

## Before deletion (old pages keep working)

1. Freeze: new features and fixes go to the new pages only; old pages get
   only crash fixes.
2. Move the helpers the new pages borrow from old files into shared
   modules: `useEffectiveWorkId` and `EditionListItem`
   (`features/work/routes/work-page.tsx`), `TABS`
   (`features/stats/routes/stats.tsx`), `MergeTagsDialog`
   (`features/tag/routes/sftag.tsx`).
3. Delete the code that is already unused (11 files, 184 lines on
   2026-12-20: `form-tri-state-checkbox`, `form-multi-select`,
   `magazine-list`, `index.css`, `identity-fonts/fonts.css`, empty
   barrels), after checking that no CSS is imported some other way.
4. `App.css`: find the selectors only old files use and move them to an
   `old-pages.css` that the old pages import, so they go with them.
5. Backend: list the endpoints only old pages call; keep them until
   deletion day.

## Deletion day

6. Parity check: compare each old page with its new one, admin tools first
   (e.g. the old person page's contributor tabs). Anything missing is built
   or dropped on the owner's word.
7. Tag the last commit with the old pages (`old-ui-last`) so they can be
   looked up or restored.
8. Routes in `src/index.tsx` point straight at the new pages. Delete the 21
   switch files, `PageVersionSwitch`, the 33 version keys in
   `utils/page-version.ts`, the Shift+U handler and their unit tests.
9. List the files reachable only through the old pages again (import graph
   from `src/index.tsx`, without the switches' static imports and the
   barrels' re-exports of old pages), then delete the 30 old pages, those
   files and the barrel re-exports.
10. Tests: delete `tests/old-pages/` (23 specs) and
    `tests/admin/new-ui-switch.spec.ts`; drop the `uusi` localStorage setup
    from the other specs and fixtures (about 53 test files mention the
    version keys).
11. Backend: remove the old-only endpoints with their tests; update
    `tests/TEST_DOCUMENTATION.md`, regenerate `tests/API_COVERAGE.md`.
12. Docs: the Identity column in `docs/ui-redesign/README.md`; wiki
    Ylläpito and SuomiSF-ohje (they mention Shift+U).

Optional, as a separate commit: drop the `-new` suffixes (file moves only).

## Verify

- tsc, oxlint, Vitest, full E2E in Chromium and Firefox; the backend full
  suite if endpoints were removed.
- The import graph shows no code reachable only through old pages; compare
  the bundle size before and after.
- Click through every route on dev as a visitor, a signed-in user and an
  admin.

## Ship

- Security build scan for both repos, push on the owner's yes.
- Deploy the frontend first, then the backend: the old frontend may still
  call removed endpoints.
- Rollback: revert the merge, or restore files from `old-ui-last`.
