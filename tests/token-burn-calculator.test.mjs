import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadTs } from './helpers/load-ts.mjs';

const modelReleases = loadTs(new URL('../src/lib/model-releases.ts', import.meta.url));
const aaSnapshot = loadTs(new URL('../src/lib/artificial-analysis.ts', import.meta.url));
const calculatorMod = loadTs(new URL('../src/widgets/TokenBurnCalculator.tsx', import.meta.url));

const {
  default: TokenBurnCalculator,
  FRONTIER_PRESETS,
  PRESET_BY_ID,
  COMPARISON_PAIRS,
  calculateMonthlyBurn,
  calculatePairComparison,
} = calculatorMod;

test('all 8 frontier presets match model-releases.ts and artificial-analysis.ts to the decimal', () => {
  assert.equal(FRONTIER_PRESETS.length, 8);
  const expectedIds = [
    'claude-haiku-5-5',
    'claude-sonnet-5-5',
    'claude-opus-5-5',
    'claude-fable-5-2',
    'gpt-6.2-astra',
    'gpt-6.2-sol',
    'gemini-4-neon',
    'gemini-4-hydrogen',
  ];
  assert.deepEqual(FRONTIER_PRESETS.map((p) => p.id), expectedIds);

  const releaseById = new Map(modelReleases.MODEL_RELEASES.map((m) => [m.modelId, m]));
  const aaByPrefix = (name) => aaSnapshot.AA_MODELS.find((m) => m.model.startsWith(name));

  for (const preset of FRONTIER_PRESETS) {
    const release = releaseById.get(preset.id);
    assert.ok(release, `Missing MODEL_RELEASES row for ${preset.id}`);
    assert.equal(preset.inputPerMillion, release.inputPerMillion);
    assert.equal(preset.outputPerMillion, release.outputPerMillion);

    // Verify cached input dollar rate matches the rate documented in model-releases.ts pricingNote
    const expectedCacheStr =
      preset.cachedInputPerMillion < 0.1 && preset.cachedInputPerMillion !== 0.01
        ? `$${preset.cachedInputPerMillion.toFixed(3)}`
        : `$${preset.cachedInputPerMillion.toFixed(2)}`;
    assert.ok(
      release.pricingNote.includes(expectedCacheStr),
      `${preset.id} cached rate ${expectedCacheStr} not found in pricingNote: ${release.pricingNote}`,
    );

    const aa = aaByPrefix(release.name);
    assert.ok(aa, `Missing AA_MODELS row for ${release.name}`);
    assert.equal(preset.aaIntelligence, aa.intelligence);
    assert.equal(preset.aaCostPerTaskUsd, aa.costPerTaskUsd);
  }

  // Exact verified rates for the 3 preserved Claude 5.5 tiers + 5 added frontier presets
  assert.equal(PRESET_BY_ID['claude-haiku-5-5'].cachedInputPerMillion, 0.01);
  assert.equal(PRESET_BY_ID['claude-sonnet-5-5'].cachedInputPerMillion, 0.10);
  assert.equal(PRESET_BY_ID['claude-opus-5-5'].cachedInputPerMillion, 0.20);
  assert.equal(PRESET_BY_ID['claude-fable-5-2'].cachedInputPerMillion, 0.20);
  assert.equal(PRESET_BY_ID['gpt-6.2-astra'].cachedInputPerMillion, 0.40);
  assert.equal(PRESET_BY_ID['gpt-6.2-sol'].cachedInputPerMillion, 0.10);
  assert.equal(PRESET_BY_ID['gemini-4-neon'].cachedInputPerMillion, 0.15);
  assert.equal(PRESET_BY_ID['gemini-4-hydrogen'].cachedInputPerMillion, 0.075);
});

test('6.6x ($8/$40) and 9.9x ($2/$10) AA v5.0.2 comparison ratios compute cleanly across volume range', () => {
  assert.ok(COMPARISON_PAIRS.some((p) => p.leftId === 'gpt-6.2-astra' && p.rightId === 'claude-fable-5-2'));
  assert.ok(COMPARISON_PAIRS.some((p) => p.leftId === 'gpt-6.2-sol' && p.rightId === 'claude-sonnet-5-5'));

  const flagship = calculatePairComparison('gpt-6.2-astra', 'claude-fable-5-2', 1000);
  assert.equal(flagship.sameSticker, true);
  assert.equal(flagship.costRatio.toFixed(1), '6.6');
  assert.equal(flagship.outTokenRatio.toFixed(1), '6.7');
  assert.equal(flagship.cheaper.id, 'gpt-6.2-astra');
  assert.equal(Number(flagship.leftMonth.toFixed(2)), 3998);
  assert.equal(Number(flagship.rightMonth.toFixed(2)), 26539);
  assert.equal(Number(flagship.monthlyDelta.toFixed(2)), 22541);

  const workhorse = calculatePairComparison('gpt-6.2-sol', 'claude-sonnet-5-5', 1000);
  assert.equal(workhorse.sameSticker, true);
  assert.equal(workhorse.costRatio.toFixed(1), '9.9');
  assert.equal(workhorse.outTokenRatio.toFixed(1), '7.1');
  assert.equal(workhorse.cheaper.id, 'gpt-6.2-sol');
  assert.equal(Number(workhorse.intelligenceDelta.toFixed(1)), 2.6);

  const scaled10k = calculatePairComparison('gpt-6.2-sol', 'claude-sonnet-5-5', 10000);
  assert.equal(Number(scaled10k.monthlyDelta.toFixed(2)), Number((workhorse.monthlyDelta * 10).toFixed(2)));

  const neonVsOpus = calculatePairComparison('gemini-4-neon', 'claude-opus-5-5', 1000);
  assert.equal(neonVsOpus.sameSticker, false);
  assert.equal(neonVsOpus.cheaper.id, 'gemini-4-neon');
  assert.equal(Math.round(neonVsOpus.cheaperPctSavings), 36);
  assert.equal(Number(neonVsOpus.intelligenceDelta.toFixed(1)), 2.4);
});

test('daily token burn math preserves Claude 5.5 mix and handles all 8 single-model presets cleanly', () => {
  const mix = calculateMonthlyBurn({
    dailyInputM: 120,
    dailyOutputM: 30,
    cacheHitPct: 78,
    activeModel: 'claude-5.5-mix',
    sonnetPct: 80,
    opusPct: 15,
  });
  assert.equal(mix.haikuPct, 5);
  for (const val of Object.values(mix)) {
    assert.ok(Number.isFinite(val) && val >= 0, `Expected finite non-negative number, got ${val}`);
  }
  assert.ok(mix.noCacheMonth > mix.month, 'Caching must reduce monthly spend');
  assert.equal(Number(mix.monthTokensB.toFixed(1)), 4.5);

  for (const preset of FRONTIER_PRESETS) {
    const res = calculateMonthlyBurn({
      dailyInputM: 100,
      dailyOutputM: 20,
      cacheHitPct: 80,
      activeModel: preset.id,
      sonnetPct: 80,
      opusPct: 15,
    });
    assert.ok(Number.isFinite(res.month) && res.month > 0);
    assert.ok(Number.isFinite(res.tokensPerDollar) && res.tokensPerDollar > 0);
    assert.ok(res.noCacheMonth > res.month);
  }
});

test('SSR renders both calculator modes cleanly with zero NaN/Infinity/undefined and valid theme tokens', () => {
  const compareHtml = renderToStaticMarkup(React.createElement(TokenBurnCalculator, { initialMode: 'compare' }));
  const burnHtml = renderToStaticMarkup(React.createElement(TokenBurnCalculator, { initialMode: 'burn' }));

  for (const html of [compareHtml, burnHtml]) {
    assert.doesNotMatch(html, /\bNaN\b|\bInfinity\b|\bundefined\b/);
    assert.doesNotMatch(html, /var\(--border\)/);
  }

  assert.match(compareHtml, /6\.6x invoice gap/);
  assert.match(compareHtml, /GPT-6\.2 Astra/);
  assert.match(compareHtml, /Claude Fable 5\.2/);
  assert.match(compareHtml, /Sol vs Sonnet 5\.5/);
  assert.match(compareHtml, /\$3,998/);
  assert.match(compareHtml, /\$26,539/);

  assert.match(burnHtml, /Haiku 5\.5/);
  assert.match(burnHtml, /Sonnet 5\.5/);
  assert.match(burnHtml, /Opus 5\.5/);
  assert.match(burnHtml, /Fable 5\.2/);
  assert.match(burnHtml, /Gemini 4 Neon/);
  assert.match(burnHtml, /Gemini 4 Hydrogen/);
  assert.match(burnHtml, /Without prompt caching/);

  const widgetSource = readFileSync(new URL('../src/widgets/TokenBurnCalculator.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(widgetSource, /var\(--border\)/);
  assert.doesNotMatch(widgetSource, /#fff\b|#ffffff\b/i);
});

test('Chapter 61 embeds TokenBurnCalculator directly after Part 1 table', () => {
  const ch61 = readFileSync(new URL('../src/content/chapters/61-sticker-price-lies.mdx', import.meta.url), 'utf8');
  const expectedImport = ["import TokenBurnCalculator from '@/widgets/TokenBurnCalculator", "tsx';"].join('.');
  assert.ok(ch61.includes(expectedImport), 'Chapter 61 must import TokenBurnCalculator');
  assert.match(ch61, /<TokenBurnCalculator client:visible \/>/);
  const tableEnd = ch61.indexOf('GPT-6 Luna (Max)');
  const widgetPos = ch61.indexOf('<TokenBurnCalculator client:visible />');
  const receiptsPos = ch61.indexOf('Four receipts jump straight off that table:');
  assert.ok(tableEnd > 0 && widgetPos > tableEnd && receiptsPos > widgetPos);
});
