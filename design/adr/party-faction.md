# The Party faction

Status: Accepted (2026-12-04)

## Context

Every faction's feeling toward the players has always been stored as a
standing toward the id `'party'`, but there was no faction record for the
players themselves. A GM who made one by hand, named "The Party", got a
second, separate party: it showed a standing toward "the party", that is,
toward itself.

## Decision

- Every campaign has one faction entity with the id `'party'`, named
  "The Party" (renamable). `ensurePartyFaction()` in
  `src/domain/entities.js` adds it. `migrateDocument()` and
  `migrateFromLegacyKeys()` call it, so every loaded, imported or new
  campaign has it. `defaultCampaign()` does not, so tests start empty.
- Because its id is `'party'`, a faction's stance toward it is the same
  standing as its stance toward the players. Nothing is copied or
  synced twice.
- A faction a GM already made named "The Party" (any case or spacing)
  becomes it. Its id is changed to `'party'` everywhere in the document,
  so its notes, links, standings and history stay.
- The players move it. `listMovingFactions()` (every faction but the
  party) is used wherever factions act on their own: the Faction Turn,
  the older Faction Turn Engine, internal politics, pool income,
  Conflicts' pick of rivals, collapse/merge candidates, analytics, the
  health check, and the "does this campaign use factions" checks.
- It cannot be deleted (`removeEntity` ignores it, and no Delete button
  shows). The Factions panel shows no stance, trust or quick actions for
  it. Its own page lists how each faction regards the party.

## Consequences

- An older export imports with one more entity, and its other data unchanged.
- New code that loops over factions to make them act must use
  `listMovingFactions()`, not `listEntities(c, ['faction'])`.
