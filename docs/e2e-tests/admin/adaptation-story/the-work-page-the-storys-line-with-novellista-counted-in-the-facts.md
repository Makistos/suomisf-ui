# the work page: the story's line with "Novellista", counted in the facts

- **Spec:** `tests/admin/adaptation-story.spec.ts`
- **Group:** collection page
- **Page:** `/works/:id`
- **Role:** admin
- **Data:** work 3658 (Kauhun vuodenajat), which contains story 935
- **Checks:** story's adaptation on a collection, note with a link to the story, counted in the facts, axe
- **Code:** `e4d124f2`

**Aim:** a collection shows the film of its story, and tells it is the story's.

**Steps:**

1. Open the collection: one line with the film and *Novellista* with a link to the story.
2. The facts have *1 sovitus*. Scan the section with axe: no violations.
