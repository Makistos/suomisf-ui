# Sovituslinkit puuttuvat lists works with a Sovitukset tag and no TMDb, IMDb or Wikidata link

- **Spec:** `tests/admin/admin-tools.spec.ts`
- **Page:** `/admin?tyokalu=sovituslinkit`
- **Role:** admin
- **Data:** none of its own
- **Checks:** works without adaptation links, results checked in the API
- **Code:** `d2dacb39`

**Aim:** the tool finds works tagged as filmed that have nothing to read the film from.

**Steps:**

1. Ask for five works.
2. Each has the film or series tag, and no TMDb, IMDb or Wikidata link in the API.
