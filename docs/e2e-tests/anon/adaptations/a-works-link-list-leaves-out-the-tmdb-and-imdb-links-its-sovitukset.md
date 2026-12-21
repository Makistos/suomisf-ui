# a work's link list leaves out the TMDb and IMDb links its Sovitukset shows; other links stay

- **Spec:** `tests/anon/adaptations.spec.ts`
- **Page:** `/works/:id`
- **Role:** admin, visitor
- **Data:** works 2949 and 5332, E2E seed links
- **Checks:** link list without adaptation links, other links kept
- **Code:** `64aff8bd`

**Aim:** a link shown under Sovitukset isn't repeated in the work's link list.

**Steps:**

1. As a visitor open work 2949: no TMDb or IMDb link outside the Sovitukset section, but the other links are there.
2. As an admin open work 5332: no TMDb link outside the section, and the link list still has links.
