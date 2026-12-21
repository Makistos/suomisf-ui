# a click on the gallery image zooms in at that point and out again; a drag pans; another cover starts unzoomed

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id`, cover gallery
- **Role:** admin
- **Data:** person 2435
- **Checks:** zoom at the clicked point, drag, keyboard, next cover unzoomed, gallery stays on the screen
- **Code:** `738bf06a`

**Aim:** a cover can be studied close up.

**Steps:**

1. Click near the picture's corner: it doubles and shows that corner. The gallery stays on the screen.
2. Drag: the picture moves and stays large. Enter: back to its size.
3. Zoom and go to the next cover: it is not zoomed.
