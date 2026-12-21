# a big group opens at A; letters, Kaikki and 0–9 land in the URL and survive reload

- **Spec:** `tests/admin/tags-new.spec.ts`
- **Page:** `/tags?ryhma=aiheet`
- **Role:** admin
- **Data:** none of its own
- **Checks:** letter bar, URL state, reload, Back
- **Code:** `e8b50c29`

**Aim:** a big group is browsed a letter at a time.

**Steps:**

1. Open *Aiheet*: the letter A is chosen and every tag starts with it.
2. Choose Ä, reload: still Ä. Choose *0–9* and *Kaikki*: each is in the URL, and all are over 1,000.
3. Go back: *0–9* again.
