-- 0008_public_wiki.sql — Public wiki pages (design/adr/public-wiki.md).
-- One row per published campaign: the player-safe copy of the pages its GM
-- set to Public, as plain text, readable by every signed-in user. This is
-- the one place campaign text is kept unencrypted, and only because the GM
-- chose Public for it. No images or documents.
CREATE TABLE IF NOT EXISTS public_campaigns (
  owner_id     TEXT NOT NULL REFERENCES users(id),
  campaign_id  TEXT NOT NULL,
  title        TEXT NOT NULL,
  genre        TEXT NOT NULL DEFAULT '',
  page_count   INTEGER NOT NULL DEFAULT 0,
  pages        TEXT NOT NULL,                 -- JSON array of pages
  updated_at   TEXT NOT NULL,
  PRIMARY KEY (owner_id, campaign_id)
);

CREATE INDEX IF NOT EXISTS public_campaigns_by_updated ON public_campaigns (updated_at);
