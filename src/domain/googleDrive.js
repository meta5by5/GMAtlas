// googleDrive.js — the rules behind connecting Google Drive (WIKI-ROADMAP
// D1, design/adr/google-drive.md). Pure/DOM-free: ui/googleDrive.js does the
// network and Google's scripts, shell.js keeps the device state in
// appConfig.googleDrive through store.updateAppConfig.
//
// Each device talks to Google directly with the `drive.file` scope: tokens
// are short-lived and live only in memory, so nothing here stores one. What
// is kept per device: the setup values (client ID, API key, project number),
// whether this device has connected before, the account last seen, the last
// error, and the job queue (empty until D2's backups; revoking access never
// clears it).

export const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';

const str = (v) => (typeof v === 'string' ? v.trim() : '');

/** The setup values in force: those saved on this device win over the
 *  committed defaults (data/googleDrive.js). `ready` means sign-in can be
 *  offered; `pickerReady` that the Drive file picker can be too. */
export function resolveDriveConfig(defaults = {}, saved = {}) {
  const pick = (k) => str(saved && saved[k]) || str(defaults && defaults[k]);
  const clientId = pick('clientId');
  const apiKey = pick('apiKey');
  const appId = pick('appId');
  const ready = /\.apps\.googleusercontent\.com$/.test(clientId);
  return { clientId, apiKey, appId, ready, pickerReady: ready && !!apiKey };
}

/** Google sign-in only works from a web origin, never a file:// page. */
export function driveOriginSupported(protocol) {
  return protocol === 'https:' || protocol === 'http:';
}

/** What a Drive API response means for the caller:
 *  'ok' | 'revoked' (sign in again) | 'rate' (back off) | 'quota' (Drive
 *  full) | 'notFound' (gone, or not shared with this account) | 'retry'
 *  (server error, back off) | 'error'. `body` is the parsed error JSON. */
export function classifyDriveResponse(status, body) {
  if (status >= 200 && status < 300) return 'ok';
  const err = body && body.error;
  const reasons = (err && Array.isArray(err.errors) ? err.errors : []).map((e) => e && e.reason).filter(Boolean);
  if (status === 401) return 'revoked';
  if (status === 429) return 'rate';
  if (status === 403) {
    if (reasons.some((r) => /rateLimitExceeded|userRateLimitExceeded|quotaExceeded/.test(r) && r !== 'storageQuotaExceeded')) return 'rate';
    if (reasons.includes('storageQuotaExceeded')) return 'quota';
    if (reasons.some((r) => /authError|insufficientPermissions|forbidden/.test(r)) || (err && err.status === 'PERMISSION_DENIED')) return 'revoked';
    return 'error';
  }
  if (status === 404) return 'notFound';
  if (status >= 500) return 'retry';
  return 'error';
}

/** Milliseconds to wait before retry number `attempt` (0-based): what
 *  `Retry-After` says when given (seconds), else exponential with full
 *  jitter, capped at 32 s. `rng` is injectable for tests. */
export function backoffDelay(attempt, { retryAfter = null, rng = Math.random } = {}) {
  const ra = Number(retryAfter);
  if (retryAfter !== null && retryAfter !== '' && Number.isFinite(ra) && ra >= 0) return Math.min(ra * 1000, 120000);
  const ceiling = Math.min(32000, 1000 * 2 ** Math.max(0, attempt));
  return Math.round(rng() * ceiling);
}

/** Whether a failed request of this kind is worth retrying. */
export const isRetryable = (kind) => kind === 'rate' || kind === 'retry';

/** The Drive file id in a Drive link (share, open or direct-download
 *  form), or ''. */
export function driveFileIdFromLink(url) {
  let u;
  try { u = new URL(String(url || '')); } catch { return ''; }
  if (!/(^|\.)drive\.google\.com$/.test(u.hostname) && !/(^|\.)docs\.google\.com$/.test(u.hostname)) return '';
  const m = u.pathname.match(/\/file\/d\/([\w-]+)/);
  return (m && m[1]) || u.searchParams.get('id') || '';
}

/** The `source` an image picked from Drive records:
 *  `{kind: 'drive', fileId, name, size, type, key, dim}`, `key` being the
 *  bytes' content key. Null without a file id. */
export function driveImageSource(file, key, dim) {
  const fileId = str(file && (file.fileId || file.id));
  if (!fileId) return null;
  const out = { kind: 'drive', fileId, name: String((file && file.name) || 'image').slice(0, 200), size: Number(file && (file.size || file.sizeBytes)) || 0, type: String((file && (file.type || file.mimeType)) || '') };
  if (key) out.key = String(key);
  if (Number(dim) > 0) out.dim = Math.round(Number(dim));
  return out;
}

// --- device state (appConfig.googleDrive) -----------------------------------

export function defaultDriveState() {
  return { clientId: '', apiKey: '', appId: '', connectedBefore: false, revoked: false, email: '', name: '', lastError: '', lastErrorAt: '', queue: [], lastBackupAt: '' };
}

function normalizeState(state) {
  const base = defaultDriveState();
  const s = state && typeof state === 'object' ? state : {};
  return { ...base, ...s, queue: Array.isArray(s.queue) ? s.queue.slice() : [] };
}

/** The device state after an event. Pure; never touches the queue except
 *  through D2's own events, so a revoke or disconnect keeps every job.
 *  Events: {type: 'config', clientId?, apiKey?, appId?} |
 *  {type: 'connected', email, name, at} | {type: 'revoked', at} |
 *  {type: 'error', message, at} | {type: 'disconnected'}. */
export function applyDriveEvent(state, event) {
  const s = normalizeState(state);
  const e = event || {};
  switch (e.type) {
    case 'config':
      for (const k of ['clientId', 'apiKey', 'appId']) if (k in e) s[k] = str(e[k]);
      return s;
    case 'connected':
      return { ...s, connectedBefore: true, revoked: false, email: str(e.email) || s.email, name: str(e.name) || s.name, lastError: '', lastErrorAt: '' };
    case 'revoked':
      return { ...s, revoked: true, lastError: 'Google Drive access was removed or has expired. Reconnect to carry on.', lastErrorAt: e.at || '' };
    case 'error':
      return { ...s, lastError: String(e.message || 'Something went wrong').slice(0, 300), lastErrorAt: e.at || '' };
    case 'disconnected':
      return { ...s, connectedBefore: false, revoked: false, email: '', name: '', lastError: '', lastErrorAt: '' };
    default:
      return s;
  }
}

/** Bytes in a short human form (KB, MB, GB, TB). */
export function driveBytes(n) {
  const v = Number(n);
  if (!Number.isFinite(v) || v < 0) return '';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0; let x = v;
  while (x >= 1024 && i < units.length - 1) { x /= 1024; i++; }
  return `${i === 0 ? x : x.toFixed(x < 10 ? 1 : 0)} ${units[i]}`;
}

/** What the status panel shows. `env`: {configReady, originOk, connected,
 *  quota: {limit, usage} | null, awaiting: number of Drive images to fetch}.
 *  `status` is one of 'unsupported' | 'unconfigured' | 'connected' |
 *  'reconnect' (revoked, or connected before and not signed in this
 *  session) | 'disconnected'. */
export function driveStatusView(state, env = {}) {
  const s = normalizeState(state);
  let status;
  if (!env.originOk) status = 'unsupported';
  else if (!env.configReady) status = 'unconfigured';
  else if (env.connected && !s.revoked) status = 'connected';
  else if (s.revoked || s.connectedBefore) status = 'reconnect';
  else status = 'disconnected';
  const q = env.quota || null;
  let quota = '';
  if (q && Number(q.usage) >= 0 && q.usage !== undefined) {
    quota = Number(q.limit) > 0 ? `${driveBytes(q.usage)} of ${driveBytes(q.limit)} used` : `${driveBytes(q.usage)} used (no limit)`;
  }
  return {
    status,
    banner: s.revoked ? 'Google Drive access was removed or has expired. Reconnect to carry on; nothing waiting is lost.' : '',
    account: s.email ? (s.name ? `${s.name} (${s.email})` : s.email) : '',
    quota,
    pendingJobs: s.queue.length + (Number(env.awaiting) || 0),
    lastBackup: s.lastBackupAt || '',
    lastError: s.revoked ? '' : s.lastError,
    lastErrorAt: s.lastErrorAt,
  };
}
