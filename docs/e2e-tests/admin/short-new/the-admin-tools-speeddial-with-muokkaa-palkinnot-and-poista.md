# the admin tools: SpeedDial with Muokkaa, Palkinnot and Poista

- **Spec:** `tests/admin/short-new.spec.ts`
- **Page:** `/shorts/:id`, story form, award dialog
- **Role:** admin
- **Data:** story 1028; nothing is saved
- **Checks:** SpeedDial's place, forms open from the SpeedDial, deletion can be refused
- **Code:** `aa1cdff3`

**Aim:** an admin gets to edit the story, its awards and its deletion.

**Steps:**

1. The SpeedDial is fixed near the right edge.
2. *Muokkaa* and *Palkinnot* open their dialogs.
3. *Poista* asks; refuse: *Novellia ei poistettu* and the page stays.
