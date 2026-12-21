# Lehdet: issues without a cover get a placeholder and stay out of the gallery (Leinonen)

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id?osio=lehdet`
- **Role:** admin
- **Data:** person 2370 (editor of 53 issues, some without a cover)
- **Checks:** placeholder for a missing cover, gallery only of real covers, axe
- **Code:** `beb285fb`

**Aim:** issues without a cover don't leave holes in the gallery.

**Steps:**

1. Open the tab: rows without a cover have a placeholder.
2. Open the gallery: as many covers as there are pictures in the list.
3. Scan the page with axe: no violations.
