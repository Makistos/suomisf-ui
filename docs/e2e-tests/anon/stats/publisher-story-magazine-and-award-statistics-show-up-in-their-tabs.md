# publisher, story, magazine and award statistics show up in their tabs

- **Spec:** `tests/anon/stats.spec.ts`
- **Page:** `/stats?tab=kustantajat`, `?tab=novellit`, `?tab=lehdet`, `?tab=palkinnot`
- **Role:** visitor
- **Data:** none of its own
- **Checks:** card headings
- **Code:** `e0b1b175`

**Aim:** the cards about publishers, stories, magazines and awards are in their tabs.

**Steps:**

1. Open each of the four tabs: its cards' headings are shown (4, 2, 3 and 4).
