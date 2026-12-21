# a merged row's thumbnail menu has no Lisää kuva; the gallery's cover has the menu above it (#91)

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`, cover menu
- **Role:** admin
- **Data:** work 1514
- **Checks:** right-click menu on a merged row and in the gallery, menu above the gallery
- **Code:** `d81ee504`

**Aim:** the cover menu offers only what makes sense where it is opened (#91).

**Steps:**

1. On a merged row's cover there is no adding, since it isn't clear to which printing.
2. In the gallery the menu is on top of the picture and has adding.
