# a single cover is large enough and opens at full size when clicked

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`, image preview
- **Role:** admin
- **Data:** work 185 (Tuulen tavoittelua, one cover)
- **Checks:** cover opens in full size, no gallery for one cover
- **Code:** `f3b769cd`

**Aim:** a single cover is large enough to see and opens in full.

**Steps:**

1. The table's cover is at least 44 px wide and a small copy. *Suurenna kuva* opens the original; Esc closes it.
2. The header's cover opens the same way. There is no gallery and no cover to choose.
