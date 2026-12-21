# type chips, years, magazine and "Vain palkitut" filter at once and live in the URL

- **Spec:** `tests/admin/shortindex-new.spec.ts`
- **Page:** `/shortstoryindex`
- **Role:** admin
- **Data:** magazine 47 (Tähtivaeltaja)
- **Checks:** type chips, magazine, years and awarded-only filters, words of the count, URL state, clearing
- **Code:** `bc31e056`

**Aim:** the filters work together and the count tells what was found.

**Steps:**

1. Choose *Runo*: only poems, and the count says so. Add *Raapale*: the count names both types.
2. Choose the magazine, the years 1990–1999 and *Vain palkitut*: each is in the URL and the rows have awards.
3. *Tyhjennä*: the plain URL.
