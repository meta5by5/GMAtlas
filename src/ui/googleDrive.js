// googleDrive.js (ui) — the browser-only edge of Google Drive
// (design/adr/google-drive.md). Loads Google's own scripts on first use
// (Identity Services for sign-in, the Picker for choosing files), keeps the
// access token in memory only, and makes Drive API calls straight from this
// device with backoff and at most three at a time. The rules (what a
// response means, how long to wait, the device state) are in
// domain/googleDrive.js.

import { DRIVE_SCOPE, classifyDriveResponse, backoffDelay, isRetryable } from '../domain/googleDrive.js';

const GIS_SRC = 'https://accounts.google.com/gsi/client';
const GAPI_SRC = 'https://apis.google.com/js/api.js';
const API = 'https://www.googleapis.com/drive/v3';

let token = null; // { accessToken, expiresAt }
const scripts = new Map();

function loadScript(src) {
  if (scripts.has(src)) return scripts.get(src);
  const p = new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = src; el.async = true; el.defer = true;
    el.onload = () => resolve();
    el.onerror = () => { scripts.delete(src); reject(new Error('Couldn’t reach Google. Check the connection and try again.')); };
    document.head.appendChild(el);
  });
  scripts.set(src, p);
  return p;
}

class DriveError extends Error {
  constructor(kind, message, status) { super(message); this.kind = kind; this.status = status; }
}

export { DriveError };

/** The access token, when this session holds one that hasn't expired. */
export function driveToken() {
  if (token && token.expiresAt - 60000 > Date.now()) return token.accessToken;
  return null;
}
export const driveConnected = () => !!driveToken();
export function forgetDriveToken() { token = null; }

/** Signs in (Google's consent popup the first time, a quick confirmation
 *  after). Must start from a click so the popup isn't blocked. `hint` is
 *  the account last used, to skip the account chooser. */
export async function connectDrive(config, { hint = '' } = {}) {
  await loadScript(GIS_SRC);
  const oauth = window.google && window.google.accounts && window.google.accounts.oauth2;
  if (!oauth) throw new DriveError('error', 'Google sign-in didn’t load.');
  return new Promise((resolve, reject) => {
    const client = oauth.initTokenClient({
      client_id: config.clientId,
      scope: DRIVE_SCOPE,
      ...(hint ? { login_hint: hint } : {}),
      callback: (resp) => {
        if (!resp || resp.error) return reject(new DriveError('denied', resp && resp.error_description ? resp.error_description : 'Google Drive access wasn’t granted.'));
        if (oauth.hasGrantedAllScopes && !oauth.hasGrantedAllScopes(resp, DRIVE_SCOPE)) return reject(new DriveError('denied', 'Google Drive access wasn’t granted.'));
        token = { accessToken: resp.access_token, expiresAt: Date.now() + (Number(resp.expires_in) || 3600) * 1000 };
        resolve(token.accessToken);
      },
      error_callback: (err) => reject(new DriveError('denied', err && err.type === 'popup_closed' ? 'The Google window was closed.' : 'Google sign-in couldn’t open (is a popup blocker on?).')),
    });
    client.requestAccessToken({ prompt: hint ? '' : 'consent' });
  });
}

/** Loads Google's sign-in script ahead of the first click, so the consent
 *  popup opens straight from that click instead of after a download. */
export function preloadDrive() {
  if (typeof document === 'undefined') return;
  loadScript(GIS_SRC).catch(() => {});
}

/** Revokes this app's Drive access for the account and forgets the token. */
export async function disconnectDrive() {
  const t = token && token.accessToken;
  token = null;
  if (!t) return;
  try {
    await loadScript(GIS_SRC);
    await new Promise((resolve) => window.google.accounts.oauth2.revoke(t, () => resolve()));
  } catch { /* the token expires on its own within the hour */ }
}

// At most three requests in flight (WIKI-ROADMAP 5.2).
let active = 0;
const waiting = [];
async function slot(fn) {
  if (active >= 3) await new Promise((r) => waiting.push(r));
  active++;
  try { return await fn(); } finally { active--; const next = waiting.shift(); if (next) next(); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** One Drive API call with the session token, retried with backoff on rate
 *  limits and server errors. Throws a DriveError whose `kind` comes from
 *  classifyDriveResponse ('revoked' means sign in again). */
export function driveFetch(url, { as = 'json', tries = 5 } = {}) {
  return slot(async () => {
    for (let attempt = 0; ; attempt++) {
      const t = driveToken();
      if (!t) throw new DriveError('revoked', 'Not signed in to Google Drive.');
      let res;
      try { res = await fetch(url, { headers: { Authorization: `Bearer ${t}` } }); }
      catch { if (attempt + 1 < tries) { await sleep(backoffDelay(attempt)); continue; } throw new DriveError('retry', 'Couldn’t reach Google Drive.'); }
      if (res.ok) return as === 'blob' ? res.blob() : res.json();
      let body = null;
      try { body = await res.json(); } catch { /* not JSON */ }
      const kind = classifyDriveResponse(res.status, body);
      if (kind === 'revoked') token = null;
      if (isRetryable(kind) && attempt + 1 < tries) { await sleep(backoffDelay(attempt, { retryAfter: res.headers.get('Retry-After') })); continue; }
      const msg = (body && body.error && body.error.message) || `Google Drive said ${res.status}`;
      throw new DriveError(kind, kind === 'notFound' ? 'That Drive file isn’t there, or this Google account can’t open it.' : msg, res.status);
    }
  });
}

/** The account and its storage quota (`about.get`). */
export function driveAbout() {
  return driveFetch(`${API}/about?fields=${encodeURIComponent('user(displayName,emailAddress),storageQuota(limit,usage)')}`);
}

/** A file's details. */
export function driveFileInfo(fileId) {
  return driveFetch(`${API}/files/${encodeURIComponent(fileId)}?fields=id,name,mimeType,size&supportsAllDrives=true`);
}

/** A file's bytes, as a Blob carrying its type. Images only, 20 MB at most. */
export async function driveDownloadImage(fileId) {
  const info = await driveFileInfo(fileId);
  if (!/^image\//.test(info.mimeType || '')) throw new DriveError('error', `“${info.name}” isn’t an image.`);
  if (Number(info.size) > 20 * 1024 * 1024) throw new DriveError('error', `“${info.name}” is over 20 MB.`);
  const blob = await driveFetch(`${API}/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`, { as: 'blob' });
  const typed = blob.type && blob.type !== 'application/octet-stream' ? blob : new Blob([blob], { type: info.mimeType });
  return { blob: typed, info: { id: info.id || fileId, name: info.name || 'image', mimeType: info.mimeType, size: Number(info.size) || typed.size } };
}

/** Google's file picker, showing images. Choosing a file is what grants
 *  GMAtlas (scope drive.file) access to it, for this account on every
 *  device. Resolves to [{id, name, mimeType, sizeBytes}] ([] if cancelled). */
export async function pickDriveImages(config, { multiple = true } = {}) {
  const t = driveToken();
  if (!t) throw new DriveError('revoked', 'Not signed in to Google Drive.');
  await loadScript(GAPI_SRC);
  await new Promise((resolve, reject) => window.gapi.load('picker', { callback: resolve, onerror: () => reject(new DriveError('error', 'The Drive picker didn’t load.')) }));
  const P = window.google.picker;
  return new Promise((resolve) => {
    const view = new P.DocsView(P.ViewId.DOCS_IMAGES).setIncludeFolders(true).setSelectFolderEnabled(false);
    let b = new P.PickerBuilder()
      .addView(view)
      .setOAuthToken(t)
      .setDeveloperKey(config.apiKey)
      .setOrigin(window.location.protocol + '//' + window.location.host)
      .setTitle('Choose images from Google Drive')
      .setCallback((data) => {
        const action = data[P.Response.ACTION];
        if (action === P.Action.PICKED) {
          resolve((data[P.Response.DOCUMENTS] || []).map((d) => ({ id: d[P.Document.ID], name: d[P.Document.NAME], mimeType: d[P.Document.MIME_TYPE], sizeBytes: d.sizeBytes })));
        } else if (action === P.Action.CANCEL) resolve([]);
      });
    if (config.appId) b = b.setAppId(config.appId);
    if (multiple) b = b.enableFeature(P.Feature.MULTISELECT_ENABLED);
    b.build().setVisible(true);
  });
}
