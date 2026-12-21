# ten suggestions at once; choices narrow the count and the options, in the URL; removing a chip undoes it

- **Spec:** `tests/admin/suggestion-new.spec.ts`
- **Page:** `/suggestions`
- **Role:** admin
- **Data:** none of its own
- **Checks:** ten suggestions, genre, decade and subgenre chips with counts, URL state, reload, removing a choice, starting over
- **Code:** `e642cffd`

**Aim:** each choice narrows the suggestions and can be undone.

**Steps:**

1. Open the page: ten suggestions; *Aloita alusta* can't be used yet.
2. Choose *Science Fiction* and the 1980s: the number falls each time, the URL follows and every suggestion fits.
3. Choose a subgenre: the number is the one on its chip, also after a reload.
4. Remove the decade, then *Aloita alusta*: the URL and the number are as at the start.
