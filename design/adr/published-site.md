# The published site: landing page and Markdown docs

**Status:** Accepted, built 2026-11-23.

## Context

The Help centre (`#/help`) held eleven articles as JavaScript strings in
`data/helpArticles.js`, styled like the account screens. The owner asked
for content published from `.md` files (FAQ, instructions for every
feature, membership and, once deployed, payment), readable without
signing in and linked from a main screen, with that screen and those
pages in a separate, professionally branded stylesheet. The accounts plan
(ACCOUNTS-SYNC-ROADMAP section 8.3) already expected help "from
`help/*.md`". The app opened straight into the campaign cockpit, with no
landing page.

## Decision

- **Content is Markdown files in `content/site/`**, one page per file,
  with front matter: `title`, `summary`, `section`, `order`, `status`
  (`published` | `draft`), `updated`, and optionally `slug`, `layout`
  (`page` | `plans` | `home`) and a call to action (`cta`, `ctaHref`,
  `ctaPending`). `sections.json` lists the sections in display order:
  Getting started, Feature guides, FAQ, Membership, Campaigns & your data,
  Account & sync, Licenses & game systems, Troubleshooting.
  `content/site/README.md` is the authoring guide.
- **Publishing is the build.** `scripts/build.js` reads every page
  (README and `_`-prefixed files excepted), runs `publishSite`
  (`domain/helpCentre.js`, pure and tested) and writes the gitignored
  `src/data/siteContent.js` (`SITE_SECTIONS`, `SITE_PAGES`, `SITE_HOME`),
  as it already generates `docsManifest.js`. Drafts are left out. A page
  with no title, an unknown section, a repeated slug or a link to an
  unpublished page stops the build, so a broken page is never deployed.
  The pages ship inside the bundle, so they work offline and from
  `file://`, and need no server and no sign-in.
- **The Help centre is the published site.** The eleven articles moved to
  `.md` files unchanged, and `data/helpArticles.js` is gone. Routes:
  - `#/home` is the landing page;
  - `#/help` is the docs home, with search and every section;
  - `#/help/section/<id>` is one section;
  - `#/help/<slug>` is one page. Existing links keep working.
- **The landing page** is drawn from `home.md`. Its title and summary
  are the hero; the text before the first `##` is the lede; each `##`
  section is a feature card, whose first link is "Learn more". Below
  those come a Membership band and links into the docs. A brand-new install
  (every campaign still unedited) opened with no route starts there;
  anyone with a campaign in progress opens straight into it, as before.
  The cockpit's logo menu adds **GMAtlas home**, and the site's **Open
  GMAtlas** button goes to the campaign.
- **Membership:** the `plans` layout shows its call to action above and
  below the body. With no `ctaHref`, the button is disabled and
  `ctaPending` is shown beside it. That's the state until the store and
  billing phase (S4) is live; turning checkout on is setting `ctaHref` to
  the checkout address. Prices read "Announced at launch". Billing and
  payment is a page describing the planned flow (hosted checkout,
  Account → Billing), marked as not yet on sale.
- **Markdown subset**, still escape-first, with links only to `#/` routes
  or https: it adds `> ` callouts, `---` dividers, pipe tables and
  `*italic*`.
- **Branding: `styles/site.css`**, every selector under `.portal.is-site`.
  The portal root takes `is-site` on site routes only. The site has its
  own palette (navy, sky and gold accents), light by default and dark when
  the device prefers it, with a system font stack and no web fonts. It
  has a sticky header with a phone menu, a hero, feature cards, docs
  cards, an article layout with "On this page", and a footer. Account,
  sign-in and the campaign wiki keep `portal.css` and their own frame.

## Consequences

- Writing or changing a public page is editing a `.md` file and building;
  no code changes. Unpublishing is `status: draft`.
- `src/data/siteContent.js` is a build artifact like `docsManifest.js`;
  `npm test`'s `pretest` build creates it before the tests load.
- A headless check that boots a brand-new install with no route now lands
  on `#/home`, with the campaign hidden (still in the DOM).
- The service worker caches `styles/site.css` with the rest of the shell.
