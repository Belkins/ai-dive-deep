import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { parseFragment } from 'parse5';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const compile = (source, module = ts.ModuleKind.ESNext) => ts.transpileModule(source, {
  compilerOptions: { module, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
}).outputText;
const importTs = async (path) => import(`data:text/javascript;base64,${Buffer.from(compile(read(path))).toString('base64')}`);
const snapshot = await importTs('../src/lib/artificial-analysis.ts');
const ranking = await importTs('../src/lib/aa-rank.ts');
const arena = await importTs('../src/lib/lmarena.ts');
const { AA_MODELS, AA_METHODOLOGY } = snapshot;

test('snapshot is dated, attributed v5.0.2 public evidence, not a keyed data feed', () => {
  assert.equal(snapshot.AA_SNAPSHOT, '2026-12-02');
  assert.equal(snapshot.AA_INDEX_VERSION, 'Intelligence Index v5.0.2');
  assert.equal(AA_METHODOLOGY.version, 'v5.0.2');
  assert.equal(snapshot.AA_SOURCE_URL, 'https://artificialanalysis.ai/models');
  assert.equal(snapshot.AA_METHODOLOGY_URL, 'https://artificialanalysis.ai/methodology/intelligence-benchmarking');
  assert.equal(snapshot.AA_TERMS_URL, 'https://artificialanalysis.ai/docs/legal/Terms-of-Use.pdf');
  assert.match(snapshot.AA_ATTRIBUTION, /Artificial Analysis \(2025\)/);
  assert.match(snapshot.AA_SCOPE_NOTE, /not the full leaderboard/);
  assert.equal('AA_AGENTIC_URL' in snapshot, false);
});

test('nine benchmarks and equal category weights match the v5.0.2 methodology', () => {
  assert.deepEqual(AA_METHODOLOGY.categories.map(({ weight }) => weight), [25, 25, 25, 25]);
  assert.equal(AA_METHODOLOGY.categories.reduce((sum, { weight }) => sum + weight, 0), 100);
  const benches = AA_METHODOLOGY.categories.flatMap(({ benches }) => benches);
  assert.equal(benches.length, 9);
  assert.equal(new Set(benches).size, 9);
  for (const category of AA_METHODOLOGY.categories) {
    const weights = category.benches.map((bench) => Number(bench.match(/· (\d+)%/)[1]));
    assert.equal(weights.reduce((sum, weight) => sum + weight, 0), category.weight);
  }
  assert.ok(benches.includes('AA-Briefcase v1.1 · 15%'));
  assert.ok(benches.includes('AutomationBench-AA · 5%'));
  assert.ok(benches.includes('GDP.pdf · 5%'));
  assert.ok(benches.includes('FrontierCode-AA 2.0 · 15%'));
  assert.ok(benches.includes('Terminal-Bench 4.1 · 10%'));
  assert.ok(benches.includes('Terminal-Bench-Science 0.1 · 15%'));
  assert.ok(benches.includes('CritPt v2 (Hard Subset) · 10%'));
  assert.ok(benches.includes('HLE-Diamond · 10%'));
  assert.equal(benches.some((bench) => /GPQA|SciCode|AA-LCR|GDPval/.test(bench)), false);
  assert.ok(AA_METHODOLOGY.retired.includes('GPQA Diamond'));
  assert.ok(AA_METHODOLOGY.retired.includes('GDPval-AA v2'));
  assert.match(AA_METHODOLOGY.changes, /not a like-for-like trend/);
});

test('the limited selection contains only verified same-effort numeric rows', () => {
  assert.equal(AA_MODELS.length, 10);
  assert.equal(new Set(AA_MODELS.map(({ model }) => model)).size, AA_MODELS.length);
  for (const row of AA_MODELS) {
    assert.ok(Object.hasOwn(arena.VENDOR_META, row.vendor));
    assert.ok(Number.isFinite(row.intelligence) && row.intelligence > 0 && row.intelligence <= 100);
    assert.ok(Number.isFinite(row.costPerTaskUsd) && row.costPerTaskUsd > 0);
    assert.equal(Object.hasOwn(row, 'agentic'), false, 'No stale standalone agentic values in v5.0.2');
    if (row.outputTokensPerSec !== undefined) assert.ok(Number.isFinite(row.outputTokensPerSec) && row.outputTokensPerSec > 0);
  }
  assert.deepEqual(AA_MODELS, [
    { model: 'Claude Fable 5.2 (Max, Default Fallback)', vendor: 'anthropic', intelligence: 64.8, costPerTaskUsd: 26.539, outputTokensPerSec: 109.4 },
    { model: 'GPT-6.2 Astra (Max)', vendor: 'openai', intelligence: 62.2, costPerTaskUsd: 3.998, outputTokensPerSec: 38.9 },
    { model: 'Gemini 4 Neon (Xhigh)', vendor: 'google', intelligence: 61.5, costPerTaskUsd: 6.445, outputTokensPerSec: 96.5 },
    { model: 'Gemini 4 Carbon (High)', vendor: 'google', intelligence: 60.1, costPerTaskUsd: 7.756, outputTokensPerSec: 57.6 },
    { model: 'Claude Opus 5.5 (Max, Default Fallback)', vendor: 'anthropic', intelligence: 59.1, costPerTaskUsd: 10.036, outputTokensPerSec: 114.6 },
    { model: 'GPT-6.2 Sol (Max)', vendor: 'openai', intelligence: 57.3, costPerTaskUsd: 1.014, outputTokensPerSec: 64.2 },
    { model: 'Claude Sonnet 5.5 (Max, Default Fallback)', vendor: 'anthropic', intelligence: 54.7, costPerTaskUsd: 10.021, outputTokensPerSec: 151.3 },
    { model: 'Gemini 4 Hydrogen (Xhigh)', vendor: 'google', intelligence: 54.1, costPerTaskUsd: 3.160, outputTokensPerSec: 159.0 },
    { model: 'Kimi K3.1 Pro', vendor: 'moonshot', intelligence: 46.6, costPerTaskUsd: 3.681, outputTokensPerSec: 33.6 },
    { model: 'Claude Haiku 5.5 (Max)', vendor: 'anthropic', intelligence: 36.5, costPerTaskUsd: 0.411, outputTokensPerSec: 249.5 },
  ]);
  assert.match(snapshot.AA_DISCLOSURE, /Fable 5\.2.*Default Fallback/);
  assert.match(snapshot.AA_SCOPE_NOTE, /129 models/);
});

test('missing speeds sort last and old agentic data stays explicitly unavailable', () => {
  const unmeasured = { model: 'Unmeasured', vendor: 'other', intelligence: 50, costPerTaskUsd: 1 };
  assert.equal(ranking.rankBy([...AA_MODELS, unmeasured], (model) => model.outputTokensPerSec, true).at(-1).m, unmeasured);
  assert.equal(ranking.agenticLeader(AA_MODELS), undefined);
  assert.match(snapshot.AA_AGENTIC_NOTE, /HTTP 404/);
  assert.match(snapshot.AA_AGENTIC_NOTE, /v5\.0\.2/);
  assert.match(snapshot.AA_SPEED_NOTE, /zero discrepancy/);
  assert.doesNotMatch(snapshot.AA_PRECISION, /0\.98|Treat.*as a tie/);
});

test('the July Opus effort ladder remains an unchanged, separately dated artifact', () => {
  assert.equal(snapshot.OPUS5_EFFORT_CAPTURED, '2026-07-27');
  assert.notEqual(snapshot.OPUS5_EFFORT_CAPTURED, snapshot.AA_SNAPSHOT);
  assert.deepEqual(snapshot.OPUS5_EFFORT_LADDER, [
    { effort: 'low', intelligence: 51.0, rankOf190: 23, costToRunIndexUsd: 556.06, outputTokensM: 12, ttftSeconds: 3.66 },
    { effort: 'medium', intelligence: 56.3, rankOf190: 8, costToRunIndexUsd: 1114.96, outputTokensM: 29, ttftSeconds: 5.88 },
    { effort: 'high', intelligence: 58.9, rankOf190: 5, costToRunIndexUsd: 1973.77, outputTokensM: 52, ttftSeconds: 21.67 },
    { effort: 'xhigh', intelligence: 60.1, rankOf190: 2, costToRunIndexUsd: 2909.91, outputTokensM: 76, ttftSeconds: 37.38 },
    { effort: 'max', intelligence: 60.7, rankOf190: 1, costToRunIndexUsd: 3835.51, outputTokensM: 100, ttftSeconds: 66.36 },
  ]);
});

const widgetSource = read('../src/widgets/ArtificialAnalysisPanel.tsx');
const require = createRequire(import.meta.url);
function renderPanel(metric = 'cost') {
  const module = { exports: {} };
  const imports = {
    '@/lib/artificial-analysis': snapshot,
    '@/lib/aa-rank': ranking,
    '@/lib/lmarena': arena,
    react: { ...React, useState: (initial) => React.useState(initial === 'cost' ? metric : initial) },
  };
  runInNewContext(compile(widgetSource, ts.ModuleKind.CommonJS), {
    module, exports: module.exports, require: (name) => imports[name] ?? require(name),
  });
  return renderToStaticMarkup(React.createElement(module.exports.default));
}
const hasClass = (node, value) => node.attrs?.some(({ name, value: classes }) => name === 'class' && classes.split(' ').includes(value));
function elements(node, predicate) {
  return [...(predicate(node) ? [node] : []), ...(node.childNodes ?? []).flatMap((child) => elements(child, predicate))];
}
const textContent = (node) => node.value ?? (node.childNodes ?? []).map(textContent).join('');

for (const metric of ['cost', 'intelligence', 'speed']) {
  test(`panel renders and ranks ${metric} with no Agentic leader or fabricated values`, () => {
    const html = renderPanel(metric);
    const doc = parseFragment(html);
    const buttons = elements(doc, (node) => node.tagName === 'button');
    assert.equal(buttons.length, 3);
    const pressed = buttons.filter((node) => node.attrs.some(({ name, value }) => name === 'aria-pressed' && value === 'true'));
    assert.equal(pressed.length, 1);
    assert.match(textContent(pressed[0]), { cost: /^Cost \/ task/, intelligence: /^Intelligence/, speed: /^Speed/ }[metric]);
    assert.equal(buttons.some((node) => textContent(node).includes('Agentic')), false);
    const rows = elements(doc, (node) => hasClass(node, 'aap-row'));
    assert.equal(rows.length, 10);
    const names = rows.map((row) => textContent(elements(row, (node) => hasClass(node, 'aap-mdname'))[0]));
    const first = metric === 'intelligence' ? 'Claude Fable 5.2 (Max, Default Fallback)' : 'Claude Haiku 5.5 (Max)';
    assert.equal(names[0], first);
    assert.doesNotMatch(html, /NaN|Infinity|capabilities\/agentic|0\.98|fair-use|v4\.1\.1/);
    assert.ok(html.includes(snapshot.AA_TERMS_URL));
    assert.match(html, /in this selection/);
    assert.match(html, /not the full leaderboard/);
  });
}
