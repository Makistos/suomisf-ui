# Kirjasampo search lists linked works whose tags were never imported

- **Spec:** `tests/admin/admin-tools.spec.ts`
- **Page:** `/admin?tyokalu=kirjasampo`
- **Role:** admin
- **Data:** none of its own
- **Checks:** works without a Kirjasampo import, results checked in the API
- **Code:** `1c1ef82c`

**Aim:** the tool finds works whose Kirjasampo tags haven't been brought.

**Steps:**

1. Ask for five works.
2. Each has a Kirjasampo link and no import date in the API.
