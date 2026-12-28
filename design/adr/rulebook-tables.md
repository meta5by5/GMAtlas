# Rulebook tables, glossary and battle modifiers

**Status:** Accepted, 2026-12-25

## Context

The owner asked for everything in the Five Leagues and Five Parsecs
rulebooks (5LFB and its Compendium, 5PFH, its Compendium, Planetfall)
that acts as a modifier to be cataloged: attributes, combat modifiers,
encounter conditions, outcomes, backgrounds. They should be usable as
Oracles (rolled, or listed to pick from) and as a glossary that forms link
to, with Battle Conditions and Battle Results on an Encounter feeding the
Combat Tracker's dice.

These are commercial books. Copying their tables into `src/data/` as plain
text would publish them with the app on GitHub Pages. The owner asked for
the text to ship anyway, locked behind the licensing activation, so that a
GM opens it with their own PDF.

## Decision

1. **The tables ship locked, and the GM's PDF is the key.**
   `scripts/build-rulebook-locks.mjs` reads each book in
   `data/rulebookTables.js` (its `license` and the `file` it is built from)
   with the vendored PDF.js and the app's own parser. It writes
   `assets/rulebook-tables/<bookId>.js`, a plain script that loads under
   `file://` too. In it, the tables record is encrypted (AES-GCM) under a
   random content key. That key is wrapped several times
   (`domain/rulebookLock.js`), each time under a key derived (HKDF) from
   something only the book gives:
   - a domain-separated hash of the exact PDF file. This is not the plain
     SHA-256, which may be stored elsewhere as an id;
   - the normalized text of each of the book's 12 longest complete tables,
     so any copy of the same edition opens it once read, even if a store
     watermark or a re-save changes the file.

   No table text is in the repository or the deployed app in readable form.
   Rerun the script after a parser change.
2. **Activation is the license plus the PDF.**
   - `activeRulebooks` lists a book only while its game system is in use
     AND its own license is owned. A Compendium has a license of its own.
     `unlicensedRulebooks` lists the rest as locked in Settings › Licenses.
   - `ui/rulebookScan.js` first tries each stored copy's bytes against the
     file lock (no PDF.js needed). Over http(s) it then reads the PDF and
     tries its tables against the table locks.
   - A copy that neither lock knows is read directly, as before (`source:
     'read'`). An opened lock is kept as `source: 'licensed'`.
   - Importing or loading a book's PDF in Settings › Licenses unlocks it
     straight away. A record read before the shipped tables existed tries the
     lock once (`lockTried`).
   - Either way the record is kept app-wide in
     `appConfig.rulebookTables[bookId]`, sync class `local`, so it never
     leaves the device (rule 6). A failure is recorded with its reason, shown
     in Settings › Licenses, and tried again once a session, but toasted only
     when it changes.
   - `domain/rulebookTables.js` finds every table: a dice header ("D20
     Capabilities"), a column header with no die ("ROLL RESULT EFFECTS"), or
     a "… Table" title. Then it reads range rows, wrapped lines and "00" as
     100, and files each table under its chapter from the PDF's own outline.
3. **Modifiers are read out of text.** `domain/modifiers.js` parses
   "+1 to Hit", "Combat Skill +1", "-5 when rolling for post-game
   injuries", "+1D6 credits" and "Agility increase" into
   `{stat, value, dice}` against one stat vocabulary (`MODIFIER_STATS`).
   The glossary is every table row with a modifier, plus every row of a
   conditions or traits table, plus the trait and background lists the app
   already ships (`domain/rulebookLibrary.js`). Each entry keeps its book,
   table and page.
4. **The Oracle panel gets a Rulebook section**, kept apart from the
   equal-odds oracle tree because rulebook rows have weighted ranges. It
   has Tables (by part of play, then chapter; roll or pick a row, logged
   like any oracle roll) and a searchable Glossary.
5. **Battle Conditions and Battle Results live on the Encounter record**
   (`entity.battleConditions`, `entity.battleResults`; `domain/battle.js`),
   not in the Composer's synced context, so loading or saving the Composer
   cannot drop them. A row is free text with a side ('party', 'enemy',
   'both') or a result kind. Gather adds the enemies' traits, the party's
   background details and the place's hazards. A Friend result can be
   awarded to `party.friends`.
6. **An NPC carries its own modifiers**: `entity.traits` (plus a
   Bestiary "Traits" field) and `entity.backgroundDetails` (one row per
   background table rolled). The Combat Tracker adds a figure's own
   modifiers and its side's Battle Conditions to its rolls. Combat Skill and
   To Hit go to a shot, Combat Skill and Melee to a melee roll, Damage to
   overcoming Armor and Toughness, and Armor and Toughness to the target's
   values. The roll card lists each one and where it came from. A row
   gathered from one figure counts for that figure only.

## Consequences

- The repository and the deployed app hold the tables only encrypted. A GM
  without the license or the PDF sees no Rulebook tables. Everything else
  still works.
- Unlocking from the exact file works under `file://`. A different copy
  needs http(s) once, to be read.
- Parsing is heuristic: about 80 % of tables read completely. A table
  split across pages or set in side-by-side columns is marked "part of the
  table", but its rows can still be picked.
- Modifiers are only as good as the text: a rule phrased without a number
  ("only fails Morale checks on a 1") is listed in the glossary but adds
  nothing to a roll.
