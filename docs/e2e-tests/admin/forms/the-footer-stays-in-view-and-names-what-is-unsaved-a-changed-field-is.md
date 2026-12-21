# the footer stays in view and names what is unsaved; a changed field is marked; Peruuta asks like Esc

- **Spec:** `tests/admin/forms.spec.ts`
- **Page:** `/works/:id`, work form
- **Role:** admin
- **Data:** work 10; nothing is saved
- **Checks:** footer in view, unsaved fields named and marked, undone change, *Peruuta* asks like Esc
- **Code:** `3c08ee78`

**Aim:** the admin always sees what is unsaved and how to save it.

**Steps:**

1. At 1400 × 900 the form is 760 px wide and longer than the window, and its two buttons are in view.
2. Change two fields: the footer names both and both are marked. Put one back: one is left.
3. *Peruuta* asks; stay, then discard. Without changes *Peruuta* closes at once.
