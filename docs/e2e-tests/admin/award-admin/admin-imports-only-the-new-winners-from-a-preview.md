# admin imports only the new winners from a preview

- **Spec:** `tests/admin/award-admin.spec.ts`
- **Page:** `/awards/:id`, winner import dialog
- **Role:** admin
- **Data:** award 7 (Sidewise) and work 12 (Beta); the source's preview is made up; saves one winner (not removed)
- **Checks:** preview rows, only new winners preselected, saving, page refreshed
- **Code:** `d12f641e`

**Aim:** importing winners adds only what is missing.

**Steps:**

1. Open Sidewise: *Beta* isn't among the winners. Choose *Tuo voittajat*.
2. The preview has a new, an existing and an unknown book; only the new one is selected.
3. Save: *Lisätty 1 voittajaa*, and *Beta* is on the award's page.
