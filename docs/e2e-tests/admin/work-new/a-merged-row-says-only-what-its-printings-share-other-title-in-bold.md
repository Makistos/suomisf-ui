# a merged row says only what its printings share: other title in bold, publisher, translators, binding and jackets (Hobitti)

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`
- **Role:** admin
- **Data:** work 1505 (Hobitti)
- **Checks:** merged row tells only what its printings share, printing's row in the agreed order, linked illustrator, publisher once
- **Code:** `2860e20b`

**Aim:** a merged row doesn't claim of all printings what is true of one.

**Steps:**

1. The second edition's row has the other title, publisher, translator, binding and jackets, but no notes, artists or pages.
2. Open it: the first printing's row has title, publisher, translator, credits and notes in order, and the jacket with the binding.
3. The fourth edition's row names the publisher once and the series under it.
