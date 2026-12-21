# domestic and foreign tables with years, winners and categories from the list; the caveat as a note

- **Spec:** `tests/admin/awards-new.spec.ts`
- **Page:** `/awards`
- **Role:** admin
- **Data:** Hugo
- **Checks:** totals, domestic and foreign lists, row's years, winners and categories from the API, clamped description
- **Code:** `20e4615f`

**Aim:** the list tells what each award is at a glance.

**Steps:**

1. Open the page: the lead counts domestic and foreign awards, and the note tells what is left out.
2. Both headings are there and every award has a row.
3. Hugo's row has its years, winners, categories and link; the description is cut to two lines.
