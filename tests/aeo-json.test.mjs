import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { loadTs } from './helpers/load-ts.mjs';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');

const benchmarksRoute = loadTs(new URL('../src/pages/benchmarks.json.ts', import.meta.url));
const deprecationsRoute = loadTs(new URL('../src/pages/deprecations.json.ts', import.meta.url));
const { AA_ATTRIBUTION, AA_TERMS_URL, AA_MODELS, AA_INDEX_VERSION, AA_SNAPSHOT, AA_AGENTIC_URL } = loadTs(new URL('../src/lib/artificial-analysis.ts', import.meta.url));
const { LMARENA_SNAPSHOT } = loadTs(new URL('../src/lib/lmarena.ts', import.meta.url));
const { MODEL_RELEASES } = loadTs(new URL('../src/lib/model-releases.ts', import.meta.url));
const { MODEL_TIERS, MODEL_TIERS_UPDATED } = loadTs(new URL('../src/lib/model-tiers.ts', import.meta.url));
const { UPCOMING_CLIFFS } = loadTs(new URL('../src/lib/deprecations.ts', import.meta.url));
const { LEARNING_PATHS } = loadTs(new URL('../src/lib/library.ts', import.meta.url));
const { buildFigurePermalink, sanitizePngFilename, EXPORT_WIDTH, EXPORT_HEIGHT, WATERMARK_TEXT } = loadTs(
  new URL('../src/lib/figure-export.ts', import.meta.url),
);

test('/benchmarks.json emits valid machine-readable JSON with AA attribution, terms, Arena, releases, and tiers', async () => {
  const res = await benchmarksRoute.GET({});
  assert.equal(res.status, 200);
  assert.match(res.headers.get('Content-Type') || '', /application\/json/);
  const data = JSON.parse(await res.text());

  assert.equal(data.canonicalUrl, 'https://dive.vladyslavpodoliako.com/benchmarks.json');
  assert.equal(data.modelReleases.count, MODEL_RELEASES.length);
  assert.equal(data.artificialAnalysis.attribution, AA_ATTRIBUTION);
  assert.equal(data.artificialAnalysis.termsUrl, AA_TERMS_URL);
  assert.deepEqual(data.artificialAnalysis.models, AA_MODELS);
  assert.equal(data.artificialAnalysis.indexVersion, AA_INDEX_VERSION);
  assert.equal(data.artificialAnalysis.capturedDate, AA_SNAPSHOT);
  assert.equal(data.artificialAnalysis.codingAgents.sourceUrl, AA_AGENTIC_URL);
  assert.match(data.artificialAnalysis.codingAgents.note, /Coding Agent Index/);
  assert.equal(data.lmarena.snapshotDate, LMARENA_SNAPSHOT);
  assert.equal(data.lmarena.boards.length, 11);
  assert.match(data.lmarena.dateNote, /deprecated voteCutoffISOString.*Neither field gives the time of the last vote/);
  for (const { source } of data.lmarena.boards) {
    assert.ok(source.publishedISOString);
    assert.equal(source.voteCutoffISOString, source.publishedISOString, 'legacy date alias');
  }
  assert.equal(data.lmarena.agentBoard[0].score, 1441);
  assert.equal(data.lmarena.agentBoard[0].net, '34.16% ± 2.51%');
  assert.match(data.lmarena.agentMeta.legacyMetric, /Net Improvement Score/);
  assert.equal(data.operatorModelTiers.updatedDate, MODEL_TIERS_UPDATED);
  assert.deepEqual(data.operatorModelTiers.tiers.SSS, MODEL_TIERS.SSS);
});

test('/deprecations.json emits all tracked cliffs in lockstep with scripts/numbers-ledger.json', async () => {
  const res = await deprecationsRoute.GET({});
  assert.equal(res.status, 200);
  assert.match(res.headers.get('Content-Type') || '', /application\/json/);
  const data = JSON.parse(await res.text());

  assert.equal(data.canonicalUrl, 'https://dive.vladyslavpodoliako.com/deprecations.json');
  assert.equal(data.totalCliffs, UPCOMING_CLIFFS.length);

  const ids = data.cliffs.map((c) => c.id);
  for (const required of [
    'gemini-4-argon-deprecation',
    'gemini-3-8-flash-2x-hike',
    'cnsa-2-0-new-acquisitions',
    'openai-dots-enterprise-billing',
  ]) {
    assert.ok(ids.includes(required), `missing cliff ${required}`);
  }

  const ledger = JSON.parse(read('../scripts/numbers-ledger.json'));
  const ledgerIds = (ledger.upcoming_cliffs || []).map((c) => c.id);
  assert.deepEqual(ledgerIds, ids, 'numbers-ledger.json upcoming_cliffs must match src/lib/deprecations.ts');
});

test('llms.txt links both /benchmarks.json and /deprecations.json', () => {
  const src = read('../src/pages/llms.txt.ts');
  assert.ok(src.includes('${SITE}/benchmarks.json'), 'llms.txt must link /benchmarks.json');
  assert.ok(src.includes('${SITE}/deprecations.json'), 'llms.txt must link /deprecations.json');
});

test('December 2026 sprint tracks are present in library.ts and /about/ derives chapter count dynamically', () => {
  const ids = LEARNING_PATHS.map((p) => p.id);
  for (const id of ['post-ai-crypto', 'cut-ai-bill', 'openai-dots-atlas', 'swarm-data-gold-rush']) {
    assert.ok(ids.includes(id), `missing Dec 2026 track ${id}`);
  }
  const about = read('../src/pages/about.astro');
  assert.ok(!about.includes('Forty-six chapters'), '/about/ must not hardcode Forty-six chapters');
  assert.ok(about.includes('{CHAPTERS.length} chapters'), '/about/ must use CHAPTERS.length');
});

test('Footer newsletter CTA passes per-page utm_source=playbook & utm_campaign without touching colophon link', () => {
  const footer = read('../src/components/Footer.astro');
  const newsletterPart = footer.slice(0, footer.indexOf('<footer'));
  const colophonPart = footer.slice(footer.indexOf('<footer'));
  assert.ok(newsletterPart.includes('name="utm_source" value="playbook"'));
  assert.ok(newsletterPart.includes('name="utm_campaign" value={campaignSlug}'));
  assert.ok(newsletterPart.includes('href={newsletterCtaHref}'));
  assert.ok(
    colophonPart.includes('<li><a href="https://www.vladsnewsletter.com" target="_blank" rel="noopener">Newsletter</a></li>'),
    'colophon Newsletter link must remain plain without UTM params',
  );
});

test('figure-export builds clean #fig- permalinks and PNG filenames', () => {
  assert.equal(EXPORT_WIDTH, 1600);
  assert.equal(EXPORT_HEIGHT, 900);
  assert.equal(WATERMARK_TEXT, 'dive.vladyslavpodoliako.com');
  assert.equal(
    buildFigurePermalink('https://dive.vladyslavpodoliako.com/', '/chapters/62-post-ai-cryptography/', '62-post-ai-cryptography-1'),
    'https://dive.vladyslavpodoliako.com/chapters/62-post-ai-cryptography/#fig-62-post-ai-cryptography-1',
  );
  assert.equal(sanitizePngFilename('62-post-ai-cryptography-1'), '62-post-ai-cryptography-1.png');
});
