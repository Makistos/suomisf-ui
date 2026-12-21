# a story without adaptations: no section, Lisää sovitus in the SpeedDial

- **Spec:** `tests/admin/adaptation-story.spec.ts`
- **Group:** story page
- **Page:** `/shorts/:id`, new adaptation dialog
- **Role:** admin
- **Data:** story 932 (no adaptations)
- **Checks:** no section without adaptations, dialog opens from the SpeedDial
- **Code:** `574ea728`

**Aim:** a story without adaptations also has the way to add one.

**Steps:**

1. Open the story: no adaptations section.
2. SpeedDial › *Lisää sovitus*: the dialog opens with the help for a story.
