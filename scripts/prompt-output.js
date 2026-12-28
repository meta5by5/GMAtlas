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
// transcripts and only changed files are written. Entries from a session
// whose transcript is gone (Claude Code cleans old ones up) are kept from
// the file as it was, so re-running never loses an entry. Email addresses are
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

/** Each prompt in a transcript with the final text reply of its turn. A
 *  message sent while a turn was running (a queued_command attachment) is an
 *  entry of its own; the turn's final reply goes under the last message of
 *  the turn, and the ones before it point down to it. */
function turns(file, sid) {
  const out = [];
  let cur = null;
  const seen = new Set();
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    let r;
    try { r = JSON.parse(line); } catch { continue; }
    if (!r || r.isSidechain || r.isMeta || r.isCompactSummary) continue;
    const a = r.type === 'attachment' && r.attachment;
    if (a && a.type === 'queued_command' && (!a.origin || a.origin.kind === 'human')) {
      const txt = textOf(a.prompt).replace(REMINDER, '').trim();
      const key = a.source_uuid || txt;
      if (!txt || seen.has(key) || !cur) continue;
      seen.add(key);
      const at = new Date(a.timestamp || r.timestamp || '');
      if (Number.isNaN(at.getTime())) continue;
      cur.answeredBelow = true;
      cur = { at, sid, prompt: txt, reply: '' };
      out.push(cur);
      continue;
    }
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

/** The entries already in a day file: [{sid, time, prompt, reply}]. */
function fileEntries(file) {
  if (!existsSync(file)) return [];
  const out = [];
  let sid = '';
  const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const parts = text.split(/^(## Session .+|### \d+\. Prompt \(\d\d:\d\d\))$/m);
  for (let i = 1; i < parts.length; i += 2) {
    const head = parts[i];
    const m = /^## Session (.+)$/.exec(head);
    if (m) { sid = m[1].trim(); continue; }
    const time = /\((\d\d:\d\d)\)/.exec(head)[1];
    const body = parts[i + 1] || '';
    const k = body.indexOf('\n#### Response\n');
    const prompt = (k < 0 ? body : body.slice(0, k)).trim();
    const reply = k < 0 ? '' : body.slice(k + '\n#### Response\n'.length).trim();
    out.push({ sid, time, prompt, reply });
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
const liveSids = new Set(readdirSync(PROJ).filter((n) => n.endsWith('.jsonl')).map((n) => n.slice(0, -6)));
const existing = new Set(existsSync(OUT) ? readdirSync(OUT).map((n) => /^prompt_output_(\d{4}-\d\d-\d\d)\.md$/.exec(n)).filter(Boolean).map((m) => m[1]) : []);
for (const day of existing) if (!byDay.has(day)) byDay.set(day, []);
for (const [day, items] of [...byDay].sort()) {
  // Keep what the file holds from sessions whose transcripts are gone.
  for (const e of fileEntries(join(OUT, `prompt_output_${day}.md`))) {
    if (liveSids.has(e.sid)) continue;
    const [h, m] = e.time.split(':').map(Number);
    const [y, mo, d] = day.split('-').map(Number);
    items.push({ at: new Date(y, mo - 1, d, h, m), sid: e.sid, prompt: e.prompt, reply: e.reply === '_(no text reply)_' ? '' : e.reply, kept: true });
  }
  if (!items.length) continue;
  items.sort((a, b) => a.at - b.at || (a.kept === b.kept ? 0 : a.kept ? -1 : 1));
  let body = `# Prompts and responses, ${day}\n`;
  let lastSid = '';
  items.forEach((t, i) => {
    if (t.sid !== lastSid) { body += `\n## Session ${t.sid}\n`; lastSid = t.sid; }
    const reply = t.answeredBelow ? '_(Sent while this turn was still running; answered together with the next prompt, below.)_' : (t.reply || '_(no text reply)_');
    body += `\n### ${i + 1}. Prompt (${localTime(t.at)})\n\n${t.prompt}\n\n#### Response\n\n${reply}\n`;
  });
  // These files are committed, so email addresses are masked.
  body = body.replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, (m) => (/@(anthropic\.com|users\.noreply\.github\.com)$/.test(m) ? m : '<email>'));
  const file = join(OUT, `prompt_output_${day}.md`);
  // Git may check the files out with CRLF line endings; those aren't changes.
  if (!existsSync(file) || readFileSync(file, 'utf8').replace(/\r\n/g, '\n') !== body) { writeFileSync(file, body); written += 1; }
}
console.log(`${byDay.size} day files (${written} updated) in design/prompt_output`);
