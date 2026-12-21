# the prices dialog keeps its own buttons and has no empty footer

- **Spec:** `tests/admin/forms.spec.ts`
- **Page:** `/works/:id`, printing's price dialog
- **Role:** admin
- **Data:** work 10
- **Checks:** no empty footer
- **Code:** `b9413f1f`

**Aim:** the price dialog has its own buttons only.

**Steps:**

1. Open the dialog: *Lisää hinta* is there and the common footer isn't.
