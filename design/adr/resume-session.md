# Resume where this browser left off

**Status:** Accepted (2026-12-28)

## Context

Every page load showed the startup screen, so a refresh, a wiki tab's
"Back to campaign", or a wiki link opened later all meant picking the
campaign again and reopening the panels. The owner asked that a browser
already in a campaign go straight back to it, with the same panels, and
that a wiki link open the wiki in such a browser; any other browser still
starts at the startup screen.

## Decision

- Once the GM is past the startup screen, the shell keeps a small record in
  this browser: the open campaign's id, the open panels and the one in
  front (`domain/resume.js` `resumeRecord`). It is written through
  `store.writeResume` to the localStorage key `gmatlas.resume`, only when
  it changes (each render compares it).
- On load, `resumePlan` reopens it when the record names the campaign that
  is open now: no startup screen, the same panels (minus any the Rules
  Profile now hides).
- A campaign wiki route (`#/wiki`, a page, the Timeline) opens only in a
  browser with a record; elsewhere it goes to `#/`, the startup screen.
  Active Campaigns, the public pages, is unaffected.
- Signing out of the account clears the record.

## Consequences

- The record is device-local and never synced: another browser, or a
  private window, has none and starts at the startup screen.
- store.js writes two localStorage keys now: `gmatlas.fieldDrafts`
  (design/adr/field-drafts.md) and `gmatlas.resume`. Campaign data still
  lives only in IndexedDB.
