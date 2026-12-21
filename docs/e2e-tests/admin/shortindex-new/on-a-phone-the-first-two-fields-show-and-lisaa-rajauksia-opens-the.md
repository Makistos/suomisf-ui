# on a phone the first two fields show and "Lisää rajauksia" opens the rest; no accessibility violations

- **Spec:** `tests/admin/shortindex-new.spec.ts`
- **Page:** `/shortstoryindex?henkilo=…`
- **Role:** admin
- **Data:** Sinisalo
- **Checks:** site background, axe, folded filters and no sideways scroll on a phone
- **Code:** `a87ee792`

**Aim:** the page looks like the site, is accessible and starts with the main fields on a phone.

**Steps:**

1. The page's background is the site's own and axe finds no violations.
2. At 390 px wide the person field shows and the types don't; *Lisää rajauksia* opens them.
3. The page does not scroll sideways.
