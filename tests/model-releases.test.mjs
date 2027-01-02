import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { transform } from '@astrojs/compiler';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { parseFragment } from 'parse5';
import ts from 'typescript';

const source = readFileSync(new URL('../src/lib/model-releases.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const dataUrl = `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`;
const { MODEL_RELEASES, MODEL_RELEASES_CHECKED } = await import(dataUrl);

test('new models retain exact API identities, release dates, and source provenance', () => {
  assert.equal(MODEL_RELEASES_CHECKED, '2027-01-02');
  assert.deepEqual(MODEL_RELEASES.map((m) => m.modelId), [
    'grok-5-beta',
    'claude-opus-5-6',
    'claude-sonnet-5-6',
    'gemini-helium',
    'gpt-6.3-astra',
    'gemini-4-neon',
    'gpt-6.2-astra',
    'gpt-6.2-sol',
    'gemini-4-hydrogen',
    'claude-fable-5-2',
    'gemini-4-carbon',
    'claude-haiku-5-5',
    'claude-sonnet-5-5',
    'claude-opus-5-5',
    'gpt-6-astra',
    'claude-fable-5-1',
  ]);
  for (const model of MODEL_RELEASES) {
    assert.ok(model.released <= MODEL_RELEASES_CHECKED);
    assert.ok(model.sources.length >= 3);
    for (const source of model.sources) assert.equal(new URL(source.href).protocol, 'https:');
    assert.equal('tier' in model, false, 'launch evidence cannot assign a personal tier');
  }
});

test('pricing qualifiers and fallback boundaries remain adjacent to headline rates', () => {
  const byId = Object.fromEntries(MODEL_RELEASES.map((m) => [m.modelId, m]));
  const december = MODEL_RELEASES.slice(0, 5);
  assert.deepEqual(december.map(m => [m.released, m.inputPerMillion, m.outputPerMillion]), [
    ['2026-12-31', 1, 3],
    ['2026-12-21', 4, 20],
    ['2026-12-21', 2, 10],
    ['2026-12-18', 1.5, 7.5],
    ['2026-12-11', 8, 40],
  ]);
  assert.match(byId['grok-5-beta'].pricingNote, /beta.*256,000.*\$2 \/ \$6/i);
  assert.match(byId['claude-opus-5-6'].boundary, /fallback/i);
  assert.match(byId['claude-sonnet-5-6'].boundary, /thinking/i);
  assert.match(byId['gemini-helium'].context, /65,536/);
  assert.match(byId['gpt-6.3-astra'].pricingNote, /272,000.*\$16 \/ \$60/);
  const neon = byId['gemini-4-neon'];
  const carbon = byId['gemini-4-carbon'];
  const hydrogen = byId['gemini-4-hydrogen'];
  const astra62 = byId['gpt-6.2-astra'];
  const sol62 = byId['gpt-6.2-sol'];
  const fable52 = byId['claude-fable-5-2'];
  const haiku55 = byId['claude-haiku-5-5'];
  const astra6 = byId['gpt-6-astra'];
  const fable51 = byId['claude-fable-5-1'];

  assert.equal(neon.inputPerMillion, 3);
  assert.equal(neon.outputPerMillion, 15);
  assert.match(neon.pricingNote, /\$0\.15.*explicit caching is not supported/);
  assert.match(neon.availability, /No Free API tier/);

  assert.equal(carbon.inputPerMillion, 4);
  assert.equal(carbon.outputPerMillion, 20);
  assert.match(carbon.pricingNote, /effective Dec 1, 2026/);
  assert.match(carbon.boundary, /no xhigh/);

  assert.equal(hydrogen.inputPerMillion, 1.5);
  assert.equal(hydrogen.outputPerMillion, 7.5);
  assert.match(hydrogen.pricingNote, /Free tier/);

  assert.equal(astra62.inputPerMillion, 8);
  assert.equal(astra62.outputPerMillion, 40);
  assert.match(astra62.pricingNote, /\$0\.40\/MTok/);
  assert.match(astra62.pricingNote, /272K.*\$16 \/ \$60/);
  assert.match(astra62.boundary, /rejects reasoning\.effort set to "none"/);

  assert.equal(sol62.inputPerMillion, 2);
  assert.equal(sol62.outputPerMillion, 10);
  assert.match(sol62.pricingNote, /\$0\.10\/MTok/);
  assert.match(sol62.pricingNote, /272K.*\$4 \/ \$15/);

  assert.equal(fable52.inputPerMillion, 8);
  assert.equal(fable52.outputPerMillion, 40);
  assert.match(fable52.pricingNote, /Cache reads cost \$0\.20/);

  assert.match(haiku55.context, /128,000-token maximum output/);
  assert.match(haiku55.boundary, /100K prompt cliff/);

  assert.equal(astra6.inputPerMillion, 10);
  assert.equal(astra6.outputPerMillion, 50);
  assert.match(astra6.availability, /Legacy since GPT-6\.2 Astra/);
  assert.match(astra6.pricingNote, /272K.*whole request.*\$20.*\$75/);

  assert.equal(fable51.inputPerMillion, 10);
  assert.equal(fable51.outputPerMillion, 50);
  assert.match(fable51.pricingNote, /Cache reads cost \$0\.25/);
  assert.match(fable51.boundary, /fallback/);
  assert.match(fable51.boundary, /Restricted-access Mythos.*not interchangeable/);
});

test('current model notes remain visibly untested and expose stable navigation target', () => {
  const component = readFileSync(new URL('../src/components/CurrentModels.astro', import.meta.url), 'utf8');
  assert.match(component, /id="sec-models"/);
  assert.match(component, /editorial hypotheses/);
  assert.match(component, /evaluation is pending/);
  assert.match(component, /API context \/ maximum output/);
});

test('rendered cards keep each model rate, qualifier, boundary and sources together', async () => {
  const component = readFileSync(new URL('../src/components/CurrentModels.astro', import.meta.url), 'utf8');
  const compiled = await transform(component, {
    internalURL: import.meta.resolve('astro/compiler-runtime'),
    resolvePath: specifier => specifier,
  });
  // Resolve the one source alias in memory without a dev server or disk fixture.
  const renderedModule = ts.transpileModule(compiled.code, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    transformers: { before: [(context) => (root) => ts.visitEachChild(root, (node) => {
      if (ts.isImportDeclaration(node) && node.moduleSpecifier.text === '@/lib/model-releases') {
        return ts.factory.updateImportDeclaration(node, node.modifiers, node.importClause,
          ts.factory.createStringLiteral(dataUrl), node.attributes);
      }
      return node;
    }, context)] },
  });
  const { default: CurrentModels } = await import(`data:text/javascript;base64,${Buffer.from(renderedModule.outputText).toString('base64')}`);
  const container = await AstroContainer.create();
  const doc = parseFragment(await container.renderToString(CurrentModels));
  const elements = (node, tag) => [...(node.tagName === tag ? [node] : []), ...(node.childNodes ?? []).flatMap(child => elements(child, tag))];
  const text = (node) => node.value ?? (node.childNodes ?? []).map(text).join('');
  const cards = elements(doc, 'article');
  assert.equal(cards.length, MODEL_RELEASES.length);
  for (const [index, model] of MODEL_RELEASES.entries()) {
    const card = cards[index];
    const content = text(card);
    assert.equal(text(elements(card, 'h3')[0]), model.name);
    assert.ok(content.includes(model.modelId));
    assert.ok(content.includes(`$${model.inputPerMillion} / $${model.outputPerMillion} per million tokens.`));
    for (const field of ['availability', 'pricingNote', 'context', 'candidate', 'boundary']) {
      assert.ok(content.includes(model[field]), `${model.name} must render ${field} beside its rates`);
    }
    const links = elements(card, 'a').map(node => node.attrs.find(attr => attr.name === 'href')?.value);
    assert.deepEqual(links, model.sources.map(source => source.href));
  }
  assert.ok(text(doc).includes('evaluation is pending'));
  assert.ok(text(doc).includes('API context / maximum output'));
});
