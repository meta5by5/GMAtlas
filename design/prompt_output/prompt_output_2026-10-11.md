# Prompts and responses, 2026-10-11

## Session 0771fa83-d8c7-4b77-b425-2c589a4e7649

### 1. Prompt (20:47)

weapon selection in combat tracker does not select an item from the list.

#### Response

All clean — 714 tests pass, build succeeds, no stray files.

**Root cause**: it wasn't a dropdown-wiring bug. The active-weapon mechanism (and `getFiveLeaguesStat`, which every Combat Tracker roll reads Combat Skill/Armor/Toughness through) only ever looked at a Player Character's sheet. A Bestiary enemy has no Weapons table at all, so its dropdown genuinely had nothing but "— Unarmed —" to select — and underneath that, Combat Skill/Armor/Toughness were silently reading as 0 and Damage was hardcoded to Unarmed (-1/-1) for every enemy in the tracker, which is the primary thing a GM actually adds to it.

**Fix**: `getFiveLeaguesStat` and a new `getFiveLeaguesAttackProfile` now fall back to the Bestiary `fiveleagues-lifeform` group's own Combat/Tough/Armor/Damage/Ranged fields when there's no character sheet. The dead weapon `<select>` is now hidden for enemies (no Weapons table), and a new ephemeral "Attacking at range this exchange" toggle appears for enemies whose Ranged field indicates some ranged-armed models. Also extended Counter Attack/Parry auto-detection to read a Bestiary enemy's own Traits field. Added 3 domain tests and verified end-to-end via a real-bundle smoke test (now cleaned up), then shipped as changelog v0.42.1.

### 2. Prompt (21:09)

The hexcrawl does not display on mobile devices at all. There is the title 'Hexcrawl' and a close 'x' and that is it.

#### Response

Summary of both investigations:

**Weapon selection (confirmed root cause, fixed, v0.42.2):** Clicking the `<select>` to open it bubbled up to the row's own Attacker/Defender-picking click handler, which synchronously tore down and rebuilt the row's DOM — detaching the original select before you ever picked an option. Your choice fired a `change` event on a node no longer in the live tree, so it never reached anything. Fixed with a guard that lets clicks on the select pass through untouched. Verified with a smoke test that reproduces the real click-then-pick sequence.

**Hexcrawl blank on mobile (v0.42.3, defensive fix, not confirmed root cause):** I verified via headless testing that the render logic itself always produces real content (head row, "+ New Map" button, viewport/palette) and never throws — and ruled out stale caching (the service worker is already network-first). Since no browser is available in this environment to actually reproduce mobile CSS layout behavior, I couldn't pin down the exact mechanism, but I identified and fixed the one spot that could make *all* content (even the always-first head row) vanish instead of just render imperfectly: a CSS rule sets `overflow: hidden` on the drawer panel to let the hex grid fill available space, which would clip everything to invisible if that flex height ever computes to zero on some mobile viewport. Changed it to `overflow: auto` so the worst case becomes "scroll to see it," never "it's gone."

I'd treat this one as "hopefully fixed" rather than "confirmed fixed" — if it's still blank after this update, the next useful piece of info would be the specific phone/browser and whether it's portrait or landscape.

### 3. Prompt (23:38)

see photo tests\Screenshot_20261011_233537_Firefox.jpg

#### Response

All clean, 714 tests pass, build succeeds.

Since your screenshot confirmed the blank panel persisted even with the first softening fix, I removed the risky mechanism outright rather than patch it a third time blind — Hexcrawl now uses the same plain, width-based box every browser was already falling back to safely when `:has()` wasn't supported. It no longer depends on a fixed-position ancestor's flex-height computation at all, which is what I believe was collapsing to zero on your device. The tradeoff is the hex grid won't stretch to the exact bottom edge of a tall window anymore, but it should now actually be visible. Rebuild and reload on your device when you get a chance and let me know if it shows up.
