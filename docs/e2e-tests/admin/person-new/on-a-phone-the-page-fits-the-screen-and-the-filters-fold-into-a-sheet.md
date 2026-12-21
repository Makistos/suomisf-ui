# on a phone the page fits the screen and the filters fold into a sheet

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id`
- **Role:** admin
- **Data:** person 2286
- **Checks:** no sideways scroll on a phone, filters in a sheet
- **Code:** `3d42300d`

**Aim:** on a phone the filters don't take the screen.

**Steps:**

1. At 390 px wide the page does not scroll sideways and the name filter is hidden.
2. *Suodata ja järjestä* opens it in a sheet.
