# Prompts and responses, 2026-12-09

## Session 23d510f7-e2cc-4521-8239-c9f9c21314ce

### 1. Prompt (00:03)

Commit and start w5

#### Response

I committed the earlier work (b232193) and built W5. All 1,083 tests pass and I tried it in a browser with no errors. W5 isn't committed or deployed yet; its changes are only staged.

**Ctrl/Cmd+K search** (the search box the app already had):
- Pages now come first, closest match first: exact name, then names that start with what you typed, then other names, tags and page text.
- When a page matched on something other than its name, the result says why, such as "also known as The Grey Lady".
- New filters: kind of page, tag, and GM only or shared with players.
- Enter opens the top result, and the arrow keys move through the list.

**The wiki's own view** has a "Go to a page" box at the top of the left-hand list. Ctrl/Cmd+K jumps to it, and Enter opens the top page. In Player View it only finds shared pages, and it never searches GM notes or other names, so nothing hidden shows up.

**Recently viewed:** with nothing typed, both boxes list the last eight pages you opened. The list isn't saved, so it empties when the app reloads, and it starts over when you switch campaign.

**Connections:** every wiki page has a new section with a small graph of the page and what it links to. "Two steps out" adds what those pages link to, and clicking a circle opens that page. In Player View, hidden pages are left out, and the graph doesn't go through them to reach pages beyond.

In the browser, Enter in the search box opened a page; I didn't check that it was the right one.

Want me to commit W5 and deploy it to dev?

### 2. Prompt (16:10)

commit w5 and deploy to dev and prod.

#### Response

W5 is committed (8dd0e5d) and live on both dev and production. Both sites report version 0.168.0.

- **Dev:** dev.gmatlas.online is updated.
- **GitHub:** main is pushed. It was 121 commits ahead, so this sent all the recent work up, and pushing main also updates the GitHub Pages copy of the app.
- **Production:** the release is tagged `prod-20261209-2211`. The release script ran the app and server tests first and they passed. It also applied any pending changes to the production database, then deployed gmatlas.online.

The release won't run with uncommitted changes, so I set aside two that weren't mine: the deleted `assets/Screenshot_20261014_205844_Firefox.jpg` and your `design/Screenshot 2026-12-08 210100.png`. Both are back as they were, still uncommitted.

### 3. Prompt (18:02)

what is left to build in the roadmap?

#### Response

Most of what's left is in three places: the last two Wiki phases, Google Drive backup, and the server work for accounts and sync.

**Wiki and Google Drive** ([WIKI-ROADMAP.md](design/WIKI-ROADMAP.md))
- **W6, Markdown export:** export one page or the whole wiki as a zip of Markdown files, one per page, with links between them. There's a GM copy and a player copy that leaves out anything hidden. This is the last Wiki phase and it's small.
- **D2:** automatic backups to Drive, keeping the last few snapshots, with a restore that previews what it will change first.
- **D3:** pick up edits made directly in Drive. The newer edit wins, and the other copy is kept and marked as a conflict.
- **D4:** share a player-safe copy with players through Drive, with a check that no GM-only content gets out.

**Accounts and sync** ([ACCOUNTS-SYNC-ROADMAP.md](design/ACCOUNTS-SYNC-ROADMAP.md), on the `server` branch)
- **S1, accounts:** the server and the admin page are built. Still to do: Apple sign-in, the in-app Account pages, and the license certificate that lets a license follow you to each device.
- **S2, syncing your own devices:** built on `server`, but not yet merged into `main` (that goes through a pull request). Two parts of the security plan are still open: approving a new device, and a recovery key.
- **S3, documents between devices:** the WebRTC transfer that copies a file straight from one of your devices to another, plus the "Get all missing" button.
- **S4, store and billing:** not started.
- **S5, multiplayer tables:** not started. It covers invites, a player view of the campaign, and showing or hiding things from the table. The faction player view waits on this.
- **S6, hardening:** not started. Load tests, security upkeep and admin metrics.

**Factions** ([FACTION-ROADMAP.md](design/FACTION-ROADMAP.md))
- Everything is built except the multiplayer player view, which waits on S5.
- A short follow-up run of faction turns after a quick action isn't built yet.

**Larger features on the "doesn't exist yet" list** ([Design Constitution, Part IV](design/adr/GMAtlas-Design-Constitution.md#L672))
- A Moves catalog: a browsable list of named moves, each with its own roll button.
- Battlemap additions: initiative and rounds, fog of war, room templates and generation, and maps with several floors.
- An Encounter Manager that resolves initiative and attacks for each ruleset.
- A builder for ship deck plans: a part library, plus rotating and flipping icons.
- Rolling across every table with the same tag as one combined table.
- Factions: a faction size that sets its starting resources, and faction turns that automatically include every faction in a location's wider region.
- Urgency and momentum dials on Threads.
- Smarter search: results ranked by how closely things are connected and by recency, plus saved searches.
- Smaller items: a clickable location breadcrumb, a whole-NPC "reroll until it fits" generator, and small NPC chips in the Composer.

**Smaller open items** ([PROGRESS.md](PROGRESS.md#L1536))
- Undo inside a session.
- Toasts that stack instead of replacing each other.
- Icon buttons whose hint never appears on a touch screen.
- An open request for more compact forms and tabs on phones, which needs you to say which screens feel cramped.

Phase 13 (Scene Operating Model) is listed as 13c–13k still to build, but I couldn't find a breakdown of those steps anywhere in the design docs. Some of that ground may already be covered by the recent Timeline and "What happens next" work.

The Part IV "doesn't exist" list is partly out of date: it still says there are no accounts, but S1 and S2 are built on the `server` branch.

If you want the next step, W6 is the quickest. D2 is the biggest gain for local-only users, since it gives them a real backup.
