# the similar works row's covers link to their works

- **Spec:** `tests/admin/similar-works.spec.ts`
- **Page:** `/works/:id`
- **Role:** admin
- **Data:** work 3984 (Pimeyden vasen käsi)
- **Checks:** similar works' covers link like their titles, out of the tab order
- **Code:** `1c18a0a0`

**Aim:** a cover among the similar works leads where its title does.

**Steps:**

1. Open the work: each similar work's cover has the title's link and is skipped by Tab.
2. Click the first cover: that work opens.
