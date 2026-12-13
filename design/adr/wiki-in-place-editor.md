# Editing a wiki page in the wiki

**Status:** Accepted, 2026-12-11

## Context

The portal wiki (`#/wiki/<id>`, `ui/portal/wiki.js`) showed a page's Read
view, and its ✎ Edit went back to the campaign and opened the Entity
Editor. The owner asked for the form to show inside the wiki, updating the
record exactly as the Entity Editor does, and for the GM to stay in the
wiki until they choose to go back.

The Entity Editor's form (`drawers/index.js` `inspector`, plus an Encounter
record's Encounter form) is driven by hundreds of branches in `shell.js`'s
delegated handlers. Those handlers find related fields through the shell's
`root` (`root.querySelector`, `querySelectorAll`, `contains`, and nothing
else), and they act on the open entity (`entities.activeId`). A second copy
of that logic for the portal would drift.

## Decision

- Edit sets the open entity to the page's entity and shows
  `renderWikiEditor(id)`: the `entity-detail` panel's own HTML, drawn from the
  shell's UI state, inside `[data-wiki-editor]` on the page.
- The portal root's listeners hand events from inside the editor (click,
  dblclick, change, input, focusout, mousedown) to
  `dispatchWikiEditorEvent(ev)`, which runs the shell's own handler for
  that type. Keydown already reaches the shell's document listener. Rule 4
  holds: each root still has one listener per event type.
- While one of those handlers runs, `root` is a stand-in that looks in the
  wiki's editor first, then in the editor's popup layer (toast, @-mention
  suggestions, the inline prompt, kept outside the part of the page that
  redraws), then in the campaign root. `render()` always switches back to
  the campaign root before it draws.
- After every campaign redraw, and after a handler from the editor redraws
  only the panel (`renderDrawerBody`), `onShellRender` listeners run. The
  wiki uses this to redraw just the form.
- Inside the editor, Read, Wiki page and Done return to the page. An
  entity's link or peek opens its wiki page. Deleting the entity goes to
  the wiki's index. A page made from a red link opens in the editor.

## Consequences

- Every edit made in the wiki is the Entity Editor's own code path:
  validation, rename-everywhere and store rollback are all the same.
- A handler that opens another campaign panel (an oracle link, a jump to a
  character sheet) changes the hidden campaign view, not the wiki. Dice
  rolls show their result in the campaign, not over the wiki.
- New shell code that reaches outside `root` (for example
  `document.querySelector`) won't see the wiki's editor. Go through `root`.
