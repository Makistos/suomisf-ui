# an admin picks the cover the work page shows, and can return to the default

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`, main cover dialog
- **Role:** admin
- **Data:** work 552 (Matka alkaa, two covers); saves a choice and restores the default
- **Checks:** main cover chosen and saved, kept after a reload, default restored
- **Code:** `2057619e`

**Aim:** an admin can choose which cover represents the work.

**Steps:**

1. *Vaihda pääkuva*: three choices, the default chosen. Choose the last: the header's cover changes, also after a reload.
2. Choose the default again: the first cover is back.
