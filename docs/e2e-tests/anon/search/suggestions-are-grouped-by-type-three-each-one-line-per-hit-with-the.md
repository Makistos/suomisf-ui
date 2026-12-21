# suggestions are grouped by type, three each, one line per hit with the match marked; a hit opens without a reload

- **Spec:** `tests/anon/search.spec.ts`
- **Page:** `/`, `/people/:id`
- **Role:** visitor
- **Data:** search "asimov"
- **Checks:** suggestions grouped by type, at most three each, match marked, one-line rows, no page reload
- **Code:** `a2ed0c6e`

**Aim:** the suggestions give a compact overview of every type.

**Steps:**

1. Type "asimov": groups for works, stories, people and magazines with 3, 3, 2 and 1 hits.
2. The match is marked, an anthology names its editors, kind and year, and each row is one line high.
3. Click *Asimov, Isaac*: his page opens without a reload.
