# admin imports Kirjasampo tags, choosing a type and skipping one

- **Spec:** `tests/admin/kirjasampo-import.spec.ts`
- **Page:** `/works/:id`, Kirjasampo import dialog
- **Role:** admin, visitor
- **Data:** work 5 (Luolien suojatit); Kirjasampo's answer is made up; creates tags (not deleted)
- **Checks:** preview by section, new and existing tags, type chosen, tag skipped for good, request's content, import date, admin controls absent
- **Code:** `613efa7f`

**Aim:** an admin can bring a work's tags from Kirjasampo, choosing what comes and as what.

**Steps:**

1. *Tuo Kirjasampo-asiasanat* › *Hae asiasanat*: two sections and five rows. New tags have a type list, existing ones their type, and a tag the work already has is marked.
2. Change one tag's type: its other row follows. Turn on *Ohita aina* for another. Save.
3. The request has each tag once with its type or as skipped, and the work's import date moves on.
4. The page has the new tag, not the skipped one, and the date for the admin.
5. A visitor sees the new tag but no import date.
