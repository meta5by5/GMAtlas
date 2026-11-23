# Prompts and responses, 2026-11-05

## Session 92188c6c-2ee6-4d61-9bed-70530c15c573

### 1. Prompt (20:27)

Create the detailed plan for the most efficient, future-proof server-hosted authentication and synchronization solution for GMAtlas to remain browser-based in its current form but synchronize across multiple devices seamlessly and quickly when used on different machines simultaneously and when sharing content with others in a multi-player environment. It must incorporate a licensing and modular component model already initiated while expanding to include an administrative panel for license and feature management. Documents stored in the local browser must be transferrable to other instances without breaking links but not uploading tho the server. Licenses activated on one device must apply to all instances until deactivated or optionally not installed on a specific device for reason of privacy or a focused installation. The workflows for login, user administration and other GMAtlas help, guides or shopping carts need to be familiar like other apps while having distinct CSS layouts from campaign layouts.

#### Response

Failed to authenticate: OAuth session expired and could not be refreshed

### 2. Prompt (20:29)

<pasted_content id="ce7d">
Create the detailed plan for the most efficient, future-proof server-hosted authentication and synchronization solution for GMAtlas to remain browser-based in its current form but synchronize across multiple devices seamlessly and quickly when used on different machines simultaneously and when sharing content with others in a multi-player environment. It must incorporate a licensing and modular component model already initiated while expanding to include an administrative panel for license and feature management. Documents stored in the local browser must be transferrable to other instances without breaking links but not uploading tho the server. Licenses activated on one device must apply to all instances until deactivated or optionally not installed on a specific device for reason of privacy or a focused installation. The workflows for login, user administration and other GMAtlas help, guides or shopping carts need to be familiar like other apps while having distinct CSS layouts from campaign layouts.
</pasted_content id="ce7d">

#### Response

Written for: you, and whoever builds the server later (including future Claude sessions in this repo).

I wrote the plan at [design/ACCOUNTS-SYNC-ROADMAP.md](design/ACCOUNTS-SYNC-ROADMAP.md) and set up a separate `server` branch on GitHub. The new test workflow passed on both branches; the GitHub Pages deploy of `main` was still running when I last checked.

## The plan, in short
- **The app doesn't change shape.** It's still one HTML page and one bundled script, and it works signed out exactly as it does today. The server adds sign-in, sync and a store; each device keeps its own full copy and stays the source of truth.
- **Sync:** each edit is turned into small field-level changes. Edits apply on your device instantly, as now, and reach other open devices in roughly a quarter of a second. Two people editing different things never conflict. Offline edits merge when the device reconnects.
- **Nothing in the app needs rewriting for sync.** The ~100 existing save points stay as they are, and the browser and server use the same merge code.
- **Encryption:** campaign content is encrypted on the device, so the server and the admin panel can't read it. A printable recovery key covers losing every device.
- **Licensing** keeps today's model: the account just becomes where ownership lives.
  - A license follows you to every device until it's deactivated, and the change shows up on open instances within about a second.
  - Each device can switch off "Installed on this device" for privacy, or use a "Focused install" that shows only chosen licenses.
  - Licenses work offline for 30 days, plus a 14-day grace period. After that only paid sync features pause; campaign data is never locked.
- **Documents never go to the server.** Each stored file is identified by a fingerprint of its contents, so links still work on a device that doesn't have the file yet. It shows a "not on this device" card offering to copy it directly from one of your other devices, or to import it from a file.
- **Multiplayer:** players see only what the GM chooses to "Reveal to table" and can edit only their own character and notes. The server enforces this.
- **Separate screens:** sign-in, account, store, cart and help get their own layout and stylesheet, styled like a normal web app rather than the campaign layout. The admin panel is a separate page whose code never ships to ordinary users.
- **Delivery is in seven phases, S0–S6.** S0 needs no server and helps everyone right away: it moves images out of the campaign file, which makes saves faster.

## Worth knowing
- **Gallery images would leak without S0.** They're currently stored inside the campaign file, so syncing that file would send them to the server. S0 moves them out first.
- **Third-party sourcebook PDFs can't be served from a public multi-user server**, because that would be redistribution. "I own this book" stays a self-declaration that now follows your account. The store sells only GMAtlas's own products unless a publisher deal exists.
- **Section 15 lists eight decisions for you, each with my recommendation.** The main ones:
  - hosting on Cloudflare;
  - no sign-in when the app is opened by double-clicking the file;
  - encryption from the first sync release;
  - a payment provider that handles sales tax for you, such as Paddle.

## Branches
- **`main`** is still the only branch that deploys. Core features and fixes, plus all of S0, land here first.
- **`server`** is a long-lived branch with a starter [server/README.md](server/README.md). Core changes flow into it with `git merge main`. A core bug found while working there gets fixed on `main` and merged across, so the two never disagree. `server` merges back into `main` through a pull request when a phase is finished.
- **CI:** a new [test.yml](.github/workflows/test.yml) runs the tests on pushes and pull requests to both branches. Once the server folder has its own tests, those run too.
- **Recorded in two places:** the rules are in [CLAUDE.md](CLAUDE.md) under "Branches" and in section 2.3 of the plan.

I pushed three commits to `main` and one to `server`. All 790 tests pass, and your working copy is back on `main`.

I can also publish the plan as a shareable page if you want to show it to anyone.

### 3. Prompt (21:14)

<ide_opened_file>The user opened the file c:\Dev\GMAtlas\design\ACCOUNTS-SYNC-ROADMAP.md in the IDE. This may or may not be related to the current task.</ide_opened_file>

start S0

#### Response

S0 is built on `main`, all 809 tests pass, and nothing is committed yet. I haven't checked it in a real browser, so the new Help screens' layout is unverified on desktop and phone. Only automated runs on the built bundle cover it, and they reported no console errors.

**What changes for a GM**
- **Faster saves:** portraits, gallery images and battlemaps are no longer stored inside the campaign, so every save is lighter. Existing images move automatically, once, in the background on first load. Exported files are unchanged and still include every image, so they stay readable by older versions.
- **Help centre:** gear menu → **Help & guides** opens a help area with its own conventional layout (search, categories, articles with an "On this page" outline). It has eight articles, all checked against the app's actual labels. "← Back to campaign" returns you, and links like `#/help/back-up-a-campaign` open an article directly.
- Nothing else looks different. The sync engine and licensing seam aren't used by anything yet.

**What's underneath**
- **Sync merge:** this is the core S1–S2 will build on. An exhaustive test runs every combination of three conflicting edits in every order: 62,208 cases. It caught four real bugs that random testing missed, where two devices would have ended up with different campaigns after the same edits. All four are fixed.
- **Sync rules:** every stored part of a campaign is labelled with where it may sync. Images and documents can never go into a sync message.
- **Licensing:** a single place now decides which licenses count on this device. Signed out, it gives exactly what you have today.
- **Docs:**
  - the Design Constitution gains a rule 6 (document bytes never pass through a server), and rule 4 now allows each screen area its own event listeners;
  - a new ADR, [sync-groundwork.md](design/adr/sync-groundwork.md);
  - CLAUDE.md, PROGRESS and the README updated, with the version bumped to 0.98.0.

**Where it differs from the plan**
I updated [the roadmap](design/ACCOUNTS-SYNC-ROADMAP.md) to match:
- Re-keying already-imported documents by content moved to S3, the first phase that needs it.
- If two devices edit the same tag list at once, the later edit wins. Smarter tag merging can come later if that turns out to matter.
- Comparing a ~1 MB campaign takes about 8 ms per change, not the 5 ms I first planned. That's about the same cost as the copy every save already makes.
- `entitlements.js` stays where it is, with the new licensing module beside it.

**Worth knowing**
- If the browser blocks the hashing it needs (opening the app over plain `http://` from another machine's address, for example), images simply stay inside the campaign as before. Nothing is lost.
- An image whose stored file is missing in this browser shows blank but keeps its link. That can only happen if the browser's storage is partly cleared.

Under the new branch rules this belongs on `main`. Should I commit and push it?

### 4. Prompt (22:25)

continue

#### Response

S1 has started on the `server` branch: the sign-in and licensing service core is built, its 8 end-to-end tests pass, and CI is green on `server`. Nothing is deployed and the browser app doesn't use any of it yet.

You'd already committed and pushed S0 as `Server S0`, so I merged that into `server` and built there.

**What the service does now** (in [server/](server/README.md))
- **Sign-in by emailed 6-digit code**, which also creates the account the first time. Codes expire after 10 minutes, burn after 5 wrong guesses, are limited to 5 per address per hour, and are only stored hashed. It answers the same whether or not an account exists.
- **Sessions:** a short-lived access token plus a sign-in cookie that rotates on every use. If a stolen cookie is replayed, that session ends. Signing out, or signing out one of your other devices from this one, takes effect at once.
- **Devices:** one record per browser, which you can rename. Each carries the per-device install setting: everything the account owns minus some, or a focused set.
- **Licenses:** "I own this book" becomes account-wide, and deactivating a license removes it from every device. Every change is written to an audit log.
- **Signed license certificate:** valid 30 days, carrying the device's install setting. The browser can verify it offline, and a doctored certificate fails.
- **Requests from other sites** that would change anything are refused.

The code is written for Cloudflare Workers with a D1 database, the plan's recommended hosting. The tests run against real SQL using Node's built-in SQLite, so the server has no dependencies. It reads the license list straight from the app's own `src/data/licenses.js`, so the two can't drift apart.

**One fix outside the server folder:** CI was pinned to Node 20, which lacks the built-in SQLite the server tests need. Under our branch rules I changed it to Node 22 on `main` and merged that into `server`. All 809 core tests still pass.

**Still to do in S1:**
- the browser side: sign-in and account pages in the Help area's portal layout, with the certificate driving which licenses count on the device;
- passkey and Google/Apple/Discord sign-in;
- device keys;
- the admin panel;
- switching third-party PDFs to "import my copy";
- a per-IP limit on code requests.

**Deploying needs you.** It needs a Cloudflare account, a D1 database, a few secrets (the steps are listed at the top of [wrangler.toml](server/wrangler.toml)), and an email sender: I wired up Resend, and another provider is one small adapter. I can't do that part from here.

Your working copy is on `server`, ready for the browser side of sign-in next.
