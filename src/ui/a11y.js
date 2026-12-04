// a11y.js — keyboard and screen-reader help (design/GRAPHIC-DESIGN-SPEC.md 4.6,
// G9). Two parts: attributes added after each render, and what the keys do.
// No listeners here: shell.js calls both from its own handlers.

// Anything clickable that isn't a button already.
const CLICKABLE = '[data-graph-node], [data-dungeoncrawl-cell], g[data-entity-peek], [data-hex-select], .drawer-title-toggle, .mention-link';
const typing = (el) => !!el.closest('input, textarea, select, [contenteditable="true"]');

function set(el, name, value) { if (el.getAttribute(name) !== value) el.setAttribute(name, value); }

/** Marks up what a render drew: open and closed sections, chosen chips, and
 *  clickable things that aren't buttons. Only ever adds attributes. */
export function markForKeyboard(root) {
  for (const b of root.querySelectorAll('button:not([aria-haspopup])')) {
    const icon = b.querySelector('svg[data-icon]');
    const way = icon && /^chevron-(down|right)$/.exec(icon.dataset.icon);
    // A section head starts with its arrow. One ending in an arrow is a menu or "next".
    const text = way && b.textContent.trim();
    const first = way && icon === (b.firstElementChild || null) || (way && b.firstElementChild && b.firstElementChild.contains(icon));
    if (way && first && text && (!b.hasAttribute('aria-expanded') || b.dataset.a11yOpen)) { b.dataset.a11yOpen = '1'; set(b, 'aria-expanded', String(way[1] === 'down')); }
    if (b.classList.contains('chip') && !b.hasAttribute('role') && (b.classList.contains('active') || b.dataset.a11yPressed)) { b.dataset.a11yPressed = '1'; set(b, 'aria-pressed', String(b.classList.contains('active'))); }
  }
  for (const el of root.querySelectorAll('.drawer-title-toggle, [data-graph-node]')) { set(el, 'tabindex', '0'); set(el, 'role', 'button'); }
  for (const el of root.querySelectorAll('.mention-link')) if (!el.closest('[contenteditable="true"]')) { set(el, 'tabindex', '0'); set(el, 'role', 'link'); }
}

/** Runs `fn`, then puts focus back if the render it caused replaced `el`. */
function keepFocus(el, fn) {
  const at = [...el.attributes].find((a) => a.name.startsWith('data-') && a.value && !a.name.startsWith('data-a11y'));
  fn();
  if (at && !el.isConnected) {
    const again = [...document.querySelectorAll(`[${at.name}]`)].find((x) => x.getAttribute(at.name) === at.value);
    if (again) again.focus({ preventScroll: true });
  }
}
const press = (el, type = 'click') => keepFocus(el, () => {
  const b = el.getBoundingClientRect();
  el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, detail: type === 'click' ? 1 : 2, clientX: b.x + b.width / 2, clientY: b.y + b.height / 2 }));
});

const HEX_MOVES = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** The keys this module answers. True when it did. `tabs` are shell.js's
 *  closeTab(id) and anchorTab(id). */
export function handleKey(ev, tabs) {
  const t = ev.target;
  if (!t || !t.closest || ev.ctrlKey || ev.metaKey || ev.altKey) return false;
  // A panel's tab: Delete closes it, Shift+Enter anchors it.
  const tab = t.closest('[data-drawer-tab]');
  if (tab && ev.key === 'Delete' && tab.querySelector('[data-drawer-tab-close]')) {
    const next = tab.nextElementSibling || tab.previousElementSibling;
    const id = next && next.dataset.drawerTab;
    tabs.closeTab(tab.dataset.drawerTab);
    const again = [...document.querySelectorAll('[data-drawer-tab]')].find((x) => x.dataset.drawerTab === id);
    // The strip hides with one panel left, so focus goes to that panel.
    const to = again && again.getClientRects().length ? again : document.querySelector('[data-drawer-body]');
    if (to) { if (to !== again) to.tabIndex = -1; to.focus(); }
    return true;
  }
  if (tab && ev.key === 'Enter' && ev.shiftKey && tab.querySelector('[data-drawer-tab-anchor]')) { tabs.anchorTab(tab.dataset.drawerTab); return true; }
  if (typing(t)) return false;
  const hex = t.matches('[data-hex-select]') && t;
  if (hex && HEX_MOVES[ev.key]) {
    const [map, q, r] = hex.dataset.hexSelect.split('::');
    const [dq, dr] = HEX_MOVES[ev.key];
    const to = [...document.querySelectorAll('[data-hex-select]')].find((x) => x.dataset.hexSelect === `${map}::${Number(q) + dq}::${Number(r) + dr}` && x.parentElement === hex.parentElement);
    if (to) { hex.tabIndex = -1; to.tabIndex = 0; to.focus({ preventScroll: true }); }
    return true;
  }
  if ((ev.key === 'Enter' || ev.key === ' ') && t.matches(CLICKABLE)) { press(t, ev.shiftKey && !hex ? 'dblclick' : 'click'); return true; }
  return false;
}
