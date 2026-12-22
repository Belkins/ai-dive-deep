import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';

// /papers/ lists research preprints and /papers/<slug>/ is the abstract page of each.
// The data is built from the folders the papers were published from; these tests keep
// the three things a reader or an indexer relies on: the PDF is the published file, it
// sits beside its abstract page, and the page says how the paper was made.

const fromRoot = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => readFileSync(fromRoot(path), 'utf8');
const papers = JSON.parse(read('src/data/papers.json'));

test('every paper has its own slug, a version DOI, a DOI for all versions, and real dates', () => {
  assert.ok(papers.length > 0);
  assert.equal(new Set(papers.map((paper) => paper.slug)).size, papers.length);
  for (const paper of papers) {
    assert.match(paper.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, paper.slug);
    assert.match(paper.doi, /^10\.5281\/zenodo\.\d+$/, paper.slug);
    assert.match(paper.conceptDoi, /^10\.5281\/zenodo\.\d+$/, paper.slug);
    assert.notEqual(paper.doi, paper.conceptDoi, paper.slug);
    for (const date of [paper.date, paper.firstPublished]) {
      assert.match(date, /^\d{4}-\d{2}-\d{2}$/, paper.slug);
      assert.equal(new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10), date, paper.slug);
    }
    assert.ok(paper.firstPublished <= paper.date, paper.slug);
    assert.ok(['radio', 'combinatorics', 'readings'].includes(paper.field), paper.slug);
    assert.ok(paper.title.length > 0 && paper.summary.length > 0 && paper.abstract.length > 0, paper.slug);
  }
});

test('each PDF sits beside its abstract page, is the published file, and fits the 5 MB limit of Google Scholar', () => {
  for (const paper of papers) {
    // public/papers/<slug>/<file>.pdf is served from the directory of /papers/<slug>/.
    const path = `public/papers/${paper.slug}/${paper.pdf}`;
    assert.ok(existsSync(fromRoot(path)), `${path} is missing`);
    const bytes = readFileSync(fromRoot(path));
    assert.equal(createHash('md5').update(bytes).digest('hex'), paper.pdfMd5, `${path} is not the published file`);
    assert.equal(statSync(fromRoot(path)).size, paper.pdfBytes, path);
    assert.ok(paper.pdfBytes < 5 * 1024 * 1024, `${path} is over 5 MB`);
    assert.match(paper.pdf, /\.pdf$/, path);
  }
});

test('every paper says which model did what and that no specialist has read it', () => {
  for (const paper of papers) {
    assert.match(paper.made, /Claude (?:Mythos|Fable|Opus|Sonnet) \d/, paper.slug);
    // The readings of OpenAI's release say "No specialist has reviewed this report".
    assert.match(paper.made, /No specialist has (?:read|reviewed)/, paper.slug);
  }
});

test('the abstract page gives Google Scholar its citation tags through the head slot of the layout', () => {
  const page = read('src/pages/papers/[slug].astro');
  for (const tag of ['citation_title', 'citation_author', 'citation_publication_date', 'citation_pdf_url']) {
    assert.ok(page.includes(`<meta name="${tag}"`), `${tag} is missing from the abstract page`);
  }
  assert.ok(page.includes('<Fragment slot="head">'));
  const layout = read('src/layouts/BaseLayout.astro');
  const head = layout.slice(layout.indexOf('<head>'), layout.indexOf('</head>'));
  assert.ok(head.includes('<slot name="head" />'), 'BaseLayout has no head slot inside <head>');
});

test('every paper links to its own page on alphaXiv', () => {
  for (const paper of papers) {
    assert.equal(paper.alphaxiv, `https://www.alphaxiv.org/abs/2612.${paper.slug}`, paper.slug);
  }
  assert.ok(read('src/pages/papers/[slug].astro').includes('href={paper.alphaxiv}'));
  assert.ok(read('src/pages/papers/index.astro').includes('href={paper.alphaxiv}'));
});

test("the papers page links the author's ORCID, Google Scholar and alphaXiv profiles", () => {
  const lib = read('src/lib/papers.ts');
  assert.ok(lib.includes("orcid: 'https://orcid.org/0009-0000-3033-9820'"));
  assert.ok(read('src/pages/papers/index.astro').includes('href={AUTHOR_PROFILES.orcid}'));
  // Google Scholar reads citation_author_orcid to tell authors with similar names apart.
  assert.ok(read('src/pages/papers/[slug].astro').includes('<meta name="citation_author_orcid" content={AUTHOR_PROFILES.orcid} />'));
  assert.ok(lib.includes("scholar: 'https://scholar.google.com/citations?user=zs2gA-8AAAAJ'"));
  assert.ok(lib.includes("alphaxiv: 'https://www.alphaxiv.org/@vlad-podoliako'"));
  const page = read('src/pages/papers/index.astro');
  assert.ok(page.includes('href={AUTHOR_PROFILES.scholar}'));
  assert.ok(page.includes('href={AUTHOR_PROFILES.alphaxiv}'));
});

test('the papers page is reachable from the header, the menu, the footer and site search', () => {
  assert.match(read('src/components/Nav.astro'), /<a href=\{`\$\{base\}\/papers\/`\} data-papers-link class="hidden md:inline-flex[^"]*"[^>]*>Papers<\/a>/);
  assert.ok(read('src/components/Nav.astro').includes("{ href: '/papers/', label: 'Research papers' }"));
  assert.ok(read('src/components/Footer.astro').includes('href={`${base}/papers/`}'));
  assert.ok(read('src/lib/search-catalog.ts').includes('href: `${base}/papers/`'));
});
