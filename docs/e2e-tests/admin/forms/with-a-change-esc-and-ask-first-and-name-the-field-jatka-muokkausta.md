# with a change, Esc and × ask first and name the field; Jatka muokkausta keeps it, Hylkää muutokset closes

- **Spec:** `tests/admin/forms.spec.ts`
- **Page:** `/works/:id`, work form
- **Role:** admin
- **Data:** work 10 (Vihreä matka); nothing is saved
- **Checks:** question before discarding, changed fields named, staying and discarding
- **Code:** `6fab22fc`

**Aim:** changes aren't lost by accident.

**Steps:**

1. Change a field and press Esc: the question names the field. *Jatka muokkausta*: the text is still there.
2. Change another and click ×: both are named. *Hylkää muutokset*: the form closes.
3. Open the form again: nothing was saved.
