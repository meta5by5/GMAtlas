# Advanced faction features

**Status:** Accepted, built 2026-11-23 (design/FACTION-ROADMAP.md F8).

## Context

F0–F7 built the faction engine: the Ledger, the Faction Turn, review,
Conflicts, Hooks, territory, modes and scheduling. F8 lists optional
depth: internal politics, who knows what (SRS 13.3), resource pools, an
optional AI retell of the digest (answer 7), turf painted on maps, the
multiplayer table's player view, per-PC standing, and analytics. Its exit
condition is that these stay optional and don't destabilize the core.

## Decision

Every F8 feature is inert until the GM uses it. Anything that moves on
its own (coup checks, income, spending) runs only for factions whose
effective Mode (`effectiveFactionMode`: its own override, else the
campaign's) is Advanced. Everything that changes records goes through
`recordEvent`, so it is previewed, reviewed by impact and undoable like
any move.

- **Internal politics** (`domain/factionPolitics.js`):
  - The faction entity gains `blocs` (each: name, leaning, strength 1–3,
    loyalty −2..+2, a leader), `leaderId`, `heirId` and `successionRule`
    (strongest bloc, named heir, or the blocs choose).
  - **Coup risk** is each disloyal bloc's strength × disloyalty, plus one
    each for Stability or Cohesion at band 1. With no disloyal bloc it
    stays below Real.
  - **Coups:** at Real (3) or more, for an Advanced faction, a seeded d6
    each Faction Turn: an attempt on a roll of risk − 2 or less. The
    plotters' d6 + strength meets the leadership's d6 + loyal strength + 1;
    ties hold. The run carries attempts as `run.internal`, shown and
    untickable in the preview. A success is high impact (it waits in
    Review by default), a failure moderate. Success puts the plotters'
    leader in charge, makes them devoted and costs the old loyalists a
    step; failure weakens and cows the plotters (a bloc at strength 1 is
    broken up). Either costs a band of Stability. The memory it leaves has
    no `aboutId`, so it is never a wrong to retaliate for.
  - **Succession** is the GM's button ("the leader is gone"): the rule
    picks the successor, a seeded roll breaks a tie under "the blocs
    choose", and the result is one undoable event. With no candidate the
    faction is leaderless and loses a band of Stability.
- **Who knows what** (`domain/factionKnowledge.js`): records in a new
  `factions.knowledge` collection (text, one of the five kinds of claim,
  `aboutIds`, `knownBy`, a visibility state). `knownBy` holds faction ids,
  `'party'` or a character's id. Players may see a record when it is
  public or player-known, or the party or a character knows it, and never
  when it is hidden. Moves spread knowledge inside their own change set:
  a successful Investigate or Observe teaches the mover the oldest
  non-public record about its target; a successful Expose makes public the
  oldest record it knows about its target, and the party learns it. The
  collection joins the change-set diff (`RECORD_COLLECTIONS`).
- **Resource pools** (`domain/factionPools.js`): `pools` on the faction
  entity (name, value 0..max, income −5..+5, the capability it feeds), with
  suggested sets per flavor. For Advanced factions:
  - each full turn's income is one routine event (`run.income`, applied as
    deltas at commit so a move's spending in the same commit is kept);
  - a move draws 1 from the pool feeding its capability;
  - an empty feeding pool costs the move −1 on its resolution, listed
    among the factors.
- **✨ Retell this digest:** `retellDigestPrompt` turns the digest into a
  prompt the GM can copy into an AI tool of their own. The setting is off
  by default. GMAtlas sends nothing anywhere, and the prompt asks for a
  retelling that adds and decides nothing.
- **Map turf:** a Hexcrawl hex may carry `turfFactionId` (`setHexTurf`),
  painted from a new Turf palette menu or the Hex Detail panel. A hex with
  a linked Location also shows who holds that place (`hexTurf`, painted
  first). Factions get stable colors in name order (`factionTurfColors`);
  the map always pairs color with the faction's initial and name.
- **Per-PC standing:** the Ledger already accepts any `toId`, so standing
  toward a character is the Ledger toward that character's id
  (`pcStandingRows`). Behind a setting (off by default), Relationships
  lists each party member with ± buttons that record GM events.
- **Analytics** (`domain/factionAnalytics.js`): derived, never stored:
  - faction turns, sessions (days with a committed turn), turns per
    session, moves per turn;
  - per faction: moves, wins, losses, stalemates, win rate, favorite
    moves, head-to-head;
  - pacing over the last twelve turns;
  - coups and successions.
  Undone moves stop counting.

## Deviations from the roadmap

- **The multiplayer table's player view is not built.** It depends on
  ACCOUNTS-SYNC S5, which doesn't exist yet. Players see faction material
  through the wiki's Player View, which now also lists what is known,
  filtered as above.
- **Coups are the only automatic internal politics.** Blocs don't drift on
  their own; the GM moves loyalty, and succession is a button, not
  something a turn triggers.
- **Turf painting is map-only.** A painted hex doesn't create a territory
  edge: territory edges belong to Locations, and a hex is not a Location.
  A hex's linked Location shows its holder from those edges instead.
- **Knowledge has no secret leak check on Hook text beyond F6's.** Hooks
  still carry only what F6 put in them; knowledge records are never
  copied into Hook text.

## Consequences

- The campaign document gains `factions.knowledge` and optional faction
  fields (`blocs`, `leaderId`, `heirId`, `successionRule`, `pools`) and a
  hex field (`turfFactionId`). No schema version change: every one is
  additive and read with defaults.
- Runs gain `internal` and `income`. `runIsQuiet` treats a run with an
  attempt above routine as not quiet.
- Settings › Factions gains **Standing toward each character** and
  **✨ Retell this digest**.
- The Factions panel gains Knowledge and Analytics tabs, and faction pages
  gain Internal politics, Resources and What it knows.
