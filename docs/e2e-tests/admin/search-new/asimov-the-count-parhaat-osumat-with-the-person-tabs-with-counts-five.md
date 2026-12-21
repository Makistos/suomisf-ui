# "asimov": the count, Parhaat osumat with the person, tabs with counts, five per group and "Näytä kaikki"

- **Spec:** `tests/admin/search-new.spec.ts`
- **Page:** `/search`
- **Role:** admin
- **Data:** search "asimov" (21 hits)
- **Checks:** total, best hits, tabs with counts, five rows a group, match marked, *Näytä kaikki*, URL state
- **Code:** `897e3cc9`

**Aim:** the results page gives an overview and leads to all hits of a type.

**Steps:**

1. Open the search: 21 hits; four best hits, the person Isaac Asimov among them.
2. The tabs have the counts 21, 12, 6, 2 and 1.
3. The works group shows five rows; an anthology names its editors, no blurb is repeated and the match is marked.
4. *Näytä kaikki 12*: the URL gets `tyyppi=teokset` and 12 rows are shown.
