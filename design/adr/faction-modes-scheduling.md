# Faction modes and scheduling

**Status:** Accepted, built 2026-11-23 (design/FACTION-ROADMAP.md F7).

## Context

F3 built the Faction Turn with a campaign-wide Mode, a trigger setting and
four resolution styles, one of which ("Campaign ruleset") only stood in
for SWN. A faction's own Mode was stored but unused. Nothing froze the
whole simulation. A quick action waited for the next turn to get a
response. The older Faction Events pacing (`settings.factionPacing`) and
the Classic SWN Step and Full Round controls still sat beside the new
turn. The Graph had no view of the faction web. The baseline (B4.1, B4.7)
and SRS 12.4 set out modes, scheduling and the controls a GM needs.

## Decision

- **Modes:**
  - A faction's own Mode (`modeOverride`) picks its relevance weights,
    so a faction can be Passive in a Standard campaign or the reverse. The
    run's budgets stay the campaign's.
  - **Freeze all** (`factions.settings.frozen`) stops every move, by turn
    or reaction. A run proposes nothing and answers no trigger, so every
    event waits for after the thaw.
  - Pause, exclude and mute stay per faction. A trigger that names a
    paused faction is not answered, so it waits for that faction to
    resume (SRS 14.3).
- **Triggers:**
  - **Workflow steps:** `isFactionTurnStep` covers the built-in step ids,
    a step marked `action: 'factionTurn'`, and any step a GM names
    "Faction Events" or "Faction Turn" in a shared workflow. The
    Navigator's workflow card offers ▶ Run Faction Turn there.
  - **Every N Encounters:** the older `factionPacing.scenesPerRound` is
    read into it once, during migration, only for a document that never
    stored its own value. The old setting is kept.
  - **Event-driven:** after a quick action, in Standard and Advanced (by
    the faction's own Mode), `reactToPlayerAction` runs a reaction just
    for the faction it touched:
    - it runs within the current turn, so the clock doesn't move;
    - it answers only the triggers that name that faction;
    - if quiet, it applies itself; otherwise it waits as the preview;
    - it never replaces a preview already waiting;
    - Settings › Factions can turn it off (`reactions`).
  - **A large run** (more than four moves) is always previewed, even
    when every move is routine.
- **Resolution:** "Campaign ruleset (SWN)" uses the SWN faction engine's
  own contest, `swnContest` (exported from `factionTurnEngine.js`): 1d10
  plus the actor's Force, Cunning or Wealth against 1d10 plus the
  defender's.
  - `SWN_CAPABILITY_STATS` maps each capability to an attribute.
  - `SWN_CONTEST_BANDS` maps the margin to a band. A tie is a partial
    success.
  - The party, the task itself, or a place no one holds defends at 3.

  Oracle and GM decides are unchanged from F3.
- **Classic SWN controls:** with the SWN contest available, Step and Full
  Round are retired for any campaign that has no Classic SWN assets,
  events or drafts. The roster, missions and Conflicts stay. A campaign
  that used them keeps them.
- **Five Leagues:** the Enemy Threat and Enemy Plans steps let the GM
  name the enemy faction (`enemyFactionId`) and show its active plan's
  clock with Advance.
- **The Graph** gains a Factions lens (`factionLensGraph`):
  - factions are squares, and their faces and turf are circles;
  - a faction-to-faction line takes the colder of the two stances as its
    style and label (glyph and number), and its width from how strongly
    the stance is felt.

  A health check (`factionHealthCheck`) lists each problem with a fix-it
  button that opens the right place in the Factions panel:
  - isolated factions;
  - missing faces, turf or plans;
  - stale edges: a link to a fallen or merged faction, or a strong
    stance untouched for six turns.

## Consequences

- Settings › Factions gains **React at once to the party** and **Freeze
  all factions**. A faction's Turn controls gain **Its Mode**.
- Reaction runs are ordinary runs marked `reaction`. They show in Briefs,
  History and the preview like any other run.
- `migrateDocument` may now set `factions.settings.trigger.
  everyEncounters` from the older pacing setting, the first time a
  document is opened.
- Headless checks that counted faction events exactly now turn reactions
  off, because a quick action can add its reaction's events.
