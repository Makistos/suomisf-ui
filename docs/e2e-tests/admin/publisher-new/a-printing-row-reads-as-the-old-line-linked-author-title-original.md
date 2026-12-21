# a printing row reads as the old line, linked: author, title, original, label, translators, series

- **Spec:** `tests/admin/publisher-new.spec.ts`
- **Page:** `/publishers/:id?vuodet=1976-1976`
- **Role:** admin
- **Data:** publisher 387, year 1976
- **Checks:** row's text and links, book series with its number, reprint and new edition noted
- **Code:** `ae5d4e9f`

**Aim:** a printing's row has everything the old list had, with links.

**Steps:**

1. *Pimeyden vasen käsi* has author, original title, book series, translator and publisher series in order, and each links to its page.
2. A reprint says *2. painos*, a new edition *2. laitos*. There is one year heading.
