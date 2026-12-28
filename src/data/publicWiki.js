// publicWiki.js — how much one campaign may publish as Public wiki pages
// (design/adr/public-wiki.md). The app cuts its copy to these
// (domain/wiki.js publicWiki) and the service holds it to the same
// (server/src/publicWiki.js).
export const PUBLIC_WIKI_LIMITS = { pages: 500, textChars: 20000, facts: 20, related: 50 };
