# Kannet shows each cover file once, captioned with the printings that share it (Hobitti)

- **Spec:** `tests/admin/publisher-new.spec.ts`
- **Page:** `/publishers/:id?nakyma=kannet`
- **Role:** admin
- **Data:** publisher 387, search "hobitti"
- **Checks:** shared cover shown once with its printings and years
- **Code:** `ca1e7baf`

**Aim:** a cover used in many printings isn't repeated.

**Steps:**

1. Search the book and open *Kannet*: one cover for each picture, and one for each printing without a cover.
2. The most used cover tells the number of printings and their years, and links to the earliest.
