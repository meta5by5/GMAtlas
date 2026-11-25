// googleDrive.js — the Google Cloud setup values GMAtlas ships with for
// Google Drive (design/adr/google-drive.md, docs/google-setup.md). All three
// are public identifiers, not secrets: a browser app's OAuth client ID, an
// API key restricted to this site's address and the Picker API, and the
// Cloud project number. Left blank, each device enters its own in
// Settings › General › Google Drive; values saved there win over these.
export const GOOGLE_DRIVE_DEFAULTS = {
  clientId: '',
  apiKey: '',
  appId: '',
};
