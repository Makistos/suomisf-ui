# a personal award lists people, without an empty original-title column

- **Spec:** `tests/admin/award-new.spec.ts`
- **Page:** `/awards/:id`
- **Role:** admin
- **Data:** award 1 (Grand Master)
- **Checks:** personal award lists people, no original-title column, short description not folded
- **Code:** `1d571cdd`

**Aim:** an award given to people is shown as one.

**Steps:**

1. Open the award: the first winner links to a person and there is no column for original titles.
2. The description fits and has no button to open it.
