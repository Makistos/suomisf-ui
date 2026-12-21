# name search, type chips and "Vain luetteloidut" filter in the URL; Tyhjennä clears

- **Spec:** `tests/admin/magazines-new.spec.ts`
- **Page:** `/magazines`
- **Role:** admin
- **Data:** none of its own
- **Checks:** name search, type chips, catalogued only, URL state, reload, clearing
- **Code:** `fbca32dd`

**Aim:** the list can be narrowed and the view is kept.

**Steps:**

1. Search "tähti", then choose *SF-lehdet*: the rows and the URL follow.
2. *Vain luetteloidut*: only magazines with issues, also after a reload.
3. *Tyhjennä*: the URL is `/magazines`.
