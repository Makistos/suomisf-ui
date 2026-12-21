# a book the user owns is marked before its title

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id`
- **Role:** admin
- **Data:** person 2435; the ownership is made up in the API's answer
- **Checks:** owned book marked
- **Code:** `ab132ab6`

**Aim:** a signed-in user sees which of the books they own.

**Steps:**

1. Answer that the user owns a printing of *Pimeyden vasen käsi*: the mark is before the title and not among the printings.
