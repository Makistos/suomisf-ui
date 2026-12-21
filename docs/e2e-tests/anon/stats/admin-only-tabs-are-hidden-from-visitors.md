# admin-only tabs are hidden from visitors

- **Spec:** `tests/anon/stats.spec.ts`
- **Page:** `/stats`
- **Role:** visitor
- **Data:** none of its own
- **Checks:** admin tabs hidden
- **Code:** `9757bfbf`

**Aim:** visitors don't see the visit statistics.

**Steps:**

1. Open `/stats`: *Yleistä* is shown, *Kävijät* and *Käynnit* are not.
