# "Vain ensipainokset" leaves only first editions, at once and in the URL (#89)

- **Spec:** `tests/admin/publisher-new.spec.ts`
- **Page:** `/publishers/:id?ensipainokset=1`
- **Role:** admin
- **Data:** publisher 387, year 1976
- **Checks:** first printings only, total from the API, URL state, clearing
- **Code:** `406777d8`

**Aim:** the reader can leave out reprints (#89).

**Steps:**

1. Tick *Vain ensipainokset*: fewer rows and none says *2. painos* or *2. laitos*.
2. *Tyhjennä* unticks it.
