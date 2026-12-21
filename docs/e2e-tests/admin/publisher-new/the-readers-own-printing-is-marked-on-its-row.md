# the reader's own printing is marked on its row

- **Spec:** `tests/admin/publisher-new.spec.ts`
- **Page:** `/publishers/:id?vuodet=1976-1976`
- **Role:** admin
- **Data:** publisher 387, year 1976; the ownership is made up in the API's answer
- **Checks:** owned printing marked
- **Code:** `65e629cc`

**Aim:** a signed-in user sees which printing they own.

**Steps:**

1. Answer that the user owns *Pimeyden vasen käsi*: only its row has the mark.
