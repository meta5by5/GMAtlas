# Prompts and responses, 2026-11-12

## Session 43364e2d-f97c-4906-8f76-fb5b33358c67

### 1. Prompt (07:56)

the battlemap does not show the selected image when in maximized mode.

#### Response

I've fixed the maximized Battlemap: it now shows its background. I checked it in a real (headless) Edge browser, and the background image fills the wide card with Party on the right.

**Cause:** I'd given the maximized card a minimum height that made it taller than the space it sits in. That made the browser lay the panel out twice. The map's image box, which is sized to keep the map's 5:3 shape, kept its size from the first pass: zero. So the background was set but drawn into a zero-sized box.

**Fix:** the maximized card now fills its space exactly, in [cockpit.css](styles/cockpit.css). In a 1600×1000 window the map box now measures 1073×644 instead of 0×0, and it stays that size when the app redraws.

Hexcrawl also maximizes correctly in the browser, showing its empty state with Party alongside. My Dungeon Crawl screenshot didn't come out because of a mistake in my test script, but the measurements and the simulated-browser test show its card filling the space correctly. The 887 tests and the maximize test pass, with no console errors.

This is uncommitted on `main` as v0.103.1. Should I commit, merge into server, deploy to dev and push, as before?

### 2. Prompt (22:29)

Move all functionality of the Composer to the Encounter entity form such that all links to composer or treatment as a separate panel are supported through the Encounter entity form. The use of Composer as a unique panel is just a standalone instance of the encounter entity form in Cast (which is now using the full funcitonality of the Composer. Change all existing references of Composer to Encounter. Use the term 'Encounter Composer' when creating a brand new encounter record using the wizard.  Change the button '+ Save as Encounter' to just a save icon but use the text as a hover tooltip. Change the wizard button to just use the stars and remove the wand. Change the clipboard icon to a double overlapping white box that is the common copy icon for apps. Change the CSS text color used for 'Step x of y...' to a darker color that stands out for the fantasy CSS (which is presently a color very similar to the background).

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 3. Prompt (22:32)

Update the authentication to remain signed in after code validation to prevent re-signing if closing and reopening the browser for a given user. If not logged in, have the browser starting page ask to login before showing available campaigns. Also include a play-offline option that takes to a set of campaigns stored in offline mode.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 4. Prompt (22:33)

when done, commit, deploy to dev only.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 5. Prompt (22:45)

for the five leagues statblock: change button '+ Add from Weapon category' to just an icon of crossed swords. Change '+ custom weapon' to an anvil icon. Whenc reating directly from the Cast panel, make the five leagues bestiary character sheet the default assigned when creating an NPC when the five leagues is the assigned profile. When creating a NPC from the Party panel, default the character sheet to Five leagues character sheet when the profile is 'five leagues'. Do this same default statblock matching approach for each game system so the first statblock on the entity record matches the game system.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 6. Prompt (23:01)

format the numeric trackers on the party panel such as gold marks to use the same layout format as luck on the five leagues character sheet used in the NPC entity editor. Have the three trackers on Party tab of Party panel be on the same row like luck, will and XP on the character sheet.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 7. Prompt (23:02)

move the Add weapon and custom weapon buttons to the same row as the Weapons section title on the NPC entity editor.

#### Response

All five requests are done and live on dev (v0.113.1). Everything is committed on `main` and `server` but not pushed, as you asked. Tests pass: 889 on `main` and 899 on `server`.

**1. The Composer is now the Encounter form**
- The panel is now titled **Encounter**. An Encounter record in Cast shows the same form: tabs, oracle 🎲s and the wizard.
- Editing a record in Cast changes only that record. The scene you're running isn't touched.
- The current Encounter and its record now stay in step automatically, both ways. **📌 Make current** on a record loads it as the scene, and only asks first if an unsaved new Encounter would be lost.
- A brand-new, unsaved one is called the **Encounter Composer**, including in the wizard. Starting a new scene starts a fresh one, so the previous record is never overwritten.
- The record keeps a small "Escalation and depth" card for what the form doesn't cover: the escalation clock, Quick-start, irreversible facts, faction postures and information asymmetry.
- The toolbar is now 💾 (its tooltip says Save as Encounter or Save Encounter), ✨ for the wizard, and a two-box copy icon. The Scene Summary uses the same copy icon.
- In the fantasy look, "Step x of y" is now dark oxblood and easy to read on the parchment.
- Behind the scenes the old internal names stay, so your saved profiles and layouts keep working.

**2. Maximized Battlemap:** it now shows its background image.

**3. Five Leagues and default statblocks**
- A new NPC's first statblock now matches the campaign's game system. From Cast it gets that system's Bestiary, and from the Party panel its character sheet. I checked all four built-in profiles. Before this, every NPC got the Starforged Bestiary, because the code creating it couldn't see the Rules Profile's game system.
- On a Five Leagues character sheet, the weapon catalog picker is just ⚔ and Custom Weapon is an anvil icon. Both now sit on the Weapons title row.

**4. Party tab trackers:** counters and currencies such as Gold Marks look like Luck on the character sheet, three to a row. Box meters, gauges and the ✎ edit mode are unchanged.

**5. Sign-in and offline play**
- On the web, a signed-out startup screen now asks you to sign in before showing campaigns.
  - **Sign in** opens the normal sign-in page and comes back to the campaign list when you're done.
  - **Play offline** lists the campaigns kept only on this device. Account campaigns need signing in, there and in the header's campaign switcher.
- Opening the app from the file directly works as before, since signing in isn't possible there.
- I couldn't prove why you were being signed out. Dev's sessions show the server never ended any of yours. But each sign-in created a new device record, which means the browser had lost the app's stored data. I made three fixes:
  - the app now asks the browser to keep its storage permanently;
  - a browser that kept its sign-in cookie but lost the saved user now signs back in quietly;
  - I fixed a first-launch race that could lose the key each session depends on, which signs you out at the next visit.
- If your browser is set to clear site data when it closes, you'll still be signed out each time. That's a browser setting the app can't override.

Two loose ends:
- **"Continue with Google/Discord" from the startup screen** finishes on the Sync page rather than the campaign list. Email codes and passkeys return correctly.
- **One sync test check** ("sync is off, offers to turn it on") fails on `server`. It was already failing before any of today's changes.

### 8. Prompt (23:11)

commit and deploy to dev. then fix the one sync test check that failed.

#### Response

The failing sync check is fixed, and fixing it turned up a real bug, now also fixed and deployed to dev (v0.113.2).

**Commit and deploy:** there was nothing new to commit. The previous round was already committed and live on dev.

**The failing check:** it was out of date, not an app bug. Sync has turned itself on at sign-in since commit `eada8bb` ("Sync on by default"), but the check still expected a "Turn on sync" button. I updated the sync suite and the recovery suite, which had the same check, to the current flow:
- signing in turns sync on and shows the recovery key straight away;
- the open campaign syncs by itself;
- a newly approved device downloads the account's campaigns on its own.

Both suites now pass end to end. These suites live in my scratch folder, not in the repo, so the updates aren't part of any commit.

**The bug:** on Account › Sync, **Copy** did nothing for the recovery key shown after signing in. That key comes from the automatic setup, but Copy only looked for one created by "Turn on sync". It now copies whatever key is on screen, and the sync suite checks that. The fix is on `main` and merged into `server`.

Everything passes: 889 tests on `main`, 899 and the 43 server tests on `server`, and every simulated-browser suite. Nothing has been pushed; both branches are ahead of GitHub until you ask me to push.
