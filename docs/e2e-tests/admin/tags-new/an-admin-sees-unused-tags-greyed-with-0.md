# an admin sees unused tags, greyed with 0

- **Spec:** `tests/admin/tags-new.spec.ts`
- **Page:** `/tags?ryhma=aiheet&kirjain=kaikki`
- **Role:** admin
- **Data:** the first unused tag; skipped when there is none
- **Checks:** unused tags greyed with 0 for an admin
- **Code:** `bedab292`

**Aim:** an admin finds the tags nothing uses.

**Steps:**

1. Open all tags of *Aiheet*: a tag without content is greyed and has the count 0.
