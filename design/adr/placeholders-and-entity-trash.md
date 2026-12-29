# Placeholder pictures, and deleting entities with Undo

Status: Accepted (2026-12-28)

## Context

- A record with no picture showed a generic drawing for its type.
- The owner asked for these placeholders in a Gallery tab, tagged by book:
  - a picture for each kind of place;
  - one for every monster;
  - a silhouette, man and woman, for each people a rulebook offers.
- A record with no picture should show the placeholder that fits it.
- Removing a ruleset should remove that ruleset's placeholders.
- The owner also asked for a way to select several Entities and delete them
  together. Undo should work as the Journal's does.
- Deleting a record should update the wiki and the other links to it.

## Decision

### Placeholders are drawings, not stored Gallery images

- **Where they're defined.** `data/placeholders.js` lists them: kinds of
  place (matched by place kind, Hexcrawl type, Five Leagues location type
  or tag), the monster, and each license's peoples.
- **How they're drawn.** `data/placeholderArt.js` draws the silhouettes.
  They use the same 48px grid and three marks as `data/mapArt.js`, so they
  follow the theme.
- **Which a campaign gets.** `domain/placeholders.js` lists the ones a
  campaign has: GMAtlas's own, plus each license that `isLicenseInUse`.
- **Which an entity gets.** The same module picks the one that fits an
  entity:
  - Its people come from, in order: its Five Leagues Origin, a
    Species/Ancestry/Race field, then its tags.
  - Its gender comes from a Gender field or a tag. Failing those, it is
    picked from the record's id, so it stays the same.
- **Where they show.** `ui/mapArt.js` `entityArt`, the one fallback every
  thumbnail already uses, shows the placeholder.

Nothing is stored. Dropping a license or a Rules Constitution pick removes
its placeholders.

### Deletes go through a trash

- `domain/entityTrash.js` `deleteEntities` removes one or more records as a
  single delete, and updates what pointed at them:
  - relationships and Hexcrawl icons, through `removeEntity`;
  - every wiki link to them (`@[Name]`, `[[Name]]`) in any text, which
    becomes plain words (`wiki.js` `unlinkText`).
- It keeps exactly what it changed: the record and its place in the list,
  the inbound relationships, each changed hex, and each changed text by its
  path, before and after.
- `undoEntityDelete` puts the newest delete back. A text or hex edited since
  the delete is left as it is now.
- `campaign.entityTrash` holds the last five deletes. It is local to the
  device (`syncPolicy`), like `journalTrash`.

## Consequences

- A people's pictures appear only where its license is in use, and need no
  migration.
- The Entities panel's single delete and its new Select mode share one path,
  and Undo delete covers both.
- References by id in other places (scene actor lists, the party roster) are
  not rewritten. They already skip a missing record, and the Crew Roster is
  re-synced after a delete and after an Undo.
