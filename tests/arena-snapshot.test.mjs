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

// Exact official HF dataset metadata and rounded leaders, captured 2027-01-02.
// Image-to-WebDev is verified from Arena's canonical board because it is absent
// from the HF feed.
const published = [
  ['text', '2027-01-02', '2026-12-28T00:00:00.000Z', 437, 'https://arena.ai/leaderboard/chat/text', 'GPT-6.3 Astra (Max)', 1551],
  ['code', '2027-01-02', '2026-12-29T00:00:00.000Z', 180, 'https://arena.ai/leaderboard/code/webdev', 'GPT-6.3 Astra (Max)', 1933],
  ['image-to-code', '2027-01-02', '2026-12-28T00:00:00.000Z', 77, 'https://arena.ai/leaderboard/code/image-to-webdev', 'GPT-6.3 Astra (Max)', 1872],
  ['document', '2027-01-02', '2026-12-28T00:00:00.000Z', 55, 'https://arena.ai/leaderboard/chat/document', 'GPT-6.3 Astra (Max)', 1578],
  ['vision', '2027-01-02', '2026-12-28T00:00:00.000Z', 181, 'https://arena.ai/leaderboard/chat/vision', 'GPT-6.3 Astra (Max)', 1361],
  ['search', '2027-01-02', '2026-11-19T00:00:00.000Z', 45, 'https://arena.ai/leaderboard/chat/search', 'Amazon-Web-Search-Agent', 1266],
  ['text-to-image', '2027-01-02', '2026-12-29T00:00:00.000Z', 91, 'https://arena.ai/leaderboard/image/text-to-image', 'GPT-Image-2.5 Sunburst', 1429],
  ['image-edit', '2027-01-02', '2026-12-29T00:00:00.000Z', 68, 'https://arena.ai/leaderboard/image/image-edit/single-image', 'GPT-Image-2.5 Sunburst', 1517],
  ['text-to-video', '2027-01-02', '2026-12-22T00:00:00.000Z', 53, 'https://arena.ai/leaderboard/video/text-to-video', 'Muse Video 2', 1612],
  ['image-to-video', '2027-01-02', '2026-12-22T00:00:00.000Z', 53, 'https://arena.ai/leaderboard/video/image-to-video', 'Muse Video 2', 1584],
  ['video-to-video', '2027-01-02', '2026-12-22T00:00:00.000Z', 14, 'https://arena.ai/leaderboard/video/video-edit', 'Muse Video 2', 1454],
];

test('all eleven boards retain publication dates separately from capture dates', () => {
  assert.equal(LMARENA_SNAPSHOT, '2027-01-02');
  assert.deepEqual(LMARENA.map(category => category.id), published.map(row => row[0]));
  for (const [id, captured, publishedDate, models, url, leader, score] of published) {
    const category = board(id);
    assert.equal(category.source.url, url);
    assert.equal(category.source.captured, captured);
    assert.equal(category.source.publishedISOString, publishedDate);
    assert.equal(category.source.totalModels, models);
    assert.ok(category.freshness.startsWith(`published ${publishedDate.slice(0, 10)}`));
    assert.ok(Date.parse(publishedDate) < Date.parse(`${category.source.captured}T00:00:00Z`));
    assert.equal(category.rows[0].model, leader);
    assert.equal(category.rows[0].score, score);
  }
  assert.equal(board('image-to-code').source.totalVotes, 255931);
  assert.match(board('image-to-code').freshness, /Arena Image-to-WebDev/);
  assert.match(board('image-to-code').note, /Arena calls this board Image-to-WebDev/i);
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
    assert.equal(category.rows.length, ['search', 'image-to-code'].includes(category.id) ? 10 : 12);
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
    [3, 'Gemini 4 Argon (High)', 1523],
    [4, 'Gemini 4 Neon (xHigh)', 1519],
  ]);
  assert.deepEqual(board('text-to-video').rows.slice(6, 8).map(({ rank, model, score }) => [rank, model, score]), [
    [7, 'Grok Imagine Video 1.5', 1487],
    [8, 'Dreamina Seedance 2.5 (720p)', 1487],
  ]);
  assert.deepEqual(board('image-to-video').rows.slice(3, 5).map(({ rank, model, score }) => [rank, model, score]), [
    [4, 'MiniMax H3', 1498],
    [5, 'kling-4.0-20261103', 1498],
  ]);
});

test('late-2026 frontier models preserve effort labels and are never fabricated onto omitted boards', () => {
  assert.ok(board('text').rows.some(row => row.model === 'GPT-6.3 Astra (Max)' && row.rank === 1 && row.score === 1551));
  assert.ok(board('code').rows.some(row => row.model === 'Claude Opus 5.6 (Max)' && row.rank === 2 && row.score === 1914));
  assert.ok(board('code').rows.some(row => row.model === 'Kimi K3.2 Flash (Max)' && row.rank === 7 && row.score === 1772));
  assert.ok(board('code').rows.some(row => row.model === 'GPT-6.2 Astra (Max)' && row.rank === 6 && row.score === 1778));
  assert.ok(board('vision').rows.some(row => row.model === 'GPT-6.3 Astra (Max)' && row.rank === 1 && row.score === 1361));
  assert.ok(board('image-to-code').rows.some(row => row.model === 'GPT-6.3 Astra (Max)' && row.rank === 1 && row.score === 1872));
  assert.match(board('image-to-code').note, /screenshot tasks/);
});

test('Agent preserves anchored index CIs, published date and its separate metric', () => {
  assert.equal(ARENA_AGENT_META.source, 'https://arena.ai/leaderboard/agent');
  assert.equal(ARENA_AGENT_META.published, '2026-12-28');
  assert.equal(ARENA_AGENT_META.captured, '2027-01-02');
  assert.equal(ARENA_AGENT_META.lastUpdatedISOString, '2026-12-28T00:00:00.000Z');
  assert.equal(ARENA_AGENT_META.totalModels, 82);
  assert.equal(ARENA_AGENT_META.metric, 'Agent Arena Index Score');
  assert.deepEqual(ARENA_AGENT.map(row => [row.model, row.score, row.ci]), [
    ['Claude Fable 5.2 (Max)', 1441, '1,416–1,466'],
    ['GPT-6.3 Astra (Max)', 1395, '1,369–1,421'],
    ['Claude Opus 5.5 (Max)', 1383, '1,354–1,412'],
    ['Claude Opus 5.6 (High)', 1380, '1,362–1,397'],
    ['Claude Sonnet 5.6 (Max)', 1349, '1,326–1,373'],
    ['Gemini 4 Neon (xHigh)', 1336, '1,320–1,353'],
    ['Gemini 4 Carbon (High)', 1313, '1,305–1,321'],
    ['GPT-6.3 Astra (Medium)', 1309, '1,284–1,333'],
    ['Claude Sonnet 5.5 (Max)', 1308, '1,265–1,351'],
    ['Gemini Helium (xHigh)', 1284, '1,261–1,307'],
  ]);
  assert.deepEqual(ARENA_AGENT.map(row => [row.model, row.net]), [
    ['Claude Fable 5.2 (Max)', '34.16% ± 2.51%'],
    ['GPT-6.3 Astra (Max)', '29.54% ± 2.57%'],
    ['Claude Opus 5.5 (Max)', '28.41% ± 2.90%'],
    ['Claude Opus 5.6 (High)', '28.05% ± 1.71%'],
    ['Claude Sonnet 5.6 (Max)', '25.01% ± 2.31%'],
    ['Gemini 4 Neon (xHigh)', '23.70% ± 1.67%'],
    ['Gemini 4 Carbon (High)', '21.39% ± 0.80%'],
    ['GPT-6.3 Astra (Medium)', '20.93% ± 2.40%'],
    ['Claude Sonnet 5.5 (Max)', '20.86% ± 4.30%'],
    ['Gemini Helium (xHigh)', '18.44% ± 2.27%'],
  ]);
  ARENA_AGENT.forEach((row, index) => {
    assert.equal(row.rank, index + 1);
    assert.ok(Number.isInteger(row.score) && row.score > 1000);
    assert.match(row.ci, /^\d{1,3}(?:,\d{3})?–\d{1,3}(?:,\d{3})?$/);
    assert.ok(Object.hasOwn(VENDOR_META, row.vendor));
  });
  assert.equal(ARENA_AGENT[9].preliminary, true);
  assert.match(ARENA_AGENT_META.legacyMetric, /Net Improvement Score/);
  assert.match(ARENA_AGENT_META.note, /intervals.*overlap/i);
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
    assert.ok(html.includes('We verified Image-to-WebDev directly on Arena'));
    assert.ok(html.includes('updated 2026-12-31'));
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
  assert.match(html, /holds 5 of the top 10 here/);
  assert.match(html, /top 10 is 50 points/);
  assert.match(html, /spread alone does not establish a statistically resolved ranking/);
  assert.doesNotMatch(html, /top 10 is 29 points/);
});
