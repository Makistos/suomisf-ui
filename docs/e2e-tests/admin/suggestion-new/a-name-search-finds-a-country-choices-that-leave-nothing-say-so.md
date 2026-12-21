# a name search finds a country; choices that leave nothing say so

- **Spec:** `tests/admin/suggestion-new.spec.ts`
- **Page:** `/suggestions`
- **Role:** admin
- **Data:** none of its own
- **Checks:** country search, URL state, no matches message
- **Code:** `556e61b0`

**Aim:** a long list of countries can be searched, and impossible choices are explained.

**Steps:**

1. Type "japan" in the country search: only *Japani* is left; choose it and the URL follows.
2. Open the page with choices that fit no work: the page says so and advises removing one.
