# Prompts and responses, 2026-10-08

## Session 0771fa83-d8c7-4b77-b425-2c589a4e7649

### 1. Prompt (15:55)

revise Party panel by removing the Party Roster subheader to always show party members. Move + Add NPC to the same row as the "Party" header and replace it with just a "+". Move the text "NPC entities tagged #character — tag an NPC in the Cast drawer to add one you already made, or add one here." into a tooltip on the same row as the "party" header. When clicking "+ Vehicle" or "+ Item" or "+ Asset", opent eh entity selection window with the option to create that entity type where "+ Vehicle" is described as "Create New Asset (Vehicle)". When adding a new vehicle, preassign a tag of "vehicle". If an Asset is added to the party and then changed to "vehicle" (but was originally added as just an Asset), then rescan the party shared assets and notify the user it will be removed since it changed asset type.

#### Response

All clean — 682 tests passing, clean build. All six Party panel requests are done:

1. **Party Roster subheader removed** — member list always shows, no collapse toggle.
2. **"+ Add NPC" moved** to the drawer's own "Party" title row as a bare "＋".
3. **Explanatory text moved into that button's tooltip.**
4. **"+ Vehicle" distinctly labeled** — the entity picker's create option reads "Create New Asset (Vehicle)" instead of the generic "Create New Asset" that "+ Asset" still shows.
5. **New vehicles auto-tagged `#vehicle`** at creation, before being linked into Shared Assets.
6. **Retroactive vehicle-tag reconciliation** — a new pure `reconcilePartySharedAssetVehicleTag` domain function detects when an already-linked plain Asset gets retagged `#vehicle` via the Entity Editor, unlinks it from Shared Assets, and toasts the GM explaining why (the tag itself stays — only the stale link is removed).
