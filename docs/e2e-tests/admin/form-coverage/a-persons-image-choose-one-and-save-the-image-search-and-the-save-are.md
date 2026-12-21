# a person's image: choose one and save (the image search and the save are stubbed)

- **Spec:** `tests/admin/form-coverage.spec.ts`
- **Page:** `/people/:id`, image dialog
- **Role:** admin
- **Data:** person 874 (James W. Kunetka); the image search and saving are answered by the test
- **Checks:** image chosen and saved, request's content
- **Code:** `81434ba1`

**Aim:** an admin can choose a picture for a person.

**Steps:**

1. *Kuva*: click the found picture and save: the request has its address and licence, and the dialog closes.
