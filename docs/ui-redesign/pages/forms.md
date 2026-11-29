# Admin edit dialogs (forms)

**Where:** the dialogs admins use to add and change records, opened from the admin SpeedDial, row menus and the main menu, on both the
current and the new pages · **Code:** the twelve forms `src/features/*/components/*-form.tsx` (work, edition, person, short story,
awarded, award, bookseries, pubseries, publisher, magazine, issue, tag), the shared fields in `src/components/forms/` (`field/form-*.tsx`,
`contributor-field.tsx`, `links-field.tsx`, `aliases-field.tsx`, `form-error-message.tsx`), and the `<Dialog>`s that hold them
(e.g. `src/features/work/new/work-admin-tools.tsx`, `src/features/work/new/edition-table.tsx`)
**Status:** Agreed (2026-11-29): each step goes out for everyone as it is implemented; UI only, no backend or data changes. All steps (1–6 and 4b) done 2026-11-29 · **Updated:** 2026-11-29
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
- 1,306 of the 4,033 works without a book series have *Kirjasarjan järjestys* 0 instead of empty (decided: the form clears it, see
  Decisions).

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
   Person: *Nimet* (name, alternative and full names, other forms, aliases), *Elämä* (birth and death years, nationality), *Linkit*,
   *Esittely* (description, source, Wikidata; below the links since issue #103). Short story: *Perustiedot*, *Tekijät*, *Luokittelu*, *Muistiinpanot*. The smaller forms
   (award, series, publisher, magazine, issue, tag) are short enough for one section.
3. **Every field has its label above it,** always visible, in the same place whether the field is empty or filled; a short hint under
   the fields that need one (*Julkaisuvuosi*: alkuteoksen vuosi; *Järjestys*: lukujärjestys, jos se poikkeaa numerosta); required fields
   marked with * and the legend "* pakollinen kenttä" at the top; the error replaces the hint under its field, so no empty error lines.
   Short closed lists become choices in view instead of dropdowns: *Tyyppi* (6), *Genret* (18, as toggle chips), *Sidonta*,
   *Kansipaperi* and *Ylivetokannet* (on / ei / ei tiedossa).
4. **Repeated rows have column names** (Henkilö, Rooli, Lisätieto; Osoite, Sivusto; Alias) on a wide screen and a label in each field on a
   phone, a named delete button per row ("Poista tekijä Herbert, Frank") and an "+ Lisää tekijä" / "+ Lisää linkki" button under the rows.
   Subject tags are tokens with × and an inline "Lisää asiasana…" field in the same box, instead of the separate block button.
5. **The description editor stays PrimeReact's `Editor`** (decided), with its toolbar (`headerTemplate`) cut to bold, italic, link,
   bullet and numbered list, and *Poista muotoilu* (which also removes pasted colours); it grows with the text instead of a fixed 320 px,
   and the text is shown in the page's serif so it reads as it will on the page.
6. **A footer that stays in view** with *Peruuta* and *Tallenna* (on a new record: *Lisää teos*, *Lisää painos*…), and on a wide screen
   the unsaved changes named ("2 muutosta tallentamatta: Muuta, Asiasanat"). While saving: *Tallennetaan…*, both buttons disabled, so one
   click is one save. A changed field gets a thin blue mark at its left edge.
7. **Nothing unsaved is lost without asking:** Esc, ×, *Peruuta*, a click outside or leaving the page with unsaved changes asks
   "Hylätäänkö muutokset?" and names them, with *Jatka muokkausta* as the default; without changes the dialog closes at once.
8. **A failed save keeps the dialog open** with the reason at the top ("Tallennus epäonnistui: …. Muutoksesi ovat yhä tässä ikkunassa"),
   focus moved there, the form as it was. A successful save closes it and says "Tallennettu" (or "Teos lisätty").

**Also:** the printing's *Lähde* is shown as it renders on the page (the stored HTML, read-only) with *Muokkaa lähdettä* to edit the
text (decided); a work without a book series shows *Järjestys* empty and saves it empty, so the 0 is cleared from the data as works are
saved (decided; the backend already stores an empty value as none); the story's *Poista* moves to its admin menu with a confirmation, as
works and people have it; the dialog is 760 px wide on a
wide screen (today half the window: 700 px at 1400 px, 960 px at 1920 px, full width below 1200 px) and full screen on a phone; the
look is the identity style (Schibsted Grotesk fields, Literata title, ink and catalogue-blue tokens, both themes).

**Height:** the work form's content is about as long as today (1,892 px against 1,829 at 1400 px; 2,986 against 2,935 on a phone),
because the genres, the type and the hints are now visible; the difference is that *Tallenna* is always in view and every field says
what it is. The printing form becomes 1,344 px.

## Shared principles used or added

Uses from [principles.md](../principles.md): the identity style and its dark theme, errors with a message, phone fit, in-app behaviour.

New rules (agreed 2026-11-29, added to principles.md):
- **Forms:** a visible label above every field, hints under it, required fields marked with * and a legend, the error in the hint's place.
- **No silent data loss:** a form with unsaved changes asks before it closes; a failed save keeps what was typed.
- **One click, one action:** a button that sends a request is disabled and says so (*Tallennetaan…*) until the answer comes.

## Implementation steps

The forms are shared by the current and the new pages and only admins see them. **Each step goes out for everyone when it is done, with no
page switch** (decided). **UI only:** no backend or data changes (decided). The blocks are built on PrimeReact components (the repo rule):
`Dialog`, `ConfirmDialog`, `InputText`, `InputNumber`, `Dropdown`, `AutoComplete`, `SelectButton` for the choices, `Editor`.

1. **Behaviour fixes, in the current look** (a fix, small): a `useUnsavedChanges` guard for the `<Dialog>`s (Esc, ×, outside click,
   leaving the page) with the confirm; keep the dialog open on a failed save and show the message in it; disable *Tallenna* while the
   mutation is pending (`isPending`); move the story's *Poista* to its admin menu. Applies to all twelve forms at once through the shared
   dialog wrapper. Files: a new `src/components/forms/form-dialog.tsx` (dialog, footer, guard, error banner), each form's submit handler.
2. **Shared field building blocks:** `FormField` (label above, hint, error), `FormSection`, `FormRows` (column names, named add and
   delete), `ChoiceChips` (PrimeReact `SelectButton`, single and multiple, styled as chips), subject tags as PrimeReact `AutoComplete`
   `multiple` with an inline field, `FormEditor` keeping PrimeReact's `Editor` with the cut toolbar; the `form-*.tsx` fields
   rewritten on them with the same `name` / `methods` / `rules` props, so the forms change little. `form-error-message.tsx` stops
   reserving a line. Vitest tests for each.
3. **Work and printing forms** into sections (the two most used), with the hints and choices above; the work form clears *Järjestys*
   without a series; the printing's *Lähde* rendered with *Muokkaa lähdettä*.
4. **Person and short story forms**, then the eight smaller ones.
4b. **The pickers and the prices dialog** (added 2026-11-29, owner): the dialogs that attach records or save prices, which steps 1–4
   missed because they aren't `*-form.tsx` files (see [Pickers and the prices dialog](#pickers-and-the-prices-dialog-added-2026-11-29)).
   First the missing tests, then the fixes.
5. **Identity look** for the dialog and the fields (`src/components/forms/forms.css`, tokens as in `src/features/work/new/`), both themes.
6. **Wiki:** `Ylläpito.md`, the editing sections and their screenshots.

## Implementation

### Step 1 (2026-11-29): nothing lost, one click one save

For all twelve forms, on the current and the new pages, in the current look.

- **`src/components/forms/form-dialog.tsx`:** `FormDialog`, PrimeReact's `Dialog` with the same props, now around every form (41 host
  files). Esc and × with unsaved changes open *Hylätäänkö muutokset?*, which names the changed fields in the form's order ("Muutit kenttiä
  Alaotsikko ja Muuta."), with *Jatka muokkausta* focused and *Hylkää muutokset*; without changes the dialog closes at once. The dialog
  asks the form for its changes at the moment of closing, so a keystroke just before Esc counts. A close the host makes itself (after a
  successful save) is never questioned (PrimeReact also calls `onHide` when its close animation ends). Reloading or closing the tab with
  changes gets the browser's own question. A failed save shows "Tallennus epäonnistui: …. Muutoksesi ovat yhä tässä ikkunassa; yritä
  uudelleen." at the top of the dialog, focused, and the form stays as it was. `useFormChanges(methods)` tells a react-hook-form form's
  changes; `SaveButton` is disabled and says *Tallennetaan…* while the request is on its way.
- **`form-dialog-utils.ts`** (Vitest): the changed fields from react-hook-form's `dirtyFields`, the confirm's Finnish sentence, and
  `saveErrorMessage`, which reads the server's message from the API helpers' rejected `{response, status}` (before, the work form's error
  toast was empty because it read `error.message`).
- **Forms:** every form's save reports a failure to its dialog (the person, story and publisher-series forms used to only log it; the
  awards form's failed request went unhandled) and uses `SaveButton` (the awards form, on TanStack Form, its own `isSubmitting`).
- **The author rows** (`contributor-field.tsx`) fill in a person's real name when a row loads; that fill is now the field's starting value
  (`resetField`), so it doesn't count as an unsaved change.
- **The story form's *Poista*** is gone; both story pages delete from their admin menu, behind a confirmation.
- **Not covered:** the browser's Back button inside the app can't be held back while a dialog has changes, because the app uses
  `BrowserRouter`, which has no navigation blocking (`useBlocker` needs a data router). Moving to a data router is a separate change.
- **Tests:** Vitest `form-dialog-utils.test.ts`; Playwright `tests/admin/forms.spec.ts` (eight dialogs on the new and current pages close
  at once without changes; with a change Esc and × ask, name the fields, keep them on *Jatka muokkausta* and close on *Hylkää*; the
  browser's question on reload; a failed save keeps the dialog, the text and the reason, two clicks send one save, and saving again
  closes it; the awards form's failed save; no *Poista* in the story form). The existing create, edit and delete specs pass unchanged.

### Step 2 (2026-11-29): shared field blocks

The shared fields rewritten on them with the same props, so every form changed at once, in the current look.

- **`src/components/forms/form-field.tsx`:** `FormField` (the label above its control, `*` for a required field, a hint under it that an
  error replaces, no line kept empty for errors; a group of controls named by its label), `FormSection` (titled part, for steps 3–4),
  `FormRows` / `FormRow` / `FormCell` (column names above the rows, above each field on a phone; a named delete button per row, e.g.
  "Poista tekijä Herbert, Frank"; one add button under the rows). `forms.css` holds their look in the current theme.
- **The fields** (`field/form-*.tsx`): text, number, dropdown, autocomplete, multiselect, tags and editor all on `FormField`; a field is
  required by its `rules` (or the old `labelClass="required-field"`), and every one takes a `hint`. The work type dropdown has its label
  (it had none). Autocompletes fill their column (*Kieli* and *Kirjasarja* stopped short). Tooltips that repeated the label are gone.
- **Subject tags:** one box of tokens with the field for more; a new tag is chosen from the suggestions as *Lisää uusi: …*, which was
  already there. The tall + button and its *Lisää tietue* dialog, which did the same, are gone.
- **The description editor** stays PrimeReact's `Editor`, with the toolbar cut to bold, italic, link, the two lists and *Poista muotoilu*
  (`EditorToolbar`), a label above it that names the editable area, room that grows with the text instead of a fixed height, and its link
  box named and in Finnish. Stored formatting outside the toolbar (4 headings, 14 alignments) is kept.
- **Rows:** authors (Henkilö, Rooli, Lisätieto, and *Oikea henkilö* under the person when the person is a pen name), links (Osoite,
  Sivusto; the last row stays) and aliases on `FormRows`; the link and alias rows became module-level components (defined inside
  their field they remounted, losing focus, whenever the form re-rendered). Removing the last author used to leave no way to add one;
  *Lisää tekijä* is always there.
- **`FormChoiceChips`** (PrimeReact `SelectButton` as chips; a required single choice can't be emptied) is ready for steps 3–4.
- **`FormDialog`** shows "* pakollinen kenttä" at the top when the form has a required field (CSS `:has`). The editors' separate bold
  headings became their labels (the magazine form's editor had none); the printing form's spacing overrides, which offset the old error
  lines, are gone.
- **Heights now** (at 1400 px): work 1,729 px (was 1,829), on a phone 2,659 (2,935); person 1,368 (1,561); printing 1,168 and short story
  1,002 (their layouts get sections in steps 3–4).
- **Tests:** Vitest `form-field.test.tsx` (label tied and above, required mark, hint and error by `aria-describedby`, no empty error line,
  group naming, section heading, the dropdown's label, rows with column names and named buttons, the kept last row, chips single and
  multiple, the toolbar's buttons); Playwright `tests/admin/forms.spec.ts`: every input in seven dialogs has a visible label, and five
  dialogs have no accessibility violations.

### Step 3 (2026-11-29): the work and printing forms in sections

- **Work form** (`work-form.tsx`): sections *Perustiedot* (Nimeke, Julkaisuvuosi, Alaotsikko, Alkuperäinen nimeke, Kieli, Tyyppi, Muuta),
  *Kirjasarja* (Sarja, Numero, Järjestys, with one line on what numero and järjestys are), *Tekijät*, *Luokittelu* (Genret, Asiasanat),
  *Kuvaus* (the editor and its source) and *Linkit*. The work type is six chips and the genres 18 toggle chips (`FormChoiceChips`,
  decided). Hints: Julkaisuvuosi "Alkuteoksen vuosi", Alkuperäinen nimeke "Voi olla tyhjä kotimaisilla teoksilla", Kieli "Alkuteoksen kieli",
  Muuta "Huomautus, joka näkyy teoksen sivulla". Columns on a wide screen (Nimeke and Julkaisuvuosi side by side, the series row as
  8 + 2 + 2), one column on a phone.
- ***Järjestys* without a series** (decided): `get-workform-data.ts` turns a 0 (or empty) order of a work without a series into empty,
  so the form shows it empty and a save sends it empty; the backend stores that as none. The 1,306 zeros go as those works are saved
  (each such save also logs the change *Kirjasarjan järjestys* 0 → empty).
- **Printing form** (`edition-form.tsx`): sections *Painos* (Nimi, Vuosi, Alaotsikko, Laitos with a hint, Painos, Painopaikka, ISBN),
  *Kustantaja ja sarja*, *Tekijät*, *Kirja esineenä* (Sivuja, Korkeus "senttimetreinä", Sidonta as chips, Kansipaperi and Ylivetokannet
  as *On / Ei / Ei tiedossa*) and *Lähde ja tila* (Lähde, Muuta, *Tarkastettu kirjasta*). Required Nimi and Vuosi now say so
  ("Pakollinen kenttä"; before they turned red without a message).
- ***Lähde* as it renders** (decided): the stored catalogue line through the site's sanitizer (`safeHtml`, DOMPurify), so
  "&lt;b&gt;Vihreä matka&lt;/b&gt;. Gummerus 1979." shows the title in bold; *Muokkaa lähdettä* opens the text, focused; an empty source
  opens as the text field.
- **Titles name the record** (`FormTitle`): "Muokkaa teosta" above *Dyynin messias*, "Muokkaa painosta" above *Vihreä matka, 1. painos
  1979*, "Uusi painos" above the work's title, on the new and current work pages, the old printing page and the person pages' work lists.
- **No repeated labels:** where a section heading already says it (Tekijät, Kuvaus, Linkit), the field's own label is for screen readers
  only (`hideLabel`).
- **Heights** (at 1400 px, dialog 700 px wide): work 1,972 px (1,829 before step 1), on a phone 3,338 (2,935); printing 1,369 (1,095 for
  *Vihreä matka* before). The genres and type in view cost the most, on a phone where the 18 genres wrap to six rows; *Tallenna* comes
  into view in the footer in step 5.
- **Tests:** `tests/admin/forms.spec.ts`: the work form's sections, title, chips, *Järjestys* shown and sent empty, genres sent as chosen;
  the printing form's sections, title, chips, *Lähde* rendered and editable. `work.spec.ts` and `changes-audit.spec.ts` choose the type
  from the chips.

### Step 4 (2026-11-29): the other ten forms

- **Person form:** sections *Nimet* (Nimi, Vaihtoehtoinen nimi, Koko nimi, Muita käytettyjä nimen muotoja, Aliakset), *Elämä*
  (Syntymävuosi, Kuolinvuosi, Kansallisuus), *Esittely* (Kuvaus, Kuvauksen lähde, Wikidata QID) and *Linkit* (2026-11-29, issue #103:
  *Linkit* moved above *Esittely*, when adding and editing). The name formats moved
  from the labels to hints ("Nimi" with "Sukunimi, Etunimi"; Wikidata's "esim. Q12345").
- **Short story form:** sections *Perustiedot* (Nimi, Alkuperäinen julkaisuvuosi "Ensijulkaisu millä tahansa kielellä", Alkuperäinen
  nimi, Kieli "Alkukieli", Tyyppi), *Tekijät*, *Luokittelu* and *Muistiinpanot*; the nine story types and the genres as chips.
- **Awards list** (TanStack Form): on the shared rows: column names Vuosi, Palkinto, Kategoria, a named delete per row ("Poista palkinto
  Hugo 2020"), *Lisää palkinto* under them; the inputs are named, and an empty category says *Valitse*. Its earlier floating labels
  pointed at ids that didn't exist.
- **Smaller forms:** the magazine type (4) and the tag type (7) as chips; the magazine's link and ISSN on one row; the issue's numbers
  four to a row on a wide screen and two on a phone; the tag form's broken grid fixed and its *Vaihda* button now *Tallenna*; the book
  series' parent series full width on a phone. Award, publisher and publisher series forms were already in order after step 2.
- **Titles name the record** on every form dialog, on the new and current pages: *Muokkaa henkilöä*, *Muokkaa novellia*, *Palkinnot*
  (work, person or story), *Muokkaa palkintoa*, *Muokkaa kirjasarjaa*, *Muokkaa kustantajan sarjaa*, *Muokkaa kustantajaa*,
  *Muokkaa lehteä*, *Muokkaa numeroa*, *Muokkaa asiasanaa*, each with its name; *Uusi henkilö / novelli / palkinto / kirjasarja /
  lehti / numero* for a new one. The current magazine page used "Muokkaa" for both a new and an existing magazine.
- **Empty tag boxes** fill their column (PrimeReact's multi-value autocomplete shrank to its contents).
- **Heights** (1400 px): person 1,573 px (1,561 before step 1; the sections and hints take what the labels gave back), story 1,152 (950).
- **Tests:** `tests/admin/forms.spec.ts`: the person and story sections and titles, the person's name hint, the story type chips, the
  awards rows (columns, named delete), the tag form's *Tallenna* and type chips; the awards form joins the visible-label check. Specs
  that chose types from dropdowns or matched old titles were updated (`magazine`, `person`, `tag`, `pubseries`, `publisher`, `award`, `short`, `awards-new`,
  `award-admin`, `publisher-new`, `pubseries-new`).

### Step 4b (2026-11-29): the pickers and the prices dialog

Done in the plan's order: [the dialogs added to the plan](#pickers-and-the-prices-dialog-added-2026-11-29), the missing tests, then the
fixes.

- **Tests first** (`tests/admin/form-coverage.spec.ts`, nine tests, passing on the code before the fix): a story updated and deleted; an
  issue updated, its contents given and relieved of a story, then deleted with its magazine; an award row's year changed; a new tag made
  with *Lisää uusi* and deleted; the stories in a work reordered and one removed; a printing's stories added and removed; an omnibus
  reordered with an explanation changed; a price edited and deleted; a person's image chosen and saved (the search and the save stubbed).
  Each uses its own records or a work no other spec saves (works 12, 13, 14, 318, 319), and puts the data back.
- **`FormDialog` around each** (the story pickers' and the omnibus picker's hosts on the new and current work pages, the printing rows,
  the old printing page and both issue pages; the prices dialog's own dialog): closing with a changed list, a changed explanation or a
  half-filled price asks first ("Muutit kenttää Novellit."). `DialogChanges` tells the dialog what is unsaved for state that isn't a
  react-hook-form form, and `FormDialog` takes an `error` for a dialog that keeps its state above the dialog.
- **Failures in the dialog:** the pickers' save functions used to catch a failure and write it to the console; they now let it through
  to the picker, which shows it in the dialog with the list as it was. The prices dialog shows a failed save or delete in the dialog
  instead of a toast.
- **One click one save:** the pickers' *Tallenna* is `SaveButton` (*Tallennetaan…*, disabled while saving); the prices dialog's button
  already was.
- **Labels and names:** *Henkilö* and *Novelli* / *Teos* above the pickers' search fields, a label for each omnibus explanation, row
  buttons named "Poista novelli Galaksin aivot", "Poista teos …", "Muokkaa hintaa", "Poista hinta".
- **Titles name the record:** *Novellit* above the work, *Kokoomateos* above the work, *Novellit ja artikkelit* above the printing,
  *Artikkelit ja novellit* above the issue (all were "Novellit", "Kokoomateos" or "Novellien muokkaus").
- **Bugs found on the way:** deleting a price opened two confirmation popups (the page under the dialog has one too, and both answered
  the call); the prices dialog's popup now has its own group. A story made with *Uusi* was added by changing the list in place; it is
  added as a new list. The old work page's stories dialog had a mistyped width class (`xl:x-6`).
- **Tests:** `forms.spec.ts`: a picker's labels and named buttons, closing at once without changes, asking with a removed story, a
  failed save in the dialog; the omnibus picker's labels; the prices dialog asking about a half-filled price. `form-coverage.spec.ts`
  checks the single popup and uses the named price buttons. `shorts-picker.spec.ts` (closing a changed list now asks) and
  `issue-new.spec.ts` (the new title) were updated.

### Step 5 (2026-11-29): the identity look, the footer in view

- **The footer** ([layout item 6](#proposed-layout)): `SaveButton` inside a `FormDialog` renders into the dialog's footer through a portal,
  with *Peruuta* (closes as Esc and × do, asking first when something is unsaved) and, on a wide screen, the unsaved fields by their
  labels in the form's order ("2 muutosta tallentamatta: Alaotsikko, Muuta"; "Ei tallentamattomia muutoksia"). The form keeps a hidden
  submit button, so Enter in a field still saves; the footer's button submits the form it belongs to (`requestSubmit`). While saving both
  buttons are disabled. A form outside a dialog keeps its own button as before. The awards list (TanStack Form) moved to `SaveButton`.
  The prices dialog keeps its buttons under its rows, and its empty footer strip is hidden.
- **New records say what the button does:** `SaveButton adds="teos"` makes *Lisää teos* (painos, henkilö, novelli, lehti, numero,
  asiasana, kirjasarja, kustantaja, sarja, palkinto); editing says *Tallenna*.
- **"Tallennettu"** ([item 8](#proposed-layout)): when *Tallenna* starts a save, the dialog keeps the note ("Tallennettu", or "Teos
  lisätty"); if the host then closes the dialog (hosts close it only after a save went through) or stops rendering it, the note goes to
  the app's `GlobalToastProvider`, which outlives the dialog. A failed save or a close by the admin clears it. The awards form's own
  "Tallennettu" toast now shows only outside a dialog.
- **The changed-field mark:** `FormField changed` (every shared field passes react-hook-form's `fieldState.isDirty`) draws a 3 px
  catalogue-blue line at the input's left edge; a field changed back to its saved value loses it.
- **The look** (`forms.css`, scoped to `.form-dialog`): the identity tokens of `src/features/work/new/` (ink, rules, catalogue blue, red;
  light and dark under `prefers-color-scheme`, as the identity pages), Literata for the title and the description text, Schibsted Grotesk
  for fields and buttons; a 3 px ink rule on top instead of rounded corners; 760 px on a wide screen (the prices dialog 1,100 px for its
  table), the whole screen on a phone; inputs, chips, the editor, the order lists, the confirm's buttons and PrimeReact's own buttons inside
  the dialogs (the pickers' *Lisää* and *Uusi*, the order arrows) in the tokens. The pickers' search fields are in one row, and the stories
  picker's rows are a grid with room for the titles; their row × is a quiet icon button, as in the form rows.
- **Tests:** `forms.spec.ts`: the footer in view on a long form and on a phone (390 px: full width, no sideways scroll), its unsaved line
  following changes, the mark added and removed, *Peruuta* asking like Esc and closing at once without changes, Enter saving, *Lisää teos*
  on a new work, "Tallennettu" after a save, *Peruuta* disabled while saving, the work dialog's colours and fonts with axe in light and
  dark, the prices dialog without a footer strip. `work.spec.ts` checks "Teos lisätty" after a real create. The create specs click
  *Lisää teos*, *Lisää painos*… Vitest (`form-dialog.test.tsx`): the button outside and inside a dialog, the footer line, the note after
  a save, no note after a failure.

### Step 6 (2026-11-29): the wiki

`Ylläpito.md`: *Muokkausikkunat* says what the footer, the changed-field mark, *Lisää teos*, "Tallennettu", the two-line title and the
dialog's size do; *Teoksen lisääminen*, the stories picker's *Novelli* field and the printing title updated. New pictures from the E2E
stack (nothing saved): the work and printing forms (Kapteeni Nemo), the stories (Hämähäkkilaakso ja muita kertomuksia), the omnibus
(Narnian tarinat), the awards (Tuomiopäivän kirja) and the prices (Kolmen kopla). The Antikvaari search picture is unchanged.

## Pickers and the prices dialog (added 2026-11-29)

The forms list in steps 1–4 left out the dialogs that attach records to a record, and the prices dialog. They save data like the forms
and have the same problems.

| Dialog | Opens from | What it saves |
|---|---|---|
| Stories in a work (`WorkShortsPicker`, `shorts-picker.tsx`) | work page, *Muokkaa novelleja* | the work's stories and their order; *Uusi* creates a story |
| Stories in one printing (`EditionShortsPicker`) | printing row, *Novellit ja artikkelit* | a printing's own stories, when they differ from the work's |
| Stories and articles in an issue (`IssueShortsPicker`) | issue page, *Artikkelit ja novellit* | the issue's contents and their order |
| Works in an omnibus (`WorkOmnibusPicker`, `omnibus-picker.tsx`) | work page, *Muokkaa kokoomateosta* | the works, their order and an explanation for each |
| Prices of a printing (`EditionPricesDialog`) | printing row, *Hinnat* | each price at once: add by hand, edit, delete |

**What's wrong today** (read from the code 2026-11-29):

- Their dialogs are plain `Dialog`: Esc or × throws away a changed list without asking.
- A failed save in the pickers is only written to the console; the dialog stays open with no message. The prices dialog says it in a
  toast.
- *Tallenna* isn't disabled while saving, so two clicks send two saves.
- The search fields (Henkilö, Novellit / Teokset) have floating labels; the rows' delete buttons have no name (an icon with a tooltip at
  most).
- The dialog titles don't name the record ("Novellit", "Kokoomateos").
- A story made with *Uusi* is added to the list by changing the list in place, so the list isn't guaranteed to show it.

**The fix (step 4b):** each dialog becomes a `FormDialog`: closing with unsaved changes asks and names them (the list, the explanations, a
half-filled price), a failed save shows the reason in the dialog, and the save button is disabled and says *Tallennetaan…* while saving.
The titles name the record ("Novellit" above *Dyynin messias*). The search fields get labels above them, and each row a named delete
button ("Poista novelli Galaksin aivot"). The new story is added as a new list. The look follows in step 5 with the forms.

**Tests to add before the fix** (the gaps found 2026-11-29; each creates its own `E2E_TEST_` records or puts the data back):

1. A story: update and delete (only creation was tested).
2. An issue: update and delete; its contents (`IssueShortsPicker`): add and remove a story.
3. An award row: changing an existing row (adding and removing were tested).
4. A new subject tag from the work form (*Lisää uusi*).
5. The stories in a work: remove and reorder, saved (adding was tested only through *Uusi*).
6. The stories in one printing (`EditionShortsPicker`): add and remove, saved.
7. An omnibus: reorder and change an explanation, saved.
8. Prices: edit and delete a price added by hand.
9. A person's image (*Valitse kuva*): choose one and save (the image search and the save are stubbed, so no outside service is called).

## Tests

- Vitest: the field blocks (label tied to its input, hint and error by `aria-describedby`, required mark), the changed-fields list, the
  editor's allowed formats.
- Playwright (`tests/admin/forms.spec.ts`, plus the existing `work.spec.ts`, `edition.spec.ts`, `person.spec.ts`, `short.spec.ts`,
  `omnibus.spec.ts` updated): Esc and × with changes ask, *Jatka muokkausta* keeps the text, *Hylkää* closes; without changes they close
  at once; a failed save (route returns 500) keeps the dialog and the text and shows the reason; two clicks on *Tallenna* send one
  request; every input in each form has a visible label; the work form on a phone has no sideways scroll and the footer is in view;
  accessibility of each dialog; light and dark.

## Open questions

_None._

## Decisions

2026-11-29, project owner:
1. **Rollout:** each step goes out for everyone as it is implemented, in both the current and the new pages; no page switch.
2. **Choices in view:** genres and the work type (and the printing's binding, dust jacket and cover) as chips.
3. **Description editor:** PrimeReact's `Editor`, as today (its toolbar cut to the formats in use).
4. **Printing *Lähde*:** shown as it renders on the page, with a way to edit the text.
5. ***Järjestys* 0:** cleared. **UI only, the backend does not change:** the form shows and saves an empty value for a work without a
   series, so the zeros go as works are saved; no data migration.
