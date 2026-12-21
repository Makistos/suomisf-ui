# a domestic award has no caveat; admin tools open the edit form and the import

- **Spec:** `tests/admin/award-new.spec.ts`
- **Page:** `/awards/:id`, award form
- **Role:** admin
- **Data:** award 8 (Tähtivaeltaja)
- **Checks:** domestic award without the note, form opens from the SpeedDial, import entry
- **Code:** `a0313749`

**Aim:** a domestic award has no note about what is left out, and admins have their tools.

**Steps:**

1. Open the award: *Kotimainen palkinto* and no note.
2. *Muokkaa* opens the form. If the award has a source, *Tuo voittajat* is in the SpeedDial.
