# Palaute (messages to the admins)

**Route:** a dialog on every page (main menu *Palaute*); `/omat-viestit` for signed-in users; the *Palaute* tool on the new admin page only (`/admin?tyokalu=palaute`)
**Code:** new; backend `suomisf` (migration 054, `app/impl_feedback.py`, `app/api_feedback.py`), frontend `src/features/feedback/`
**Status:** Built on branch `feature/palaute` (2026-11-30), not released · **Updated:** 2026-11-30
**Mockup:** [feedback.html](../mockups/feedback.html)

| Sending (light) | Omat viestit (light) | Admin tool (light) |
|---|---|---|
| ![dialog](../images/feedback/dialog.png) | ![mine](../images/feedback/mine.png) | ![admin](../images/feedback/admin.png) |
| ![dialog dark](../images/feedback/dialog-dark.png) | ![mine dark](../images/feedback/mine-dark.png) | ![admin dark](../images/feedback/admin-dark.png) |
| ![dialog phone](../images/feedback/dialog-phone.png) | | |

## Why

Today a visitor who notices a wrong cover, a missing printing or a broken page has no way to tell the admins from the site.
Most data errors are found by readers, and most readers don't have an account. This adds one place to send a message to the
admins, with the page it is about, and one place where admins read, discuss and handle them. Signed-in users can follow their
message and continue the conversation in the site.

## Goals, non-goals, anti-goals

- **Goals:** anyone can send a message of three kinds (data error or omission, bug, other) with an optional email and up to three
  pictures; on a data page the message records that page; admins see every message with a status and an admins-only discussion;
  signed-in senders and admins converse in the site; a Discord channel hears about new messages.
- **Non-goals (now):** the site sends no email at all; it doesn't receive email; visitors (not signed in) can't see their message
  after sending; no automatic deletion; no categories beyond the three kinds; no assignment of messages to admins.
- **Anti-goals:** spam filling the admin list; a visitor's email or pictures ending up anywhere public or in Discord; a message lost
  because Discord or a picture failed; a reply that reads as sent when it wasn't.

## Decisions

From the owner (2026-11-30):

1. Three kinds: **bug report**, **general comment**, **error or omission in the data**.
2. **Anyone can send**, signed in or not.
3. **Email and pictures optional;** pictures to show or prove an error (e.g. a cover).
4. On a data page the dialog has a choice that the message is about **this page**; if chosen, the page is saved with the message.
5. **Status:** Unread (on creation), Read (when an admin opens it), Replied (only possible when there's a way to answer), Done.
6. **An admins' discussion field** per message that holds rich text (the site's Editor).
7. **Discord** message on a new message.
8. **Signed-in users converse in the site**, entirely; no email. **Visitors who left an email** are answered by the admins from
   their own email; the site doesn't send or store those emails.
9. Signed-in users learn about a reply from **a count in the user menu**, no email.
10. **Pictures are saved to disk next to the book and magazine covers** (a `feedback` folder beside `books` and `magazines`).
11. Built as its own feature in SuomiSF (not GitHub issues, not an outside form service, not Discord as the inbox; see Approaches).
12. The pictures' folder (`app/static/images/feedback/`) is **added to the backend's `.gitignore` by the owner**, so the regular
    "Update images" commits never put visitors' pictures in the public repo's history.
13. The admin *Palaute* tool is **only on the new admin page** (it will soon replace the old one). Admins still on the old page reach
    it after switching (Shift+U); the menu count and the Discord link point to `/admin?tyokalu=palaute`.

Proposed by the agent and accepted by the owner (2026-11-30): *Palaute* in the main menu for everyone; the page box ticked by default
on a data page; the signed-in user's email prefilled from the account; the limits and the bot trap; pictures re-saved; the admin
*Palaute* tool with filters and unread count; *Read* set on opening; a user's follow-up returns the message to *Unread*; the
discussion field shows who saved it last and when; *Poista viesti* and *Poista henkilötiedot*; Discord content without personal data.

## Approaches

- **Own feature in SuomiSF (chosen):** tables, API, dialog, *Omat viestit*, admin tool, Discord webhook. Fits everything above.
- **Bug reports to GitHub issues:** the repo is public, so visitors' text and pictures would be public; data errors and comments
  don't fit; no conversation in the site. Dropped.
- **Outside form/helpdesk service:** personal data leaves the site; no link to the page or the account; no conversation in the site. Dropped.
- **Discord as the inbox:** no statuses, no conversation for the user, admins without Discord left out. Dropped.

## How it works

### 1. The dialog (everyone)

- **Opening:** *Palaute* in the main menu for every audience (visitor, user, admin), on the old and new pages alike; it opens a
  `FormDialog` (the forms' look: labels above fields, footer with *Peruuta* and *Lähetä* always in view, full screen on a phone).
- **Fields:**
  - *Aihe* * (chips): *Virhe tai puute tiedoissa*, *Bugi sivustossa*, *Muu palaute*. Preselected: *Virhe tai puute tiedoissa* on a
    data page, none elsewhere.
  - *Koskee tätä sivua: <title> (<kind>)* (checkbox), only on a data page, ticked by default.
  - *Viesti* * (plain text, 10–5,000 characters).
  - *Sähköposti* (optional; validated as an address; prefilled from the account for a signed-in user, who can clear it). Hint:
    "Voi olla tyhjä. Jos haluat vastauksen, kirjoita osoitteesi; sitä käytetään vain vastaamiseen." For a signed-in user the hint
    says replies come to *Omat viestit*; the email is then only a fallback for the admins.
  - *Kuvat* (optional): up to 3, jpg/png/webp, 5 MB each, shown as thumbnails with a remove button before sending.
  - A hidden bot-trap field (empty for people; a filled one is accepted silently and discarded).
- **Data pages and what is saved:** work `/works/:id`, printing `/editions/:id`, person `/people/:id`, story `/shorts/:id`,
  magazine `/magazines/:id`, issue `/issues/:id`, publisher `/publishers/:id`, book series `/bookseries/:id`, publisher series
  `/pubseries/:id`, award `/awards/:id`, keyword `/tags/:id`. Saved: kind (e.g. `work`), id, the title shown, and the address with
  its query (so a filtered view is reproducible). The dialog derives the page from the address and its title from the browser tab
  (every page sets its own title); other addresses get no page box. (Implementation ruling: same result as each page registering
  itself, without touching ~22 page files.)
- **After sending:** the dialog closes; the app toast says "Kiitos! Viesti on lähetetty ylläpidolle." (signed-in: "… Vastaus tulee
  Omiin viesteihin."). A failure keeps the dialog and what was typed (the forms' rule), with the reason.
- **Limits:** per sender (hashed IP address from nginx's `X-Real-IP`) 5 messages an hour and 20 a day; over the limit: "Olet lähettänyt monta viestiä
  lyhyessä ajassa. Yritä myöhemmin uudelleen." (HTTP 429).

### 2. Omat viestit (signed-in users)

- In the user menu: *Omat viestit*, with the count of messages that have an admin reply the user hasn't seen (*Omat viestit (1)*,
  and the same count next to the user's name in the menu bar).
- The page lists the user's messages, newest activity first: kind, page (link), date, a status in the user's words
  (*Odottaa* = Unread/Read, *Vastattu* = Replied, *Käsitelty* = Done), the first line.
- Opening one shows the conversation: the user's entries and the admins' replies (signed "Ylläpito", with the admin's user name),
  pictures as thumbnails (click opens the full picture), and *Vastaa* (text + up to 3 pictures, same limits). Opening marks the
  admins' replies seen (the count drops).
- A reply from the user sets the message back to **Unread** and posts to Discord (short note).
- The admins' discussion is never sent to the user's browser.

### 3. The admin tool (*Palaute* on the admin page)

- First in the **new** admin page's tool row (owner: not on the old admin page), with the unread count; the same count next to *Ylläpito* in the menu bar.
- **List:** newest first; status chips with counts (*Avoimet* = Unread+Read+Replied, *Lukematta*, *Luettu*, *Vastattu*, *Valmis*,
  *Kaikki*; default *Avoimet*), kind chips (*Kaikki aiheet*, *Tiedot*, *Bugit*, *Muut*); 50 a page; filters and the open message in
  the URL (`?tyokalu=palaute&tila=avoimet&aihe=tiedot&viesti=123`). Each row: status, kind, date, page title or first line, sender
  (user name, "vieras" + whether there's an email).
- **Message view:** status, kind, date; the page as a link (title, kind, address) or "ei sivua"; the sender: a user (link to their
  profile) or "vieras" with the email as a `mailto:` link or "ei sähköpostia"; the conversation with pictures; then:
  - **Signed-in sender:** *Vastaa käyttäjälle* (text + pictures) → stored, shown to the user, status **Replied**.
  - **Visitor with email:** the note "Vierailijalle vastataan omasta sähköpostista" and *Merkitse vastatuksi* (sets **Replied**).
  - **Visitor without email:** no reply; *Replied* is not offered.
  - *Valmis* (sets **Done**; on a Done message: *Avaa uudelleen* → Read).
  - **Ylläpidon keskustelu:** `FormEditor` (rich text), *Tallenna keskustelu*, "viimeksi <admin> <time>". One shared text per message.
    Sanitised on save (the backend's `bleach` allow-list) and on show (`safeHtml`).
  - *Poista henkilötiedot* (confirm): removes the email, the pictures (files and rows) and the hashed IP; keeps the text, page,
    statuses and the discussion; records who and when. *Poista viesti* (confirm): removes everything including the files.
- **Statuses:** created **Unread**; an admin opening it: Unread → **Read** (any other status unchanged); a reply in the site or
  *Merkitse vastatuksi*: **Replied**; *Valmis*: **Done**; a signed-in user's new entry: **Unread**. Every change records who and when.

### 4. Discord

- `DISCORD_FEEDBACK_WEBHOOK` in the backend's `.env` (`.env.example` lists the name). Empty: nothing is sent.
- New message: kind, page title and address (if any), the first 200 characters of the text, "kirjautunut käyttäjä" or "vieras",
  the number of pictures, and a link to the admin view. A user's follow-up: "Uusi vastaus viestiin #123" + link. Never the email, the
  pictures, the user name of a visitor, the IP.
- Sent after the message is saved, with a 5-second timeout; a failure is logged and the message stays saved. Mentions are disabled
  (`allowed_mentions: {"parse": []}`) so a message text can't ping the channel.

### 5. Pictures

- Saved in a `feedback` folder next to `books` and `magazines` (owner); config `FEEDBACK_IMG_SAVELOC` / `FEEDBACK_IMG_DIR` like the
  covers'. That folder is publicly served, so each file gets a long random name (`uuid4().hex` + extension), never the uploaded name;
  the address appears only in the admin view and in the sender's own *Omat viestit*.
- Checked by content, not by name (decoded with OpenCV, which the thumbnails already use); anything that doesn't decode is refused.
  Re-saved (re-encoded) so metadata such as GPS location is dropped; scaled down to at most 2,000 px on the longer side. A thumbnail
  as for covers (`make_thumbnail`).
- Sent one at a time after the message is saved (nginx's upload limit is 1 MB per request, see Production server), each in its own request:
  `POST /api/feedback/:id/images`. A visitor's message returns a one-time upload token valid for 10 minutes and 3 pictures; a
  signed-in sender and admins use their login. The dialog shows each picture's progress; a failed picture is reported, the message
  stays sent. Server cap per request 6 MB (`MAX_CONTENT_LENGTH`).

### 6. Personal data

(Security risks and their mitigations, S1–S13: [the implementation plan's Security section](../implementation/2026-11-30-feedback.md#security-risks-and-mitigations).)


- Stored: the email (if given), the user id (signed in), a hash of the IP address (SHA-256 with the app's secret key, for the limits
  only), the pictures. The IP itself is not stored.
- The dialog's hint says what the email is used for. *Poista henkilötiedot* and *Poista viesti* above. No automatic deletion now.

## Data model (migration 054)

- `feedback`: id, kind (`data` | `bug` | `other`), status (`unread` | `read` | `replied` | `done`), user_id (nullable), email
  (nullable), ip_hash (nullable), page_kind, page_id, page_title, page_url (all nullable), admin_notes (HTML), admin_notes_by,
  admin_notes_at, status_by, status_at, user_seen_at (when the sender last opened it), personal_data_removed_at/_by, created.
- `feedback_entry`: id, feedback_id, author_user_id (nullable for a visitor's first message), from_admin (bool), text, created.
  The first message is the first entry.
- `feedback_image`: id, entry_id, image_src, created.
- Indexes: `feedback(status, created)`, `feedback(user_id)`, `feedback(ip_hash, created)`.

## API

| Method and path | Who | What |
|---|---|---|
| `POST /api/feedback` | anyone | JSON: kind, text, email?, page_kind/id/title/url?, trap. 201 `{id, upload_token}` (token only for a visitor); 400 with a Finnish reason; 429 over the limit |
| `POST /api/feedback/:id/images` | the sender (token or login) or an admin | multipart: one picture, optional `entry_id` (default the newest entry by that author); ≤3 per entry |
| `GET /api/feedback/mine` | signed in | the user's messages with status and `unseen_replies` |
| `GET /api/feedback/mine/:id` | the sender | the conversation (no admin notes); sets `user_seen_at` |
| `POST /api/feedback/:id/entries` | the sender or an admin | JSON: text; pictures then by `/images` with the new `entry_id`; status: sender → unread, admin → replied |
| `GET /api/feedback/counts` | signed in | `{unseen_replies}`; for admins also `{unread, by_status}` |
| `GET /api/feedback?status=&kind=&page=` | admin | the list |
| `GET /api/feedback/:id` | admin | everything; Unread → Read |
| `PUT /api/feedback/:id` | admin | `{status}` or `{admin_notes}` (PUT as the rest of the API; no PATCH routes exist) |
| `POST /api/feedback/:id/remove-personal-data` | admin | as above |
| `DELETE /api/feedback/:id` | admin | everything, files too |

Every change is in the change log only as far as the log covers admin actions today (not required by the owner; builder's choice).

## Implementation steps

1. Backend: migration 054 and models; `impl_feedback.py` (create with limits, trap, pictures; user and admin reads; statuses; notes
   with `bleach`; personal-data removal; delete); `api_feedback.py`; Discord (`app/discord.py`); config and `.env.example`; pytest.
   Reload the dev backend (`kill -HUP`) after each step.
2. Frontend: `src/features/feedback/` with the dialog, the page context registered by the data pages (old and new), the menu item.
3. *Omat viestit* page and the user menu count.
4. The admin tool, the menu and tool-row counts.
5. Docs: this plan's Implementation section, README status table, the wiki (*SuomiSF-ohje*: how to send; *Ylläpito*: the tool), API docs.

## Tests

- **Backend (pytest):** create for a visitor and a user, with and without email/pictures; validation messages; the limit (6th in an
  hour → 429); the trap; a non-image renamed `.jpg` refused; a picture's EXIF gone after saving; permissions on every endpoint (a user
  can't read another's message or the admin notes); status rules; notes sanitised; personal-data removal deletes files; Discord
  called with no email (mocked `requests.post`), and a Discord failure still saves.
- **Vitest:** the page context and the payload; status and count helpers.
- **Playwright:** visitor sends from a work page (page saved), from a non-data page (no box); signed-in user's email prefilled; a
  picture upload; *Omat viestit* conversation and count; admin opens (Read), replies (Replied), the user sees it and the count, the
  user answers (Unread); *Merkitse vastatuksi* for a visitor; discussion saved and sanitised; *Poista henkilötiedot*; filters in the
  URL; every control opened; a11y in light and dark; phone fit.

## Implementation (2026-11-30, branch `feature/palaute`)

Built from [the implementation plan](../implementation/2026-11-30-feedback.md), whose Security section lists the risks S1–S13 with the
tests that prove each mitigation.

- **Backend (suomisf):** migration 054 (`feedback`, `feedback_entry`, `feedback_image`); `app/impl_feedback.py` (send with limits by
  `X-Real-IP` and a bot trap; pictures; the sender's side; the admin side; personal-data removal), `app/api_feedback.py`,
  `app/feedback_images.py` (OpenCV decode with a 40 MP cap set at start-up, re-encode, random names, thumbnails), `app/discord.py`;
  `/api/me` returns the caller's email; `DISCORD_FEEDBACK_WEBHOOK` in `.env` (empty = off). Tests: `tests/api/test_feedback.py`.
- **Frontend (suomisf-ui):** `src/features/feedback/` (dialog via `FeedbackProvider` and the *Palaute* menu item; `/omat-viestit`;
  `admin/` the tool, first on the new admin page); `SaveButton` takes an optional `done` text. Tests: Vitest in the feature folder,
  Playwright `tests/anon|user/feedback.spec.ts`, `tests/anon|user/my-feedback.spec.ts`, `tests/admin/feedback-admin.spec.ts`.
- **Differences from this plan, decided while building:** the admin update is `PUT`; the Discord note has no picture count (pictures
  are sent after the message); a WebP picture is stored as JPEG (PNG stays PNG); an admin adds pictures to their own reply by entry id.
- **Found by the owner (2026-12-01):** Chrome autofilled the hidden bot-trap field (then named `website`), so a visitor's message was
  silently thrown away and its picture refused. The trap is now `fb_extra` with the password managers' ignore marks; pictures aren't
  sent for a message the server didn't save; a failed picture's message names the server's reason.
- **Found while testing:** in Chromium the chosen pictures vanished before sending (the file list was read after the input was cleared);
  fixed. The admin page's `.usr button { color: inherit }` made filled PrimeReact buttons fail contrast; the tool restores the theme
  colour.
- **Before release:** apply migration 054 to production; `app/static/images/feedback/` in the backend's `.gitignore`; the webhook in
  `.env` if wanted; owner checks S2 (gunicorn listens only on localhost) and S4 (nginx `autoindex` off for `/static/`);
  `/security-pipeline ship .`.

## Calls left to the builder, settled (agent, 2026-11-30)

- *Poista henkilötiedot* on a signed-in user's message removes the email, pictures and IP hash but **keeps the account link**, so the
  conversation stays in their *Omat viestit* and admins can still reply.
- A signed-in user's email for the prefill comes from `/api/me` (extended if it doesn't return it).
- The counts refresh on navigation and every 2 minutes (react-query `refetchInterval`), not live.
- A new `bleach` allow-list for the discussion HTML: the `FormEditor` short toolbar's tags (`p`, `br`, `strong`, `b`, `em`, `i`, `u`,
  `ul`, `ol`, `li`, `a[href]`), `href` limited to http(s) and mailto.
- `page_url` must be a site path starting with `/` (no scheme or host), at most 500 characters; anything else is dropped, not refused.
- Two admins saving the discussion at once: the last save wins; "viimeksi <admin> <time>" shows whose it is.
- Pictures are shrunk in the browser before sending (at most 2,000 px on the longer side, JPEG/WebP), as cover uploads already do,
  and checked and re-saved again on the server.

## Production server (checked 2026-11-30, `nginx -T`)

- No `client_max_body_size`: nginx's default **1 MB per request** applies. Hence pictures are shrunk in the browser and sent one per
  request (each well under 1 MB); no server change is needed. Raising the limit later changes nothing here.
- nginx sets **`X-Real-IP $remote_addr`** (and appends to `X-Forwarded-For`). The send limit uses `X-Real-IP`, falling back to
  `request.remote_addr`; the first `X-Forwarded-For` entry can be forged by the client and is not used. Assumes nginx is the only
  proxy in front of the API.
- Noted, not part of this work: `api_pageview.py` reads the first `X-Forwarded-For` entry (forgeable) for its statistics.

## Open questions

- None.

## Decisions log

- 2026-11-30: owner decisions 1–11 above.
- 2026-11-30: owner decisions 12–13 after the builder check (gitignore by the owner; the tool on the new admin page only).
