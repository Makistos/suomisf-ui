# the search opens the search results with "Vain nimet", shared with the menu search

- **Spec:** `tests/admin/front-new.spec.ts`
- **Page:** `/`
- **Role:** admin
- **Data:** search "Maameren velho"
- **Checks:** search from the front page, *Vain nimet* off and remembered, example search link
- **Code:** `b6fc0811`

**Aim:** the front page's search leads to the results and shares its setting with the menu's.

**Steps:**

1. Search a title: the results page opens with the names-only choice in the URL.
2. Go back to the front page and turn *Vain nimet* off: the browser remembers it.
3. The example *Tähtivaeltaja* links to its search.
