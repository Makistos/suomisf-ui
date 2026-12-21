# Kansikuvat on a printing row adds a cover to a printing without one, and lists and deletes covers (#91)

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id?ryhmittely=kaikki`, printing's covers dialog
- **Role:** admin
- **Data:** work 3984; uploads and deletions are answered by the test
- **Checks:** covers of one printing listed, several added at once, cover deleted, confirmation, request's content
- **Code:** `e51ffd50`

**Aim:** an admin can add a cover to a printing that has none (#91).

**Steps:**

1. Open *Kansikuvat* on a printing without covers: the dialog says so. Add two files: two requests for that printing.
2. Open it on a printing with covers: they are listed. Delete one and confirm: the request is for it.
