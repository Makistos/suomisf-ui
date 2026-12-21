# an IMDb-only link and an unread link; outside links open in a new tab

- **Spec:** `tests/anon/adaptations.spec.ts`
- **Page:** `/sovitukset`
- **Role:** visitor
- **Data:** E2E seed: Hohto (film and an IMDb-only link), Teemestarin kirja (unread link)
- **Checks:** IMDb-only line, unread line, links in a new tab, TMDb credit
- **Code:** `01c92986`

**Aim:** links whose details are missing are shown honestly, and TMDb gets its credit.

**Steps:**

1. Hohto has the 1980 film with TMDb and IMDb links and a line *IMDb-linkki, ei tietoja*.
2. The IMDb-only link has the right address and opens in a new tab.
3. Teemestarin kirja says its details haven't been read yet.
4. The TMDb logo and the required credit text are on the page.
