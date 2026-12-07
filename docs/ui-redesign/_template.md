# <Page name> page

**Route:** `<route>` · **Code:** `<src/features/.../routes/...>`
**Status:** Not started · **Updated:** YYYY-MM-DD
**Sample page:** <live URL of a typical, data-rich example>
**Mockup:** _none yet_ (`../mockups/<page>.html`)

| Before | After (mockup, light) | After (mockup, dark) |
|---|---|---|
| _screenshot at 1400 px_ | _mockup at 1400 px_ | _same, dark theme_ |
| _screenshot at 390 px_ | _mockup at 390 px_ | _same, dark theme_ |

## What's wrong today

_Measured on the sample page: page height (desktop and phone), what's hard to find, what's repeated or noisy._

1.

## Proposed layout

```
(ASCII sketch)
```

_Numbered sections that match the numbers in the mockup screenshot._

1.

## Shared principles used or added

_Which rules from [principles.md](../principles.md) this page uses, and any new rule it proposes (add those to principles.md too)._

## Implementation steps

_Each step one small pull request. Name the files. Say whether the backend needs changes._
_Build rules ([README](README.md#rules-for-every-redesigned-page-decided-2026-11-24)): the identity style; an admin-only trial behind
`PageVersionSwitch` (button and Shift+U); the current page keeps working, and an API change that would break it gets a new route;
the admin SpeedDial as on the current page (root link rule `.xx a:where(:not(.p-speeddial-action))`, button reset `.xx button:where(:not(.p-button))`, the dial's size; the page added to
`tests/admin/identity-dial.spec.ts`)._

1.

## Tests

_Vitest for pure functions, Playwright for interactions and URL state, a11y spec changes. `tests/admin/<page>-new.spec.ts` for the new page,
`tests/anon|user/<page>-version.spec.ts` that visitors and users still get the current page; full suites before done._

## Open questions

-

## Decisions

_Filled in when the open questions are answered: date, decision, who agreed._
