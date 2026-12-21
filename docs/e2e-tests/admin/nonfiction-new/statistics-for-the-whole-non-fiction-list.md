# statistics for the whole non-fiction list

- **Spec:** `tests/admin/nonfiction-new.spec.ts`
- **Page:** `/nonfiction?tilastot=1`
- **Role:** admin
- **Data:** none of its own
- **Checks:** statistics panel from the API, URL state
- **Code:** `7e76200c`

**Aim:** the list's statistics cover non-fiction only.

**Steps:**

1. *Tilastot tästä hausta*: the API is asked for non-fiction statistics and the URL gets `tilastot=1`.
2. The genre bars and tags are as many as in the answer.
