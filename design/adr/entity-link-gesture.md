# Deliberate entity linking on the Entities list

**Status:** Accepted (v0.112.0).

## Context

Every row in the Entities list (formerly Cast) was `draggable` and a touch
drag source. On a phone, a finger that started a scroll on a row became a
drag after 10 px and blocked the scroll, so scrolling the list made accidental
links. With a mouse, a little jitter in a click could start a drag too.

## Decision

Scrolling and opening come first; linking takes a deliberate activation.

- A row is a plain button: a **click** opens the record, a **touch** scrolls.
  It has no `draggable` and no `data-drag-entity`.
- **Double-click** (mouse) or **long-press**, 450 ms with less than 10 px of
  movement (touch), **arms** the row. It's highlighted, gains `draggable` and
  `data-drag-entity`, and a banner names it with a Cancel button.
- Dragging the armed row works as before: onto another row to link, onto the
  Journal or a field to mention, onto a tab or the header on touch. A
  long-press goes straight into the drag without lifting the finger.
- Arming is one-shot. The drag ending (dropped or not), Cancel, a second
  double-click or opening any record disarms it. The state
  (`entityLinkArmedId` in `shell.js`) is ephemeral, never saved.
- A single click is held back 300 ms so a double-click can arm instead; a
  keyboard press opens at once. The click a long-press leaves behind is
  swallowed, and the browser's long-press menu is suppressed on rows.
- Arming patches the row in the DOM rather than re-rendering, so the node
  under the finger survives and its touch events keep arriving.

## Consequences

- Opening a record by mouse waits 300 ms.
- Only the Entities list changed. Other entity drag sources (Party roster,
  WHO thumbnails, map tokens) still drag directly.
- `contextmenu` and `dragend` get their own delegated listeners on the shell
  root (rule 4).
