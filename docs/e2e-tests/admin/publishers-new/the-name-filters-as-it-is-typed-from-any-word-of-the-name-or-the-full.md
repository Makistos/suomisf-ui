# the name filters as it is typed, from any word of the name or the full name; Tyhjennä clears

- **Spec:** `tests/admin/publishers-new.spec.ts`
- **Page:** `/publishers`
- **Role:** admin
- **Data:** searches "söderström" and "werner"
- **Checks:** name search over names and full names, URL state, reload, clearing
- **Code:** `e0b99973`

**Aim:** a publisher is found by any word of its names.

**Steps:**

1. Type "söderström": the matching rows, WSOY among them, and the count tells how many of all.
2. Type "werner": only WSOY, also after a reload.
3. *Tyhjennä*: all rows and a plain URL.
