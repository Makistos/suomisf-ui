# the subject headings and the description are closed behind one button, there is no shelf, and the printings start on the first screen

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`
- **Role:** admin
- **Data:** works 3984 and 1514
- **Checks:** printings on the first screen, tags and description fold, keyboard, focus, no shelf
- **Code:** `9c60e38a`

**Aim:** the printings aren't pushed down by the description.

**Steps:**

1. At 1400 × 900 the printings' heading is on the first screen of both works, and there is no shelf.
2. *Asiasanat ja kuvaus* opens the tags and the description; Enter closes them and the focus stays.
