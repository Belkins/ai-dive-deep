import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadTs } from './helpers/load-ts.mjs';

const modelReleases = loadTs(new URL('../src/lib/model-releases.ts', import.meta.url));
const aaSnapshot = loadTs(new URL('../src/lib/artificial-analysis.ts', import.meta.url));
const routerMod = loadTs(new URL('../src/widgets/ModelEffortRouter.tsx', import.meta.url));

const {
  default: ModelEffortRouter,
  WORKLOAD_OPTIONS,
  CONTEXT_BAND_OPTIONS,
  GOAL_OPTIONS,
  ROUTER_MODELS,
  resolveModelRoute,
} = routerMod;

test('all 9 router models align to the decimal with model-releases.ts and artificial-analysis.ts', () => {
  const releaseById = new Map(modelReleases.MODEL_RELEASES.map((m) => [m.modelId, m]));
  const aaByPrefix = (name) => aaSnapshot.AA_MODELS.find((m) => m.model.startsWith(name));

  for (const spec of Object.values(ROUTER_MODELS)) {
    const rel = releaseById.get(spec.id);
    assert.ok(rel, `Missing MODEL_RELEASES entry for ${spec.id}`);
    assert.equal(spec.inputPerMillion, rel.inputPerMillion);
    assert.equal(spec.outputPerMillion, rel.outputPerMillion);

    const aa = aaByPrefix(rel.name);
    assert.ok(aa, `Missing AA_MODELS entry for ${rel.name}`);
    assert.equal(spec.aaIntelligence, aa.intelligence);
    assert.equal(spec.aaCostPerTaskUsd, aa.costPerTaskUsd);
  }
});

test('all 7 workloads x 3 context bands x 3 goals resolve cleanly with zero NaN/Infinity/undefined', () => {
  assert.equal(WORKLOAD_OPTIONS.length, 7);
  assert.equal(CONTEXT_BAND_OPTIONS.length, 3);
  assert.equal(GOAL_OPTIONS.length, 3);

  let count = 0;
  for (const w of WORKLOAD_OPTIONS) {
    for (const c of CONTEXT_BAND_OPTIONS) {
      for (const g of GOAL_OPTIONS) {
        const res = resolveModelRoute(w.id, c.id, g.id);
        count++;
        assert.ok(res.primaryModel && res.primaryModel.id);
        assert.ok(['low', 'medium', 'high', 'xhigh', 'max'].includes(res.effortDial));
        assert.ok(res.receiptLabel.length > 5);
        assert.ok(res.receiptCost.length > 3);
        assert.ok(res.overthinkingGuard.length > 20);
        assert.ok(res.orchestratorSplit.length > 20);
        assert.ok(res.copyableRule.includes(`primary_model: ${res.primaryModel.id}`));
        const serialized = JSON.stringify(res);
        assert.doesNotMatch(serialized, /\bNaN\b|\bInfinity\b|\bundefined\b/);
      }
    }
  }
  assert.equal(count, 63);
});

test('Zapier Ops recommends Neon low ($0.40) and warns of $2.21 failed xhigh spend', () => {
  const opsCost = resolveModelRoute('ops', 'under-100k', 'cost');
  assert.equal(opsCost.primaryModel.id, 'gemini-4-neon');
  assert.equal(opsCost.effortDial, 'low');
  assert.match(opsCost.receiptLabel, /68\.0%/);
  assert.match(opsCost.receiptCost, /\$0\.40/);
  assert.match(opsCost.overthinkingGuard, /\$2\.21/);
  assert.match(opsCost.overthinkingGuard, /\$1\.29/);
});

test('100K Haiku 5x cliff and 272K GPT-6.2 cliff alerts trigger and reroute automatically', () => {
  // Under 100K cost triage uses Haiku 5.5
  const triageUnder100k = resolveModelRoute('triage', 'under-100k', 'cost');
  assert.equal(triageUnder100k.primaryModel.id, 'claude-haiku-5-5');

  // 100K-272K triggers Haiku 5x cliff alert and shifts cost triage away from Haiku 5.5
  const triage100k = resolveModelRoute('triage', '100k-272k', 'cost');
  assert.notEqual(triage100k.primaryModel.id, 'claude-haiku-5-5');
  assert.equal(triage100k.primaryModel.id, 'gemini-4-hydrogen');
  assert.ok(
    triage100k.cliffAlerts.some((a) => a.severity === 'warn' && /100K.*5x/i.test(a.title) && /\$0\.50\/\$2\.50/.test(a.detail)),
    'must warn about Haiku 5.5 100K 5x cliff',
  );

  // 272K-1M triggers GPT-6.2 272K cliff alert and reroutes coding/science off GPT-6.2 onto flat-1M models
  const codingUnder272k = resolveModelRoute('coding', '100k-272k', 'cost');
  assert.equal(codingUnder272k.primaryModel.id, 'gpt-6.2-sol');

  const codingOver272k = resolveModelRoute('coding', '272k-1m', 'cost');
  assert.equal(codingOver272k.primaryModel.id, 'gemini-4-neon');
  assert.ok(
    codingOver272k.cliffAlerts.some((a) => a.severity === 'warn' && /272K.*GPT-6\.2/i.test(a.title) && /\$16\/\$60/.test(a.detail)),
    'must warn about GPT-6.2 272K whole-request cliff',
  );
});

test('SSR renders cleanly with zero NaN/Infinity/undefined, semantic CSS tokens, and shared copy feedback', () => {
  const html = renderToStaticMarkup(React.createElement(ModelEffortRouter));
  assert.doesNotMatch(html, /\bNaN\b|\bInfinity\b|\bundefined\b/);
  assert.doesNotMatch(html, /var\(--border\)/);
  assert.match(html, /Which Model \+ Effort Dial Right Now\?/);
  assert.match(html, /Gemini 4 Neon/);
  assert.match(html, /effort: low/);
  assert.match(html, /\$0\.40/);
  assert.match(html, /Copy Routing Rule/);

  const widgetSource = readFileSync(new URL('../src/widgets/ModelEffortRouter.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(widgetSource, /var\(--border\)/);
  assert.doesNotMatch(widgetSource, /#fff\b|#ffffff\b/i);
  assert.doesNotMatch(widgetSource, /navigator\.clipboard/);
  assert.match(widgetSource, /COPY_FAILURE_MESSAGE/);
  assert.match(widgetSource, /<CopyLiveRegion message=/);
});

test('Chapter 59 embeds ModelEffortRouter directly after the Zapier / effort-dial decision matrix', () => {
  const ch59 = readFileSync(new URL('../src/content/chapters/59-gemini-4-neon.mdx', import.meta.url), 'utf8');
  const expectedImport = ["import ModelEffortRouter from '@/widgets/ModelEffortRouter", "tsx';"].join('.');
  assert.ok(ch59.includes(expectedImport), 'Chapter 59 must import ModelEffortRouter');
  assert.match(ch59, /<ModelEffortRouter client:visible \/>/);

  const matrixPos = ch59.indexOf('routing Operations to Neon `low` (`$0.40`)');
  const widgetPos = ch59.indexOf('<ModelEffortRouter client:visible />');
  const nextSectionPos = ch59.indexOf('### 5. Cyber defense loops');
  assert.ok(matrixPos > 0 && widgetPos > matrixPos && nextSectionPos > widgetPos);
});
