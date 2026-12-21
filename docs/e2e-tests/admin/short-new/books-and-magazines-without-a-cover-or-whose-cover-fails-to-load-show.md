# books and magazines without a cover, or whose cover fails to load, show a cloth binding

- **Spec:** `tests/admin/short-new.spec.ts`
- **Page:** `/shorts/:id`
- **Role:** admin
- **Data:** story 1028; every image fails
- **Checks:** cloth binding instead of a missing cover
- **Code:** `07113c6b`

**Aim:** a missing or broken cover doesn't leave a hole.

**Steps:**

1. Make all images fail and open the story.
2. Both publications show a plain binding and no image.
