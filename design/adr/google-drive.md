# Google Drive: sign-in per device, and Drive images fetched on every device

**Status:** Accepted (v0.115.0). WIKI-ROADMAP D1 is built. D2–D4 (backups,
pulling Drive edits, player sharing) are not.

## Context

An image picked from Google Drive on a phone couldn't reach the desktop. The
browser never learns where a picked file lives, rule 6 keeps image bytes off
our server, and Drive share links usually refuse to let a page copy them
(design/adr/image-transfer.md). WIKI-ROADMAP D1 already planned the way in:
each device signs in to Google itself with Identity Services' token client
and the `drive.file` scope.

## Decision

1. **Sign-in per device, token in memory only.** `ui/googleDrive.js` loads
   Google Identity Services (`accounts.google.com/gsi/client`) and asks for
   an access token, scope `drive.file`. The token is never stored. It lasts
   about an hour, and the next sign-in in a later session is one click (the
   account is passed as `login_hint`, so there's no consent screen).
   - Google's sign-in script is preloaded once Drive is set up, so the
     consent popup opens straight from the Connect click and isn't blocked.
   - Sign-in needs an http(s) origin. From `file://` the panel says so and
     offers nothing to click.
2. **Setup values, per device.** Signing in needs a Google Cloud OAuth
   client ID. The Picker also needs an API key and the project number. All
   three are public identifiers, not secrets.
   - `data/googleDrive.js` ships them: blank until the owner fills them in
     (docs/google-setup.md).
   - Settings › General › Google Drive can override them on one device.
     They're stored in `appConfig.googleDrive`, which never syncs.
3. **Device state** (`appConfig.googleDrive`; rules in `domain/googleDrive.js`,
   `applyDriveEvent`):
   - `connectedBefore`, `email`, `name`: the account last connected;
   - `revoked`, `lastError`, `lastErrorAt`;
   - `queue`, `lastBackupAt`: groundwork for D2's backups, empty for now.
   Revoking access, disconnecting, or an error never touches the queue.
4. **The status panel** (Settings › General › Google Drive, `driveStatusView`):
   - status: unsupported (`file://`) / not set up / not connected /
     reconnect / connected;
   - account, storage quota (`about.get`), pending jobs (Drive images still
     to fetch here, plus the queue), last backup, last error.
5. **The reconnect banner.** A 401, or a 403 for missing permission, from any
   Drive call forgets the token and records `revoked`. A banner with
   **Reconnect Google Drive** then shows in Settings and in the Gallery.
   Reconnecting clears it.
6. **Requests** go straight from the browser to `www.googleapis.com` with the
   bearer token. At most three run at a time. Rate limits (429, or a
   rate-limit 403) and 5xx back off: `Retry-After` when given, else
   exponential with full jitter, capped at 32 s (`backoffDelay`). The
   service worker never caches any Google host.
7. **Drive images.** **☁ From Google Drive** in the Gallery, and **☁ Drive**
   under an entity's photo, open Google's Picker (`apis.google.com/js/api.js`).
   - Choosing a file is what lets GMAtlas open it under `drive.file`, for
     that Google account, from any device.
   - Each chosen image is downloaded (`files.get?alt=media`; images only,
     20 MB at most), stored as usual, and records
     `source = {kind: 'drive', fileId, name, size, type, key, dim}`.
   - On another device, `imagesAwaitingSource` lists it as a Drive group:
     - signed in to Drive: downloaded automatically, and the original gets
       the exact bytes. The thumbnail is drawn again under the same alias
       rule as a picked file;
     - not signed in: a toast once a session, and the Gallery offers
       **Connect Google Drive**;
     - fetch fails (a different Google account, or the file was deleted):
       **Try again**, or **Pick this file…** checked against `key`.
   - A Drive share link added with 🔗 that the page can't copy is retried
     through the API once Drive is connected. That works only for files the
     app can open (picked through it, or created by it).
   - An images file (Export Images) carries Drive records even without bytes,
     as it does link records.

## Consequences

- Image bytes still never pass through GMAtlas's server. Each device
  fetches from Google itself.
- **Google's scripts are a second runtime exception to zero-dependency**,
  after PDF.js. They're loaded from Google only when Drive is set up and
  used, never bundled. Everything else works without them.
- A device signed in to a different Google account can't fetch the other
  account's files. It falls back to picking the file by hand.
- Nothing runs while every device is closed. There are no refresh tokens
  (WIKI-ROADMAP 5.1).
- Until the Cloud project's consent screen is published "In production",
  only the test users listed in it can sign in (docs/google-setup.md).
- D2 adds the backup queue's jobs, folders and snapshots to this state. It
  doesn't change it.
