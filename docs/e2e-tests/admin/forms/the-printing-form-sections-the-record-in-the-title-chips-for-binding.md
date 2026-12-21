# the printing form: sections, the record in the title, chips for binding and covers, Lähde as it renders

- **Spec:** `tests/admin/forms.spec.ts`
- **Page:** `/works/:id`, printing form
- **Role:** admin
- **Data:** work 10's printing; nothing is saved
- **Checks:** sections in order, record in the title, binding and cover chips, source shown as text and edited on request
- **Code:** `9f4c7203`

**Aim:** the printing form is arranged as agreed.

**Steps:**

1. Open the form: its title names the printing and the five sections are in order.
2. Binding, dust jacket and overlapping covers are chosen chips.
3. The source is shown with its bold text; *Muokkaa lähdettä* opens it as code.
