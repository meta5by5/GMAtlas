# Prompts and responses, 2026-11-19

## Session 43364e2d-f97c-4906-8f76-fb5b33358c67

### 1. Prompt (21:59)

Rename Campaign panel to Timeline and place it where Adviser is within the top nav. Move Adviser to the bottom of the right nav and display only for teh admin (me)

#### Response

The Campaign panel is now called **Timeline**, and the Advisor is moved to the bottom of the right nav and shows only for admins. It's live on dev as v0.113.4, committed on `main` and merged into `server`, but not pushed.

- **Timeline:** it's now the last button in the top nav, where the Advisor used to appear. I also changed its icon from 🏛 to ⏳ to suit the new name; say if you'd rather keep the old one. Under 5PFH it still sits in the Composer area of the main screen, as before, so it has no top-nav button there.
- **Advisor:**
  - It's always the last button in the right nav: as its own toggle when it holds its own place on the main screen, or as an extra button when Party is there instead (5PFH).
  - It shows only to an admin, meaning a signed-in account with an admin role. That's you on dev, assuming your dev account still has its role.
  - For everyone else, its button, its side panel and its tab are all hidden. The nav updates as soon as you sign in or out.
- **Opened from the file:** you can't sign in there, so nobody, including you, sees the Advisor when the app is opened by double-clicking `index.html`.

All 900 unit tests and the 43 server tests pass. I added a simulated-browser check covering the default, Five Leagues and 5PFH setups, each as admin and non-admin, and it passes along with the existing suites. I also updated the help text, the Settings → Build notes and the design docs that said "Campaign panel".
