# admin shorts picker loads stories and can add one to the list

- **Spec:** `tests/admin/shorts-picker.spec.ts`
- **Page:** `/works/:id`, story picker
- **Role:** admin
- **Data:** work 50 (Ihmisen paluu, 5 stories); nothing is saved
- **Checks:** current stories listed, person search loads their stories, unsaved changes asked about
- **Code:** `adeb6f81`

**Aim:** the story picker loads its lists and doesn't drop changes silently.

**Steps:**

1. Open *Muokkaa novelleja*: the five stories are listed.
2. Choose Waltari, then one of the stories, and add it: six stories.
3. Press Esc: the dialog asks; *Hylkää muutokset* closes it.
