# Admin edit dialogs (forms)

**Where:** the dialogs admins use to add and change records, opened from the admin SpeedDial, row menus and the main menu, on both the
current and the new pages · **Code:** the twelve forms `src/features/*/components/*-form.tsx` (work, edition, person, short story,
awarded, award, bookseries, pubseries, publisher, magazine, issue, tag), the shared fields in `src/components/forms/` (`field/form-*.tsx`,
`contributor-field.tsx`, `links-field.tsx`, `aliases-field.tsx`, `form-error-message.tsx`), and the `<Dialog>`s that hold them
(e.g. `src/features/work/new/work-admin-tools.tsx`, `src/features/work/new/edition-table.tsx`)
**Status:** Proposed · **Updated:** 2026-11-29
**Samples:** *Dyynin messias* (`/works/2952`: series, 12 subject tags, 4 links, a description) and its 1987 printing; Johanna Sinisalo
(`/people/368`: alias, 8 links); a short story; *Vihreä matka* (`/works/10`) for the behaviour checks.
**Mockup:** [`../mockups/forms.html`](../mockups/forms.html): `?v=work` (default), `?v=confirm`, `?v=error`, `?v=edition`; the yellow bar
switches views and light / dark. The numbers in it match the sections below.

| Before | After (mockup, light) | After (mockup, dark) |
|---|---|---|
| ![before](../images/forms/before-work-desktop.png) | ![after](../images/forms/after-work-desktop.png) | ![after dark](../images/forms/after-work-desktop-dark.png) |
| ![before phone](../images/forms/before-work-phone.png) | ![after phone](../images/forms/after-work-phone.png) | ![after phone dark](../images/forms/after-work-phone-dark.png) |

Whole forms: work [before](../images/forms/before-work-full.png) / [after](../images/forms/after-work-full.png) ·
work on a phone [before](../images/forms/before-work-phone-full.png) / [after](../images/forms/after-work-phone-full.png) ·
printing [before](../images/forms/before-edition-full.png) (*Vihreä matka*) / [after](../images/forms/after-edition.png) ·
person [before](../images/forms/before-person-full.png) · short story [before](../images/forms/before-short-full.png) ·
new states: [changes would be lost](../images/forms/after-confirm.png), [the save failed](../images/forms/after-error.png) ·
dark theme today: [work](../images/forms/before-work-desktop-dark.png).

## What's wrong today

Measured 2026-11-29 in the browser as an admin (1400 px and 390 px wide, light and dark).

**Behaviour: edits get lost** (the most important part)

1. **Esc or the close button throws away unsaved changes** without asking. Typed into *Muuta*, pressed Esc: the dialog closed and the
   text was gone when it was opened again. Clicking × does the same.
2. **A failed save closes the dialog too.** The error toast appears, the dialog is gone, and so is everything typed.
3. **Tallenna stays active while saving.** Two clicks sent two saves (two `PUT /api/works`), and when they failed, two error toasts.
4. **The short story form has a red *Poista* next to *Tallenna*.** Works and people delete from the admin menu behind a confirmation.
5. Nothing says that a save is in progress; the form says "loading..." (in English) while it loads.

**Labels and fields**

6. **Many fields have no visible label once filled.** Floating labels sit inside empty fields and on the border of filled ones, and some
   fields have none at all: in the work form 8 of 21 fields (*Tyyppi* only shows "Romaani"; the authors' row shows "Herbert, Frank |
   Kirjoittaja" with no column names; links show an address and a site), in the person form 17 of 27 (mostly the eight link rows),
   in the printing form *Sidonta*.
7. **Empty and filled fields look different,** and long labels break their box: "Kirjasarjan numero" wraps out of the field; on a
   phone "Kirjasarjan järjestys" is clipped.
8. **Required fields are marked unevenly.** *Julkaisuvuosi* is bold; *Nimeke* and *Tyyppi*, also required, aren't; nothing says what
   bold means. No field explains itself (what is *Kirjasarjan järjestys* for, and how does it differ from the number?).
9. **Every field reserves an empty error line** (13 in the work form, 18 in the printing form), which makes most of the uneven gaps.

**Layout**

10. **Long forms with *Tallenna* at the very bottom:** the work form's content is 1,829 px in a dialog that shows about 740 (2,935 px on
    a phone); there is no *Peruuta*.
11. **No sections:** basic facts, series, authors, classification, description and links follow each other as one list.
12. **Fixed column widths without a phone layout,** and inputs narrower than their column: on a phone the series row's three fields
    squeeze into 390 px; in the printing form *Kustantaja* runs into *Vuosi*.
13. **The description editor** is 320 px tall whatever the text, and its toolbar offers fonts, sizes, text and background colour,
    images and code blocks. Of the 6,456 work descriptions none uses images, code blocks, underline or fonts; 2,852 use italic,
    1,505 bold, 15 links, 4 lists, 4 headings, 14 alignment; 231 carry pasted colour styles.
14. **The add-subject-tag button** is a tall block beside the tags; in the dark theme its "+" can hardly be seen.
15. **Repeated rows** (authors, links, aliases) use − and + icons without names; − removes a row at once.
16. **Dialog titles vary:** "Teoksen muokkaus", "Henkilön tietojen muokkaus", "Painoksen muokkaus", and only "Muokkaa" for a story.
17. **The look is the old theme** (Roboto, indigo, Material inputs) on top of pages that are now in the identity style.

**Data noticed on the way** (notes, not part of this plan)

- The printing's *Lähde* (`imported_string`) holds HTML in 4,406 printings and the form shows it as text: "&lt;b&gt;Vihreä matka&lt;/b&gt;".
- 1,306 of the 4,033 works without a book series have *Kirjasarjan järjestys* 0 instead of empty.

## Proposed layout

```
┌─────────────────────────────────────────────────────────────┐
│ Muokkaa teosta                                     [⤢] [×]  │ 1 what is being edited
│ Dyynin messias                                              │
├─────────────────────────────────────────────────────────────┤
│ (Tallennus epäonnistui: … Muutoksesi ovat yhä tässä.)       │ 8 only after a failed save
│ * pakollinen kenttä                                         │
│ Perustiedot                                                 │ 2 sections
│ Nimeke *                          Julkaisuvuosi *           │ 3 labels above, hints below
│ [Dyynin messias            ]      [1969      ]              │
│                                   Alkuteoksen vuosi         │
│ Tyyppi *  (Romaani) Kokoelma Sarjakuva …                    │
│ ─────────────────────────────────────────────────────────── │
│ Kirjasarja   Sarja [Dyyni ▾]  Numero [2]  Järjestys [5]     │
│ ─────────────────────────────────────────────────────────── │
│ Tekijät      Henkilö          Rooli         Lisätieto       │ 4 rows with column names
│              [Herbert, Frank] [Kirjoittaja▾] [         ] 🗑 │
│              + Lisää tekijä                                 │
│ Luokittelu   Genret: chips · Asiasanat: [tags… Lisää…]      │
│ Kuvaus       [B I 🔗 • 1.        ⌫] text, grows with it     │ 5 small toolbar
│ Linkit       Osoite / Sivusto rows · + Lisää linkki         │
├─────────────────────────────────────────────────────────────┤
│ 2 muutosta tallentamatta: Muuta, Asiasanat  [Peruuta][Tallenna] │ 6 footer always in view
└─────────────────────────────────────────────────────────────┘
          ┌ Hylätäänkö muutokset? ───────────────┐
          │ Muutit kenttiä Muuta ja Asiasanat. … │                 7 asked before anything is lost
          │        [Hylkää muutokset] [Jatka muokkausta] │
          └──────────────────────────────────────┘
```

1. **The title names the record:** "Muokkaa teosta" above *Dyynin messias* (a new one: "Uusi teos"); the same pattern for every form
   ("Muokkaa painosta: Dyynin messias, 1. painos 1987", "Muokkaa henkilöä", "Muokkaa novellia"…).
2. **Sections with headings**, in the order an admin fills them in. Work: *Perustiedot* (Nimeke, Julkaisuvuosi, Alaotsikko, Alkuperäinen
   nimeke, Kieli, Tyyppi, Muuta), *Kirjasarja*, *Tekijät*, *Luokittelu* (Genret, Asiasanat), *Kuvaus* (with its source), *Linkit*.
   Printing: *Painos*, *Kustantaja ja sarja*, *Tekijät*, *Kirja esineenä* (pages, height, binding, dust jacket, cover), *Lähde ja tila*.
   Person: *Nimet* (name, alternative and full names, other forms, aliases), *Elämä* (birth and death years, nationality), *Esittely*
   (description, source, Wikidata), *Linkit*. Short story: *Perustiedot*, *Tekijät*, *Luokittelu*, *Muistiinpanot*. The smaller forms
   (award, series, publisher, magazine, issue, tag) are short enough for one section.
3. **Every field has its label above it,** always visible, in the same place whether the field is empty or filled; a short hint under
   the fields that need one (*Julkaisuvuosi*: alkuteoksen vuosi; *Järjestys*: lukujärjestys, jos se poikkeaa numerosta); required fields
   marked with * and the legend "* pakollinen kenttä" at the top; the error replaces the hint under its field, so no empty error lines.
   Short closed lists become choices in view instead of dropdowns: *Tyyppi* (6), *Genret* (18, as toggle chips), *Sidonta*,
   *Kansipaperi* and *Ylivetokannet* (on / ei / ei tiedossa).
4. **Repeated rows have column names** (Henkilö, Rooli, Lisätieto; Osoite, Sivusto; Alias) on a wide screen and a label in each field on a
   phone, a named delete button per row ("Poista tekijä Herbert, Frank") and an "+ Lisää tekijä" / "+ Lisää linkki" button under the rows.
   Subject tags are tokens with × and an inline "Lisää asiasana…" field in the same box, instead of the separate block button.
5. **A small description editor:** bold, italic, link, bullet and numbered list, and *Poista muotoilu* (which also removes pasted colours);
   it grows with the text instead of a fixed 320 px, and the text is shown in the page's serif so it reads as it will on the page.
6. **A footer that stays in view** with *Peruuta* and *Tallenna* (on a new record: *Lisää teos*, *Lisää painos*…), and on a wide screen
   the unsaved changes named ("2 muutosta tallentamatta: Muuta, Asiasanat"). While saving: *Tallennetaan…*, both buttons disabled, so one
   click is one save. A changed field gets a thin blue mark at its left edge.
7. **Nothing unsaved is lost without asking:** Esc, ×, *Peruuta*, a click outside or leaving the page with unsaved changes asks
   "Hylätäänkö muutokset?" and names them, with *Jatka muokkausta* as the default; without changes the dialog closes at once.
8. **A failed save keeps the dialog open** with the reason at the top ("Tallennus epäonnistui: …. Muutoksesi ovat yhä tässä ikkunassa"),
   focus moved there, the form as it was. A successful save closes it and says "Tallennettu" (or "Teos lisätty").

**Also:** the story's *Poista* moves to its admin menu with a confirmation, as works and people have it; the dialog is 760 px wide on a
wide screen (today half the window: 700 px at 1400 px, 960 px at 1920 px, full width below 1200 px) and full screen on a phone; the
look is the identity style (Schibsted Grotesk fields, Literata title, ink and catalogue-blue tokens, both themes).

**Height:** the work form's content is about as long as today (1,892 px against 1,829 at 1400 px; 2,986 against 2,935 on a phone),
because the genres, the type and the hints are now visible; the difference is that *Tallenna* is always in view and every field says
what it is. The printing form becomes 1,344 px.

## Shared principles used or added

Uses from [principles.md](../principles.md): the identity style and its dark theme, errors with a message, phone fit, in-app behaviour.

New rules proposed (added to principles.md when agreed):
- **Forms:** a visible label above every field, hints under it, required fields marked with * and a legend, the error in the hint's place.
- **No silent data loss:** a form with unsaved changes asks before it closes; a failed save keeps what was typed.
- **One click, one action:** a button that sends a request is disabled and says so (*Tallennetaan…*) until the answer comes.

## Implementation steps

The forms are shared by the current and the new pages and only admins see them. No backend changes.

1. **Behaviour fixes, in the current look** (a fix, small): a `useUnsavedChanges` guard for the `<Dialog>`s (Esc, ×, outside click,
   leaving the page) with the confirm; keep the dialog open on a failed save and show the message in it; disable *Tallenna* while the
   mutation is pending (`isPending`); move the story's *Poista* to its admin menu. Applies to all twelve forms at once through the shared
   dialog wrapper. Files: a new `src/components/forms/form-dialog.tsx` (dialog, footer, guard, error banner), each form's submit handler.
2. **Shared field building blocks:** `FormField` (label above, hint, error), `FormSection`, `FormRows` (column names, named add and
   delete), `ChoiceChips` (single and multiple), `TokenInput` for subject tags, a trimmed `FormEditor` toolbar; the `form-*.tsx` fields
   rewritten on them with the same `name` / `methods` / `rules` props, so the forms change little. `form-error-message.tsx` stops
   reserving a line. Vitest tests for each.
3. **Work and printing forms** into sections (the two most used), with the hints and choices above.
4. **Person and short story forms**, then the eight smaller ones.
5. **Identity look** for the dialog and the fields (`src/components/forms/forms.css`, tokens as in `src/features/work/new/`), both themes.
6. **Wiki:** `Ylläpito.md`, the editing sections and their screenshots.

## Tests

- Vitest: the field blocks (label tied to its input, hint and error by `aria-describedby`, required mark), the changed-fields list, the
  editor's allowed formats.
- Playwright (`tests/admin/forms.spec.ts`, plus the existing `work.spec.ts`, `edition.spec.ts`, `person.spec.ts`, `short.spec.ts`,
  `omnibus.spec.ts` updated): Esc and × with changes ask, *Jatka muokkausta* keeps the text, *Hylkää* closes; without changes they close
  at once; a failed save (route returns 500) keeps the dialog and the text and shows the reason; two clicks on *Tallenna* send one
  request; every input in each form has a visible label; the work form on a phone has no sideways scroll and the footer is in view;
  accessibility of each dialog; light and dark.

## Open questions

1. **Rollout.** Only admins see these dialogs, and both the current and the new pages use them. Should step 1 (the behaviour fixes) go
   straight in as a bug fix, and steps 2–5 (layout and look) too, or behind the page switch so the current pages keep the old dialogs
   until the new pages become the default?
2. **Choices in view:** genres as 18 toggle chips and the work type as 6 chips (as in the mockup), or keep the dropdowns for them?
3. **Description editor:** is bold, italic, link, lists and *Poista muotoilu* enough? (Headings are used in 4 descriptions and alignment
   in 14.) Should *Poista muotoilu* also be applied when text is pasted, to stop the colour styles coming in?
4. **Printing *Lähde*:** show the stored HTML as it renders on the page (read-only, with a way to edit the raw text), or leave it as text?
5. **The work's *Järjestys* 0** for works without a series: clear it to empty in the data (1,306 works), or only in the form?

## Decisions

_None yet._
