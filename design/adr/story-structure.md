# Story structure: Acts and Scenes, or Campaign Turns and Turn Steps

**Status:** Accepted (v0.120.0).

## Context

The Timeline listed scenes, Encounters, Campaign Turn changes and turn
steps in one flat, time-ordered line. It didn't say how the story was being
told:

- The first item was often an Encounter tied to no scene or act, with no
  stated purpose.
- Turn steps (5PFH, Five Leagues, Planetfall) appeared without the Campaign
  Turn they belong to.
- Nothing connected an Encounter to the turn step it was played in.
- The Navigator showed the current turn step but not what comes next, and
  offered no structure at all for games without a turn workflow.

## Decision

A campaign tells its story in one of two structures (`storyMode`,
`domain/storyStructure.js`):

- **Campaign Turns and Turn Steps**: used when a turn-step workflow is in
  use (Colony/Planetfall, Starship/5PFH, Warband/Five Leagues). The game's
  own steps stand in for Acts and Scenes; there are no Acts.
- **Acts and Scenes**: used for every other game. It starts from a
  three-act template (`data/storyStructures.js`): Setup, Confrontation,
  Resolution, each with a purpose and guiding questions. Acts can be renamed
  and more can be added. Anything played before Act 1 starts is the
  **Opening**, an explicit in-media-res prologue rather than an unexplained
  loose item.

`settings.storyStructure` (`auto`, the default, or `acts` or `turns`)
overrides the choice. `turns` needs a workflow to be in use, and falls back
to `acts` without one.

**The connection between steps and play.** When an Encounter is saved, a
scene is started or a turn step is logged, it is stamped with `storyRef`:

- in Turns mode, `{ kind: 'turn', slot, turn, stepId, groupLabel, stepIndex, total }`
  for the step current at that moment;
- in Acts mode, `{ kind: 'act', actId }`.

The Navigator's step card lists the Encounters stamped with the current
step, and its "＋ New Encounter for this step" creates one that is: the
Encounter record is made at once (`startStepEncounter`), named for the
step's title (the text before its " — ", `stepTitleAndDetails`), with
"Turn N: Group i/total" and the step's details as its overview, stamped with the step, and made the current Encounter, so
the Composer edits it; the Composer comes to the front, its Encounter name focused (`revealComposerEncounter` in shell.js). It goes under the scene being played only when that
scene is at the same step; otherwise it hangs off the step. A record keeps
the scene it was made in when it is edited later from another scene.

**The Timeline is the story** (`storyTimeline`), grouped by the structure:
Opening, then Act → Scene → Encounter; or Campaign Turn → Turn Step →
Encounters and scenes played at that step. A record without a `storyRef`
(anything from before this change) is placed by time: an act by when it
started, a turn by the "Campaign Turn advanced to N" entries, a step by the
latest step logged before it. Nothing is migrated. A step not logged
is drawn as what was played at it: each Encounter's or scene's name on
top, then its status (a scene's date) and the step under it; a scene's own
Encounters stay under the scene. A new scene is titled from what was
rolled for it (`sceneSummary`: "Bargain amid ruin at the keep hall"), so no
two read alike. The same details don't happen in two different scenes: when
a new scene's summary still matches the scene before it
(`sceneRepeatsPrevious`, ignoring case and spacing), ▶ New scene opens the
inline prompt, prefilled, asking what is different; the same text again is
asked again, a different one is saved.

**Every Timeline node is its own record**, in every genre and both
structures. Each Campaign Turn record, each Act and the Opening also gets an
Encounter-type (`conflict`) entity (`linkStoryRecords`, run after every
store update): `campaignTurnId` or `storyActId` (`'opening'` for the
Opening) names its node, and the node's `entityId` (the Opening's
`story.openingEntityId`) names it. The first node is titled "Adventure
begins" (the Opening, or a workflow's first Campaign Turn; "(Colony)" for
Colony's); later turns are "Campaign Turn N", an act takes its title. The
overview says which node it is ("Campaign Turn 1", "Act 2", "Opening (in
media res)"). Name and overview follow the node until rewritten by hand
(`storyAuto` keeps what was last written automatically). Tagged
`#campaign-turn` or `#act`. The Encounters played in the node link to it
('part of' / 'includes'), moving with their stamps; its scenes and logged
turn steps carry `storyEntityId`. It is the node, not an Encounter played in
it, so `listEncounters`, the step lists and the Timeline leave it out; the
Timeline's turn name, act or Opening heading opens it. Deleting the turn or
act on the Timeline deletes it, and one deleted from Entities is not made
again. Every field is additive; nodes from before get their record on the
next update. An Encounter played straight in an act shows its name on top,
its status and date under it, as a step's Encounter does.

**Complete, and retelling.** An Encounter's status gains Complete and
Inactive. When something new is filed at a turn step, every Active
Encounter at another step of that workflow becomes Complete
(`completePastEncounters`, in `stampNewStoryItems`). On the Timeline a
Complete or Inactive status is a ↺ button that reopens the Encounter
(`reopenEncounter`, timelineEdit.js) to retell the story from it: the inline
prompt asks whether what was filed after it on the same workflow
(`laterStoryItems`: Encounters, scenes, logged steps, Campaign Turn records)
is set aside (kept, Encounters Inactive, the rest marked `inactive`, dimmed)
or deleted. It becomes Active and the current Encounter; its scene becomes
the scene being played (or a fresh scene starts, filed at its step); the
workflow's step and Campaign Turn go back to its own. A set-aside turn
record is never the one being played (`currentTurnRecord` skips it). The
step position is restored without any branch return stack.

`campaign.story = { acts: [] }` is new and additive; a document without it
reads as no acts yet. Old exports stay importable.

**Two workflows.** 5PFH with Planetfall runs Starship and Colony at once.
Both are equally available: both step cards are open, each step card's own
"＋ New Encounter for this step" creates an Encounter at that workflow's
step, and Starship (first in `TURN_WORKFLOWS`) is the default for anything
else. The Timeline keeps each workflow's turns apart.

**Turns start at 1.** Play begins with Campaign Turn 1; there is no turn
0. New campaigns start there; schema version 4 moves an existing 0 (or
missing) Starship, Warband or Colony turn to 1, once. Turn fields never go
below 1.

**A Campaign Turn is a record, like an Act.** `campaign.story.turns`
holds `{ id, slot, number, startedAt }` records. Changing a workflow's
Campaign Turn (▸ at a turn's last step, or typing a new number, which now
logs the change for Starship and Warband as Colony already did) starts a
new record: the store wrapper compares each workflow's turn counter before
and after every update (`stampNewStoryItems`). The first play on a
workflow with no record yet starts one. A turn stamp carries the record's
`turnId`, so what was played stays with the turn it was played in, whatever
the counter says later.

**The Timeline as a tree** (Campaign Turns): turn record → turn step →
scene → Encounter, drawn from the records (the latest marked *now*), never
from the live counter. A Campaign Turn change logged before records
existed still makes a node. Every node with children collapses, with the
existing icon button and no new styles.

**Where scenes come from.** A scene is the latest one started: ▶ New scene
on the Story card (the Advisor's Continue Story, a scene rolled from the
oracles), or the first NPC picked for WHO when there is none. It is
stamped with the act or step current then. Saving an Encounter in the
Composer records the scene being played (`sceneId`) and the act or step.
Scenes are their own records (`campaign.scenes`), so clearing the Journal
or the Encounters leaves them; the Timeline's edit mode is where they are
deleted.

**Everything on the Timeline is editable** (`domain/timelineEdit.js`).
✎ Edit switches the Timeline to edit mode, where every entry renames in
place, moves (⠿ dragged onto a turn, step, act or scene, or its Move to…
list) and deletes. A move rewrites the record the tree is drawn from: a
scene's `storyRef` (its Encounters follow), an Encounter's `sceneId` or
`storyRef`, a logged step's journal `storyRef` (what was played at it
follows). Something filed in a turn with no step sits before the turn's
first step. Deleting a scene keeps its Encounters where it was and
renumbers the scenes; deleting an act or a Campaign Turn moves its play to
the one before it. Renumbering the turn being played moves the workflow's
counter with it, and the store wrapper starts no new record for that.

## Consequences

- The Navigator opens with a **Story** card: in Acts mode the current act,
  its purpose and questions, and ▶ Start the next act; in Turns mode the
  workflow card adds **Up next** (the following steps) and **Encounters at
  this step**.
- The Timeline's kind filters and "involving" filter still apply, inside
  the groups.
- The help site has a **Campaign design** guide (`content/site/campaign/`)
  on campaign structure, three acts and other well-known table techniques.
  The Story card links to it.
- A new kind of Timeline item needs a place in `storyTimeline`'s grouping
  as well as `campaignHistory`.
