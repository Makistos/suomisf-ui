# Sarjat lists the series with printings and years, every column sorts

- **Spec:** `tests/admin/publisher-new.spec.ts`
- **Page:** `/publishers/:id?valilehti=sarjat`
- **Role:** admin
- **Data:** publisher 387
- **Checks:** series tab from the API, sorting by every column, linked series, URL state
- **Code:** `44f3fd4d`

**Aim:** the publisher's series are listed and can be sorted.

**Steps:**

1. Open *Sarjat*: as many rows as in the API, by name.
2. Sort by printings: the biggest first; again: rising. Sort by years and by name.
3. Back to *Painokset*: a plain URL.
