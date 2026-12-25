# Prompts and responses, 2026-12-11

## Session 23d510f7-e2cc-4521-8239-c9f9c21314ce

### 1. Prompt (22:13)

Edit Wiki entry by displaying the entity form fields in the wiki itself (i.e. Encounter entity template) without redirecting to main campaign selection. Update the entity record as if the entity editor was used. Keep the user in the wiki until user specifically navigates back to campaign.

#### Response

I've changed the wiki's ✎ Edit so the entity's form opens inside the wiki page instead of sending you back to the campaign. All 1,092 tests pass, and a headless browser run found no page errors. I haven't committed or deployed it yet.

**What it does**
- The form in the wiki is the Entity Editor's own form. For an Encounter record that includes the full Encounter form (WHO, WHERE, WHAT, WHY, HOW).
- Edits go through the same code as the Entity Editor, so the record updates exactly as if you'd used it there.
- You stay in the wiki. Done, the Read button and "Wiki page" all take you back to the page you were editing, and clicking a linked entity opens its wiki page.
- Leaving for the campaign takes an explicit "Back to campaign".
- Deleting the entity from the form takes you to the wiki's page list.
- A page created from a red link now opens straight into this form in the wiki, instead of in the campaign.

**What the browser check confirmed**
- An NPC was renamed in the wiki, and the new name was still there after a reload.
- The address stayed on the wiki page throughout, and the campaign stayed hidden.
- Collapsing a section redraws the form in place.
- Deleting landed on the wiki's page list.

**Limits**
- Controls that open another campaign panel do it behind the wiki, where you can't see it. That includes the Oracle link and the jump to a character sheet.
- A stat roll's dice result also shows only in the campaign, not over the wiki.

**How it's built**
- The campaign's event handlers now run for events from the wiki's form, looking for fields there first ([shell.js](src/ui/shell.js)). The wiki side is in [portal/wiki.js](src/ui/portal/wiki.js) and [portal/index.js](src/ui/portal/index.js), with styles in [portal.css](styles/portal.css).
- I updated [WIKI-ROADMAP.md](design/WIKI-ROADMAP.md) and added a short decision record, [wiki-in-place-editor.md](design/adr/wiki-in-place-editor.md), as CLAUDE.md asks for a change like this.

Do you want me to commit and deploy to dev?
