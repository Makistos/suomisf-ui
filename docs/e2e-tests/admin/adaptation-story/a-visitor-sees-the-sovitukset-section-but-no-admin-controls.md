# a visitor sees the Sovitukset section but no admin controls

- **Spec:** `tests/admin/adaptation-story.spec.ts`
- **Group:** story page
- **Page:** `/shorts/:id`
- **Role:** visitor
- **Data:** story 935
- **Checks:** adaptation listed, admin controls absent, axe
- **Code:** `e86d2500`

**Aim:** a visitor sees the film but no tools.

**Steps:**

1. Open the story: the film is listed, and there are no buttons and no SpeedDial.
2. Scan the section with axe: no violations.
