# authors, a series block for a shared adaptation, work rows and their lines

- **Spec:** `tests/anon/adaptations.spec.ts`
- **Page:** `/sovitukset`
- **Role:** visitor
- **Data:** E2E seed: Dyyni (works 2949, 2950, 5332, series 620), Linnunradan käsikirja liftareille
- **Checks:** totals, author order, shared adaptation as one series block, work rows, Finnish and original titles, type icons
- **Code:** `eb5b31c3`

**Aim:** the list groups adaptations by author and shows a film shared by several books once.

**Steps:**

1. Open the page: the count is 14 works, 1 story, 9 adaptations, and the five authors are in order.
2. The 1984 film is one block of the series Dyyni, linked to the series, with TMDb and IMDb links and no work count.
3. The block lists its three books under *Perustuu teoksiin*.
4. Work 5332 has its own row with only the 2000 series.
5. The Hitchhiker's row has the 1981 series and the 2005 film, with the Finnish and original title and the TV and film icons.
