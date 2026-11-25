# Image transfer: packs with images, an images-only file, and getting the same file on another device

**Status:** Accepted (v0.114.0).

## Context

Gallery images (portraits, thumbnails, tokens, map backgrounds) keep their
bytes in the blob store under a content key (`design/adr/sync-groundwork.md`).
Rule 6 means sync carries each image's record but never its bytes. That
left three gaps:

- A content pack of entities stripped `thumbnailId` and carried no images,
  so exporting entities lost their pictures.
- A device that synced a record without its bytes had no way to fill them in
  except a whole-campaign export, which replaces the campaign.
- An image picked on one device, for example from Google Drive on a phone,
  had no way to arrive on the desktop. The browser never learns where a
  picked file lives, and no bytes may pass through the server.

## Decision

`domain/imageTransfer.js` (pure) holds the rules; `store.fillImageBytes`
saves bytes; `shell.js` wires the controls.

1. **Content packs with images.** Settings › General › Selective Content adds
   **with their images** (on by default once Entities is ticked).
   - **Export:** `exportContentPack(..., { images, lookup })` adds
     `pack.images`: each exported entity's thumbnail, every image linked to
     it, and the other half of any thumbnail/original pair. Bytes are inline,
     taken from the blob store through `lookup`. Entities keep `thumbnailId`.
   - **Import:** `importContentPack` places the images only on entities it
     newly creates, with fresh ids and relinked thumbnails and pairs. An
     entity skipped as an existing name keeps its own pictures, so
     re-importing never duplicates them. A `thumbnailId` with no image in
     the pack is cleared.
2. **Images only.** **⬇ Export Images** writes every gallery image with its
   bytes, its content key (`contentKey`) and its entity's name and type.
   **⬆ Import Images** (`importImagePack`) handles each image in turn:
   - **Same record** (matched by id or content key) with its bytes missing:
     the bytes are saved through `store.fillImageBytes`, and the document
     doesn't change.
   - **Same record** whose bytes are already here: skipped.
   - **Anything else:** added and relinked to its entity, by id, else by
     name and type. It becomes that entity's thumbnail if it was one and the
     entity has none.
3. **Each image records its source**, which is the "command" another device
   acts on. The source is a synced field of the record.
   - **Picked file** (entity photo, Gallery upload, battlemap background):
     `source = {kind: 'file', name, size, type, key, dim}`, where `key` is
     the file's content key and `dim` the thumbnail size.
   - **Google Drive**, from **☁ From Google Drive** or **☁ Drive**:
     `{kind: 'drive', fileId, name, size, type, key, dim}`
     (design/adr/google-drive.md).
   - **Link**, from the photo's **🔗 Link** or the Gallery's **🔗 From
     link**: `{kind: 'link', url, name, dim}`. Links are https only, and a
     Google Drive share link becomes its direct-download form.
   - **When a link's site lets the page read its bytes**, GMAtlas keeps a
     copy as usual.
   - **When it doesn't** (Google Drive usually doesn't), the record has no
     bytes and `imageSrc` shows it straight from its link, on every device.
4. **Another device gets the same file**
   (`imagesAwaitingSource(campaign, has)` lists records with a source but no
   bytes here):
   - **Link:** fetched automatically, once a session, after load and after
     each change. If that fails, the Gallery says it's shown from its link
     and offers Try again.
   - **Drive:** fetched automatically through the Drive API once this
     device is signed in to the same Google account. Until then, the
     Gallery offers Connect Google Drive. If the fetch fails, it offers Try
     again, and Pick this file… as for a picked file.
   - **Picked file:** the browser can't reach the other device's files on
     its own. The Gallery lists it ("Pick this file…"), and a toast points
     there once a session.
     - The file picked is accepted only if its content key equals the
       source's `key`, so it really is the same file.
     - The original record then gets those exact bytes, so its key matches.
     - The thumbnail is drawn again at `dim`. Re-encoding isn't
       byte-identical across browsers, so when its key differs,
       `fillImageBytes` stores the bytes under their own key and records a
       local alias from the record's key. `warmBlobCache` resolves aliases.
   - Records with no source and no bytes point at Import Images.

## Consequences

- No image bytes pass through the server.
  - Links are fetched by each device directly.
  - Files travel only in files the user moves.
- A thumbnail rebuilt from its source may differ by a few bytes from the
  first device's. It's held under a local alias, never written back to the
  document, so devices never fight over the record's key. Sending such a
  thumbnail device to device (the server branch's transfer) fails its key
  check, and the receiver rebuilds from the source instead.
- An image shown from a link depends on that link staying public.
- Images uploaded before this change have no source. Import Images fills
  them.
- Google Drive sign-in and its picker are built (WIKI-ROADMAP D1,
  design/adr/google-drive.md). A Drive share link added with 🔗 still
  relies on the link being public, unless the app can open that file
  through the API.
