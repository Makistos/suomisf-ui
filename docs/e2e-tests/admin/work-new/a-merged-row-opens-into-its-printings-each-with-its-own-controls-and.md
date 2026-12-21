# a merged row opens into its printings, each with its own controls and one ownership request

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`
- **Role:** admin
- **Data:** work 1514
- **Checks:** merged row opens to its printings, own cover and rating on each, linked artists, one ownership request
- **Code:** `8f2dbc34`

**Aim:** a merged row hides nothing and doesn't load the server.

**Steps:**

1. The first edition is one row. Open it: 17 printings with their own link, rating and right cover.
2. The row's number of covers is the sum of its printings'.
3. The cover artist and illustrator are links on the printings' rows.
4. The page asks for the ownership once, not for every printing.
