# a type tab sorts by relevance, title or year; the tab and order survive reload and back

- **Spec:** `tests/admin/search-new.spec.ts`
- **Page:** `/search?tyyppi=teokset`
- **Role:** admin
- **Data:** search "aikakone"
- **Checks:** sorting by year and title, URL state, reload, type tab, Back
- **Code:** `3153ac87`

**Aim:** the order and the tab the reader chose are kept.

**Steps:**

1. Sort by year: the years rise and the order is in the URL, also after a reload.
2. Open the tab *Henkilöt* and go back: *Teokset* is selected.
3. Sort by name: the titles are in Finnish order.
