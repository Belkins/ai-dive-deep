// Research papers: the data behind /papers/ and /papers/<slug>/.
//
// src/data/papers.json is built from the folders the papers were published from
// (title, description and PDF as they stand on Zenodo). The texts are the Zenodo
// descriptions, word for word; only `summary` is written for this site.
//
// Each paper has an abstract page and its PDF in the same directory
// (public/papers/<slug>/), which is what Google Scholar asks of an abstract page
// that names its full text in citation_pdf_url.
import papersJson from '@/data/papers.json';

export type PaperField = 'radio' | 'combinatorics' | 'readings';

export interface Paper {
  slug: string;
  field: PaperField;
  title: string;
  /** One or two sentences on what the paper shows, written for the index page. */
  summary: string;
  version: string;
  /** Publication date of this version, yyyy-mm-dd. */
  date: string;
  /** Publication date of version 1, yyyy-mm-dd. */
  firstPublished: string;
  /** DOI of this version. */
  doi: string;
  /** DOI that always resolves to the latest version. */
  conceptDoi: string;
  /** The paper's page on alphaXiv (AI Track), where readers can comment. */
  alphaxiv: string;
  pdf: string;
  pdfMd5: string;
  pdfBytes: number;
  pages: number;
  abstract: string[];
  whatsNew: string | null;
  /** Which model did what, and whether a specialist has read the paper. */
  made: string;
  keywords: string[];
}

export const PAPERS = papersJson as Paper[];

export const PAPER_FIELDS: { id: PaperField; label: string }[] = [
  { id: 'radio', label: 'Radio and signals' },
  { id: 'combinatorics', label: 'Combinatorics' },
  // Reports that check whether OpenAI's Lean statement files say what their headlines say.
  { id: 'readings', label: "Outside readings of OpenAI's math release" },
];

export const PAPER_AUTHOR = 'Vlad Podoliako';

// The author's research profiles, linked from /papers/.
export const AUTHOR_PROFILES = {
  orcid: 'https://orcid.org/0009-0000-3033-9820',
  scholar: 'https://scholar.google.com/citations?user=zs2gA-8AAAAJ',
  alphaxiv: 'https://www.alphaxiv.org/@vlad-podoliako',
};

// The papers carry their own licence, the one on their Zenodo records. It is not the
// site's content licence (src/lib/license.ts).
export const PAPER_LICENSE = {
  name: 'Creative Commons Attribution 4.0 International',
  short: 'CC BY 4.0',
  url: 'https://creativecommons.org/licenses/by/4.0/',
};

export const doiUrl = (doi: string): string => `https://doi.org/${doi}`;
export const paperPath = (paper: Paper): string => `/papers/${paper.slug}/`;
export const pdfPath = (paper: Paper): string => `/papers/${paper.slug}/${paper.pdf}`;

/** 2026-12-19 -> "19 December 2026" */
export function paperDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** 2026-12-19 -> "2026/12/19", the date form Google Scholar's meta tags use. */
export function scholarDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  return `${year}/${month}/${day}`;
}

/** 304111 -> "0.3 MB" */
export function pdfSize(bytes: number): string {
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}
