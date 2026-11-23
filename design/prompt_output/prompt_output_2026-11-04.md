# Prompts and responses, 2026-11-04

## Session 92188c6c-2ee6-4d61-9bed-70530c15c573

### 1. Prompt (19:58)

Composer link in right nav does not activate the tab in the tab bar. A similar situation was fixed recently. Research and apply the same change for consistency. If this is related to being a storyboard panel, apply this to any panel that is asigned as such

Change references to 'corporate', 'company', 'agency', 'megacorp' or similar to 'guild' or similar fantasy equivalent in the oracles and random generators dedicated to the fantasy genre. If there are situations where distinction between scifi and fantasy genre are noticeable, make separate copies of lists, content, labels or sourcecode as needed to keep the genre content distinct and relevant.

#### Response

The right-nav Composer button now activates its tab, and the fantasy oracles and generators now use guild and other fantasy wording. All 790 tests pass, and scripted runs of the built app at desktop and tablet widths had no errors. I haven't looked at it in a real browser, and nothing is committed.

## Composer button
The Composer link is really the Advisor position's button, labeled with whatever fills that position. It was toggling the hidden side panel, and only Party had the earlier fix.
- **Any panel in that position:** the button now brings its tab to the front and activates it, as Party does. I tested Composer, Navigator, Advisor and Campaign.
- **No tabs open on desktop:** there's no tab to activate, so the button still opens and closes the side panel.
- **Anchored panels:** their nav buttons now go to the Storyboard card instead of opening a placeholder tab.
- **Highlight:** the button now lights up when active, like the other nav buttons.

## Fantasy content
I rewrote 516 oracle entries across `tables-fantasy-full.js` and `tables-dnd5e.js`, and the sci-fi and cyberpunk tables are untouched. Examples:
- "shell company" is now "front guild".
- "company physician" is now "guild physician".
- "a board observer…" is now "a guild council observer counts the dead as lost coin".

Much of the fantasy content was reskinned sci-fi, so I also replaced space and tech leftovers like "air recycler", "radiation" and "autopilot", and "the crew" became "the party". A new test fails if corporate or space terms come back.

Keeping the genres separate also exposed bugs and shared labels that needed their own fantasy versions:
- **Wrong genre on some generators:** Continue Story, Roll Faction Asset, Generate NPC, Generate Mission and a few others could roll sci-fi tables in a fantasy campaign. They now use the campaign's active genre. This was probably one source of the corporate text.
- **Faction rolls:** they pointed at `Corporate Powers`, which the fantasy packs don't have. They now use `Noble Houses & Guilds` and `Faction Turns`, and D&D 5e has its own copies of those tables.
- **Lenses:** each fantasy pack now has its own lens-to-table mapping. Five lenses have new names under fantasy: Technology → Craft, Biology → Nature, Physics → Arcana, Science → Scholarship and Engineering → Artifice.
- **D&D 5e oracle list:** it now uses the fantasy section headings instead of "Space Operations".

## Worth checking
- **Mercenary "companies" kept:** "free company of mercenaries" and "mercenary company" stay because they're period terms, not corporate ones. "Bandit company" became "bandit clan". Tell me if you'd rather lose those too.
- **Renamed tables:** Sector Trouble → Realm Trouble, Security Operation → Watch Operation, Security Response → Watch Response, and the Research district → Scholarship. If a campaign customized one of these, the custom version stays under its old name rather than moving to the new one.
- **Shared faction catalogs not changed:** the Stars Without Number and GMAtlas faction catalogs aren't fantasy-only, so entries like "Perimeter Agency" remain. They would still show if a fantasy campaign uses those catalogs for Faction Events; I can make fantasy copies if you want.

I also bumped the build to 0.97.2 and added a changelog note.
