# the admin page: the tool buttons on top, one tool at a time in the URL, quick actions

- **Spec:** `tests/admin/user-pages-new.spec.ts`
- **Page:** `/admin`
- **Role:** admin
- **Data:** none of its own
- **Checks:** tool buttons on top, one tool at a time, URL state, quick actions
- **Code:** `d4b930f8`

**Aim:** the admin page shows one tool at a time, each with its address.

**Steps:**

1. Open the page: seven buttons, *Palaute* is open and has no heading of its own.
2. Open the tag pairs, the missing links and the Kirjasampo check: the URL and the tool follow. The check isn't started.
3. Open a tool by its address: its button is marked.
4. *Uusi henkilö* opens the form; *Muutokset* links to the changes.
