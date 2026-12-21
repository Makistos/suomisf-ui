# the cover gallery closes on a click outside the image and its controls, not on the image

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id`, cover gallery
- **Role:** admin
- **Data:** person 2435
- **Checks:** click outside closes, click on the picture doesn't, caption below the picture
- **Code:** `dcb095d5`

**Aim:** the gallery closes only when the reader means it.

**Steps:**

1. Click the picture twice and a small cover: the gallery is open. The caption is under the picture.
2. Click the dark background: it closes.
