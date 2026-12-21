# each gallery opens over a dark overlay with working arrows and close, whichever opens first

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`, cover gallery
- **Role:** admin
- **Data:** work 3964 (Atuanin holvihaudat, two covers)
- **Checks:** gallery over a dark background, arrows and closing work in either order
- **Code:** `d5fd6321`

**Aim:** both galleries of the page work, whichever is opened first.

**Steps:**

1. Open the row's gallery and then the header's; reload and do it in the other order.
2. Each time there is one dark background on top of the page, the arrow goes to the next cover and the gallery closes.
