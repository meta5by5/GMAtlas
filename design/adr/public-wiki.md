# Public wiki pages and Active Campaigns

**Status:** Accepted, built 2026-12-27 (0.190.0).

## Context

A wiki page was GM only or shared with Players (WIKI-ROADMAP decision
3.6). The owner asked for a third setting, **Public**: a page any signed-in
GMAtlas user can read. The wiki gets a link to **Active Campaigns**, which
lists every campaign with Public pages, grouped by its account owner (the
GM).

Synced campaign content is end-to-end encrypted (ACCOUNTS-SYNC-ROADMAP
5.5), so the service can't read it and can't show it to anyone else. Other
users don't hold the campaign's key, and they shouldn't.

## Decision

- **Visibility is `gm | players | public`** (`domain/wiki.js`
  `VISIBILITY`). Players see a Public page exactly as they see a Players
  page (`sharedWithPlayers`): Player View, the players' Markdown export and
  the search filter "Shared with players" all count it. `entityVisibility`
  still reads any other value as `gm`, so nothing is shown by accident and
  older documents need no migration.
- **What is published is one pure projection, `publicWiki(campaign)`.**
  It is made only from `playerSafe(campaign, id, { audience: 'public' })`,
  the same whitelist as the player lens. For the `public` audience, a link,
  relation, place or child shows only when that page is Public too, so a
  Players page is never named to strangers. Text becomes plain text
  (`plainPageText`): no markup, links become their shown names. It carries
  no images, documents, `revealed`, GM blocks, aliases or relationship
  notes. Limits are in `data/publicWiki.js`, and the app and the service
  share them.
- **The GM's device publishes it, in the clear.** `core/publicWiki.js`
  sends it a few seconds after editing stops, only when it changed, to
  `PUT /api/public/campaigns/:id`. This is the one place campaign text sits
  on the service unencrypted, and only the text the GM chose to make
  Public. The Public button says so. A campaign with no Public pages sends
  one empty copy per visit, which removes its row. Nothing is sent when
  signed out or under `file://`.
- **The service keeps one row per (owner, campaign)** (`public_campaigns`,
  migration 0008). It rebuilds each page to the known fields and limits,
  and drops anything else a client sends (`server/src/publicWiki.js`).
  Every signed-in user can list them, grouped by GM display name (never an
  email), and read one. Only the owner can write or delete their own. A
  disabled account's campaigns aren't listed.
- **Active Campaigns** is `#/wiki/active`, with `/<gmId>/<campaignId>` and
  `/<pageId>` under it (`ui/portal/activeCampaigns.js`). Everything on it
  comes from other accounts, so it is drawn as escaped plain text. It shows
  whether or not the open campaign has the Wiki plugin on. A GM's own
  campaigns have a Remove button, which takes the row down. It comes back
  the next time that campaign changes with Public pages on a signed-in
  device.

## Consequences

- E2E encryption now has one deliberate, GM-chosen exception. The
  ACCOUNTS-SYNC-ROADMAP 5.5 benefits list says so.
- A campaign deleted on a device leaves its published row until the GM
  removes it under Active Campaigns.
- Public pages are text only. Pictures would need rule 6's "no document
  bytes through a server" to be revisited, and they aren't published.
- Rule 5 is kept: `visibility: 'public'` on an older app version reads as
  GM only, which hides the page and loses nothing.
