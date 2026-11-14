# Campaigns belong to an account or to the free version

**Status:** Accepted (2026-11-13)

## Context

Sync by default (`design/adr/sync-groundwork.md`, `core/sync.js`) uploaded
every edited local campaign as soon as anyone signed in on the browser. The
startup screen listed every campaign once signed in. So campaigns made
without an account, or by another user of the same browser, ended up in
whichever account signed in next. The owner asked for sign-in to come
before any campaign list, with campaigns tied to a user account or to the
free version, and three startup choices:

- continue as the account this browser remembers;
- sign in as a different (or new) user;
- use the free version.

## Decision

- A campaign entry in appConfig (`appConfig.campaigns[i]`) gains `owner`,
  the account's user id. It is set when:
  - the campaign is created while playing as that account (`store.newCampaign({owner})`);
  - it is synced to the account (`store.enableSync(id, {owner})`);
  - it is brought down from the account (`store.adoptSyncedCampaign({owner})`).

  It is never cleared. A campaign that stops syncing is still the
  account's. An entry with no owner and no sync belongs to the free
  version.
- `domain/campaignOwnership.js` holds the rules (pure, tested):
  - `campaignsForMode(entries, {mode, userId})` decides what the startup
    screen and the header switcher list;
  - `autoSyncCandidate(entry, userId)` decides what sync by default may
    upload. Only the account's own campaigns ever go up by themselves.
- A synced entry from before owners were recorded is treated as the
  signed-in account's: a browser only ever had one account's campaigns
  synced to it. Sync by default stamps the owner on it.
- On the web, the startup screen shows no campaigns until a choice is made
  (`startupMode` in `ui/shell.js`, ephemeral, asked on every launch).
  Signing in from the startup screen goes straight to that account's
  campaigns on return. "Sign in as a different user" signs out first. On
  `file://` there are no accounts, so every campaign shows, as before.
- A free-version campaign moves into an account through the existing
  **Sync** button on Account → Sync, which records the owner.

## Consequences

- A campaign edited before signing in is no longer synced without asking.
  Moving it into the account is one click on Account → Sync.
- `owner` is additive appConfig data: older exports and configs load
  unchanged (migration rule 5), and missing owners resolve as described
  above.
- Two accounts used in turn on one browser each see only their own
  campaigns. The other account's local copies stay on the device, unlisted
  until that account signs in again.
