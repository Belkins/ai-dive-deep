#!/usr/bin/env node
// Weekly freshness & deprecation-cliff watcher for Vlad's AI Playbook.
// Zero external dependencies (Node 26 built-ins only). Report-only; never mutates repo files.

import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LEDGER_PATH = join(ROOT, 'scripts', 'numbers-ledger.json');
const LMARENA_PATH = join(ROOT, 'src', 'lib', 'lmarena.ts');
const AA_PATH = join(ROOT, 'src', 'lib', 'artificial-analysis.ts');
const RELEASES_PATH = join(ROOT, 'src', 'lib', 'model-releases.ts');
const HF_DATASET_API = 'https://huggingface.co/api/datasets/lmarena-ai/leaderboard-dataset';

const args = process.argv.slice(2);
const argVal = (flag) => {
  const idx = args.indexOf(flag);
  return idx >= 0 ? args[idx + 1] : null;
};
const outMd = argVal('--out');
const outJson = argVal('--json');
const windowDays = Number(argVal('--window-days') || '14');
const todayStr = argVal('--today') || new Date().toISOString().slice(0, 10);
const todayMs = Date.parse(`${todayStr}T00:00:00Z`);

function daysBetween(fromIso, toMs) {
  const ms = Date.parse(`${fromIso}T00:00:00Z`);
  if (Number.isNaN(ms)) return null;
  return Math.round((toMs - ms) / 86_400_000);
}

function readConstDate(filePath, constName) {
  const text = readFileSync(filePath, 'utf8');
  const m = text.match(new RegExp(`export\\s+const\\s+${constName}\\s*=\\s*['"](\\d{4}-\\d{2}-\\d{2})['"]`));
  return m ? m[1] : null;
}

const ledger = JSON.parse(readFileSync(LEDGER_PATH, 'utf8'));

// 1. Upcoming cliffs within windowDays (or already passed)
const cliffs = (ledger.upcoming_cliffs || []).map((cliff) => {
  const targetMs = Date.parse(`${cliff.effective_date}T00:00:00Z`);
  const daysUntil = Math.round((targetMs - todayMs) / 86_400_000);
  const status = daysUntil < 0 ? 'PAST_DUE' : daysUntil <= windowDays ? 'IMMINENT' : 'SCHEDULED';
  return { ...cliff, daysUntil, status };
});
const activeCliffs = cliffs.filter((c) => c.status !== 'SCHEDULED');

// 2. Run check-stale-numbers.py
const staleRun = spawnSync('python3', [join(ROOT, 'scripts', 'check-stale-numbers.py')], {
  cwd: ROOT,
  encoding: 'utf8',
});
const staleStderr = (staleRun.stderr || '').trim();
const staleWarnings = staleStderr
  .split('\n')
  .filter((line) => line.trim().startsWith('~ '))
  .map((line) => line.trim());

// 3. Snapshot ages
const lmarenaDate = readConstDate(LMARENA_PATH, 'LMARENA_SNAPSHOT');
const aaDate = readConstDate(AA_PATH, 'AA_SNAPSHOT');
const releasesDate = readConstDate(RELEASES_PATH, 'MODEL_RELEASES_CHECKED');

const snapshotChecks = [
  { name: 'LMARENA_SNAPSHOT', date: lmarenaDate, maxDays: 21, ageDays: lmarenaDate ? daysBetween(lmarenaDate, todayMs) : null },
  { name: 'AA_SNAPSHOT', date: aaDate, maxDays: 21, ageDays: aaDate ? daysBetween(aaDate, todayMs) : null },
  { name: 'MODEL_RELEASES_CHECKED', date: releasesDate, maxDays: 14, ageDays: releasesDate ? daysBetween(releasesDate, todayMs) : null },
].map((item) => ({
  ...item,
  stale: item.ageDays !== null && item.ageDays > item.maxDays,
}));
const staleSnapshots = snapshotChecks.filter((s) => s.stale);

// 4. Upstream Hugging Face lmarena-ai/leaderboard-dataset lastModified check
let hfStatus = { checked: false, lastModified: null, newerThanSnapshot: false, error: null };
try {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  const res = await fetch(HF_DATASET_API, {
    headers: { 'User-Agent': 'ai-dive-deep-freshness-watch/1.0' },
    signal: controller.signal,
  });
  clearTimeout(timer);
  if (res.ok) {
    const data = await res.json();
    const lastModified = typeof data.lastModified === 'string' ? data.lastModified.slice(0, 10) : null;
    hfStatus = {
      checked: true,
      lastModified,
      newerThanSnapshot: Boolean(lastModified && lmarenaDate && lastModified > lmarenaDate),
      error: null,
    };
  } else {
    hfStatus.error = `HTTP ${res.status}`;
  }
} catch (err) {
  hfStatus.error = err instanceof Error ? err.message : String(err);
}

const hasAlerts =
  staleRun.status !== 0 ||
  activeCliffs.length > 0 ||
  staleWarnings.length > 0 ||
  staleSnapshots.length > 0 ||
  hfStatus.newerThanSnapshot;

const report = {
  checkedDate: todayStr,
  windowDays,
  hasAlerts,
  staleNumbersExitCode: staleRun.status,
  activeCliffs,
  allCliffs: cliffs,
  staleSoftWarningsCount: staleWarnings.length,
  staleSoftWarnings: staleWarnings,
  snapshotChecks,
  hfLmarena: hfStatus,
};

const md = [];
md.push(`# Playbook Freshness Watch (${todayStr})`);
md.push('');
md.push(`- **Alert state:** ${hasAlerts ? 'ACTION NEEDED' : 'ALL CLEAR'}`);
md.push(`- **Upcoming cliffs (<= ${windowDays}d or past due):** ${activeCliffs.length} of ${cliffs.length}`);
md.push(`- **Aged soft facts (check-stale-numbers.py):** ${staleWarnings.length}`);
md.push(`- **Stale benchmark/release snapshots:** ${staleSnapshots.length}`);
md.push(`- **Hugging Face \`lmarena-ai/leaderboard-dataset\`:** ${hfStatus.checked ? `lastModified ${hfStatus.lastModified ?? 'unknown'} (book snapshot: ${lmarenaDate ?? 'unknown'})${hfStatus.newerThanSnapshot ? ' — NEWER UPSTREAM DATA AVAILABLE' : ''}` : `unavailable (${hfStatus.error})`}`);
md.push('');

if (activeCliffs.length > 0) {
  md.push('## Upcoming or Past-Due Deprecation Cliffs');
  md.push('');
  for (const c of activeCliffs) {
    const rel = c.daysUntil < 0 ? `${Math.abs(c.daysUntil)}d past due` : c.daysUntil === 0 ? 'TODAY' : `in ${c.daysUntil}d`;
    md.push(`- **[${c.status}] \`${c.id}\` (${c.effective_date}, ${rel})**: ${c.action}`);
  }
  md.push('');
}

if (staleSnapshots.length > 0) {
  md.push('## Benchmark & Release Snapshots Past Cadence');
  md.push('');
  for (const s of staleSnapshots) {
    md.push(`- \`${s.name}\`: ${s.date} (${s.ageDays}d old; threshold ${s.maxDays}d)`);
  }
  md.push('');
}

if (staleWarnings.length > 0) {
  md.push('## Aged Soft Facts (`scripts/check-stale-numbers.py`)');
  md.push('');
  for (const w of staleWarnings) {
    md.push(`- ${w}`);
  }
  md.push('');
}

const markdownText = md.join('\n') + '\n';
if (outMd) writeFileSync(outMd, markdownText, 'utf8');
if (outJson) writeFileSync(outJson, JSON.stringify(report, null, 2) + '\n', 'utf8');
process.stdout.write(markdownText);
