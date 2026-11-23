# Prompts and responses, 2026-10-15

## Session 0771fa83-d8c7-4b77-b425-2c589a4e7649

### 1. Prompt (22:45)

revise the Ironsworn ruleset to use the actual Ironsworn rules instead of Starforged. The rules are here assets\docs\ironsworn\Ironsworn-Rulebook.pdf with the supplement 'Delve' here assets\docs\ironsworn\ironsworn-delve-rulebook-spreads.pdf, and the assets supplement here assets\docs\ironsworn\Ironsworn-Assets-Master-Set.pdf. Be very detailed to adopt the ruleset to be as comprehensive and pure to the ruleset without getting mixed up with Starforged. Also create corresponding oracles that match all the oracles for Ironsworn.

#### Response

All clean — 725 tests passing, bundle builds and syntax-checks, no stray files.

**Summary (v0.45.1):**

Read the real Ironsworn Rulebook, Delve, and Assets Master Set PDFs to fix the character template, which was a Starforged clone last turn. The real mechanical differences:
- **Momentum** isn't a 0–5 depleting track — it ranges **-6 to +10**. Moved it from `tracks` to `stats` as a signed, non-clamped attribute (verified it genuinely holds -6 via a real-bundle test).
- **Max Momentum** and **Momentum Reset** are their own recorded values on a real sheet, not derived — added as separate fields.
- **Debilities Marked** captures the one real mechanical effect (each marked debility reduces Max Momentum by 1); the specific debility narrative (Wounded/Shaken/Maimed/etc.) belongs in the entity's Notes field, matching every other ruleset's compact-sheet convention here.

**New oracles**: two groups in the fantasy pack — **Ironsworn Oracles** (23 tables covering all 19 of the core book's categories) and **Ironsworn Delve Oracles** (15 tables: Feature, Site Nature, Character, Monstrosity, Trap, Combat Event). All original content matching the real category names/roll mechanics/weighting — not transcribed, consistent with how every other ruleset here is handled (including Starforged's own oracle group, which is equally original). I explicitly did *not* build a full Assets-cards system or Moves engine — no other ruleset here has one, and that would be new scope, not a fidelity fix.

### 2. Prompt (23:17)

The new oracle groups for Ironsworn do not show in the Oracle panel. They should show when the default ruleset is Ironsworn.

#### Response

Fixed (v0.45.2). Root cause: picking "Ironsworn" from the Game System Ruleset dropdown never flipped Genre Pack to fantasy, because the existing auto-sync mechanism looks Ironsworn up in `rulesConstitution.js`'s Game System registry — where it deliberately doesn't exist. Since the Ironsworn/Ironsworn Delve oracle tables live only in the fantasy table set, they were genuinely absent, not just mis-grouped.

Two-part fix: a small explicit `ironsworn → fantasy` hint map (kept out of Rules Constitution so Ironsworn still doesn't gain a Game System Activation footprint), plus a defensive fallback directly in the Oracle drawer that treats Genre Pack as fantasy whenever the active ruleset is Ironsworn — covering profiles that already had the mismatch saved. Verified with a smoke test reproducing your exact steps (switch only the ruleset dropdown, never touch Genre Pack) — both groups now show up after Save.
