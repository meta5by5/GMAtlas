# Conflicts in motion, faction fates and retaliation

**Status:** Accepted, built 2026-11-23 (design/FACTION-ROADMAP.md F5).

## Context

F1 gave the Conflict (`faction-conflict`) its record: sides, the
seven-stage ladder, status and pressure gauges. Nothing moved it, though.
Tension between factions never turned into a Conflict, and a Conflict
never asked anything of the party. Factions could not fall, split or
merge, and retaliation against the party was a single undifferentiated
move. The baseline (design/Faction-baseline.md B4.8, B4.9) sets out all
of these. The Review Queue (design/adr/faction-review-queue.md) gives
the big ones a place to be decided.

## Decision

- **Tension** (`conflictEngine.js`, `tensionBetween`) scores a pair 0–10
  from named signals, each weighted by `TENSION_WEIGHTS` in
  `data/factionFates.js`:
  - the colder of the two stances;
  - shared turf;
  - colliding objectives;
  - recent grudges;
  - a rival one step from its goal.

  The reasons are kept. After a Faction Turn commits,
  `proposeConflictsForRun` proposes a Conflict for the tensest pair at 6
  or more that has none yet. That is at most one per run, as a
  high-impact Review item. "Don't propose again" works through the pair's
  fingerprint. The GM can also open one at once from **Brewing**.
- **A new Conflict is one change set:** the entity, its sides with
  `involves` edges, a pressure Thread (`kind: 'faction-conflict-
  pressure'`, four segments), and each side's **ask** (a Hook plus a
  `factions.asks` record). Taking a side writes nothing to the append-only
  Ledger. The +1 and −1 wait on the ask until it settles; "fell short"
  keeps only the cost. Settling is one undoable event, with no ripple on
  top, because the ask already names both sides' reactions.
- **Pressure:**
  - A hostile success between opposing sides of an active Conflict adds
    one step to its pressure clock, inside the action's change set.
  - Nothing else moves the ladder. A failed action never adds pressure,
    so a setback never leaps to war.
  - A full clock proposes the next stage in Review, once. Accepting it
    resets the clock.
- **Ladder moves** (`moveConflict`) are escalate (optionally to a stage
  further on), de-escalate, pause, resume, resolve along a path, and
  reignite (back to Interference). Each is an event, so it's undoable and
  appears in History and the Timeline. **Branch** opens a child Conflict
  linked by `parentConflictId`.
- **Fates** (`factionFates.js`) are collapse, split and merge. Each is
  always proposed as a **critical** Review item, so it is never part of
  Accept all and never applied without an explicit Accept. Each carries
  its ripple bundle in one change set:
  - **collapse:** `lifeStatus: 'fallen'`; allies lose stability, a
    memory and any treaty tie; turf edges close with a "who takes it?"
    Hook; assets and people get Hooks; enemies' opportunities are
    follow-ons queued on accept;
  - **split:** a new faction with `splinterOfId` and a `splinter_of`
    edge, the harsher half of the original's grudges, and stance −1 both
    ways. Allies who share the original's ideology side with it; other
    allies get half their warmth. Enemies get half their hostility;
  - **merge:** `lifeStatus: 'merged'` and `mergedIntoId`. Third parties'
    stance toward the absorber becomes the floor of the average if they
    were friendly to either, otherwise the worse of the two. Turf,
    faces and members move over, with a `merged_into` edge.

  Fallen and merged factions keep every record and take no turns.
- **Retaliation against the party** (B4.8.5) is eligible only at stance
  −2 or worse, Attention 3 or more, and Pressure Steady or Dire.
  `planRetaliation` builds it from `data/retaliation.js`:
  - a move within one severity band of the memory that caused it,
    preferring the faction's own methods;
  - never the family last used against the party, and recent families
    penalized;
  - a target that is often not the party itself, a channel (direct,
    proxy, a rival or the law), and a twist;
  - a combination fingerprint that isn't reused within the campaign.

  On Calm or Steady a **warning sign** comes first, as a rumor Hook in a
  brief. The strike follows the next turn with the plan the sign
  foretold, unless that family has since been used against the party. The
  strike lands as a complication Hook that cites the cause.

## Consequences

- `commitFactionRun` returns `proposals` (Conflicts and stage changes)
  separately from `queued` (the run's own waiting moves).
- The schema gains `factions.asks`. Factions gain optional `lifeStatus`,
  `mergedIntoId` and `splinterOfId`. `RELATIONSHIP_TYPES` gains
  `splinter_of` and `merged_into`. Older campaigns are unaffected.
- The Conflicts tab now appears once two factions are in play. It holds
  the cards, Brewing and the resolved list. The Overview shows Brewing,
  and a faction page's Turn controls hold the fates.
- The F3/F4 retaliation tests now set Attention 3 and Pressure Dire to
  meet the eligibility rule.
