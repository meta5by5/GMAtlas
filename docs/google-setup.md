# Setting up Google Drive for GMAtlas

GMAtlas talks to Google Drive straight from each device. To do that, Google
needs to know which app is asking, through a Google Cloud project you set up
once. This page walks through it. It takes about fifteen minutes and costs
nothing.

All three values you end up with are public identifiers, not secrets. They
end up in the page anyone can load. What protects them is the list of web
addresses Google accepts them from.

The design is in `design/adr/google-drive.md`.

## 1. Create the project

1. Open the Google Cloud console (console.cloud.google.com) and create a
   project, for example "GMAtlas".
2. Under **APIs & Services › Library**, enable:
   - **Google Drive API**;
   - **Google Picker API**.
3. Note the **project number**: it's on the project's **Dashboard** (or
   **IAM & Admin › Settings**). This is the Picker's app ID.

## 2. The consent screen

1. **APIs & Services › OAuth consent screen** (called **Google Auth
   Platform** in newer consoles). Choose **External**.
2. App name, support email and developer contact. Add the published site's
   address as the app's home page, and its privacy page if it has one.
3. **Data access / Scopes:** add only
   `https://www.googleapis.com/auth/drive.file`. It's a non-sensitive
   scope: GMAtlas sees only files the user picks with it, or files it
   creates itself.
4. **Audience / Test users:** while the app is in **Testing**, only the
   accounts listed here can sign in. Add your own Google accounts.

## 3. The OAuth client ID

1. **APIs & Services › Credentials › Create credentials › OAuth client ID**.
2. Application type: **Web application**.
3. **Authorized JavaScript origins:** every address GMAtlas is opened from,
   with no path and no trailing slash:
   - the GitHub Pages address, for example `https://<user>.github.io`;
   - `https://gmatlas.online` and `https://dev.gmatlas.online`, if used;
   - `http://localhost:8080`, for `npm run serve`.
   No redirect URIs are needed. A `file://` page can't sign in at all.
4. Copy the **client ID** (it ends in `.apps.googleusercontent.com`).

## 4. The API key (for choosing files)

1. **Credentials › Create credentials › API key**.
2. Restrict it:
   - **Application restrictions:** Websites, with the same addresses as
     above followed by `/*` (for example `https://gmatlas.online/*`);
   - **API restrictions:** Google Picker API only.
3. Copy the key.

## 5. Put the values into GMAtlas

Either way works. The first is the one to use for a deployed app.

- **For everyone:** fill in `src/data/googleDrive.js` (`clientId`, `apiKey`,
  `appId` = the project number), build and deploy.
- **On one device:** Settings › General › Google Drive › Setup values. Values
  typed there win over the built-in ones, on that device only.

Then choose **Connect Google Drive**. Check it with **☁ From Google Drive** in
the Gallery: pick an image on one device, then open the campaign on another
device signed in to the same Google account. It should fetch the image by
itself once Drive is connected there.

## 6. Publishing the app "In production"

In Testing, sign-in is limited to the listed test users. Tokens still work,
but Google shows an "unverified app" warning.

1. On the consent screen, choose **Publish app** (Audience › **In
   production**).
2. Because GMAtlas asks only for `drive.file`, a non-sensitive scope, Google
   doesn't require a security assessment. It may ask you to verify the app's
   name, logo and home page (the brand verification). That needs:
   - the home page and privacy policy on a domain you've verified in Google
     Search Console;
   - a logo, and the app name matching the site.
3. Until brand verification completes, users see the app's address instead
   of its name on the consent screen. Sign-in works either way.

## Troubleshooting

- **"Google sign-in couldn't open":** a popup blocker. Allow popups for the
  site, then Connect again.
- **`origin_mismatch` / `redirect_uri_mismatch`:** the address in the browser
  isn't in the client's Authorized JavaScript origins. Add it exactly
  (scheme, host and port).
- **The picker says the API key is invalid:** the key's website restriction
  doesn't include this address, or the Picker API isn't enabled.
- **Another device can't fetch a Drive image ("this Google account may not
  have access"):** it's signed in to a different Google account from the one
  that picked the file. Connect with the same account, or pick the file by
  hand.
- **"Access removed or expired" banner:** access was revoked at
  myaccount.google.com › Security › Third-party access, or the Cloud project
  changed. Choose **Reconnect Google Drive**.
