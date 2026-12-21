# a failed cover choice says so and leaves the cover as it was

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`, main cover dialog
- **Role:** admin
- **Data:** work 3984; the API's failure is made up
- **Checks:** failed save keeps the cover, message in the dialog
- **Code:** `17683ade`

**Aim:** a failed choice is explained and changes nothing.

**Steps:**

1. Make saving fail and choose another cover: the dialog says so and the header's cover is the same.
