# GMAtlas's own PDF view, and open documents stay with their browser

**Status:** Accepted, 2026-12-25

## Context

Documents opened in an `<iframe>` showing the browser's built-in PDF
viewer. That viewer has a download / save button no page can hide, its
search differs by browser, and phones often show no inline PDF at all. The
owner asked for search on every platform, and for download and save-as to
be hidden where possible.

The open document tabs (`documents.openTabs`, `activeTab`, `tabPages`) and
the Guide's shown document (`guide.activeId`) were part of the synced
campaign. So opening a document in one browser opened it in every other
browser signed in to the same campaign, which may have been reviewing
something else.

## Decision

1. **A PDF is drawn by `ui/pdfViewer.js`, on the vendored PDF.js.**
   - Pages are canvases. One is drawn as it nears the view and freed when
     far away, through an IntersectionObserver.
   - The toolbar has the page number (from a mention's page too), zoom
     (fit to width by default) and a search box. Search runs over the whole
     document, highlights every match, and steps through them with Enter,
     Shift+Enter or the arrows. Ctrl/Cmd+F focuses it while a PDF is shown.
   - There is no download button and no file link. The context menu is
     suppressed over the pages, so there is no "Save image as" either.
   - The controls are `data-pdf-*` attributes handled by shell.js's
     delegated handlers (rule 4).
2. **It works under `file://` too.** A Worker cannot load there, so the
   worker script runs on the page (PDF.js's `pdfjsWorker` fallback).
   Over http(s) the real worker is used.
3. **Fallback.** A non-PDF document, or a PDF that PDF.js cannot open,
   still uses the iframe and the browser's own viewer. A PDF that failed is
   remembered for the session.
4. **Which documents a browser has open is its own.**
   - `documents.openTabs`, `documents.activeTab`, `documents.tabPages`,
     `documents.lastPages` and `guide.activeId` are sync scope `local`
     (`data/syncPolicy.js`).
   - Incoming ops on a local path are dropped (`remoteOpsFor`, for a device
     still on an older build).
   - After a merge, this device's local paths are put back
     (`withLocalPaths`), so a parent object set by another device cannot
     overwrite them.

## Consequences

- Search and no download control on desktop, tablet and phone alike.
- Hiding download is "where possible": a GM can still save the copy they
  imported in other ways, and Ctrl+P prints the app's page, not the PDF.
- Text on the pages cannot be selected or copied; search covers finding it.
- A browser's open documents no longer follow the GM between devices.
