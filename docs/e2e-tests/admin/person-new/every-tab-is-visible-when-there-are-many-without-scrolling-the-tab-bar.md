# every tab is visible when there are many, without scrolling the tab bar

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id`
- **Role:** admin
- **Data:** person 2370 (Anne Leinonen, seven tabs)
- **Checks:** all tabs in view, tab from a click, URL state
- **Code:** `9f79cffb`

**Aim:** many tabs don't hide behind a scroll.

**Steps:**

1. Open the person: seven tabs, all inside the bar.
2. Click the last one: the URL follows.
