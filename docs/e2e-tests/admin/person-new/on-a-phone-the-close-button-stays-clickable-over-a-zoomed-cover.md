# on a phone the close button stays clickable over a zoomed cover

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id`, cover gallery
- **Role:** admin
- **Data:** person 2435
- **Checks:** close button over a zoomed cover on a phone
- **Code:** `be6ced19`

**Aim:** the gallery can always be closed.

**Steps:**

1. At 390 px wide zoom a cover and click the close button: the gallery closes.
