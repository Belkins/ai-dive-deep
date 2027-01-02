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

test('snapshot is dated, attributed v5.1.1 public evidence, not a keyed data feed', () => {
  assert.equal(snapshot.AA_SNAPSHOT, '2027-01-02');
  assert.equal(snapshot.AA_INDEX_VERSION, 'Intelligence Index v5.1.1');
  assert.equal(AA_METHODOLOGY.version, 'v5.1.1');
  assert.equal(snapshot.AA_SOURCE_URL, 'https://artificialanalysis.ai/models');
  assert.equal(snapshot.AA_METHODOLOGY_URL, 'https://artificialanalysis.ai/methodology/intelligence-benchmarking');
  assert.equal(snapshot.AA_AGENTIC_URL, 'https://artificialanalysis.ai/agents/coding-agents');
  assert.equal(snapshot.AA_AGENTIC_METHODOLOGY_URL, 'https://artificialanalysis.ai/methodology/coding-agents-benchmarking/');
  assert.equal(snapshot.AA_TERMS_URL, 'https://artificialanalysis.ai/docs/legal/Terms-of-Use.pdf');
  assert.match(snapshot.AA_ATTRIBUTION, /Artificial Analysis \(2025\)/);
  assert.match(snapshot.AA_SCOPE_NOTE, /not the full leaderboard/);
});

test('nine benchmarks and equal category weights match the v5.1.1 methodology', () => {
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
  assert.ok(benches.includes('AutomationBench-AA v1.5 · 5%'));
  assert.ok(benches.includes('GDP.pdf v1.1 · 5%'));
  assert.ok(benches.includes('FrontierCode-AA 2.0 · 15%'));
  assert.ok(benches.includes('Terminal-Bench 4.1 · 10%'));
  assert.ok(benches.includes('Terminal-Bench-Science 0.1 · 15%'));
  assert.ok(benches.includes('FrontierPhysics · 10%'));
  assert.ok(benches.includes('HLE-Diamond · 10%'));
  assert.equal(benches.some((bench) => /GPQA|SciCode|AA-LCR|GDPval/.test(bench)), false);
  assert.ok(AA_METHODOLOGY.retired.includes('CritPt v2 (Hard Subset)'));
  assert.ok(AA_METHODOLOGY.retired.includes('GDPval-AA v2'));
  assert.match(AA_METHODOLOGY.changes, /not a like-for-like trend/);
});

test('the limited selection contains only verified same-effort numeric rows', () => {
  assert.equal(AA_MODELS.length, 13);
  assert.equal(new Set(AA_MODELS.map(({ model }) => model)).size, AA_MODELS.length);
  for (const row of AA_MODELS) {
    assert.ok(Object.hasOwn(arena.VENDOR_META, row.vendor));
    assert.ok(Number.isFinite(row.intelligence) && row.intelligence > 0 && row.intelligence <= 100);
    assert.ok(Number.isFinite(row.costPerTaskUsd) && row.costPerTaskUsd > 0);
    if (row.agentic !== undefined) {
      assert.ok(Number.isFinite(row.agentic) && row.agentic > 0 && row.agentic <= 100);
      assert.ok(row.agenticHarness, 'Coding Agent Index rows must identify the harness');
    }
    if (row.outputTokensPerSec !== undefined) assert.ok(Number.isFinite(row.outputTokensPerSec) && row.outputTokensPerSec > 0);
  }
  assert.deepEqual(AA_MODELS, [
    { model: 'Claude Opus 5.6 (Max, Default Fallback)', vendor: 'anthropic', intelligence: 65.2, agentic: 59.8, agenticHarness: 'Claude Code', costPerTaskUsd: 11.536, outputTokensPerSec: 119.5 },
    { model: 'Claude Fable 5.2 (Max, Default Fallback)', vendor: 'anthropic', intelligence: 61.9, agentic: 55.7, agenticHarness: 'Claude Code', costPerTaskUsd: 32.671, outputTokensPerSec: 107.3 },
    { model: 'GPT-6.3 Astra (max)', vendor: 'openai', intelligence: 61.5, agentic: 55.3, agenticHarness: 'Codex', costPerTaskUsd: 9.327, outputTokensPerSec: 48.2 },
    { model: 'Grok 5 (max)', vendor: 'xai', intelligence: 59.6, costPerTaskUsd: 6.965, outputTokensPerSec: 122.6 },
    { model: 'Gemini 4 Neon (xhigh)', vendor: 'google', intelligence: 59.4, agentic: 58.8, agenticHarness: 'Antigravity CLI', costPerTaskUsd: 10.791, outputTokensPerSec: 122.7 },
    { model: 'Claude Sonnet 5.6 (Max, Default Fallback)', vendor: 'anthropic', intelligence: 59.3, agentic: 57.3, agenticHarness: 'Claude Code', costPerTaskUsd: 7.962, outputTokensPerSec: 166.9 },
    { model: 'Gemini Helium (xhigh)', vendor: 'google', intelligence: 55.3, agentic: 50.1, agenticHarness: 'Antigravity CLI', costPerTaskUsd: 3.777, outputTokensPerSec: 234.8 },
    { model: 'GPT-6.2 Sol (max)', vendor: 'openai', intelligence: 53.8, agentic: 48.6, agenticHarness: 'Codex', costPerTaskUsd: 1.142, outputTokensPerSec: 81.0 },
    { model: 'Kimi K3.1 Pro (max)', vendor: 'moonshot', intelligence: 43.2, agentic: 48.6, agenticHarness: 'Kimi Code CLI', costPerTaskUsd: 4.553, outputTokensPerSec: 39.0 },
    { model: 'DeepSeek V4.1 Flash 1214 (max)', vendor: 'deepseek', intelligence: 39.6, agentic: 49.0, agenticHarness: 'DeepSeek Harness', costPerTaskUsd: 1.172, outputTokensPerSec: 231.5 },
    { model: 'Qwen4 Max', vendor: 'alibaba', intelligence: 39.4, costPerTaskUsd: 2.383, outputTokensPerSec: 90.5 },
    { model: 'Mistral 5 Flash (max)', vendor: 'mistral', intelligence: 36.7, agentic: 47.5, agenticHarness: 'Mistral Vibe', costPerTaskUsd: 0.966, outputTokensPerSec: 263.0 },
    { model: 'Amazon Ergo', vendor: 'amazon', intelligence: 35.1, costPerTaskUsd: 2.154, outputTokensPerSec: 337.7 },
  ]);
  assert.match(snapshot.AA_DISCLOSURE, /Opus 5\.6.*Fable 5\.2.*Sonnet 5\.6.*Default Fallback/);
  assert.match(snapshot.AA_SCOPE_NOTE, /Thirteen selected/);
});

test('missing metrics sort last and current Coding Agent Index provenance stays explicit', () => {
  const unmeasured = { model: 'Unmeasured', vendor: 'other', intelligence: 50, costPerTaskUsd: 1 };
  assert.equal(ranking.rankBy([...AA_MODELS, unmeasured], (model) => model.outputTokensPerSec, true).at(-1).m, unmeasured);
  assert.equal(ranking.agenticLeader(AA_MODELS).model, 'Claude Opus 5.6 (Max, Default Fallback)');
  assert.match(snapshot.AA_AGENTIC_NOTE, /Coding Agent Index.*v2\.1/);
  assert.match(snapshot.AA_AGENTIC_NOTE, /agent variant/);
  assert.match(snapshot.AA_SPEED_NOTE, /2027-01-02/);
  assert.doesNotMatch(snapshot.AA_PRECISION, /0\.98|±1%/);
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
function renderPanel(metric = 'intelligence') {
  const module = { exports: {} };
  const imports = {
    '@/lib/artificial-analysis': snapshot,
    '@/lib/aa-rank': ranking,
    '@/lib/lmarena': arena,
    react: {
      ...React,
      useState: (initial) => React.useState(['cost', 'intelligence', 'agentic', 'speed'].includes(initial) ? metric : initial),
    },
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

for (const metric of ['cost', 'intelligence', 'agentic', 'speed']) {
  test(`panel renders and ranks ${metric} with sourced values only`, () => {
    const html = renderPanel(metric);
    const doc = parseFragment(html);
    const buttons = elements(doc, (node) => node.tagName === 'button');
    assert.equal(buttons.length, 4);
    const pressed = buttons.filter((node) => node.attrs.some(({ name, value }) => name === 'aria-pressed' && value === 'true'));
    assert.equal(pressed.length, 1);
    assert.match(textContent(pressed[0]), { cost: /^Cost \/ task/, intelligence: /^Intelligence/, agentic: /^Agentic/, speed: /^Speed/ }[metric]);
    assert.equal(buttons.some((node) => textContent(node).includes('Agentic')), true);
    const rows = elements(doc, (node) => hasClass(node, 'aap-row'));
    assert.equal(rows.length, 13);
    const names = rows.map((row) => textContent(elements(row, (node) => hasClass(node, 'aap-mdname'))[0]));
    const first = {
      intelligence: 'Claude Opus 5.6 (Max, Default Fallback)',
      agentic: 'Claude Opus 5.6 (Max, Default Fallback)',
      cost: 'Mistral 5 Flash (max)',
      speed: 'Amazon Ergo',
    }[metric];
    assert.equal(names[0], first);
    if (metric === 'agentic') {
      const ranks = rows.map((row) => textContent(elements(row, (node) => hasClass(node, 'aap-rk'))[0]));
      assert.deepEqual(ranks.slice(-3), ['—', '—', '—']);
    }
    assert.doesNotMatch(html, /NaN|Infinity|capabilities\/agentic|0\.98|fair-use|v4\.1\.1|2026-12-02/);
    assert.ok(html.includes(snapshot.AA_TERMS_URL));
    assert.ok(html.includes(snapshot.AA_AGENTIC_URL));
    if (metric === 'agentic') assert.match(html, /Claude Code/);
    assert.match(html, /in this selection/);
    assert.match(html, /not the full leaderboard/);
  });
}
