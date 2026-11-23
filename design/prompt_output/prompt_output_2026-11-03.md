# Prompts and responses, 2026-11-03

## Session 92188c6c-2ee6-4d61-9bed-70530c15c573

### 1. Prompt (22:23)

reduce the font size by one step for the turn step description on campaign tab

#### Response

The turn step description on the Campaign tab is now one size smaller: 0.8rem, down from the drawer's usual 0.88rem ([cockpit.css](styles/cockpit.css)). It's a CSS-only change, so I didn't rebuild or run the tests, and I haven't seen it in a browser. Refresh the page to see it, and it's not committed.

- **Where it applies:** the Colony, Starship and Warband tabs all use the new size, including when the Campaign panel is pinned to a Storyboard position.
- **Where it doesn't:** the Navigator's copy of the same step text keeps its current size, since you only mentioned the Campaign tab.

The app has no fixed type scale, so "one step" was my call. If 0.8rem looks too small, 0.85rem is the next size up and also common in the app.

### 2. Prompt (22:26)

also indent the description by 10% and put a curved corner box around it. do the same for both the Planetfall and the Five Parsecs turn step descriptions on different tabs of the Campaign panel.

#### Response

The turn step description is now indented 10% from the left and sits in a thin, rounded-corner box, using the same border colour and corner radius as the statblock boxes ([cockpit.css](styles/cockpit.css)). This is another CSS-only change, so refresh the page to see it. I haven't seen it in a browser, and it's not committed.

All three Campaign tabs share this one style, so they match:

| Tab | Game system |
|---|---|
| Colony | Planetfall |
| Starship | Five Parsecs |
| Warband | Five Leagues |

The 10% is measured against the row that also holds the **▶ Start** button, so the box starts 10% in and runs up to the button. The Navigator's copy of the step text stays as it was.

### 3. Prompt (22:31)

reduce the indent from 10% to 3%

#### Response

The indent is now 3% on all three Campaign tabs ([cockpit.css](styles/cockpit.css)). Refresh the page to see it. It's not committed.

### 4. Prompt (22:33)

reduce the indent to 1%. Then also apply it to everywhere the Turn Step description is used.

#### Response

The indent is now 1%, and the Navigator's turn step description now matches the three Campaign tabs ([cockpit.css](styles/cockpit.css)). Those four are the only places the description is displayed. Refresh the page to see it. It's not committed, and I haven't checked it in a browser.

I took "apply it" to mean the whole treatment, so the Navigator's copy also picks up the smaller 0.8rem text and the rounded box, not just the indent. If you only wanted the indent and box there, the font size is easy to split back out.

The other two uses of the text are not styled descriptions, so I left them alone: the entry **▶ Start** writes to the Journal, and the edit box where you change the step text.

### 5. Prompt (22:37)

For Helpful Oracles and any other Oracle link on the Navigator panel, go to the oracle and copy any selections back to the Scene Summary on the Navigator panel. Keep adding any oracles selected until a different tab than Oracle or Navigator is selected. That is to maintain the approach that moving from the Navigator panel to the Oracle panel intends to capture all oracle output on the Navigator panel. Navigating off either panels indicates interest in the oracle selection activity has changed.

#### Response

Capture now works the way you described. A Helpful Oracles chip or the step's 🔮 opens Oracle, and every roll is added to Scene Summary until you select a tab other than Oracle or the Navigator. `npm test` passes (783), and I ran the built bundle headlessly at desktop and tablet widths with no console errors. Nothing is committed.

**What was wrong**
- **Tab strip:** clicking another open tab didn't end capture, so it was still on when you came back to Oracle. This is the main bug.
- **Close all:** the **✕** that closes all tabs didn't end capture either.
- **Phone and tablet:** going to the Navigator's own tab should have kept capture on, but could end it depending on how you got there.
- **Whole-group rolls:** the 🎲🎲 button ignored capture and also wrote to the Journal.

**How it behaves now**

| Action | Result |
|---|---|
| Click a Helpful Oracles chip or the step's 🔮 | Oracle opens, filtered, with the capture banner showing |
| Roll any number of tables or whole groups | Each one is added to Scene Summary, with nothing in the Journal |
| Go to the Navigator and back to Oracle | Capture stays on (tested on the tablet layout, where the Navigator has its own tab) |
| Select any other tab, then return to Oracle | Capture is off and the banner is gone |
| Close Oracle, or use **Close all** | Capture is off |

- **Oracle links:** those two are the only oracle links on the Navigator panel. The 🔮 icons elsewhere, like the Entity Editor, don't start capture.
- **Anchored Oracle:** capture also applies if you anchor the Oracle panel over the Storyboard, but I didn't test that case.
- **Banner text:** it now says "until you select a tab other than Oracle or the Navigator" ([drawers/index.js](src/ui/drawers/index.js), [shell.js](src/ui/shell.js)).

**Decision for you**

Should rolls made after you leave capture still copy to Scene Summary? Right now they do, because your earlier request copies all oracle results there while the Navigator is on the Storyboard, so ending capture only adds the Journal entry back.

You said navigating away means your interest has changed, which may mean those rolls should go to the Journal only. If so, I'd remove the copy for Oracle drawer rolls outside capture, and field rolls and Story Options could keep copying or stop too. I've left it as is until you choose.

### 6. Prompt (22:44)

When first clicking an oracle link on Navigator, go to Oracle and copy all results back to Scene Summary while on Oracle. When leaving Oracle to any other tab or panel other than Navigator, stop copying further Oracle results to Scene Summary and just continue to copy to Journal per the default approach.

#### Response

Oracle rolls now go to Scene Summary only during a capture you start from a Navigator link. Once you leave, they go to the Journal only. `npm test` passes (783), and I ran the built bundle headlessly at desktop and tablet widths with no console errors. Nothing is committed.

| Situation | Oracle roll goes to |
|---|---|
| You clicked a Helpful Oracles chip or the step's 🔮, and you're on Oracle | Scene Summary |
| You went to the Navigator and back to Oracle | Scene Summary, still capturing |
| You selected any other tab or panel, then came back to Oracle | Journal only |
| You opened Oracle directly, with no Navigator link | Journal only |

In the test, the roll made after leaving Oracle added a Journal entry and left Scene Summary unchanged.

**What now ends capture**
- Selecting another tab.
- Opening the Advisor panel.
- Anchoring another panel.
- Jumping to a panel from the navigation.
- Closing Oracle, or **Close all**.

Anchoring the Oracle panel itself keeps capture on. I also updated the banner to say "tab or panel" ([shell.js](src/ui/shell.js)).

Clicking or typing inside the Composer doesn't end capture. It's on screen beside Oracle on desktop, and I treated working in it as not leaving. If you want a click in the Composer to count as leaving, tell me and I'll add it.

**Questions for you**
1. **Should capture rolls also go to the Journal?** You wrote "continue to copy to Journal", which could mean the Journal gets every roll. For now, capture rolls go to Scene Summary only, as your earlier request described. Adding the Journal is a small change, and it would also keep those results if the page reloads, since Scene Summary isn't saved.
2. **Should rolls made outside the Oracle panel still copy to Scene Summary?** I took this request as being about the Oracle panel, so these still copy while the Navigator is on the Storyboard:
   - NPC, WHERE and Location field rolls
   - Story Options
   - Advisor results you accept

   Dropping those copies would leave a Navigator link as the only way oracle results reach Scene Summary, apart from the Generators, which add theirs regardless. I'd keep them, since they're part of your earlier "all oracles" request.

The Co-Pilot's suggested-oracle button and the Faction Activity dice use the same roll code as the Oracle panel, so they now go to the Journal only as well. That's a change from your earlier "all oracles" request, and I can restore it if you want those copied too.

### 7. Prompt (22:46)

remove the indent on the turn step description box so that it matches up with other boxes on the same panel.

#### Response

I removed the indent, so the turn step description box now starts at the panel's left edge ([cockpit.css](styles/cockpit.css)). This applies on the three Campaign tabs and the Navigator, since they share one style. Refresh the page to see it. I haven't checked the alignment in a browser, and it's not committed.
