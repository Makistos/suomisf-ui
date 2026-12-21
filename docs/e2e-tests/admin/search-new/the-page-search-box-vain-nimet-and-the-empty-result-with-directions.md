# the page search box, "Vain nimet" and the empty result with directions

- **Spec:** `tests/admin/search-new.spec.ts`
- **Page:** `/search`
- **Role:** admin
- **Data:** searches "asimov" and "qwxzzy"
- **Checks:** page's own search box, empty result with directions, *Vain nimet* off and remembered
- **Code:** `dfc806e1`

**Aim:** a search without hits helps the reader on.

**Steps:**

1. Type "qwxzzy" in the page's search box and press Enter: the URL follows and the page says there are no results, with a link to the stories.
2. *Hae myös kuvauksista ja muista teksteistä*: the search is done on all text and *Vain nimet* is off and stored so.
