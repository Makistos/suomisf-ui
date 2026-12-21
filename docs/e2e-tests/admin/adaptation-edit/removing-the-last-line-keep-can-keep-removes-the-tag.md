# removing the last line ${keep ? 'can keep' : 'removes'} the tag

- **Spec:** `tests/admin/adaptation-edit.spec.ts`
- **Page:** `/works/:id`, adaptations dialog
- **Role:** admin
- **Data:** work 5332 with one adaptation; the API's answers are made up
- **Checks:** removal of the last adaptation, tag removed or kept, request's content
- **Cases:** tag removed (default), tag kept
- **Code:** `dad3c4ee`

**Aim:** removing the last adaptation also offers to remove the work's film or series tag.

**Steps:**

1. *Poista sovitus*: the tag's box is ticked. In the second case untick it.
2. Remove: the dialog says there are no adaptations, and the request follows the box.
