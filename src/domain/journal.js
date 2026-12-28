// journal.js — sessions, in-world dates and quick events for the Journal
// (design/WIKI-ROADMAP.md W4). Pure, like every domain module: each mutator
// takes a campaign and returns a new one.
//
// A journal entry (`campaign.journal[]`) may carry, all optional:
//  - `sessionMarker: true` — this entry starts a numbered session;
//  - `sessionNumber` — the session it belongs to;
//  - `inWorldDate` — free text, such as "Day 12" or "105-1105";
//  - `attendees[]` — Party member ids (on a session's marker).
// An entry with no `sessionNumber` belongs to the session whose marker comes
// before it in the journal. That is worked out when read, never stored, so
// every writer (scenes, oracle rolls, trade, factions) gets it for free.

import { listPartyMembers } from './party.js';
import { linkedFrom, mentionIndex } from './wiki.js';
import { addNote } from './session.js';

function clone(c) { try { return structuredClone(c); } catch { return JSON.parse(JSON.stringify(c)); } }
const newId = () => 'j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// --- In-world dates -------------------------------------------------------------

// Words that name a part of a date, biggest first. "Turn" and "Session" count
// as days: they move forward one at a time.
const DATE_PARTS = [
  ['year', /\b(?:year|yr)\.?\s*(\d{1,6})\b/i],
  ['month', /\bmonth\s*(\d{1,2})\b/i],
  ['week', /\bweek\s*(\d{1,3})\b/i],
  ['day', /\b(?:day|turn)\s*(\d{1,5})\b/i],
];

/** A sort key for an in-world date, or null when the text can't be read as
 *  one. Understood: "3021-04-05" (year-month-day), Traveller's "105-1105"
 *  (day-year), and labelled numbers such as "Year 3, Day 40", "Week 2" or
 *  "Day 12". The key sorts as text: earlier dates come first. */
export function inWorldDateKey(text) {
  const s = String(text || '').trim();
  if (!s) return null;
  const pad = (n, w) => String(Number(n)).padStart(w, '0');
  const key = (y, m, w, d) => `${pad(y, 6)}-${pad(m, 2)}-${pad(w, 3)}-${pad(d, 5)}`;
  let m = s.match(/^(\d{1,6})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (m) return key(m[1], m[2], 0, m[3]);
  m = s.match(/^(\d{3})-(\d{4})$/);
  if (m) return key(m[2], 0, 0, m[1]);
  const parts = {};
  for (const [name, re] of DATE_PARTS) { const hit = s.match(re); if (hit) parts[name] = hit[1]; }
  if (!Object.keys(parts).length) return null;
  return key(parts.year || 0, parts.month || 0, parts.week || 0, parts.day || 0);
}

// --- Sessions ---------------------------------------------------------------------

/** Each entry's session number, by entry id (0 = before the first session).
 *  An entry's own `sessionNumber` wins; otherwise it takes the number of the
 *  marker before it. */
export function journalSessionNumbers(campaign) {
  const out = new Map();
  let current = 0;
  for (const j of (campaign && campaign.journal) || []) {
    if (j.sessionMarker && Number(j.sessionNumber) > 0) current = Number(j.sessionNumber);
    out.set(j.id, Number(j.sessionNumber) > 0 ? Number(j.sessionNumber) : current);
  }
  return out;
}

/** The number of the latest session started, or 0. */
export function currentSessionNumber(campaign) {
  let n = 0;
  for (const j of (campaign && campaign.journal) || []) if (j.sessionMarker && Number(j.sessionNumber) > n) n = Number(j.sessionNumber);
  return n;
}

/** Every session, in order: `{number, marker, entries}`. `marker` is the
 *  entry that started it (null for session 0, the entries before the first
 *  session). Sessions with no entries are left out. */
export function journalSessions(campaign) {
  const numbers = journalSessionNumbers(campaign);
  const byNumber = new Map();
  for (const j of (campaign && campaign.journal) || []) {
    const n = numbers.get(j.id) || 0;
    if (!byNumber.has(n)) byNumber.set(n, { number: n, marker: null, entries: [] });
    const s = byNumber.get(n);
    if (j.sessionMarker && !s.marker) s.marker = j;
    s.entries.push(j);
  }
  return [...byNumber.values()].sort((a, b) => a.number - b.number);
}

/** Starts the next numbered session: adds a 'Session' marker entry. Entries
 *  added after it take its number. `inWorldDate` and `attendees` (Party
 *  member ids) are optional. Returns {campaign, id, number}. */
export function startSession(campaign, { inWorldDate = '', attendees = [], text = '' } = {}) {
  const next = clone(campaign);
  next.journal = next.journal || [];
  const number = currentSessionNumber(campaign) + 1;
  const id = newId();
  const date = String(inWorldDate || '').trim();
  next.journal.push({
    id,
    createdAt: new Date().toISOString(),
    source: 'Session',
    text: String(text || '').trim() || `Session ${number} begins.`,
    isHtml: false,
    sessionMarker: true,
    sessionNumber: number,
    ...(date ? { inWorldDate: date } : {}),
    attendees: [...new Set((attendees || []).filter(Boolean))],
  });
  return { campaign: next, id, number };
}

/** Changes an entry's session number, in-world date or attendees. A blank
 *  date or a session number of 0 or less removes that field (the entry then
 *  takes the session before it again). A session marker keeps a number. */
export function setJournalEntryMeta(campaign, id, patch = {}) {
  const next = clone(campaign);
  const j = (next.journal || []).find((x) => x.id === id);
  if (!j) return campaign;
  if ('inWorldDate' in patch) {
    const date = String(patch.inWorldDate || '').trim();
    if (date) j.inWorldDate = date; else delete j.inWorldDate;
  }
  if ('sessionNumber' in patch) {
    const n = Math.floor(Number(patch.sessionNumber));
    if (n > 0) j.sessionNumber = n;
    else if (!j.sessionMarker) delete j.sessionNumber;
  }
  if ('attendees' in patch) j.attendees = [...new Set((patch.attendees || []).filter(Boolean))];
  return next;
}

/** Adds or removes one Party member from a session marker's attendees. */
export function toggleSessionAttendee(campaign, id, memberId) {
  const j = ((campaign && campaign.journal) || []).find((x) => x.id === id);
  if (!j || !memberId) return campaign;
  const list = Array.isArray(j.attendees) ? j.attendees : [];
  return setJournalEntryMeta(campaign, id, { attendees: list.includes(memberId) ? list.filter((m) => m !== memberId) : [...list, memberId] });
}

// --- Quick events -----------------------------------------------------------------

/** A one-line event: a journal entry with source 'Event'. @mentions link
 *  like any note. An optional in-world date goes on the entry. Blank text
 *  changes nothing. */
export function addEvent(campaign, text, { inWorldDate = '' } = {}) {
  const line = String(text || '').replace(/\s+/g, ' ').trim();
  if (!line) return campaign;
  const next = addNote(campaign, line, 'Event');
  const date = String(inWorldDate || '').trim();
  if (!date) return next;
  const added = next.journal[next.journal.length - 1];
  return setJournalEntryMeta(next, added.id, { inWorldDate: date });
}

// --- Reading -----------------------------------------------------------------------

/** The sessions an entity appears in: mentioned in an entry of that session,
 *  or (a Party member) listed as attending it. Each: `{number, inWorldDate,
 *  attended, entries}`, where `entries` are the journal entries that mention
 *  the entity. Session 0 (before the first session) is included only when it
 *  has a mention. Sorted by session. */
export function entitySessions(campaign, entityId, index) {
  const numbers = journalSessionNumbers(campaign);
  const journal = (campaign && campaign.journal) || [];
  const byId = new Map(journal.map((j) => [j.id, j]));
  const out = new Map();
  const get = (n) => {
    if (!out.has(n)) {
      const marker = journal.find((j) => j.sessionMarker && Number(j.sessionNumber) === n);
      out.set(n, { number: n, inWorldDate: (marker && marker.inWorldDate) || '', attended: false, entries: [] });
    }
    return out.get(n);
  };
  for (const src of linkedFrom(campaign, entityId, index || mentionIndex(campaign))) {
    if (src.kind !== 'journal' || !byId.has(src.id)) continue;
    get(numbers.get(src.id) || 0).entries.push(byId.get(src.id));
  }
  for (const j of journal) {
    if (j.sessionMarker && Array.isArray(j.attendees) && j.attendees.includes(entityId)) get(Number(j.sessionNumber)).attended = true;
  }
  return [...out.values()].sort((a, b) => a.number - b.number);
}

/** The journal in in-world order: entries with an in-world date that can be
 *  read (see inWorldDateKey) sorted by it, ties kept in journal order; then
 *  the dated entries that can't be read, in journal order. Entries with no
 *  date are left out. Each: `{entry, session, dateKey}`. */
export function inWorldTimeline(campaign) {
  const numbers = journalSessionNumbers(campaign);
  const rows = ((campaign && campaign.journal) || [])
    .map((entry, i) => ({ entry, i, session: numbers.get(entry.id) || 0, dateKey: inWorldDateKey(entry.inWorldDate) }))
    .filter((r) => String(r.entry.inWorldDate || '').trim());
  const read = rows.filter((r) => r.dateKey).sort((a, b) => a.dateKey.localeCompare(b.dateKey) || a.i - b.i);
  const unread = rows.filter((r) => !r.dateKey);
  return [...read, ...unread].map(({ entry, session, dateKey }) => ({ entry, session, dateKey }));
}

/** The Party members a session can list as attending. */
export function sessionAttendeeChoices(campaign) {
  return listPartyMembers(campaign);
}
