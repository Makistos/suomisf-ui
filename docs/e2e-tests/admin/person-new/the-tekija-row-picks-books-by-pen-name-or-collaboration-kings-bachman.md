# the Tekijä row picks books by pen name or collaboration; King's Bachman books

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id?tekija=…`
- **Role:** admin
- **Data:** person 2286
- **Checks:** credit chips with counts, URL state, clearing
- **Code:** `81500eeb`

**Aim:** books under a pen name or with others can be picked out.

**Steps:**

1. The row has the own name, the pen name and three collaborations with their counts.
2. Choose Richard Bachman: two books, each with a note. *Tyhjennä*: 81.
