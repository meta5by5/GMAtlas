# Field drafts: unsaved typing survives a page refresh

**Status:** Accepted (2026-12-13)

## Context

Direct request: "Any page refresh must save draft content in textfield (such
as journal) so it isn't lost upon refresh."

Fields save when you leave them (`change` or `focusout`), and the shell
already blurs the focused field on `beforeunload` and when the page hides,
so that save runs. But the save is `store.update()`, which writes to
IndexedDB in the background (a backup write, then the real one). A reload
tears the page down before those writes finish, so the text was lost:
the Journal box came back empty. Some fields never save on leaving at all
(the Journal's quick event line saves on Enter), and lose their text on a
refresh however it happens.

## Decision

- **A synchronous draft slot.** `store.js` gains `readFieldDrafts()` and
  `writeFieldDrafts()`, one `localStorage` key, `gmatlas.fieldDrafts`.
  Only a synchronous write is sure to finish while the page closes. It is
  the one key the store writes to `localStorage`; the campaign itself
  stays in IndexedDB.
- **What a draft is** (`src/domain/fieldDrafts.js`, pure and tested): the
  campaign, the field's own `data-*` attributes (which name it across a
  re-render), the open record's id for a field that edits the open record
  (`data-entity-*`), the text (or the HTML of a rich-text field), and when.
  Drafts older than seven days are dropped.
- **Noting and saving** (`src/ui/fieldDrafts.js`): every `input` event on
  the campaign surface (and the wiki's in-place editor, which uses the same
  handlers) notes the field's text. On `beforeunload`, `pagehide` and the
  page hiding, before the focused field is blurred, the notes whose field
  is still drawn with that same text are written to the slot. A field
  that was sent, cleared or closed has nothing to keep.
- **Putting back:** after every redraw (and when the wiki's editor opens),
  each waiting draft whose field is now drawn goes back into it, and the
  field gets the `change`/`focusout` that leaving it would fire, so it
  saves through its usual handler. A draft whose field isn't drawn yet
  (a record not open, a panel closed) waits until it is.

## Consequences

- Typing then refreshing keeps the text, and a field that saves on leaving
  saves it after the reload.
- A field with no `data-*` attribute can't be named, so it isn't kept.
- A draft is put back over what the field now shows: if another device
  changed that field in between, the typed text wins, as it would have if
  the page had never reloaded.
- Text typed into a field that saves on leaving counts as a change, so
  putting it back after a reload saves it, even if it was only half done.
