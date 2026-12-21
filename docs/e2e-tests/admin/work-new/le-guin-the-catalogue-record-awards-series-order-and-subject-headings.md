# Le Guin: the catalogue record, awards, series order and subject headings

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`
- **Role:** admin
- **Data:** work 3984 (Le Guin, Pimeyden vasen käsi)
- **Checks:** header facts in the agreed order, awards, place in the series with neighbours, tags by type, printings' summary
- **Code:** `bffd5bab`

**Aim:** the page has the work's whole record in the agreed order.

**Steps:**

1. Open the work: title, original title, then original, type, genre, subgenre, awards and series.
2. The series names the place 4/9 and links to the previous and next work.
3. *Asiasanat ja kuvaus*: the tags are under six headings, above the description.
4. The printings' heading tells their number, years, publisher and translator.
