# The Review Queue and attention badges

**Status:** Accepted, built 2026-11-23 (design/FACTION-ROADMAP.md F4).

## Context

The Factions design (design/Faction-baseline.md B4.6) gives every change
an impact level with a default policy. Routine work needs no confirmation.
High-impact changes need the GM's approval. Critical changes always need
explicit approval and are never part of a bulk accept, and that rule
can't be changed. The SRS's phase-4 exit is "no major change can alter
records silently". F2 already records every consequence as a version-
checked, undoable change set (design/adr/faction-change-sets.md). F3 turns
a Faction Turn into one change set per action
(design/adr/faction-turn-pipeline.md). F4 decides what happens to each
set and gives the GM a place to decide the rest.

## Decision

- **Impact is data.** `IMPACT_RULES` in `data/factionActions.js` raise an
  action from its family's impact. The conditions are a loud move, a move
  against the party, a disastrous band, and a hostile move that succeeds
  decisively. Rules only ever raise. The rules that fired are kept on the
  action as `impactWhy` and shown on the card.
- **Policy follows the settings.** `settings.approval` maps low, moderate
  and high to `routine`, `brief` or `approve`. Critical is always
  `approve`, both in `policyFor` and in `factionSettings`.
- **Commit routes each action by policy.** `commitFactionRun`:
  - applies routine and brief sets at once;
  - records sets that need approval as proposed (`event.review.state:
    'pending'`) and leaves them unapplied. Committing a turn is a bulk
    accept, so it never applies a critical change. This replaces F3's
    `include` option.
  - A set whose apply conflicts with a GM edit made in the meantime
    also waits, showing both versions.
- **A quiet turn applies itself.** `startFactionTurn(..., {autoApply})` commits
  a run at once when every action is routine and Auto-apply quiet moves
  is on: zero taps, still recorded and undoable. The shell passes
  `autoApply`. Reroll never does.
- **The queue** is `domain/factionReview.js`, pure, reading pending
  events. The decisions:
  - **Accept** applies the event's change sets through `applyChangeSet`'s
    version check. Unticked changes skip their dependents. A conflict
    leaves the item waiting with both versions, and **Apply anyway**
    forces it, so undo restores the GM's edit.
  - **Accept all** skips critical and conflicted items.
  - **Modify** edits a proposed number, short text or Ledger delta.
  - **Reject** takes an optional reason, and "don't propose this again"
    adds the action's fingerprint (faction, family, target) to
    `factions.suppressed`, which DECIDE skips.
  - **Defer** offers next turn, next session (another calendar day, since
    the campaign has no session counter) or until a trigger of a named
    kind.
  - **Resolve manually** and **Convert to hook** close the item without
    applying it.

  Only Accept changes campaign records.
- **Hooks of a waiting event** are `proposed`. Accepting opens them,
  rejecting dismisses them, and Convert to hook opens them, or makes one
  if the event had none.
- **Propagation:** a follow-on trigger is queued only for an applied
  event. A waiting event holds its follow-on until it is accepted. Each run
  queues at most its Mode's `followOns` budget (Passive 1, Standard 3,
  Advanced 6), at most two deep.
- **Attention (U4)** is one generic badge, `ui/attentionBadge.js`, fed
  by `factionAttention`. Its states are critical (a critical item waits),
  review (anything waits), watch (a turn is due, or events wait for a
  response) and normal. Each state is a glyph and a word. It appears on
  the right-nav Factions button with the pending count, on the Navigator
  card, and on the Review tab when critical.

## Consequences

- An event can now be `rejected` or `resolved` as well as `proposed`,
  `applied`, `conflicted` or `undone`. History shows a waiting event as
  waiting and points it at the queue rather than force-applying it.
- `factions.suppressed` is a new array in the schema. Older campaigns get
  it from `normalizeFactionsState`.
- Keyboard shortcuts (A, M, R, D) work only while a decision card has focus
  and nothing is being typed, inside the existing document keydown
  handler.
- The queue reads Factions events only. Other subsystems can feed the
  badge, and later the queue, by producing change sets with a `review`
  record (FACTION-ROADMAP question 3).
