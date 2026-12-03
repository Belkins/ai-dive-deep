import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(read('src/lib/chapters.ts'), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { CHAPTERS, PARTS, SECTIONS, getNeighbors } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
const additions = ['49-gpt-6-astra', '50-claude-fable-5-1'];

const { outputText: changelogJs } = ts.transpileModule(read('src/lib/changelog.ts'), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { CHANGELOG } = await import(`data:text/javascript;base64,${Buffer.from(changelogJs).toString('base64')}`);
const { outputText: screenshotsJs } = ts.transpileModule(read('src/lib/screenshots.ts'), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { SCREENSHOTS } = await import(`data:text/javascript;base64,${Buffer.from(screenshotsJs).toString('base64')}`);
// SCREENSHOTS is generated at build time and CI runs these tests first, so a figure check also looks for the file.
const onDisk = id => existsSync(new URL(`../public/screens/${SCREENSHOTS[id]}`, import.meta.url));
const { outputText: glossaryJs } = ts.transpileModule(read('src/lib/glossary.ts'), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { glossary } = await import(`data:text/javascript;base64,${Buffer.from(glossaryJs).toString('base64')}`);

test('every registered chapter has its file, its number, exactly one part and at least one section, in number order', () => {
  const numbers = CHAPTERS.map(chapter => chapter.number);
  assert.deepEqual(numbers, [...numbers].sort((a, b) => a - b), 'CHAPTERS must be sorted by number: the contents lists and feeds follow list order');
  assert.equal(new Set(numbers).size, numbers.length, 'chapter numbers must be unique');
  for (const chapter of CHAPTERS) {
    const content = read(`src/content/chapters/${chapter.slug}.mdx`);
    assert.match(content, new RegExp(`^number: ${chapter.number}$`, 'm'), `${chapter.slug}: frontmatter number`);
    assert.match(content, new RegExp(`^slug: ['"]?${chapter.slug}['"]?$`, 'm'), `${chapter.slug}: frontmatter slug`);
    assert.equal(PARTS.filter(part => part.slugs.includes(chapter.slug)).length, 1, `${chapter.slug}: exactly one part`);
    assert.ok(SECTIONS.some(section => section.slugs.includes(chapter.slug)), `${chapter.slug}: at least one section`);
  }
});

test('chapter 51 is wired: neighbours, both figures and every glossary key', () => {
  const slug = '51-jev-system-one';
  assert.equal(getNeighbors('50-claude-fable-5-1').next.slug, slug);
  assert.equal(getNeighbors(slug).prev.slug, '50-claude-fable-5-1');
  assert.equal(getNeighbors(slug).next.slug, '54-claude-opus-5-5');
  const content = read(`src/content/chapters/${slug}.mdx`);
  for (const id of [...content.matchAll(/id="([^"]+)"/g)].map(m => m[1])) {
    assert.ok(id in SCREENSHOTS, `figure id ${id} must have a file in public/screens/`);
    assert.ok(onDisk(id), `figure file ${SCREENSHOTS[id]} must exist in public/screens/`);
  }
  for (const term of [...content.matchAll(/<GlossaryTerm term="([^"]+)"/g)].map(m => m[1])) {
    assert.ok(term in glossary, `glossary term "${term}" must be a key in glossary.ts`);
  }
});

test('chapter 52 is wired: neighbours, every figure and every glossary key', () => {
  const slug = '52-what-agents-cant-see';
  assert.equal(getNeighbors(slug).prev.slug, '48-traffic-graph-that-lies');
  assert.equal(getNeighbors(slug).next.slug, '53-first-real-caller');
  const content = read(`src/content/chapters/${slug}.mdx`);
  for (const id of [...content.matchAll(/id="([^"]+)"/g)].map(m => m[1])) {
    assert.ok(id in SCREENSHOTS, `figure id ${id} must have a file in public/screens/`);
    assert.ok(onDisk(id), `figure file ${SCREENSHOTS[id]} must exist in public/screens/`);
  }
  for (const term of [...content.matchAll(/<GlossaryTerm term="([^"]+)"/g)].map(m => m[1])) {
    assert.ok(term in glossary, `glossary term "${term}" must be a key in glossary.ts`);
  }
});

test('chapter 53 is wired: neighbours, every figure and every glossary key', () => {
  const slug = '53-first-real-caller';
  assert.equal(getNeighbors(slug).prev.slug, '52-what-agents-cant-see');
  assert.equal(getNeighbors(slug).next.slug, '58-conductor-never-codes');
  assert.equal(PARTS.find(part => part.slugs.includes(slug)).key, 'V', 'the chapter hero shows the Part V pill');
  assert.ok(SECTIONS.find(section => section.key === 'building').slugs.includes(slug), 'listed under Building Products');
  const content = read(`src/content/chapters/${slug}.mdx`);
  const ids = [...content.matchAll(/id="([^"]+)"/g)].map(m => m[1]);
  assert.ok(ids.length > 0, 'the chapter must carry its figures');
  for (const id of ids) {
    assert.ok(id in SCREENSHOTS, `figure id ${id} must have a file in public/screens/`);
    assert.ok(onDisk(id), `figure file ${SCREENSHOTS[id]} must exist in public/screens/`);
  }
  for (const term of [...content.matchAll(/<GlossaryTerm term="([^"]+)"/g)].map(m => m[1])) {
    assert.ok(term in glossary, `glossary term "${term}" must be a key in glossary.ts`);
  }
});

const guides55 = ['54-claude-opus-5-5', '55-claude-sonnet-5-5'];

test('chapters 54 and 55 are wired: neighbours, Part VI, Team + Tier, figures and glossary keys', () => {
  assert.equal(getNeighbors(guides55[0]).prev.slug, '51-jev-system-one');
  assert.equal(getNeighbors(guides55[0]).next.slug, guides55[1]);
  assert.equal(getNeighbors(guides55[1]).next.slug, '59-gemini-4-neon');
  for (const slug of guides55) {
    assert.equal(PARTS.find(part => part.slugs.includes(slug)).key, 'VI', `${slug}: sits with the other model guides in Part VI`);
    assert.ok(SECTIONS.find(section => section.key === 'resources').slugs.includes(slug), `${slug}: listed under Team + Tier`);
    const content = read(`src/content/chapters/${slug}.mdx`);
    const ids = [...content.matchAll(/id="([^"]+)"/g)].map(m => m[1]);
    assert.ok(ids.length > 0, `${slug}: the measured chapter must carry its chart`);
    for (const id of ids) {
      assert.ok(id in SCREENSHOTS, `figure id ${id} must have a file in public/screens/`);
      assert.ok(onDisk(id), `figure file ${SCREENSHOTS[id]} must exist in public/screens/`);
    }
    for (const term of [...content.matchAll(/<GlossaryTerm term="([^"]+)"/g)].map(m => m[1])) {
      assert.ok(term in glossary, `glossary term "${term}" must be a key in glossary.ts`);
    }
  }
});

test('chapter 56 is wired: neighbours, Part VI and AI Agents beside Chapter 39, figures and glossary keys', () => {
  const slug = '56-skill-leaderboard';
  assert.equal(getNeighbors(slug).prev.slug, '59-gemini-4-neon');
  assert.equal(getNeighbors(slug).next, null);
  assert.equal(PARTS.find(part => part.slugs.includes(slug)).key, 'VI', 'the chapter hero shows the Part VI pill');
  const agents = SECTIONS.find(section => section.key === 'agents');
  assert.ok(agents.slugs.includes(slug) && agents.slugs.includes('39-skills-you-should-steal'), 'listed under AI Agents with the chapter it follows up');
  const content = read(`src/content/chapters/${slug}.mdx`);
  // The board's numbers are a one-day snapshot; without the dated callout they read as current.
  assert.match(content, /title="Evidence status: 2026-10-02"/, 'the evidence callout must carry the snapshot date');
  assert.ok(content.includes('/chapters/39-skills-you-should-steal/'), 'the sequel must link back to Chapter 39');
  const ids = [...content.matchAll(/id="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(ids.slice().sort(), [1, 2, 3].map(n => `${slug}-${n}`), 'all three charts are placed');
  for (const id of ids) {
    assert.ok(id in SCREENSHOTS, `figure id ${id} must have a file in public/screens/`);
    assert.ok(onDisk(id), `figure file ${SCREENSHOTS[id]} must exist in public/screens/`);
  }
  for (const term of [...content.matchAll(/<GlossaryTerm term="([^"]+)"/g)].map(m => m[1])) {
    assert.ok(term in glossary, `glossary term "${term}" must be a key in glossary.ts`);
  }
});

test('chapter 57 is wired: neighbours, Part IV beside Chapter 16, Claude beside Chapter 20, the latest edition banner, figures and glossary keys', () => {
  const slug = '57-claude-code-mods';
  assert.equal(getNeighbors(slug).prev.slug, '16-hooks-subagents');
  assert.equal(getNeighbors(slug).next.slug, '37-context-files');
  const part = PARTS.find(item => item.slugs.includes(slug));
  assert.equal(part.key, 'IV', 'the chapter hero shows the Part IV pill');
  assert.equal(part.slugs[part.slugs.indexOf(slug) - 1], '16-hooks-subagents', 'it follows the hooks chapter it is the sequel to');
  const claude = SECTIONS.find(section => section.key === 'claude');
  assert.equal(claude.slugs[claude.slugs.indexOf(slug) - 1], '20-terminal-windows', 'listed under Claude beside running six sessions');
  const content = read(`src/content/chapters/${slug}.mdx`);
  // The mods were hours old when written; without the dated callout the chapter reads as a usage report.
  assert.match(content, /title="Evidence status: 2026-10-03"/, 'the evidence callout must carry the build date');
  for (const href of ['/chapters/16-hooks-subagents/', '/chapters/20-terminal-windows/', '/terminal-setup/']) {
    assert.ok(content.includes(href), `the chapter must link to ${href}`);
  }
  // Search and answer engines quote the opening: it has to name the thing and define it on its own.
  const frontmatter = content.split('---')[1];
  assert.match(frontmatter, /^title: ".*Claude Code Mods.*"$/m, 'the page <title> comes from the chapter title');
  const seoDescription = frontmatter.match(/^seoDescription: "(.*)"$/m)?.[1] ?? '';
  assert.ok(seoDescription.includes('Claude Code mods') && seoDescription.length <= 160, 'seoDescription names the query within 160 characters');
  const body = content.split('---').slice(2).join('---');
  const opening = body.split(/\n\s*\n/).map(block => block.trim()).find(block => block && !block.startsWith('import '));
  assert.ok(opening.startsWith('A Claude Code mod is'), 'the first paragraph is the definition');
  assert.ok(opening.split(/\s+/).length <= 60, 'the definition stands alone in 60 words or fewer');
  // Answer engines quote the comparison; without it the "how do mods differ" heading has nothing under it.
  const lines = content.split('\n');
  const header = lines.findIndex(line => line.startsWith('|') && line.includes('| Draws UI |'));
  assert.ok(header >= 0, 'the comparison table has its header');
  const end = lines.findIndex((line, i) => i > header && !line.startsWith('|'));
  const firstColumn = lines.slice(header + 2, end).map(line => line.split('|')[1].trim());
  assert.deepEqual(firstColumn, ['Mod', 'Settings hook', 'Skill', 'MCP server', 'Status line'], 'the comparison table compares exactly these five');
  const ids = [...content.matchAll(new RegExp(`id="(${slug}-\\d+)"`, 'g'))].map(m => m[1]);
  assert.deepEqual(ids.slice().sort(), [1, 2, 3].map(n => `${slug}-${n}`), 'all three figures are placed');
  for (const id of ids) {
    assert.ok(id in SCREENSHOTS, `figure id ${id} must have a file in public/screens/`);
    assert.ok(onDisk(id), `figure file ${SCREENSHOTS[id]} must exist in public/screens/`);
  }
  for (const term of [...content.matchAll(/<GlossaryTerm term="([^"]+)"/g)].map(m => m[1])) {
    assert.ok(term in glossary, `glossary term "${term}" must be a key in glossary.ts`);
  }
  const edition = CHANGELOG.find(entry => entry.edition === 'Edition 19');
  assert.equal(edition?.date, '2026-10-03', 'Edition 19 ships the chapter');
  assert.ok(edition.shipped.some(line => line.startsWith('Chapter 57: Claude Code Mods.')));
});

test('chapter 58 is wired: neighbours, Part V and Building Products after Chapter 53, the dated evidence callout, the playbook link, figures and glossary keys', () => {
  const slug = '58-conductor-never-codes';
  assert.equal(getNeighbors(slug).prev.slug, '53-first-real-caller');
  assert.equal(getNeighbors(slug).next.slug, '10-wild-stuff');
  const part = PARTS.find(item => item.slugs.includes(slug));
  assert.equal(part.key, 'V', 'the chapter hero shows the Part V pill');
  assert.equal(part.slugs[part.slugs.indexOf(slug) - 1], '53-first-real-caller', 'it follows the last build story in Part V');
  const building = SECTIONS.find(section => section.key === 'building');
  assert.equal(building.slugs[building.slugs.indexOf(slug) - 1], '53-first-real-caller', 'listed under Building Products after Chapter 53');
  const content = read(`src/content/chapters/${slug}.mdx`);
  // The page <title> is built from the frontmatter title, and #60 requires it to name the chapter.
  assert.match(content.split('---')[1], /^title: "The Conductor Never Codes"$/m, 'the page <title> comes from the chapter title');
  // Every count is a snapshot of sessions that were still running on 12 October; without the dated callout the numbers read as current.
  assert.match(content, /title="Evidence status: 2026-10-12"/, 'the evidence callout must carry the snapshot date');
  // The ledger is introduced from Chapter 28, the closer goes back to Chapter 25, and the templates live on the playbook page.
  for (const href of ['/chapters/28-failure-receipts/', '/chapters/25-evals-or-hope/', '/swarm-build-playbook/']) {
    assert.ok(content.includes(href), `the chapter must link to ${href}`);
  }
  assert.equal((content.match(/\(\/swarm-build-playbook\/\)/g) ?? []).length, 2, 'the playbook is linked from section 2 and from the ledger');
  const ids = [...content.matchAll(new RegExp(`id="(${slug}-\\d+)"`, 'g'))].map(m => m[1]);
  assert.deepEqual(ids.slice().sort(), [1, 2, 3].map(n => `${slug}-${n}`), 'all three figures are placed');
  for (const id of ids) {
    assert.ok(id in SCREENSHOTS, `figure id ${id} must have a file in public/screens/`);
    assert.ok(onDisk(id), `figure file ${SCREENSHOTS[id]} must exist in public/screens/`);
  }
  for (const term of [...content.matchAll(/<GlossaryTerm term="([^"]+)"/g)].map(m => m[1])) {
    assert.ok(term in glossary, `glossary term "${term}" must be a key in glossary.ts`);
  }
  const edition = CHANGELOG.find(entry => entry.edition === 'Edition 20');
  assert.equal(edition?.date, '2026-10-12', 'Edition 20 ships the chapter');
  assert.ok(edition.shipped.some(line => line.startsWith('Chapter 58: The Conductor Never Codes.')), 'a shipped line names the chapter');
});

test('chapter 59 is wired: neighbours, Part VI, Team + Tier and AI Agents, dated evidence callout, discovery links, figures, glossary keys, and Edition 21', () => {
  const slug = '59-gemini-4-neon';
  assert.equal(getNeighbors(slug).prev.slug, '55-claude-sonnet-5-5');
  assert.equal(getNeighbors(slug).next.slug, '56-skill-leaderboard');
  const part = PARTS.find(item => item.slugs.includes(slug));
  assert.equal(part.key, 'VI', 'the chapter hero shows the Part VI pill');
  assert.ok(SECTIONS.find(section => section.key === 'resources').slugs.includes(slug), 'listed under Team + Tier');
  assert.ok(SECTIONS.find(section => section.key === 'agents').slugs.includes(slug), 'listed under AI Agents');
  const content = read(`src/content/chapters/${slug}.mdx`);
  assert.match(content.split('---')[1], /^title: "Gemini 4 Neon for Real Work"$/m, 'the page <title> comes from the chapter title');
  assert.match(content, /title="Evidence status: 2026-12-02"/, 'the evidence callout must carry the source check date');
  assert.doesNotMatch(content, /^\s*- \[[xX]\]/m, 'proposed workflows must not read as completed checks');
  assert.doesNotMatch(content, /TODO|TBD/);
  for (const href of ['/chapters/58-conductor-never-codes/', '/tier-list/', '/research-notes/#the-data-gold-rush-what-ai-labs-pay-for-private-data']) {
    assert.ok(content.includes(href), `the chapter must link to ${href}`);
  }
  for (const file of ['src/pages/index.astro', 'src/pages/tier-list.astro']) {
    assert.ok(read(file).includes(`/chapters/${slug}/`), `${file} must link to /chapters/${slug}/`);
  }
  const ids = [...content.matchAll(new RegExp(`id="(${slug}-\\d+)"`, 'g'))].map(m => m[1]);
  assert.deepEqual(ids.slice().sort(), [1, 2].map(n => `${slug}-${n}`), 'both figures are placed');
  for (const id of ids) {
    assert.ok(id in SCREENSHOTS, `figure id ${id} must have a file in public/screens/`);
    assert.ok(onDisk(id), `figure file ${SCREENSHOTS[id]} must exist in public/screens/`);
  }
  for (const term of [...content.matchAll(/<GlossaryTerm term="([^"]+)"/g)].map(m => m[1])) {
    assert.ok(term in glossary, `glossary term "${term}" must be a key in glossary.ts`);
  }
  const edition = CHANGELOG.find(entry => entry.edition === 'Edition 21');
  assert.equal(edition?.date, '2026-12-02', 'Edition 21 ships the chapter');
  assert.ok(edition.shipped.some(line => line.startsWith('Chapter 59: Gemini 4 Neon for Real Work.')), 'a shipped line names Chapter 59');
});

test('chapter 60 is wired: neighbours, Part VI, Security and Team + Tier, dated evidence callout, discovery links, figures, glossary keys, and Edition 22', () => {
  const slug = '60-data-gold-rush';
  assert.equal(getNeighbors(slug).prev.slug, '28-failure-receipts');
  assert.equal(getNeighbors(slug).next.slug, '24-tier-list');
  const part = PARTS.find(item => item.slugs.includes(slug));
  assert.equal(part.key, 'VI', 'the chapter hero shows the Part VI pill');
  assert.ok(SECTIONS.find(section => section.key === 'resources').slugs.includes(slug), 'listed under Team + Tier');
  assert.ok(SECTIONS.find(section => section.key === 'security').slugs.includes(slug), 'listed under Security');
  const content = read(`src/content/chapters/${slug}.mdx`);
  assert.match(content.split('---')[1], /^title: "The Data Gold Rush"$/m, 'the page <title> comes from the chapter title');
  assert.match(content, /title="Evidence status: 2026-12-03"/, 'the evidence callout must carry the source check date');
  assert.doesNotMatch(content, /^\s*- \[[xX]\]/m, 'proposed checklists must not read as completed checks');
  assert.doesNotMatch(content, /TODO|TBD/);
  for (const href of ['/chapters/58-conductor-never-codes/', '/chapters/59-gemini-4-neon/', '/chapters/61-sticker-price-lies/', '/research-notes/#the-data-gold-rush-what-ai-labs-pay-for-private-data']) {
    assert.ok(content.includes(href), `the chapter must link to ${href}`);
  }
  for (const file of ['src/pages/index.astro', 'src/pages/tier-list.astro']) {
    assert.ok(read(file).includes(`/chapters/${slug}/`), `${file} must link to /chapters/${slug}/`);
  }
  const ids = [...content.matchAll(new RegExp(`id="(${slug}-\\d+)"`, 'g'))].map(m => m[1]);
  assert.deepEqual(ids.slice().sort(), [1, 2].map(n => `${slug}-${n}`), 'both figures are placed');
  for (const id of ids) {
    assert.ok(id in SCREENSHOTS, `figure id ${id} must have a file in public/screens/`);
    assert.ok(onDisk(id), `figure file ${SCREENSHOTS[id]} must exist in public/screens/`);
  }
  for (const term of [...content.matchAll(/<GlossaryTerm term="([^"]+)"/g)].map(m => m[1])) {
    assert.ok(term in glossary, `glossary term "${term}" must be a key in glossary.ts`);
  }
  const edition = CHANGELOG.find(entry => entry.edition === 'Edition 22');
  assert.equal(edition?.date, '2026-12-03', 'Edition 22 ships the chapter');
  assert.ok(edition.shipped.some(line => line.startsWith('Chapter 60: The Data Gold Rush.')), 'a shipped line names Chapter 60');
});

test('chapter 61 is wired: neighbours, Part V after Chapter 29, Building Products and Team + Tier, dated evidence callout, discovery links, figures, glossary keys, and Edition 22', () => {
  const slug = '61-sticker-price-lies';
  assert.equal(getNeighbors(slug).prev.slug, '29-cost-economics');
  assert.equal(getNeighbors(slug).next.slug, '30-sdk-direct');
  const part = PARTS.find(item => item.slugs.includes(slug));
  assert.equal(part.key, 'V', 'the chapter hero shows the Part V pill');
  assert.ok(SECTIONS.find(section => section.key === 'building').slugs.includes(slug), 'listed under Building Products');
  assert.ok(SECTIONS.find(section => section.key === 'resources').slugs.includes(slug), 'listed under Team + Tier');
  const content = read(`src/content/chapters/${slug}.mdx`);
  assert.match(content.split('---')[1], /^title: "Sticker Price Lies"$/m, 'the page <title> comes from the chapter title');
  assert.match(content, /title="Evidence status: 2026-12-03"/, 'the evidence callout must carry the source check date');
  assert.doesNotMatch(content, /^\s*- \[[xX]\]/m, 'proposed checklists must not read as completed checks');
  assert.doesNotMatch(content, /TODO|TBD/);
  for (const href of ['/chapters/29-cost-economics/', '/chapters/60-data-gold-rush/', '/tier-list/', '/workflow-planner/']) {
    assert.ok(content.includes(href), `the chapter must link to ${href}`);
  }
  for (const file of ['src/pages/index.astro', 'src/pages/tier-list.astro']) {
    assert.ok(read(file).includes(`/chapters/${slug}/`), `${file} must link to /chapters/${slug}/`);
  }
  const ids = [...content.matchAll(new RegExp(`id="(${slug}-\\d+)"`, 'g'))].map(m => m[1]);
  assert.deepEqual(ids.slice().sort(), [1, 2].map(n => `${slug}-${n}`), 'both figures are placed');
  for (const id of ids) {
    assert.ok(id in SCREENSHOTS, `figure id ${id} must have a file in public/screens/`);
    assert.ok(onDisk(id), `figure file ${SCREENSHOTS[id]} must exist in public/screens/`);
  }
  for (const term of [...content.matchAll(/<GlossaryTerm term="([^"]+)"/g)].map(m => m[1])) {
    assert.ok(term in glossary, `glossary term "${term}" must be a key in glossary.ts`);
  }
  const edition = CHANGELOG.find(entry => entry.edition === 'Edition 22');
  assert.equal(edition?.date, '2026-12-03', 'Edition 22 ships the chapter');
  assert.ok(edition.shipped.some(line => line.startsWith('Chapter 61: Sticker Price Lies.')), 'a shipped line names Chapter 61');
});

test('chapter 62 is wired: neighbours in Part IV, Security and Building Products, dated evidence callout, discovery link, figures, glossary keys, and Edition 23', () => {
  const slug = '62-post-ai-cryptography';
  assert.equal(getNeighbors(slug).prev.slug, '09-dont-get-owned');
  assert.equal(getNeighbors(slug).next.slug, '15-permissions');
  const part = PARTS.find(item => item.slugs.includes(slug));
  assert.equal(part.key, 'IV', 'the chapter hero shows the Part IV pill');
  assert.ok(SECTIONS.find(section => section.key === 'security').slugs.includes(slug), 'listed under Security');
  assert.ok(SECTIONS.find(section => section.key === 'building').slugs.includes(slug), 'listed under Building Products');
  const content = read(`src/content/chapters/${slug}.mdx`);
  assert.match(content.split('---')[1], /^title: "Post-AI Cryptography"$/m, 'the page <title> comes from the chapter title');
  assert.match(content, /title="Evidence status: 2026-12-03"/, 'the evidence callout must carry the source check date');
  assert.doesNotMatch(content, /^\s*- \[[xX]\]/m, 'proposed checklists must not read as completed checks');
  assert.doesNotMatch(content, /TODO|TBD/);
  for (const href of ['/chapters/09-dont-get-owned/', '/chapters/61-sticker-price-lies/', '/research-notes/#signal-vs-panic-anthropic-s-541-page-lattice-papers-the-nsa-advisory-and-post-quantum-hygiene']) {
    assert.ok(content.includes(href), `the chapter must link to ${href}`);
  }
  assert.ok(read('src/pages/index.astro').includes(`/chapters/${slug}/`), 'index.astro must link to /chapters/62-post-ai-cryptography/');
  const ids = [...content.matchAll(new RegExp(`id="(${slug}-\\d+)"`, 'g'))].map(m => m[1]);
  assert.deepEqual(ids.slice().sort(), [1, 2].map(n => `${slug}-${n}`), 'both figures are placed');
  for (const id of ids) {
    assert.ok(id in SCREENSHOTS, `figure id ${id} must have a file in public/screens/`);
    assert.ok(onDisk(id), `figure file ${SCREENSHOTS[id]} must exist in public/screens/`);
  }
  for (const term of [...content.matchAll(/<GlossaryTerm term="([^"]+)"/g)].map(m => m[1])) {
    assert.ok(term in glossary, `glossary term "${term}" must be a key in glossary.ts`);
  }
  const edition = CHANGELOG.find(entry => entry.edition === 'Edition 23');
  assert.equal(edition?.date, '2026-12-03', 'Edition 23 ships the chapter');
  assert.ok(edition.shipped.some(line => line.startsWith('Chapter 62: Post-AI Cryptography.')), 'a shipped line names Chapter 62');
});

test('chapter 63 is wired: neighbours in Part VI after Codex trilogy, AI Agents and General, dated evidence callout, discovery link, figures, glossary keys, and Edition 24', () => {
  const slug = '63-openai-dots-atlas';
  assert.equal(getNeighbors(slug).prev.slug, '43-codex-saviour');
  assert.equal(getNeighbors(slug).next.slug, '36-frameworks-beyond');
  const part = PARTS.find(item => item.slugs.includes(slug));
  assert.equal(part.key, 'VI', 'the chapter hero shows the Part VI pill');
  assert.ok(SECTIONS.find(section => section.key === 'agents').slugs.includes(slug), 'listed under AI Agents');
  assert.ok(SECTIONS.find(section => section.key === 'general').slugs.includes(slug), 'listed under General');
  const content = read(`src/content/chapters/${slug}.mdx`);
  assert.match(content.split('---')[1], /^title: "OpenAI Dots in Practice"$/m, 'the page <title> comes from the chapter title');
  assert.match(content, /title="Evidence status: 2026-12-03"/, 'the evidence callout must carry the source check date');
  assert.doesNotMatch(content, /^\s*- \[[xX]\]/m, 'proposed checklists must not read as completed checks');
  assert.doesNotMatch(content, /TODO|TBD/);
  for (const href of ['/chapters/07-cron/', '/chapters/09-dont-get-owned/', '/chapters/32-archetypes-rick/', '/chapters/35-codex-and-cc/', '/chapters/43-codex-saviour/', '/chapters/58-conductor-never-codes/']) {
    assert.ok(content.includes(href), `the chapter must link to ${href}`);
  }
  assert.ok(read('src/pages/index.astro').includes(`/chapters/${slug}/`), 'index.astro must link to /chapters/63-openai-dots-atlas/');
  const ids = [...content.matchAll(new RegExp(`id="(${slug}-\\d+)"`, 'g'))].map(m => m[1]);
  assert.deepEqual(ids.slice().sort(), [1, 2].map(n => `${slug}-${n}`), 'both figures are placed');
  for (const id of ids) {
    assert.ok(id in SCREENSHOTS, `figure id ${id} must have a file in public/screens/`);
    assert.ok(onDisk(id), `figure file ${SCREENSHOTS[id]} must exist in public/screens/`);
  }
  for (const term of [...content.matchAll(/<GlossaryTerm term="([^"]+)"/g)].map(m => m[1])) {
    assert.ok(term in glossary, `glossary term "${term}" must be a key in glossary.ts`);
  }
  const edition = CHANGELOG.find(entry => entry.edition === 'Edition 24');
  assert.equal(edition?.date, '2026-12-03', 'Edition 24 ships the chapter');
  assert.ok(edition.shipped.some(line => line.startsWith('Chapter 63: OpenAI Dots in Practice.')), 'a shipped line names Chapter 63');
});

test('the Claude Code mods reference page keeps its search fields and its ways in', () => {
  const page = read('src/pages/claude-code-mods.astro');
  // These two strings make the page the landing for the query; check-seo only checks length.
  assert.match(page, /^\s*title="[^"]*Claude Code Mods[^"]*"/m, 'the <title> carries the query');
  const description = page.match(/^\s*description="([^"]*)"/m)?.[1] ?? '';
  assert.ok(description.includes('Claude Code mods') && description.length <= 160, 'the description names the query within 160 characters');
  for (const href of ['/chapters/57-claude-code-mods/', '/claude-code-hooks/', '/terminal-setup/']) {
    assert.ok(page.includes(`\${base}${href}`), `the page links to ${href}`);
  }
  // Answer engines read the FAQPage; the visible FAQ and the JSON-LD both come from faqItems, so they match by construction.
  assert.ok(page.includes('set:html={JSON.stringify(faq)}') && /'@type': 'FAQPage'/.test(page), 'the FAQPage JSON-LD is emitted');
  assert.ok((page.match(/^\s+q: '/gm) ?? []).length >= 5, 'the FAQ has at least five questions');
  // Cmd-K alone keeps search tests green; the homepage tile, llms.txt and the nav are the other ways in.
  for (const file of ['src/pages/index.astro', 'src/pages/llms.txt.ts', 'src/components/Nav.astro']) {
    assert.ok(read(file).includes('/claude-code-mods/'), `${file} must link to /claude-code-mods/`);
  }
});

test('the swarm build playbook page keeps its search fields and its ways in', () => {
  const page = read('src/pages/swarm-build-playbook.astro');
  assert.match(page, /^\s*title="[^"]*Swarm Build Playbook[^"]*"/m, 'the <title> carries the query');
  const description = page.match(/^\s*description="([^"]*)"/m)?.[1] ?? '';
  assert.ok(description.includes('swarm') && description.length <= 160, 'the description names the query within 160 characters');
  for (const href of ['/chapters/58-conductor-never-codes/', '/swarms/', '/dynamic-workflows/', '/agent-workflow/']) {
    assert.ok(page.includes(`\${base}${href}`), `the page links to ${href}`);
  }
  // The visible FAQ and the JSON-LD both come from faqItems, so they match by construction; pin that construction.
  assert.ok(page.includes('set:html={JSON.stringify(faq)}') && /'@type': 'FAQPage'/.test(page), 'the FAQPage JSON-LD is emitted');
  assert.match(page, /mainEntity: faqItems\.map\(item => \(\{/, 'the JSON-LD carries every FAQ item');
  assert.match(page, /\{faqItems\.map\(item => \(\s*<>\s*<h3>\{item\.q\}<\/h3>\s*<p>\{item\.a\}<\/p>/, 'the visible FAQ renders the same items');
  assert.ok((page.match(/^\s+q: '/gm) ?? []).length >= 5, 'the FAQ has at least five questions');
  assert.ok(!page.includes('var(--border)'), 'borders use rgb(var(--line)); --border does not exist');
  for (const file of ['src/pages/index.astro', 'src/pages/llms.txt.ts', 'src/components/Nav.astro']) {
    assert.ok(read(file).includes('/swarm-build-playbook/'), `${file} must link to /swarm-build-playbook/`);
  }
});

test('the swarm build playbook keeps its Edition 20.1 entry', () => {
  const edition = CHANGELOG.find(entry => entry.edition === 'Edition 20.1');
  assert.equal(edition?.date, '2026-10-12', 'Edition 20.1 ships the swarm build playbook');
  assert.ok(edition.shipped.some(line => line.startsWith('/swarm-build-playbook:')), 'Edition 20.1 lists the page');
  assert.ok(CHANGELOG.slice(1).every(entry => !entry.bannerText && !entry.bannerHref), 'only the latest edition may carry a banner');
});

test('the Opus 5.5 and Sonnet 5.5 guides are discoverable and link each other', () => {
  for (const slug of guides55) {
    const href = `/chapters/${slug}/`;
    for (const file of ['src/pages/index.astro', 'src/pages/tier-list.astro']) {
      assert.ok(read(file).includes(href), `${file} must link to ${href}`);
    }
    const other = guides55.find(item => item !== slug);
    const content = read(`src/content/chapters/${slug}.mdx`);
    assert.ok(content.includes(`/chapters/${other}/`), `${slug} must link to its sibling guide`);
    assert.ok(content.includes('/workflow-planner/'));
    assert.ok(content.includes('/tier-list/'));
  }
  assert.ok(read('src/pages/opus-5/index.astro').includes('/chapters/54-claude-opus-5-5/'), 'the historical Opus 5 page must point at its successor');
});

test('measured guides keep the conditions a reader needs to weigh the numbers', () => {
  // The receipts are two runs per setting on one task. If an edit drops the date,
  // the sample size, the grading rule or the harness, the numbers read as a benchmark.
  for (const slug of guides55) {
    const content = read(`src/content/chapters/${slug}.mdx`);
    const status = content.match(/title="Evidence status: 2026-09-29">([\s\S]*?)<\/Callout>/);
    assert.ok(status, `${slug}: the dated Evidence status callout must be present`);
    assert.match(status[1], /two runs per (?:setting|model and effort level)/i, `${slug}: the evidence callout must state the sample size`);
    assert.match(status[1], /calibration, not a benchmark/, `${slug}: the evidence callout must say what the sample can carry`);
    assert.match(content, /within two lines of a planted bug/, `${slug}: the grading rule must be stated`);
    assert.match(content, /session context every (?:headless )?run carries/, `${slug}: list cost per run must say what it includes`);
    assert.doesNotMatch(content, /^\s*- \[[xX]\]/m, 'a guide must not read as a completed checklist');
    assert.doesNotMatch(content, /TODO|TBD/);
  }
  const opus = read('src/content/chapters/54-claude-opus-5-5.mdx');
  assert.match(opus, /workflow subagents/, 'the 22 September sweep ran as workflow subagents');
  const sonnet = read('src/content/chapters/55-claude-sonnet-5-5.mdx');
  assert.match(sonnet, /claude -p --model <id> --effort <level>/, 'the 29 September runs name their harness');
});

test('model chapters register once with matching content, topic and narrative navigation', () => {
  for (const [index, slug] of additions.entries()) {
    const entries = CHAPTERS.filter(chapter => chapter.slug === slug);
    assert.equal(entries.length, 1);
    assert.equal(entries[0].number, 49 + index);
    const content = read(`src/content/chapters/${slug}.mdx`);
    assert.match(content, new RegExp(`^number: ${49 + index}$`, 'm'));
    assert.match(content, new RegExp(`^slug: ['"]?${slug}['"]?$`, 'm'));
    assert.doesNotMatch(content, /^draft: true$/m);
    assert.equal(PARTS.filter(part => part.slugs.includes(slug)).length, 1);
    assert.ok(SECTIONS.some(section => section.slugs.includes(slug)));
  }
  assert.equal(getNeighbors('24-tier-list').next.slug, additions[0]);
  assert.equal(getNeighbors(additions[0]).next.slug, additions[1]);
  assert.equal(getNeighbors(additions[1]).prev.slug, additions[0]);
});

test('model guides have direct discovery and contextual links, not just sitemap exposure', () => {
  for (const slug of additions) {
    const href = `/chapters/${slug}/`;
    for (const file of ['src/pages/index.astro', 'src/pages/tier-list.astro',
      'src/content/chapters/25-evals-or-hope.mdx', 'src/content/chapters/29-cost-economics.mdx',
      'src/content/chapters/35-codex-and-cc.mdx']) {
      assert.ok(read(file).includes(href), `${file} must link to ${href}`);
    }
    const other = additions.find(item => item !== slug);
    const content = read(`src/content/chapters/${slug}.mdx`);
    assert.ok(content.includes(`/chapters/${other}/`));
    assert.ok(content.includes('/workflow-planner/'));
    assert.ok(content.includes('/tier-list/'));
  }
});

test('published research guides retain a visible evidence boundary and no completed trial checklist', () => {
  for (const slug of additions) {
    const content = read(`src/content/chapters/${slug}.mdx`);
    assert.match(content, /2026-09-05/);
    assert.match(content, /(?:not (?:been )?run|unrun|not a hands-on|not (?:our|a) benchmark)/i);
    assert.doesNotMatch(content, /^\s*- \[[xX]\]/m, 'proposed exercises must not imply passed tests');
    assert.doesNotMatch(content, /ScreenshotPlaceholder|TODO|TBD/);
  }
});

test('Astra examples preserve caching assumptions and an ingestion-safe prompt', () => {
  const content = read('src/content/chapters/49-gpt-6-astra.mdx');
  assert.match(content, /prompt_cache_options.mode: "explicit"/);
  assert.match(content, /no cache breakpoints/);
  assert.match(content, /\$3\.625/);
  assert.match(content, /\$8\.25/);
  assert.match(content, /^> Work only in the disposable fixture\./m);
  assert.match(content, /Do not describe an unexecuted check as passing\./);
  assert.doesNotMatch(content, /<Code\b/);
});
