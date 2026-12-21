# the ${p.name} page's admin button looks and sits as before

- **Spec:** `tests/admin/identity-dial.spec.ts`
- **Page:** ten page types with admin tools, see Cases
- **Role:** admin
- **Data:** none of its own
- **Checks:** SpeedDial's place, size and colours, closed and open
- **Cases:** `/people/2435`, `/works/3984`, `/shorts/1028`, `/magazines/47`, `/issues/767` (48 px); `/publishers/387`, `/tags/303`, `/awards/2`, `/pubseries/180`, `/bookseries/488` (64 px)
- **Code:** `69860c1c`

**Aim:** a page's own styles don't change the admin button.

**Steps:**

1. Open the page at 1400 × 900 and read the closed button's colours: indigo with a white icon.
2. Open it: it sits 32 px from the bottom right corner in its right size, and its actions are pink with white icons.
