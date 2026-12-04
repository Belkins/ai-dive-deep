import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadTs } from './helpers/load-ts.mjs';

const mod = loadTs(new URL('../src/widgets/AtlasConfigBuilder.tsx', import.meta.url));
const {
  default: AtlasConfigBuilder,
  DEFAULT_ATLAS_CONFIG,
  ATLAS_PRESETS,
  buildAtlasPack,
} = mod;

test('all Atlas presets build complete non-empty prompt, rules, and checklist packs', () => {
  assert.equal(ATLAS_PRESETS.length, 3);
  for (const preset of ATLAS_PRESETS) {
    const out = buildAtlasPack(preset.config);
    assert.ok(out.setupPrompt.includes(preset.config.agentName));
    assert.ok(out.customRules.includes('PRE-APPROVED WITHOUT ASKING'));
    assert.ok(out.customRules.includes('Take Over'));
    assert.ok(out.checklist.includes('chatgpt.com/dots'));
    assert.ok(out.fullPack.includes(out.setupPrompt));
    assert.ok(out.activeCount >= 4 && out.activeCount <= 7);
  }
});

test('fail-closed Custom Rules require human Take Over and never instruct CAPTCHA bypass', () => {
  const out = buildAtlasPack(DEFAULT_ATLAS_CONFIG);
  assert.match(out.customRules, /FAIL-CLOSED/);
  assert.match(out.customRules, /human-verification gate: pause cleanly and hand me cloud-browser Take Over/);
  assert.doesNotMatch(out.fullPack.toLowerCase(), /bypass captcha|solve captcha/);
});

test('blank agent name falls back safely to Atlas and disables optional blocks cleanly', () => {
  const minimal = buildAtlasPack({
    ...DEFAULT_ATLAS_CONFIG,
    agentName: '   ',
    localCodexBridge: false,
    slackDraftOnly: false,
    voiceStandupLoop: false,
    geoAndCheckoutLink: false,
  });
  assert.match(minimal.setupPrompt, /Your name is Atlas/);
  assert.doesNotMatch(minimal.setupPrompt, /SLACK DRAFT-ONLY/);
  assert.doesNotMatch(minimal.setupPrompt, /CLOUD LINUX \+ LOCAL CODEX/);
  assert.equal(minimal.activeCount, 3);
});

test('AtlasConfigBuilder renders cleanly via SSR with zero forbidden CSS tokens', () => {
  const html = renderToStaticMarkup(React.createElement(AtlasConfigBuilder));
  assert.match(html, /OpenAI Dots/);
  assert.match(html, /Copy Full Pack/);
  assert.match(html, /7\/7 practices active/);
  const src = readFileSync(new URL('../src/widgets/AtlasConfigBuilder.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /var\(--border\)/);
  assert.doesNotMatch(src, /#fff\b/i);
});
