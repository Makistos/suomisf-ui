# the story form has no Poista; the story page deletes from its admin menu

- **Spec:** `tests/admin/forms.spec.ts`
- **Page:** `/shorts/:id`, story form
- **Role:** admin
- **Data:** the first story of the index
- **Checks:** delete only in the SpeedDial
- **Code:** `86b4f522`

**Aim:** a story is deleted from the page, not from its form.

**Steps:**

1. The SpeedDial has *Poista*. Open *Muokkaa*: the form has no such button.
