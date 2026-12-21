# a tag is skipped for this work only, and another added by hand

- **Spec:** `tests/admin/kirjasampo-import.spec.ts`
- **Page:** `/works/:id`, Kirjasampo import dialog
- **Role:** admin
- **Data:** work 19 (Rautakellojen arvoitus); Kirjasampo's answer is made up; creates tags (not deleted)
- **Checks:** tag skipped for this work only, tags added by hand, request's content, nothing remembered for the skipped tag (API)
- **Code:** `8101f5ce`

**Aim:** an admin can leave out a tag just once and add ones Kirjasampo lacks.

**Steps:**

1. Turn on *Ohita tästä teoksesta* for one tag. For the other, *Ohita aina* disables it; turn that off again.
2. Add an existing tag and a new one by hand: they are under *Lisätyt*. Save.
3. The request and the work have the kept and added tags, not the skipped one.
4. The API has no stored rule for the skipped tag.
