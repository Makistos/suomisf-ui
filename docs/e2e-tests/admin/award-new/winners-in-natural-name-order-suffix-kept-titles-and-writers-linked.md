# winners in natural name order, suffix kept; titles and writers linked; original titles

- **Spec:** `tests/admin/award-new.spec.ts`
- **Page:** `/awards/:id?luokka=…`
- **Role:** admin
- **Data:** award 2 (Hugo), categories novel and short story
- **Checks:** names in natural order, linked works, stories and writers, original titles
- **Code:** `9e039ae3`

**Aim:** each winner is shown properly and leads to its page.

**Steps:**

1. In the novels *Walter M. Miller, Jr.* has his suffix last; Alfred Bester's row links to the work and has the original title.
2. In the short stories the title links to the story and the writer to the person.
