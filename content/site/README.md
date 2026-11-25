# Publishing the GMAtlas site

Every page of the public site (the landing page at `#/home` and the docs
at `#/help`: guides, FAQ, membership, help) is a Markdown file in this
folder. Nothing here needs signing in to read.

## Publishing a change

1. Edit or add a `.md` file here.
2. Run `npm run build` (or `npm test`, which builds first). The build
   checks every page and stops with a list of problems if one is wrong:
   a missing title, an unknown section, a repeated slug, or a link to a
   page that isn't published.
3. Commit. A push to `main` deploys the site with the app.

A page with `status: draft` is kept out of the build, so you can write it
in place and publish it later by changing one word. This README and any
file whose name starts with `_` are never published.

## A page

```markdown
---
title: Backing up a campaign
summary: One line, shown under the title and in search results.
section: data
order: 10
status: published
updated: 2026-11-23
---

Body text in Markdown.
```

- **title** (required): the page title.
- **summary**: one line under the title, in lists and in search.
- **section** (required): one of the ids in `sections.json`. The folder a
  file sits in is only for tidiness; this field decides where it shows.
- **order**: position within its section, lowest first (default 100).
- **status**: `published` (default) or `draft`.
- **updated**: `YYYY-MM-DD`, shown as "Updated" on the page.
- **slug**: the page's address, `#/help/<slug>`. Defaults to the file name.
- **layout**: `page` (default), `plans` (a page with a call to action), or
  `home` (the landing page's copy; there is exactly one).
- **cta**, **ctaHref**, **ctaPending** (`plans` and `home` only): a button's
  label, where it goes (`#/...` or `https://...`), and the note shown beside
  it while `ctaHref` is empty. A plans page with no `ctaHref` shows the
  button disabled: that is how the membership page reads until checkout is
  live. Set `ctaHref` to the checkout address to turn it on.

## The Markdown that works here

- `## Heading` and `### Subheading` (`##` headings make "On this page")
- paragraphs, `- ` lists and `1. ` numbered lists
- `> ` a callout box
- `---` a divider
- tables: `| A | B |` rows, with a `|---|---|` line under the header
- `**bold**`, `*italic*`, `` `code` ``
- links: `[text](#/help/a-page)`, `[text](#/help/section/faq)`, `[text](#/home)`,
  `[text](#/)` (the app), or `[text](https://...)`

Anything else (raw HTML, images, other link kinds) shows as plain text, so
a page can never break the site.

## The landing page

`home.md` has `layout: home`. Its `title` and `summary` are the hero's
headline and subhead, the text before the first `##` is the lede, and
each `## ` section becomes a feature card; a card's first link becomes its
"Learn more" link.

## Sections

`sections.json` lists the sections in the order the site shows them. A
section with no published page is hidden.

Keep every UI name exactly as the app shows it (**Settings → Modules**,
**Entities**, **Factions**…), so a reader can follow along.
