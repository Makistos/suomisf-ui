# a series without adaptations: no section, Lisää sovitus in the SpeedDial

- **Spec:** `tests/admin/adaptation-series.spec.ts`
- **Group:** series page
- **Page:** `/bookseries/:id`, new adaptation dialog
- **Role:** admin
- **Data:** series 488 (no adaptations)
- **Checks:** no section without adaptations, dialog opens from the SpeedDial
- **Code:** `9b98a5a4`

**Aim:** a series without adaptations also has the way to add one.

**Steps:**

1. Open the series: no adaptations section.
2. SpeedDial › *Lisää sovitus*: the dialog opens with the help for a book series.
