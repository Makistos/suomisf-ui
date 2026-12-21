# Soturikissat shows ten subseries with their counts, oldest first, and a subseries links back to it

- **Spec:** `tests/admin/bookseries-new.spec.ts`
- **Page:** `/bookseries/:id`
- **Role:** admin
- **Data:** series 374 (Soturikissat, ten subseries)
- **Checks:** subseries with counts from the API, link to a subseries and back, breadcrumbs
- **Code:** `8cece42f`

**Aim:** a series made of subseries leads to them and back.

**Steps:**

1. Open the series: ten subseries with their books counted, and the header's totals.
2. Open the first: it says *Osa sarjaa Soturikissat* and the breadcrumbs lead back.
