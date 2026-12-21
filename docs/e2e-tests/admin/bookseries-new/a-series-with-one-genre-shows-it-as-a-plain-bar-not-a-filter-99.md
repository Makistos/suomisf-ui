# a series with one genre shows it as a plain bar, not a filter (#99)

- **Spec:** `tests/admin/bookseries-new.spec.ts`
- **Page:** `/bookseries/:id`
- **Role:** admin
- **Data:** series 488 (one genre)
- **Checks:** single genre is not a filter
- **Code:** `d6862a91`

**Aim:** a filter that would change nothing isn't offered (#99).

**Steps:**

1. The side has one genre bar, and it isn't a button.
