# the stories in a work: reorder and remove, saved

- **Spec:** `tests/admin/form-coverage.spec.ts`
- **Page:** `/works/:id`, story picker
- **Role:** admin
- **Data:** work 318 (three stories); restored
- **Checks:** stories reordered and removed, checked in the API
- **Code:** `fb1d0b3d`

**Aim:** an admin can put a collection's stories in order.

**Steps:**

1. *Muokkaa novelleja*: move the last story first, remove the second one and save.
2. The API has the stories in the new order.
