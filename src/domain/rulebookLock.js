// rulebookLock.js — the rulebook tables that ship with GMAtlas, locked to
// the book itself (direct request, 2026-12-25: "include the text and ensure
// it is locked behind the licensing activation framework where users can
// access through activation with their own pdfs"). Pure and DOM-free; async
// only because WebCrypto is (like licensing.js's verifyCertificate).
//
// Each book's tables are encrypted (AES-GCM) under a random content key,
// and that key is wrapped several times over, each time under a key that
// only the book can produce:
//   - `file`: the exact PDF file (a hash of its bytes), so the copy GMAtlas
//     was built from opens it at once, also under file:// with no PDF.js;
//   - `table`: the text of one of the book's own tables, as GMAtlas reads it
//     from any copy of the same edition (a store watermark or re-save
//     changes the file, not the table text).
// Without the book none of those keys can be made, so the shipped files
// (assets/rulebook-tables/, scripts/build-rulebook-locks.mjs) give nothing
// away on the public site. design/adr/rulebook-tables.md.

const enc = new TextEncoder();
const dec = new TextDecoder();
const INFO = enc.encode('gmatlas-rulebook-lock-v1');
const FILE_PREFIX = enc.encode('gmatlas-rulebook-file-v1\u0000');
export const LOCK_VERSION = 1;

function subtle() {
  const s = globalThis.crypto && globalThis.crypto.subtle;
  if (!s) throw new Error('This browser has no WebCrypto');
  return s;
}

export function toBase64(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let bin = '';
  for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(bin);
}

export function fromBase64(text) {
  const bin = atob(String(text || ''));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');

/** Text as a lock sees it: lower case letters and digits only, so spacing,
 *  dashes and line breaks never matter. */
export function normalizeLockText(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
}

/** What a table contributes to its lock: its rows, ranges and text. */
export function tableLockMaterial(table) {
  return normalizeLockText((table && table.rows || []).map((r) => `${r.min}-${r.max}:${r.text}`).join('|'));
}

/** The secret a PDF file gives: a hash of its bytes, kept apart from any
 *  plain hash of the file (which may be stored as an id elsewhere). */
export async function fileLockSecret(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const all = new Uint8Array(FILE_PREFIX.length + u8.length);
  all.set(FILE_PREFIX, 0);
  all.set(u8, FILE_PREFIX.length);
  return new Uint8Array(await subtle().digest('SHA-256', all));
}

/** The secret one table's text gives. */
export async function tableLockSecret(table) {
  return new Uint8Array(await subtle().digest('SHA-256', enc.encode(`gmatlas-rulebook-table-v1|${tableLockMaterial(table)}`)));
}

/** A short tag for a secret, so the right lock is tried first: a hash of
 *  the secret, never the secret. */
async function secretTag(secret) {
  return hex(await subtle().digest('SHA-256', new Uint8Array([...enc.encode('tag|'), ...secret]))).slice(0, 16);
}

async function wrappingKey(secret, salt) {
  const base = await subtle().importKey('raw', secret, 'HKDF', false, ['deriveKey']);
  return subtle().deriveKey({ name: 'HKDF', hash: 'SHA-256', salt, info: INFO }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

const random = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n));

/** Seals a book's tables record (domain/rulebookTables.js
 *  rulebookTablesRecord) under the given secrets: [{kind, secret}]. Used
 *  by the build script; returns the lock to ship. */
export async function sealRulebook(record, secrets, meta = {}) {
  const s = subtle();
  const contentKeyRaw = random(32);
  const contentKey = await s.importKey('raw', contentKeyRaw, 'AES-GCM', false, ['encrypt']);
  const iv = random(12);
  const data = new Uint8Array(await s.encrypt({ name: 'AES-GCM', iv }, contentKey, enc.encode(JSON.stringify(record))));
  const locks = [];
  for (const { kind, secret } of secrets || []) {
    const salt = random(16);
    const wiv = random(12);
    const key = await wrappingKey(secret, salt);
    const wrapped = new Uint8Array(await s.encrypt({ name: 'AES-GCM', iv: wiv }, key, contentKeyRaw));
    locks.push({ kind, tag: await secretTag(secret), salt: toBase64(salt), iv: toBase64(wiv), wrapped: toBase64(wrapped) });
  }
  return { v: LOCK_VERSION, bookId: record.bookId, tableCount: (record.tables || []).length, ...meta, iv: toBase64(iv), data: toBase64(data), locks };
}

/** Opens a shipped lock with whatever the GM's copy of the book gives:
 *  `fileBytes` (the PDF) and/or `tables` (as read from it). Resolves to the
 *  tables record, or null when nothing given opens it. */
export async function openRulebook(lock, { fileBytes = null, tables = [] } = {}) {
  if (!lock || lock.v !== LOCK_VERSION || !Array.isArray(lock.locks)) return null;
  const secrets = [];
  if (fileBytes) secrets.push(await fileLockSecret(fileBytes));
  for (const t of tables || []) if ((t.rows || []).length >= 2) secrets.push(await tableLockSecret(t));
  const s = subtle();
  for (const secret of secrets) {
    const tag = await secretTag(secret);
    for (const l of lock.locks.filter((x) => x.tag === tag)) {
      try {
        const key = await wrappingKey(secret, fromBase64(l.salt));
        const raw = new Uint8Array(await s.decrypt({ name: 'AES-GCM', iv: fromBase64(l.iv) }, key, fromBase64(l.wrapped)));
        const contentKey = await s.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
        const plain = await s.decrypt({ name: 'AES-GCM', iv: fromBase64(lock.iv) }, contentKey, fromBase64(lock.data));
        const record = JSON.parse(dec.decode(plain));
        return { ...record, source: 'licensed', unlockedBy: l.kind, unlockedAt: new Date().toISOString() };
      } catch { /* not this lock */ }
    }
  }
  return null;
}

/** The tables whose text makes good locks: complete ones with enough text
 *  to be unguessable without the book, longest first. */
export function lockTables(tables, count = 12) {
  return (tables || [])
    .filter((t) => t.covers !== false && (t.rows || []).length >= 3 && tableLockMaterial(t).length >= 160)
    .sort((a, b) => tableLockMaterial(b).length - tableLockMaterial(a).length)
    .slice(0, count);
}
