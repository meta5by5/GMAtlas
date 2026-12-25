# Prompts and responses, 2026-11-25

## Session 43364e2d-f97c-4906-8f76-fb5b33358c67

### 1. Prompt (07:12)

Move the Relationships section above Configuration on all Entity types, have the section be expanded by default, and display each relationship as an thumbnail with name to the right and a dropdown arrow that then displays the relationship type and comment. Also, have the Overview be expanded by default (but the text editor options are collapsed), right align the oracle button to be adjacent to the text editor dropdown  arrow, and move the field below the thumbnail if the text is longer than 10 words. Then narrow the left & right padding on the statblock fields to get all fields on one row.

#### Response

Failed to authenticate: OAuth session expired and could not be refreshed

### 2. Prompt (07:13)

Move the Relationships section above Configuration on all Entity types, have the section be expanded by default, and display each relationship as an thumbnail with name to the right and a dropdown arrow that then displays the relationship type and comment. Also, have the Overview be expanded by default (but the text editor options are collapsed), right align the oracle button to be adjacent to the text editor dropdown  arrow, and move the field below the thumbnail if the text is longer than 10 words. Then narrow the left & right padding on the statblock fields to get all fields on one row.

#### Response

All the entity record changes are in, on every entity type. They're committed on `main`, merged into `server`, and live on dev as v0.124.0. Nothing is pushed.

- **Relationships** now sits above Configuration and is open when a record opens. Each relationship is one row:
  - the other entity's picture (or its first letter if it has none);
  - its name;
  - a ▸ arrow at the right, which opens the relationship type and comment, plus strength between NPCs and factions, and a Remove button.
  - Tapping the picture or name still opens the peek card.
- **Overview** is open when a record opens, with its formatting buttons closed until you click the arrow. The 🔮 oracle button now sits right beside that arrow at the right edge.
  - Past 10 words, the Overview moves under the thumbnail at full width; at 10 words or fewer it stays beside it.
  - The formatting buttons start closed here even if Settings says formatting buttons start open.
- **Stat boxes** on statblocks have narrower left and right padding and smaller gaps, so a stat row has a better chance of fitting on one line. **I couldn't check this:** the test browser can't measure layout, so please look at a character sheet to confirm everything fits. If one system's row still wraps, tell me which and I'll tighten that one, as was done for Five Leagues.
- **Fixed:** the 🔮 button on the Revealed / hidden (GM) field now also sits next to its formatting arrow instead of floating mid-row.

**Testing**
- All 977 tests pass on `main`, and 988 plus the 43 server tests on `server`.
- A new simulated-browser check covers this on an NPC, a faction and a location, with no console errors: section order, open-by-default, the relationship rows and ▸, editing a comment, Overview placement, and the toolbar.
- All the older checks pass, except the eight that already failed before.

The Entities help page is updated, and today's log is committed.

### 3. Prompt (07:35)

Update the entities with 'star' tags to also include 'system' within the two content packs for Hostile. Update the Ironsworn-Starforged and 'Five Parsecs - Planetfall 1.2' sourcebooks to be visible to all scifi genre.

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 4. Prompt (07:37)

push a 1-time update to existing sci-fi campaigns to update the entities with 'star' tags to also include 'system' (if not already having that tag) within the two content packs for Hostile.

#### Response

Hostile stars now carry the `system` tag, including in existing sci-fi campaigns, and the Starforged and Planetfall books show in every sci-fi campaign. It's committed on `main`, merged into `server`, and live on dev as v0.125.0. Nothing is pushed.

**Hostile stars are also systems**
- **New imports:** importing either Hostile zone pack (Near Earth, Fomalhaut) now tags each star `system` as well as `star`. Their worlds now find a System, not just a Star.
- **Existing campaigns (your follow-up):** this is a one-time update that runs when each campaign is next opened.
  - It only applies to sci-fi campaigns.
  - It only adds `system` to stars imported from those two packs that don't already have it. Nothing else changes.
  - It runs once per campaign: if you remove the tag from a star afterwards, it stays removed.
  - Re-importing a pack also adds the tag if it's missing.
  - To make it run once, I bumped the campaign file's version from 2 to 3. Saved files from before still open normally.

**Starforged and Planetfall in every sci-fi campaign**
- The Ironsworn: Starforged books and Five Parsecs – Planetfall 1.2 now show in the Docs library of every sci-fi campaign, whatever game it plays. "Sci-fi" here means the Sci-fi Generic genre (Hostile campaigns count).
- Planetfall still has to be owned under Licenses. Starforged is openly licensed, so it always shows.
- Only the books are affected. Their rules, Turn Steps and content packs (Planetfall's lifeforms and equipment) still appear only in campaigns that use that game.
- Licenses now shows **In this campaign** on both for sci-fi campaigns.
- I replaced the old test that a Traveller campaign never sees Starforged's books: it now checks that with Ironsworn's books.

**Testing**
- All 980 tests pass on `main`, and 991 plus the 43 server tests on `server`. New tests cover the import tagging, the one-time update, and which books show in which genre.
- On `main`, the older simulated-browser checks pass except the eight that already failed.
- **One check is broken on `server` and needs a look: the default-campaign sync check (`default-smoke`)** now fails on syncing and sign-in, with an error setting a name. It fails the same way on the `server` commit from before today's change, so it isn't caused by this work, and it passed in the earlier session. Want me to dig into it?

### 5. Prompt (10:44)

verify and correct all NPC lookups since selecting '+' for Protagonists & Antagonists (but DO work for Bystanders) as well as the head icon do not display all NPCs on the Encounter panel on a phone device. IT may be the 'character' tag? But any/all NPCs should come up in the list

#### Response

_(Sent while this turn was still running; answered together with the next prompt, below.)_

### 6. Prompt (10:47)

Also, once an NPC is added to an encounter, it cannot be added to the same encounter under a different NPC type. My test of the CyberDrift campaign on my phone allowed me to add the same NPC as both Antagonist and Bystander while other PNCs, like my characters, were not even visible for selection.

#### Response

Every ＋ picker (Protagonists, Antagonists, Bystanders) and the 🧑 button now list all your NPCs, whatever their tags, and an NPC can only be in an Encounter once. It's committed on `main`, merged into `server`, and live on dev as v0.126.0. Nothing is pushed.

**What was wrong:** you guessed right, it was the `character` tag. The Protagonist ＋ only listed NPCs tagged #character, and the Antagonist ＋ only listed NPCs without it. That's why your characters never showed under Antagonists. Phones weren't the cause; desktop had the same problem.

The Bystander ＋ seemed to work only because it had no tag filter. It also only hid NPCs already in Bystanders, which is how your CyberDrift NPC ended up as both Antagonist and Bystander.

**What changed:**
- **Same list everywhere:** every ＋ and 🧑 now list every NPC that isn't already in the Encounter.
- **One role per NPC:** an NPC already in the Encounter isn't offered again under any role. Every other way of adding one now refuses a second role too: dragging from Entities, the old Bystander dropdown, and the suggested-NPC button. To change an NPC's role, drag its picture to another group.
- **Saved Encounters:** when the picker is opened from a saved Encounter that isn't the current one, it checks that Encounter's NPCs, not the live scene's.
- **Phone fit:** the picker window now sizes to the visible screen on a phone.

**Not cleaned up:** your CyberDrift NPC that's already in both Antagonists and Bystanders stays in both. Remove it from one group with its ✕ (I didn't remove anything automatically).

**Testing:**
- 981 tests pass on `main`; 992, plus the 43 server tests, on `server`.
- A new simulated-browser check drives the real pickers. It confirms all four list a #character NPC and an untagged one, hide NPCs already in the Encounter, and never put an NPC in two groups.
- The existing composer, picker, Encounter and layout checks still pass.
- I haven't tried it on an actual phone.
