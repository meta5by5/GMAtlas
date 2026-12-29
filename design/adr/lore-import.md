# Lore Summary and Detail, and Import Lore

**Status:** Accepted, built 2026-12-27 (0.191.0).

## Context

The owner asked for three things:
- A Lore record should have **Summary** and **Detail** sections above
  "Revealed / hidden (GM)".
- That field should be renamed **Secret / hidden (GM)**, and nobody but the
  GM should ever see it.
- An **Import Lore** button, left of Wiki page, should turn a Markdown file
  into the record's Detail plus one linked Lore sub-page per
  section. Pictures go to the Gallery, and their links are updated to point
  there.

## Decision

- **Fields.** A Lore record gains `summary` and `detail`, both rich text
  like Overview. They are edited above the Secret and shown on the wiki
  page.
  - They are player-facing: `playerSafe` includes them for a shared Lore
    page, without GM blocks and with links to hidden pages unlinked.
    Public pages add them to the published text.
  - `revealed` keeps its key (rule 5) under its new label. It stays out of
    every player, export and Public copy, as before.
- **Sections.** `domain/loreImport.js parseLoreMarkdown` splits the file
  at its top heading level.
  - A lone first-level heading at the very top is the title, which becomes
    the record's Summary when that is empty.
  - Text before the first section goes to the record's Detail.
  - A heading inside a fenced code block doesn't count.
- **Sub-pages.** `applyLoreImport` makes one Lore record per section.
  - Each is named as its heading, with no number added: a numbered heading
    already carries its own (direct request, 2026-12-28). It carries
    `loreIndex` (the file's order) and `loreParentId`.
  - Its Summary is the section's text, and its Detail lists the section's
    links (web links and `[[wiki]]` links).
  - The parent's Detail ends with a bulleted list of mentions of the
    sub-pages, and each sub-page is linked to the parent with Contains.
  - Sub-pages share the parent's visibility.
  - A name already in use gets the parent's name after it, because
    mentions resolve by name.
- **Markdown becomes the app's rich-text markup** (`markdownToRich`):
  - headings become bold lines, and lists stay lists;
  - `__bold__` and `_italic_` are rewritten, because a lone `_` means
    underline here;
  - `[[links]]` become mentions;
  - quote and rule marks are dropped, and code keeps its text.
- **Pictures** are a new inline node, `![alt](gallery:<id>)`, parsed by
  `documents.js parseInlineNodes` and drawn and read back by
  `ui/mentionEditor.js`.
  - It takes only a Gallery id, never a url, so the text can't point an
    `<img>` anywhere else.
  - The view (`shell.js importLoreFiles`) imports each picture before the
    pure import runs. It tries, in order:
    - an image file picked with the Markdown, matched by file name;
    - a `data:` picture;
    - an https picture, saved when the site allows it and otherwise kept as
      a link record.
  - A picture that can't be found stays as its alt text, and the toast
    says how many were missing.

## Consequences

- Pictures referenced by a relative path need the image files picked
  together with the Markdown file, since a page can't read sibling files.
- An older version of the app shows `![alt](gallery:id)` as literal text,
  and loses nothing.
- Importing the same file twice adds a second set of sub-pages, with
  suffixed names. It doesn't merge.
