# admin can create a magazine and add an issue to it

- **Spec:** `tests/admin/magazine.spec.ts`
- **Page:** `/magazines/:id`, magazine and issue forms
- **Role:** admin
- **Data:** creates the magazine `E2E_TEST_magazine_…` and an issue (not deleted: a magazine with issues can't be)
- **Checks:** create a magazine and an issue through the forms, facts line
- **Code:** `ee7e4608`

**Aim:** an admin can add a magazine and its first issue.

**Steps:**

1. On magazine 6 choose *Uusi lehti*, give a name and the type *Fanzine* and save: the magazine's page opens.
2. *Uusi numero*: give number, cover number, count and year and save.
3. The facts line says *1 numero 2026.*
