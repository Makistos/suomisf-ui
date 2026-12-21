# Lisää sovitus of a film the work shows through its series or a story says where it is edited

- **Spec:** `tests/admin/adaptation-add.spec.ts`
- **Page:** `/works/:id`, new adaptation dialog
- **Role:** admin
- **Data:** work 5252; the API's answers are made up
- **Checks:** adaptation inherited from a series or a story, save disabled
- **Code:** `de4ebfad`

**Aim:** a film that already shows through the work's series or story isn't added twice.

**Steps:**

1. Fetch a film of the book series: the preview tells to edit it on the series' page, and *Tallenna* is disabled.
2. Fetch a film of a story: the same for the story's page.
