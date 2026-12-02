import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

// Transpile in memory so these tests also run on Node 20 without TS stripping.
const source = readFileSync(new URL('../src/lib/lmarena.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const arenaLibrary = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
const { LMARENA, LMARENA_SNAPSHOT, LMARENA_MIRROR, ARENA_AGENT, ARENA_AGENT_META, LAB_CLAIMS, VENDOR_META } = arenaLibrary;
const board = id => LMARENA.find(category => category.id === id);

// Exact official HF dataset metadata and rounded leaders, captured 2026-12-02
// (Image-to-Code retains its dated 2026-09-05 single-sourced capture).
const published = [
  ['text', '2026-12-02', '2026-11-22T00:00:00.000Z', 427, 'Gemini 4 Carbon (High)', 1527],
  ['code', '2026-12-02', '2026-11-23T00:00:00.000Z', 162, 'Claude Fable 5.2 (xHigh)', 1822],
  ['image-to-code', '2026-09-05', '2026-08-25T00:00:00.000Z', 44, 'claude-opus-5-max', 1664],
  ['document', '2026-12-02', '2026-11-30T00:00:00.000Z', 48, 'Claude Fable 5.1 (Max)', 1514],
  ['vision', '2026-12-02', '2026-11-25T00:00:00.000Z', 170, 'Claude Fable 5 (High)', 1309],
  ['search', '2026-12-02', '2026-11-19T00:00:00.000Z', 45, 'Amazon-Web-Search-Agent', 1266],
  ['text-to-image', '2026-12-02', '2026-11-29T00:00:00.000Z', 88, 'GPT-Image-2.5 Sunburst', 1430],
  ['image-edit', '2026-12-02', '2026-11-29T00:00:00.000Z', 65, 'GPT-Image-2.5 Sunburst', 1519],
  ['text-to-video', '2026-12-02', '2026-11-30T00:00:00.000Z', 51, 'Gemini Omni 1.2 Flash', 1541],
  ['image-to-video', '2026-12-02', '2026-11-30T00:00:00.000Z', 51, 'Gemini Omni 1.2 Flash', 1510],
  ['video-to-video', '2026-12-02', '2026-11-10T00:00:00.000Z', 12, 'Wan 3.0', 1424],
];

test('all eleven boards retain exact primary cutoffs separately from capture dates', () => {
  assert.equal(LMARENA_SNAPSHOT, '2026-12-02');
  assert.deepEqual(LMARENA.map(category => category.id), published.map(row => row[0]));
  for (const [id, captured, cutoff, models, leader, score] of published) {
    const category = board(id);
    assert.equal(category.source.url, `https://arena.ai/leaderboard/${id}`);
    assert.equal(category.source.captured, captured);
    assert.equal(category.source.voteCutoffISOString, cutoff);
    assert.equal(category.source.totalModels, models);
    assert.ok(category.freshness.startsWith(`votes through ${cutoff.slice(0, 10)}`));
    assert.ok(Date.parse(cutoff) < Date.parse(`${category.source.captured}T00:00:00Z`));
    assert.equal(category.rows[0].model, leader);
    assert.equal(category.rows[0].score, score);
  }
  assert.equal(board('image-to-code').source.totalVotes, 110117);
  assert.match(board('image-to-code').freshness, /dated 2026-09-05 capture/);
  assert.match(board('image-to-code').note, /omits image_to_webdev/i);
  assert.equal(LMARENA_MIRROR, 'https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset');
});

test('board adjustments and renamed payload slugs are not silently mixed', () => {
  for (const category of LMARENA) {
    const mode = ['text', 'vision'].includes(category.id) ? 'style_control' : 'raw';
    assert.ok(category.source.snapshotId.endsWith(`-overall-${mode}/leaderboard-snapshots/latest`));
  }
  assert.match(board('text').note, /Style-controlled/);
  assert.match(board('vision').note, /Style-controlled/);
  assert.match(board('code').source.snapshotId, /\/webdev-overall-raw\//);
  assert.match(board('image-to-code').source.snapshotId, /\/image_to_webdev-overall-raw\//);
});

test('published ranks survive rounded score ties across boards', () => {
  for (const category of LMARENA) {
    assert.equal(category.rows.length, ['text', 'code'].includes(category.id) ? 12 : 10);
    assert.equal(new Set(category.rows.map(row => row.model)).size, category.rows.length);
    category.rows.forEach((row, index) => {
      assert.equal(row.rank, index + 1);
      assert.ok(Number.isInteger(row.score) && row.score > 1000);
      assert.ok(Object.hasOwn(VENDOR_META, row.vendor));
      assert.equal(Object.hasOwn(row, 'net'), false);
      if (index) assert.ok(category.rows[index - 1].score >= row.score);
    });
  }
  assert.deepEqual(board('text').rows.slice(2, 4).map(({ rank, model, score }) => [rank, model, score]), [
    [3, 'Gemini 4 Neon (High)', 1512],
    [4, 'Muse Wonder (Max)', 1512],
  ]);
  assert.deepEqual(board('text-to-video').rows.slice(4, 6).map(({ rank, model, score }) => [rank, model, score]), [
    [5, 'Grok Imagine Video 1.5', 1487],
    [6, 'Dreamina Seedance 2.5 (720p)', 1487],
  ]);
  assert.deepEqual(board('image-to-video').rows.slice(2, 4).map(({ rank, model, score }) => [rank, model, score]), [
    [3, 'MiniMax H3', 1495],
    [4, 'Dreamina Seedance 2.5 (720p)', 1495],
  ]);
});

test('late-2026 frontier models preserve effort labels and are never fabricated onto omitted boards', () => {
  assert.ok(board('text').rows.some(row => row.model === 'Gemini 4 Neon (High)' && row.rank === 3 && row.score === 1512));
  assert.ok(board('code').rows.some(row => row.model === 'Claude Fable 5.2 (xHigh)' && row.rank === 1 && row.score === 1822));
  assert.ok(board('code').rows.some(row => row.model === 'Gemini 4 Neon (xHigh)' && row.rank === 5 && row.score === 1765));
  assert.ok(board('code').rows.some(row => row.model === 'GPT-6.2 Astra (Max)' && row.rank === 7 && row.score === 1761));
  assert.ok(board('vision').rows.some(row => row.model === 'Claude Fable 5.2 (Max)' && row.rank === 2 && row.score === 1302));
  assert.equal(board('image-to-code').rows.some(row => /fable 5\.2|gpt-6\.2|gemini 4/i.test(row.model)), false);
  assert.match(board('image-to-code').note, /Do not transfer December/);
});

test('Agent preserves percentage CIs, published date and its separate metric', () => {
  assert.equal(ARENA_AGENT_META.source, 'https://arena.ai/leaderboard/agent');
  assert.equal(ARENA_AGENT_META.published, '2026-11-22');
  assert.equal(ARENA_AGENT_META.captured, '2026-12-02');
  assert.equal(ARENA_AGENT_META.lastUpdatedISOString, '2026-11-22T00:00:00.000Z');
  assert.equal(ARENA_AGENT_META.totalModels, 69);
  assert.equal(ARENA_AGENT_META.metric, 'Net Improvement Score');
  assert.deepEqual(ARENA_AGENT.map(row => [row.model, row.net]), [
    ['Claude Fable 5.2 (Max)', '27.44% \u00b1 3.00%'],
    ['Claude Opus 5.5 (Max)', '19.12% \u00b1 2.07%'],
    ['Gemini 4 Neon (High)', '18.29% \u00b1 2.50%'],
    ['Gemini 4 Carbon (High)', '16.13% \u00b1 0.69%'],
    ['Claude Sonnet 5.5 (Max)', '15.21% \u00b1 2.90%'],
    ['GPT-6 Astra (Max)', '14.64% \u00b1 2.04%'],
    ['GPT-6.2 Astra (Max)', '13.91% \u00b1 2.90%'],
    ['Claude Opus 5.5 (High)', '13.86% \u00b1 1.07%'],
    ['Gemini 4 Hydrogen (High)', '13.59% \u00b1 1.76%'],
    ['Claude Fable 5.1 (Max)', '13.15% \u00b1 2.08%'],
  ]);
  ARENA_AGENT.forEach((row, index) => {
    assert.equal(row.rank, index + 1);
    assert.equal(Object.hasOwn(row, 'score'), false);
    assert.ok(Object.hasOwn(VENDOR_META, row.vendor));
  });
});

test('historical lab claims stay dated and retain their fallback caveat', () => {
  for (const claim of LAB_CLAIMS) {
    assert.match(claim.source, /2026-07-/);
    assert.equal(claim.entries.some(row => /astra|fable.?5\.[12]|neon/i.test(row.model)), false);
  }
  const frontier = LAB_CLAIMS.find(claim => claim.bench === 'FrontierBench v0.1');
  assert.match(frontier.caveat, /Opus 4\.8 silently substituted/);
  assert.match(frontier.caveat, /4% of Opus 5/);
  assert.match(frontier.caveat, /26% of Fable 5/);
});

const widgetSource = readFileSync(new URL('../src/widgets/LMArenaLeaderboard.tsx', import.meta.url), 'utf8');
const compiledWidget = ts.transpileModule(widgetSource, {
  compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const require = createRequire(import.meta.url);
function renderBoard(category) {
  const exports = {};
  new Function('require', 'exports', compiledWidget)((name) => name === '@/lib/lmarena'
    ? { ...arenaLibrary, LMARENA: [category, ...LMARENA.filter(other => other.id !== category.id)] }
    : require(name), exports);
  return renderToStaticMarkup(createElement(exports.default));
}

test('widget preserves full configuration labels and board-specific provenance', () => {
  for (const category of LMARENA) {
    const html = renderBoard(category);
    assert.ok(html.includes(`href="${category.source.url}"`));
    assert.ok(html.includes(`href="${LMARENA_MIRROR}"`));
    assert.ok(html.includes('Hugging Face leaderboard dataset'));
    assert.ok(html.includes('Image-to-Code retains its dated 2026-09-05 single-sourced capture'));
    assert.doesNotMatch(html, /NaN|undefined/);
    for (const row of category.rows) {
      assert.ok(html.includes(`>${row.model}</div>`), row.model);
    }
    assert.match(html, /\.lmb-md\{[^}]*overflow-wrap:anywhere;white-space:normal/);
    assert.match(html, /grid-template-columns:28px minmax\(0,1fr\) 54px/);
    assert.doesNotMatch(html, /text-overflow:ellipsis/);
    assert.doesNotMatch(html, /a gap operators rarely feel in practice/);
  }
});

test('top-ten callout excludes rows eleven and twelve and qualifies the inference', () => {
  const html = renderBoard(board('text'));
  assert.match(html, /holds 6 of the top 10 here/);
  assert.match(html, /top 10 is 26 points/);
  assert.match(html, /spread alone does not establish a statistically resolved ranking/);
  assert.doesNotMatch(html, /top 10 is 29 points/);
});
