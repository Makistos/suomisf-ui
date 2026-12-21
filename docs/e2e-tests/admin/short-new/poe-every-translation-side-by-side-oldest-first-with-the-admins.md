# Poe: every translation side by side, oldest first, with the admin's original-year note

- **Spec:** `tests/admin/short-new.spec.ts`
- **Page:** `/shorts/:id`
- **Role:** admin
- **Data:** story 714 (Poe, Kielivä sydän)
- **Checks:** table of translations, current one marked, differing original years noted for an admin, link to another translation
- **Code:** `853fb632`

**Aim:** all Finnish translations of the story can be compared.

**Steps:**

1. The table has four translations, the oldest first, with translator and year.
2. This page's translation is marked and isn't a link; the others are.
3. The admin's note tells that the original years differ.
4. Click another translation: its page opens.
