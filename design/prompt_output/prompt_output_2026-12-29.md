# Prompts and responses, 2026-12-29

## Session 23d510f7-e2cc-4521-8239-c9f9c21314ce

### 1. Prompt (00:01)

commit and deploy

#### Response

I've committed and deployed everything as `9031a71` (0.205.0). It's pushed to `main` and dev is serving 0.205.0.

**Dice roller:**
- **Log checkbox:** it sits at the far left of the panel's bottom row, just before **Custom…**. It's ticked by default, so rolls keep going to the Journal as before. Your choice is saved with the campaign.
- **What Log controls:** it covers every dice roll, not only rolls from this panel. That includes rolls from statblock fields and Combat Tracker attacks. Oracle and table rolls aren't dice rolls, so they still go to the Journal either way.
- **Reroll:** the result card has a new reroll icon that rolls the same dice again. That's the same dice set, the same notation, or the same field, and it follows the Log setting. Combat Tracker attack results don't get the icon, because those depend on who's attacking whom.
- **Checked:** in a headless browser, with Log off, a d20 + d6 roll wrote nothing to the Journal. Reroll rolled the same two dice again, and after I ticked Log back on, a d8 roll was logged.

**Also in this release** (described earlier):
- the wiki Timeline page;
- the collapsible Party Members section;
- comment boxes on linked Backpack and Stash items.

All 1190 tests pass.

### 2. Prompt (00:24)

Reopen the refreshed browser to the same campaign page when a user refreshes a browser they are already logged in and have an campaign active. Do the same for redirecting from the wiki by not redirecting to the login page but go back to the same page and show the same panel they first selected the wiki to open. If the user opens a hyperlink directly to a wiki page for a browser they previously logged in, go ahead and show the wiki. If the hyperlink opens a different browser that is not already logged in, go to the usual login page.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 3. Prompt (00:24)

commit and deploy

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 4. Prompt (00:26)

Add a link to the Party Members header row to minimze the display to just the icon and names with no stats and only 1px for top and bottom padding to optimize the view of the list of party memebers.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 5. Prompt (00:28)

Rearrange the Story section on Navigator to show the campaign turn number, then scene being played, The scene summary,  then next turn step available, then the link to campaign design guide.

#### Response

All three changes are committed as `98b9147` (0.206.0), pushed to `main` and deployed. Dev showed the old version after the first deploy, so I deployed again, and it now serves 0.206.0. All 1191 tests pass.

**Refresh and wiki links:** the app doesn't ask anyone to sign in, so I took the "login page" to mean the campaign picker shown on every launch.
- **Refresh:** once you've picked a campaign, a refresh reopens that campaign with the same panels open, skipping the picker.
- **Back from the wiki:** "Back to campaign" from a wiki opened in its own tab now lands on the same campaign and panels, not the picker.
- **Wiki links:** a wiki link in a browser that's been in the campaign before opens the wiki directly. In any other browser it goes to the campaign picker first, and after you pick a campaign you land in the campaign, not on the linked wiki page.
- **Signing out:** signing out of the account makes the next visit start at the picker again.
- **What's stored:** the campaign and its open panels are kept in this browser only and never synced. That adds a second browser-storage key, so I wrote a short decision record ([design/adr/resume-session.md](design/adr/resume-session.md)) and updated CLAUDE.md and the Design Constitution.
- **Checked** in a headless browser: refresh, a wiki link in the same browser, back to the campaign, and a wiki link with no saved record.

**Party Members, names only:** the header has a "Names only" link that shows each member as just their picture and name, with no stats and 1px padding above and below. Clicking a name opens the record, and "Show stats" switches back. Three members took 78px instead of 174px.

**Navigator Story card:** in turn games it now reads, top to bottom:
1. the Campaign Turn number;
2. the scene being played;
3. that scene's summary;
4. the next turn step no scene is playing yet;
5. the Campaign design guide link.

When both Starship and Colony are running, each gets its own turn line and its own next step. Games played in Acts and Scenes keep their old layout.

### 6. Prompt (00:35)

Rearrange the Story section content as shown without changing appearance on Navigator to show the campaign turn number header (with an edit button to edit the campaign turn #), then scene being played, The scene summary, the encounters at this step, the "What Needs You" decisions needed then "What's Next" showing the campaign turn step and description and then the "Up next", then the link to campaign design guide.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 7. Prompt (00:35)

commit and deploy

#### Response

I committed the Navigator rearrangement as 0.207.0 (`4b7d930`), pushed it to `main` and deployed it. dev.gmatlas.online now serves 0.207.0.

In turn games, the Navigator's Story section now reads top to bottom, with each part looking as it did before:

1. **Campaign Turn header:** one per workflow, for example "Starship · Campaign Turn 3". The pencil button next to it opens a number box so you can change the turn number. That box is no longer in the step card.
2. **The scene being played**, then its summary.
3. **The Scene Summary box.**
4. **Encounters at this step**, listed in the same workflow order as the headers.
5. **What needs you.**
6. **What's next:** each workflow's turn step and its description, followed by Up next.
7. **The Campaign design guide link.**

Games told in Acts and Scenes are unchanged.

Before committing, I checked it in a headless browser: the order is as above, and changing the turn number to 4 saved it and the header then showed 4, with no page errors. All 1191 tests pass.
