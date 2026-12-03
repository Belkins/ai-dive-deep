import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadTs } from './helpers/load-ts.mjs';

const mod = loadTs(new URL('../src/widgets/DataValueEstimator.tsx', import.meta.url));
const {
  default: DataValueEstimator,
  DATA_ASSET_CATEGORIES,
  DEFAULT_DILIGENCE,
  calculateDataEstimate,
  formatIndicativeRange,
} = mod;

test('all 8 verified Q4 2026 Price Index asset categories are present and compute clean "to" ranges', () => {
  assert.equal(DATA_ASSET_CATEGORIES.length, 8);
  const expectedIds = [
    'standing-code-repo',
    'task-grade-repo',
    'real-code-tasks',
    'agent-trajectories',
    'labeled-eval-sets',
    'company-archive',
    'parametric-cad',
    'shipped-game',
  ];
  assert.deepEqual(DATA_ASSET_CATEGORIES.map((c) => c.id), expectedIds);

  for (const cat of DATA_ASSET_CATEGORIES) {
    const out = calculateDataEstimate(cat.id, cat.defaultUnits, DEFAULT_DILIGENCE);
    assert.equal(out.blocked, false);
    assert.ok(Number.isFinite(out.lowTotalUsd) && out.lowTotalUsd > 0);
    assert.ok(Number.isFinite(out.highTotalUsd) && out.highTotalUsd >= out.lowTotalUsd);
    assert.match(out.formattedRange, /\$[\d,]+M?\s+to\s+\$[\d,]+M?\+?/);
    assert.ok(cat.confidence === 'Medium' || cat.confidence === 'Low');
    assert.ok(cat.source.length > 5);
  }

  assert.equal(formatIndicativeRange(185000, 1000000, true), '$185,000 to $1M+');
  assert.equal(formatIndicativeRange(150, 1500, false), '$150 to $1,500');
});

test('hard diligence gates return "$0 until remediated" when IP title or PII/secrets hygiene fails', () => {
  const noIp = calculateDataEstimate('task-grade-repo', 3, {
    ...DEFAULT_DILIGENCE,
    cleanIpTitle: false,
  });
  assert.equal(noIp.blocked, true);
  assert.equal(noIp.headlineValue, '$0 until remediated');
  assert.equal(noIp.lowTotalUsd, 0);
  assert.equal(noIp.highTotalUsd, 0);
  assert.equal(noIp.blockers.length, 1);

  const rawSecrets = calculateDataEstimate('company-archive', 1, {
    ...DEFAULT_DILIGENCE,
    scrubbedPiiSecrets: false,
  });
  assert.equal(rawSecrets.blocked, true);
  assert.equal(rawSecrets.headlineValue, '$0 until remediated');
  assert.equal(rawSecrets.blockers.length, 1);

  const bothFailed = calculateDataEstimate('standing-code-repo', 10, {
    ...DEFAULT_DILIGENCE,
    cleanIpTitle: false,
    scrubbedPiiSecrets: false,
  });
  assert.equal(bothFailed.blocked, true);
  assert.equal(bothFailed.blockers.length, 2);

  const squashed = calculateDataEstimate('standing-code-repo', 10, {
    ...DEFAULT_DILIGENCE,
    fullHistory: false,
  });
  assert.equal(squashed.blocked, false);
  assert.ok(squashed.highTotalUsd < 15000, 'squashed git history should discount baseline');

  const liveStream = calculateDataEstimate('standing-code-repo', 10, {
    ...DEFAULT_DILIGENCE,
    liveAccessOption: true,
  });
  assert.ok(liveStream.highTotalUsd > 15000, 'live-access option should add uplift');
});

test('SSR renders estimator cleanly in normal and blocked states with semantic tokens only', () => {
  const normalHtml = renderToStaticMarkup(React.createElement(DataValueEstimator));
  const blockedHtml = renderToStaticMarkup(
    React.createElement(DataValueEstimator, {
      initialCategory: 'task-grade-repo',
      initialUnits: 2,
      initialDiligence: { cleanIpTitle: false },
    }),
  );

  for (const html of [normalHtml, blockedHtml]) {
    assert.doesNotMatch(html, /\bNaN\b|\bInfinity\b|\bundefined\b/);
    assert.doesNotMatch(html, /var\(--border\)/);
    assert.match(html, /Indicative estimate, not an offer\./);
    assert.match(html, /https:\/\/rightmark\.ai\/repo-check\//);
    assert.match(html, /https:\/\/rightmark\.ai\/price-index\//);
  }

  assert.match(normalHtml, /\$1,500 to \$15,000/);
  assert.match(normalHtml, /Medium confidence/);
  assert.match(blockedHtml, /\$0 until remediated/);

  const source = readFileSync(new URL('../src/widgets/DataValueEstimator.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /var\(--border\)/);
  assert.doesNotMatch(source, /#fff\b|#ffffff\b/i);
});

test('Chapter 60 imports and embeds DataValueEstimator right after the Q4 2026 Price Index table', () => {
  const ch60 = readFileSync(new URL('../src/content/chapters/60-data-gold-rush.mdx', import.meta.url), 'utf8');
  const expectedImport = ["import DataValueEstimator from '@/widgets/DataValueEstimator", "tsx';"].join('.');
  assert.ok(ch60.includes(expectedImport), 'Chapter 60 must import DataValueEstimator');
  assert.match(ch60, /<DataValueEstimator client:visible \/>/);
  const boundaryPos = ch60.indexOf('Boundary note: Every row above is an');
  const widgetPos = ch60.indexOf('<DataValueEstimator client:visible />');
  const nextProsePos = ch60.indexOf('Read the top four rows together');
  assert.ok(boundaryPos > 0 && widgetPos > boundaryPos && nextProsePos > widgetPos);
});
