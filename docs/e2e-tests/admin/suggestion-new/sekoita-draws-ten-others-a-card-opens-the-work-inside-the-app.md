# Sekoita draws ten others; a card opens the work inside the app

- **Spec:** `tests/admin/suggestion-new.spec.ts`
- **Page:** `/suggestions?genre=…`
- **Role:** admin
- **Data:** none of its own
- **Checks:** other suggestions on request, card opens the work without a page reload
- **Code:** `e0d2dd3e`

**Aim:** the reader gets new suggestions and opens one.

**Steps:**

1. *Sekoita*: ten others, none of the first ten.
2. Click a title: the work opens inside the app.
