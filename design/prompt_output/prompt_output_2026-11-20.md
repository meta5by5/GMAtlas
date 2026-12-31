# Prompts and responses, 2026-11-20

## Session 43364e2d-f97c-4906-8f76-fb5b33358c67

### 1. Prompt (20:34)

create a design plan to build a robust ad easy to use ttrpg faction system in GMAtlas with the best and most supported features, techniques, workflows and desireable UI features ever published on the internet that uses the architecture in GMAtlas to build relationships and form creative and dynamic conflicts that engage and challenge the player while minimizing the user interaction with the system. Preface the document with the list of additional questions and design choice suggestions that need input or tailoring.

#### Response

Written for: you as the designer, and whoever builds it later.

The faction plan is in [FACTION-ROADMAP.md](design/FACTION-ROADMAP.md). It opens with 17 questions and design choices, each with a recommended answer. It's committed on `main` and merged into `server`, not pushed. I didn't deploy, since nothing in the app changed.

**The idea:** most of the expensive machinery already exists in GMAtlas: progress clocks, turns you review before they take effect, tracking where factions are, Conflict entities, and relationships. The plan adds three things on top rather than rewriting:
- **A shared faction model** that works for any game system: tier, party standing from −3 to +3, one agenda clock, Heat, an impulse, and grudges. The existing SWN engine becomes an optional deeper ruleset, with Narrative as the default and Five Leagues as a third option.
- **A Ledger behind every standing.** Each relationship score is made of reasons that fade over time, so hovering shows why ("+2 sheltered our envoy"). Helping one faction automatically costs you with its enemies, as in Blades in the Dark.
- **Tension that turns into Conflicts.** Rival factions sharing territory build tension until the system proposes a Conflict, with sides, stakes and a job each side offers the party.

**Keeping your input low:**
- New factions come from a one-tap generator, and every field is optional.
- During play, you record what the party did with one tap on a faction chip (helped, hurt, struck a deal, betrayed). It doesn't try to read meaning from your journal text.
- The off-screen faction turn runs every few scenes and at session start, as a short digest: Accept all, or ✕ or reroll a single item.

**What makes it challenging:** factions that dislike the party and are watching it can strike back, and they name what the party did. A Calm, Steady or Dire setting controls how hard it pushes.

**The questions that change the plan most:**
- **0.4:** should faction moves that don't touch the party apply without review, or should everything wait for you?
- **0.8 and 0.9:** is −3 to +3 the right scale for standing, both with the party and between factions?
- **0.13:** you just made the Advisor admin-only, so I put faction news in the Navigator, the Factions panel, the Timeline and chips on the factions present in a scene instead. Is that right?
- **0.2:** which game systems need their own faction rules first?

The work is split into phases F0–F8. F1, the faction model and Ledger, can start once section 0 is answered.

**Encoding problem on `server`:** its copy of CLAUDE.md has about 50 garbled characters (dashes showing as "â€”"). They were there before this change, so I left them alone. I can fix them in a separate commit if you want.
