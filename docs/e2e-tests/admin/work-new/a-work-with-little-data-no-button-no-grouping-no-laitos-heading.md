# a work with little data: no button, no grouping, no laitos heading

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`
- **Role:** admin
- **Data:** work 3407; its tags and description are removed from the API's answer
- **Checks:** empty facts left out
- **Code:** `388ae721`

**Aim:** a work with little data isn't shown with empty structures.

**Steps:**

1. Open the work: the year of publication and one printing.
2. There is no original title, cover, fold button, choice of grouping or edition heading.
