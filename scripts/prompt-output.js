#!/usr/bin/env node
// prompt-output.js — a review copy of every prompt and its final response,
// across all Claude Code sessions on this repo, as one markdown file per day:
// design/prompt_output/prompt_output_YYYY-MM-DD.md (local date).
//
// Read-only on the session transcripts (~/.claude/projects/c--Dev-GMAtlas)
// and separate from the existing log tooling, which it doesn't use or
// change. Each entry is the prompt and the last text reply of that turn (the
// structured answer); progress notes between tool calls, tool calls and tool
// output are left out. Safe to re-run: every day file is rebuilt from the
// transcripts and only changed files are written. Email addresses are
// replaced with <email>, since the files are committed.
//
// Run: node scripts/prompt-output.js

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const PROJ = join(homedir(), '.claude', 'projects', 'c--Dev-GMAtlas');
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'design', 'prompt_output');
const REMINDER = /<system-reminder>[\s\S]*?<\/system-reminder>/g;
const SKIP = ['<command-', '<local-command', 'Caveat:', '[Request interrupted'];

const textOf = (c) => (typeof c === 'string' ? c
  : (Array.isArray(c) ? c.filter((b) => b && b.type === 'text').map((b) => b.text || '').join('\n\n') : ''));
const pad = (n) => String(n).padStart(2, '0');
const localDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const localTime = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

/** Each prompt in a transcript with the final text reply of its turn. */
function turns(file, sid) {
  const out = [];
  let cur = null;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    let r;
    try { r = JSON.parse(line); } catch { continue; }
    if (!r || r.isSidechain || r.isMeta || r.isCompactSummary) continue;
    const content = r.message && r.message.content;
    if (r.type === 'user') {
      if (Array.isArray(content) && content.some((b) => b && b.type === 'tool_result')) continue;
      const txt = textOf(content).replace(REMINDER, '').trim();
      if (!txt || SKIP.some((p) => txt.startsWith(p))) continue;
      const at = new Date(r.timestamp || '');
      if (Number.isNaN(at.getTime())) continue;
      cur = { at, sid, prompt: txt, reply: '' };
      out.push(cur);
    } else if (r.type === 'assistant' && cur) {
      const txt = textOf(content).trim();
      if (txt) cur.reply = txt; // the last text of the turn wins
    }
  }
  return out;
}

const byDay = new Map();
for (const name of readdirSync(PROJ).filter((n) => n.endsWith('.jsonl'))) {
  for (const t of turns(join(PROJ, name), name.slice(0, -6))) {
    const day = localDay(t.at);
    if (!byDay.has(day)) byDay.set(day, []);
    byDay.get(day).push(t);
  }
}
mkdirSync(OUT, { recursive: true });
let written = 0;
for (const [day, items] of [...byDay].sort()) {
  items.sort((a, b) => a.at - b.at);
  let body = `# Prompts and responses, ${day}\n`;
  let lastSid = '';
  items.forEach((t, i) => {
    if (t.sid !== lastSid) { body += `\n## Session ${t.sid}\n`; lastSid = t.sid; }
    body += `\n### ${i + 1}. Prompt (${localTime(t.at)})\n\n${t.prompt}\n\n#### Response\n\n${t.reply || '_(no text reply)_'}\n`;
  });
  // These files are committed, so email addresses are masked.
  body = body.replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, (m) => (/@(anthropic\.com|users\.noreply\.github\.com)$/.test(m) ? m : '<email>'));
  const file = join(OUT, `prompt_output_${day}.md`);
  // Git may check the files out with CRLF line endings; those aren't changes.
  if (!existsSync(file) || readFileSync(file, 'utf8').replace(/\r\n/g, '\n') !== body) { writeFileSync(file, body); written += 1; }
}
console.log(`${byDay.size} day files (${written} updated) in design/prompt_output`);
