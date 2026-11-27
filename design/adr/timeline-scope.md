# The Timeline's scope: Encounters, campaign steps and turn steps

**Status:** Accepted (v0.112.0).

## Context

FACTION-ROADMAP U7 made the Timeline panel (⏳) "the single history": scenes
with their Encounters, every journal entry and every faction event. In play
that buried the campaign's shape under notes, rolls and faction churn, all of
which already have homes: the Journal and Factions › History.

## Decision

The Timeline shows three kinds only (`TIMELINE_KINDS` in
`domain/factionChanges.js`, built by `campaignHistory`):

- **Encounters**: on their scene, or loose at the time they were made.
- **Campaign steps**: scenes, and Campaign Turn changes (Colony, Starship,
  Warband).
- **Turn steps**: a turn step started with ▶ Start (the Party panel's tabs or
  the Navigator's workflow card).

Turn steps and Campaign Turn changes are still journal entries; the Journal
keeps them. A journal entry carries an optional `timeline` field,
`'turn-step'` or `'campaign-turn'`, set by `addNote(..., { timeline })`.
Entries written before the field existed are recognised by the exact wording
the app logged them with (`journalTimelineKind`): a `Turn Step — ` source, or
text starting "Campaign Turn changed to" / "Starship (or Warband) Campaign
Turn advanced to". Nothing is migrated or rewritten.

Everything else, including faction events and their journal entries, goes to
the Journal as before and stays off the Timeline.

How those items are grouped, by Act or by Campaign Turn and Turn Step, is
design/adr/story-structure.md (`storyTimeline` in `domain/storyStructure.js`
builds on `campaignHistory`).

## Consequences

- The Timeline's filter chips are Encounters, Campaign steps and Turn steps.
  The "involving" entity filter is unchanged.
- Faction events' only chronological view is Factions › History.
- A new kind of Timeline item needs a `timeline` value and a branch in
  `campaignHistory` and the panel's `colony()` renderer.
