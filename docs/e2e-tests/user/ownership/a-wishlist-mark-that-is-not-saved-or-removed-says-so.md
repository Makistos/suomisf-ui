# a wishlist mark that is not saved or removed says so

- **Spec:** `tests/user/ownership.spec.ts`
- **Page:** `/works/:id`
- **Role:** user
- **Data:** work 14 (Replica); adds its edition to the wishlist and removes it
- **Checks:** error messages for a failed wishlist save and removal, bookmark unchanged; adding and removing work
- **Code:** `ed0fea81`

**Aim:** a failed wishlist save is not silent, and the bookmark shows what is saved.

**Steps:**

1. Open work 14. Adding to the wishlist now fails with a server error: click the bookmark. *Tallennus epäonnistui* gives the server's reason and the bookmark stays empty.
2. Adding works again: click it, and the bookmark is filled.
3. Removing now fails: click it. A second message is shown and the bookmark stays filled.
4. Removing works again: click it, and the bookmark is empty.
