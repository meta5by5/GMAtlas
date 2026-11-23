# Playable content: Hooks into play, territory, and session start

**Status:** Accepted, built 2026-11-23 (design/FACTION-ROADMAP.md F6).

## Context

F2 to F5 made faction events: recorded, reviewed and undoable, and each
able to raise a Hook. A Hook was only a line of text, though. Nothing
turned it into something to play. Territory edges existed as
relationship types from F0, but no move changed them and no view listed
them. Places had no state. Nothing marked the start of a session. The
baseline (design/Faction-baseline.md B4.7, B4.9–B4.11) and SRS 11 set out
how an event reaches the table.

## Decision

- **Hooks** (`domain/factionHooks.js`):
  - `hookList` lists open Hooks, most urgent first.
  - `hookContext` works out what a Hook passes on:
    - the patron and the opposition, each with a face NPC (for a
      complication the first faction is the opposition);
    - the place, from the Hook, its event, or the patron's turf;
    - why now, from the event and the patron's objective;
    - the reward, as standing;
    - the cost of failure;
    - a deadline by urgency (`HOOK_DEADLINE_DAYS`).
- **Promotion** (`promoteHook`) is one recorded event, so it is undoable
  and appears in History. It marks the Hook `promoted`, with `promotedTo`.
  - **Mission:** a `campaign.missions` record. `generateMission` supplies
    payout, danger and a complication, and the inherited context is
    stored with it (hook, event, patron face, target faction, place, why,
    reward).
  - **Encounter:** a `conflict` entity with factions, antagonist and
    bystander faces, the place, situation (WHAT), objective (WHY) and
    outcomes (HOW), and its links. The shell then opens it in the
    Composer with `loadEncounterIntoComposer`.
  - **Rumor:** a journal note with a claim kind (fact, rumor, belief,
    suspicion, deception) and a visibility.
  - **Discovery:** a Lore entity with a claim kind and a visibility.
  - **Open thread:** a Thread with `kind: 'faction-hook'`.

  `missions` and `factions.oracleResults` join the change sets' record
  collections, so these are diffed and undone like everything else.
- **Oracles in context** (SRS 11.4): `data/factionHooks.js` has seven
  original questions, each tagged with the Hook types it suits. A roll is
  read-only. A kept answer is stored in `factions.oracleResults`, with one
  answer per Hook and question, linked to the Hook and its event, and is
  written into whatever the Hook is promoted to.
- **Territory** (`domain/territory.js`, `data/territory.js`):
  - Edges stay ordinary relationships (controls, owns, occupies, claims,
    contests, protects, influences, blockades), each with a hold.
  - `placesInPlay` lists each place with who holds it, who presses a
    claim, and whether it is contested (two or more factions, or a
    disputed hold).
  - A Location may carry six state bands, 1–5, in `locationState`.
  - A GM edit to an edge is recorded as an event. A GM edit to a state
    band is a plain edit, like a faction's profile.
  - A successful Faction Turn move in six families changes a place, per
    `TERRITORY_EFFECTS`:
    - blockade, attack, protect and retreat at the target's turf;
    - expand at its target;
    - defend and consolidate at the actor's own turf.

    The change lands in the move's change set. A move that changes who
    holds or can reach a place is raised to high impact by a new
    `IMPACT_RULES` entry, so by default it waits in Review.
- **Sessions** (`domain/factionSessions.js`):
  - **The session-start relationship roll** is a d6 for each living,
    unpaused faction whose standing with the party isn't 0. A 6 surfaces
    an opportunity (a mission Hook) or a complication, from original
    tables, as one event.
  - The roll is offered once a calendar day (`factions.sessions.
    lastRollDay`) and can be skipped. Settings › Factions turns it off.
  - **"While you were away"** lists the events since the last dismissal,
    waiting decisions, open Hooks, Conflicts one step from escalating and
    plans one step from done.
  - It shows on a new day when there is something to say, and never
    changes anything itself. Dismissing it stores `digestSeenAt`.

## Consequences

- The schema gains `factions.oracleResults` and `factions.sessions`.
  Locations gain optional `locationState`. Missions, Encounters, journal
  notes, Lore entities and Threads made from a Hook carry its id and its
  event's id. Older campaigns are unaffected.
- A blockade, expand, protect or retreat that succeeds is now
  high-impact, so it waits in Review under the default policy.
- The Factions panel gains a Hooks tab (once any Hook exists) and an
  Assets & Territory tab (in Advanced mode, or once any territory or
  asset exists). Faction pages gain a Hooks section. Faction and Location
  wiki pages gain Territory; Player View leaves out secret holds, state
  bands and Hooks.
- Undoing an event still leaves the Hooks it raised, as since F2.
  Promotion and the roll respect that: an undone promotion reopens its
  Hook.
