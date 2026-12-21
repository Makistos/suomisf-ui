# a zoomed cover that fits the screen is shown whole, without scrolling

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id`, cover gallery
- **Role:** admin
- **Data:** person 2435
- **Checks:** zoom without scrolling on a large screen
- **Code:** `afb149ea`

**Aim:** a zoomed cover that fits is shown whole.

**Steps:**

1. At 1600 × 1400 zoom the cover: twice its size, all of it in view and nothing to scroll.
