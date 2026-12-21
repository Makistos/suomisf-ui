# books without a cover, or whose cover fails to load, show a plain cloth binding

- **Spec:** `tests/admin/front-new.spec.ts`
- **Page:** `/`
- **Role:** admin
- **Data:** every image fails; the first drawn book has no cover
- **Checks:** cloth binding instead of a missing cover
- **Code:** `c15ffdbd`

**Aim:** missing or broken covers don't leave holes.

**Steps:**

1. Make all images fail and open the page: the shelf, the card and the small covers show plain bindings, no images.
2. The card's binding has the shelf's colour, and the card doesn't tell a cover's source.
