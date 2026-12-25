#!/usr/bin/env node
// prompt-log-start.js — run by Claude Code's SessionStart hook (new session
// or a resumed one; .claude/settings.json). Brings the prompt log
// (design/prompt_output, scripts/prompt-output.js) up to date and shows
// "Input logging has started" so the GM can see the log is running.
// Direct request, 2026-12-24.

import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const script = join(dirname(fileURLToPath(import.meta.url)), 'prompt-output.js');
const r = spawnSync(process.execPath, [script], { encoding: 'utf8' });
const ok = r.status === 0;
process.stdout.write(JSON.stringify({
  systemMessage: ok ? 'Input logging has started' : `Input logging has started, but updating the log failed: ${String(r.stderr || r.error || '').trim().slice(0, 200)}`,
}));
