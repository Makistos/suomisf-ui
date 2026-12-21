# menu dropdowns open above the user table

- **Spec:** `tests/user/users-list.spec.ts`
- **Page:** `/users`, `/pubseries`
- **Role:** user
- **Data:** none of its own
- **Checks:** menu above the table's sticky header
- **Code:** `fa9df807`

**Aim:** the main menu's lists aren't covered by the table.

**Steps:**

1. Open `/users`, then Muut › *Kustantajan sarjat*, which lies over the table's header.
2. The publisher series list opens.
