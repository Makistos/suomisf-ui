# main search finds a work by title and opens it

- **Spec:** `tests/anon/search.spec.ts`
- **Page:** `/`, `/works/:id`
- **Role:** visitor
- **Data:** work 10 (Vihreä matka)
- **Checks:** main menu search, *Vain nimet* on by default, hit opens the work
- **Code:** `fab1530c`

**Aim:** a title typed in the main search leads to the work.

**Steps:**

1. Type "Vihreä matka" in the main search: one hit, because only names are searched.
2. Click it: work 10 opens.
