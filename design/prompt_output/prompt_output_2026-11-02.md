# Prompts and responses, 2026-11-02

## Session 92188c6c-2ee6-4d61-9bed-70530c15c573

### 1. Prompt (11:00)

Revise the navigator trackers to use the same text over number wrapped in a rounded edge box as used in the statblock used for entity editor. then remove the collapse arrow and delete button for the first statblock on entity editor when it is the only statblock. This should be the same on all templates as I believe it already is done for 5 parsecs template.

#### Response

Both changes are in. `npm test` passes (781), and a headless run of the built bundle showed the right markup with no console errors. That run can't draw the page, so check the look of the tracker boxes in your browser. Nothing is committed.

**Navigator trackers**

Read-only trackers now use the same box as the entity editor's statblock: the name above the number in a rounded box ([workspace/index.js](src/ui/workspace/index.js)). They sit in the same tinted tray as the editor's stat row and wrap if the panel is narrow. My earlier single-line tracker styling is gone. Trackers with a maximum show it inside the box, like `3 / 10`.

**Only statblock on an entity**

The rule is now the same for every template, in one shared check ([drawers/index.js](src/ui/drawers/index.js)):

| Lone statblock tested | Collapse arrow | Delete | Reorder arrows |
|---|---|---|---|
| 5 Parsecs, Five Leagues, Starforged and D&D 5e character sheets | gone | gone | gone |
| Five Leagues enemy | gone | gone | gone |
| Generic Bestiary | gone | gone | gone |

- **5 Parsecs wasn't already doing this:** its character sheet had the same arrow and delete button as the others. Lone character sheets, 5 Parsecs included, only hid the title and reorder arrows, which may be what you remembered.
- **Always open:** Bestiary, Vehicle and Gear statblocks default to collapsed, so a lone one would have been stuck shut with no arrow. A lone statblock now always shows open.
- **Reorder arrows:** I removed these too, since there's nothing to reorder against.
- **Second statblock:** adding one brings the controls back on both.
- **Inactive statblocks:** these don't count towards "only", and they keep their own delete button in the Inactive list.
- **What stays in the header:** a lone character sheet has no header row, except D&D 5e, which keeps it for **Import from PDF**. Bestiary statblocks keep their title, because it tells you which template it is.

**A lone statblock can't be deleted now**

If you add Gear Stats to an item, or Vehicle Stats to an asset, by mistake, you can't remove them directly. The only way is to add a second statblock, which brings the delete buttons back, and delete the unwanted one. The same applies to a Bestiary or character sheet.

Should I keep the delete button for those optional Gear and Vehicle statblocks? I'd keep it, because those entities work fine with no statblock at all, but that does make an exception to "same on all templates", so I've left it as you asked for now.

### 2. Prompt (11:09)

revise the export functions in settings (campaign, library and context pack) to include the module profile name in the export filename. The Dungeon Crawl modeule should have the same plugin settings as Hex Crawl so that it shows for a Five Leagues profile. Also, copy/append all oracle results to Scene Summary on Navigator for all oracles when Navigator is active as one of the three storyboard panels.

#### Response

All three changes are in. `npm test` passes (783), and a headless run of the built bundle under the Five Leagues profile confirmed each one with no console errors. Nothing is committed, and the tracker and statblock changes from last time are also still uncommitted.

**Export filenames**

Each export now includes the active profile's name:
- **Campaign:** `gmatlas-five-leagues-storyboard-2026-11-02T17-13-49.json`
- **Content pack:** `gmatlas-five-leagues-storyboard-content-pack-2026-11-02T17-13-49.json`
- **Library:** `gmatlas-five-leagues-storyboard-reference-library-2026-11-02.zip`

The Journal `.txt` gets the same prefix because it comes from the same **Export Selected** button, though I didn't run that one. The automatic backup made when you delete a campaign keeps its old name, which uses the campaign title.

**Dungeon Crawl plugin**

For a Five Leagues profile, Dungeon Crawl now sits next to Hexcrawl under **Module-specific** in Settings → Campaigns → Plugins. The checkbox was the only difference between them. Both start unticked on the seeded Five Leagues profile, so **tick Dungeon Crawl and save** to make it appear on your existing campaign.

**Oracle results in Scene Summary**

While the Navigator fills any of the three Storyboard positions, these rolls are now copied to Scene Summary:

| Roll | Where it goes |
|---|---|
| Oracle drawer rolls, single or whole group | Journal and Scene Summary |
| Story Options and Co-Pilot's suggested rolls | Journal and Scene Summary |
| NPC, WHERE and Location field rolls, including roll-all | Their field and Scene Summary, e.g. `Sir Corvane — Disposition: openly hostile to outsiders` |
| Advisor rolls | Scene Summary only when you click the checkmark, so re-rolled results don't pile up |
| Rolls started from a Navigator link | Scene Summary only, as before |

If another plugin has taken the Navigator's place, nothing is copied and rolls behave as they did before.

Two rolls don't copy, because they are trial results you can throw away: the cyberware roll on Enhancements, and Co-Pilot's "Need inspiration?" drafts.

**Side effects**
- **Scene Summary stops updating itself sooner:** it already froze once anything was added to it, and now the first oracle roll does that. Later WHO/WHERE edits won't flow in unless you click **Reload**, and Reload replaces the text, including the appended rolls.
- **Scene Summary isn't saved:** it's lost when the page reloads. Drawer and Story Option rolls are still in the Journal, but field rolls and Advisor results sent to a Composer field exist only in their field and the summary. With more going into it now, you may want it saved with the campaign; I can make that change if so.

### 3. Prompt (11:15)

Regarding comment on "A lone statblock can't be deleted now", only the entity statblock should be treated as always open if only one is assigned. other stats like Gear, vehicles, shared gear, assets, should remain unaffected by this requirement and should be managed (allowing for deletion). The intent is that if there is only one gaemsystem and therefore one statblock for the character, it doesn't need to be collapsed to choose from other statblocks for other systems shared by the entity record. Inventory lists like gear should always be enabled to delete any item in the list.

#### Response

Done: the always-open rule now applies only to an entity's own game-system statblock, meaning its Character Sheet or Bestiary. `npm test` passes (783), and a headless run of the built bundle confirmed the cases below with no console errors. Nothing is committed.

| On the entity | Result |
|---|---|
| One Character Sheet or Bestiary | Always open, with no collapse arrow, delete button or reorder arrows |
| Two or more of those, such as sheets for two game systems | Arrow, delete and reorder all come back |
| Gear or Vehicle statblock | Always has its arrow, delete and reorder, and stays collapsed by default, even when it's the only one |
| One Character Sheet plus Gear | The sheet stays open with no controls, and the Gear keeps its controls and can be deleted |

- **Lists inside a sheet:** Weapons and Items each kept their own delete button on a lone sheet, as they always did. D&D 5e Attacks use separate code I didn't change, but the test didn't exercise them.
- **Gear and Vehicle don't count:** adding Gear to a character no longer brings the arrow and delete back on its sheet ([drawers/index.js](src/ui/drawers/index.js)).
- **Bestiary counts as an entity statblock:** I treated it the same as a Character Sheet, since it holds an NPC's or creature's stats for a game system. A lone Bestiary therefore can't be deleted directly, so you'd add a second statblock first. If you'd rather treat Bestiary like Gear, that's a one-line change.
