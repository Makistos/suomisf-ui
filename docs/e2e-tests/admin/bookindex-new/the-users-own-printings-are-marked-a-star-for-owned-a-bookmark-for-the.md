# the user's own printings are marked: a star for owned, a bookmark for the wishlist

- **Spec:** `tests/admin/bookindex-new.spec.ts`
- **Page:** `/bookindex?tekija=…&nimi=…`
- **Role:** admin
- **Data:** Pimeyden vasen käsi; the ownership is made up in the API's answer
- **Checks:** owned and wishlisted printings marked
- **Code:** `ce25e37f`

**Aim:** a signed-in user sees which printings they own or want.

**Steps:**

1. Answer that the user owns the first printing and wants the second.
2. Each mark is on its own printing's line.
