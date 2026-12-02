// Artificial Analysis: a limited editorial selection of public benchmark facts.
// Captured 2026-12-02 from /models public embedded data, cross-checked against
// individual /models/<slug> pages, retaining exact effort and fallback labels.
// No keyed API, source-page archive, or live feed. Public accessibility is not
// an open redistribution license; retain attribution and terms, and do not
// expand this into a mirror of AA's datasets.
// The JSON-LD has no dateModified: this is OUR capture date, not AA's update date.

import type { Vendor } from './lmarena';

export const AA_SNAPSHOT = '2026-12-02';
export const AA_INDEX_VERSION = 'Intelligence Index v5.0.2';
export const AA_SOURCE_URL = 'https://artificialanalysis.ai/models';
export const AA_METHODOLOGY_URL = 'https://artificialanalysis.ai/methodology/intelligence-benchmarking';
export const AA_TERMS_URL = 'https://artificialanalysis.ai/docs/legal/Terms-of-Use.pdf';
export const AA_ATTRIBUTION = 'Artificial Analysis (2025). LLM benchmarks dataset.';

export const AA_DISCLOSURE =
  'These are AA evaluations, not vendor claims or our own tests. Claude Fable 5.2, Opus 5.5, and Sonnet 5.5 are measured with Default Fallback, as served. The public snapshot does not establish whether any launch involved pre-release coordination; earlier disclosures do not transfer across releases.';

export const AA_METHODOLOGY: { version: string; since: string; categories: { name: string; weight: number; benches: string[] }[]; retired: string[]; changes: string } = {
  version: 'v5.0.2',
  since: 'November 2026 (v5.0 launched October 2026)',
  categories: [
    { name: 'Knowledge Work', weight: 25, benches: ['AA-Briefcase v1.1 · 15%', 'AutomationBench-AA · 5%', 'GDP.pdf · 5%'] },
    { name: 'Coding', weight: 25, benches: ['FrontierCode-AA 2.0 · 15%', 'Terminal-Bench 4.1 · 10%'] },
    { name: 'Science', weight: 25, benches: ['Terminal-Bench-Science 0.1 · 15%', 'CritPt v2 (Hard Subset) · 10%'] },
    { name: 'General', weight: 25, benches: ['AA-Omniscience v1.1 · 15% (accuracy 10% + non-hallucination 5%)', 'HLE-Diamond · 10%'] },
  ],
  retired: ['GDPval-AA v2', 'SciCode', 'AA-LCR v1.1', 'HLE', '𝜏³-Banking', 'GPQA Diamond'],
  changes: 'Nine evaluations across four equal 25% categories: v5.0 added FrontierCode-AA 2.0, Terminal-Bench-Science 0.1, and HLE-Diamond, replaced CritPt with CritPt v2 (Hard Subset), and removed GDPval-AA, SciCode, AA-LCR, and legacy HLE from the composite; v5.0.2 upgraded Terminal-Bench 4.0 to 4.1 and regraded FrontierCode-AA 2.0. Scores and per-task costs are not a like-for-like trend against September v4.2 captures.',
};

export const AA_AGENTIC_NOTE =
  'The former Agentic Index URL and standalone Coding Agent Index URL both returned HTTP 404 at this capture. No comparable current standalone Agentic column was verified in the public /models data; the old column stays omitted rather than carried into v5.0.2 or reconstructed from sub-benchmarks.';

export const AA_SCOPE_NOTE =
  'Ten selected model settings with verified Intelligence Index v5.0.2 scores and task costs out of 129 models evaluated by AA — not the full leaderboard. Exact effort and fallback labels are preserved (Carbon tops out at high; Neon and Hydrogen run at xhigh; Fable 5.2, Astra, Opus 5.5, Sol, Sonnet 5.5, and Haiku 5.5 run at max). Missing values stay unverified, never zero.';

export const AA_SPEED_NOTE =
  'Speed is the /models headline output rate (output tokens divided by total request time including time to first token), not end-to-end multi-turn agent wall-clock time. Cross-checked against /models/<slug> detail pages for the top six rows with zero discrepancy at capture.';

export const AA_PRECISION = 'AA estimates a 95% confidence interval below ±1% for the Index; individual benchmarks may be wider. That aggregate estimate is not a published pairwise significance test. Small score differences do not establish a universal winner.';

export type AAMetric = 'intelligence' | 'agentic' | 'cost' | 'speed';

export type AAModel = {
  model: string;
  vendor: Vendor;
  // Same-capture AA Intelligence Index v5.0.2. Higher is better.
  intelligence: number;
  // Reserved for independently verified, comparable standalone scores.
  // None verified at this capture; never carry older index versions here.
  agentic?: number;
  // Weighted USD cost per Intelligence Index task, NOT a standalone benchmark,
  // entire-Index run, subscription price, or dollars per million tokens.
  costPerTaskUsd: number;
  // Public /models headline output rate, tokens/sec. Missing stays undefined.
  outputTokensPerSec?: number;
};

// Limited comparison: late-2026 frontier leaders, everyday workhorses,
// top open-weights model (Kimi K3.1 Pro), and economy floor.
// Index and speed rounded to 1 decimal; task costs to 3.
export const AA_MODELS: AAModel[] = [
  { model: 'Claude Fable 5.2 (Max, Default Fallback)',  vendor: 'anthropic', intelligence: 64.8, costPerTaskUsd: 26.539, outputTokensPerSec: 109.4 },
  { model: 'GPT-6.2 Astra (Max)',                       vendor: 'openai',    intelligence: 62.2, costPerTaskUsd: 3.998,  outputTokensPerSec: 38.9 },
  { model: 'Gemini 4 Neon (Xhigh)',                     vendor: 'google',    intelligence: 61.5, costPerTaskUsd: 6.445,  outputTokensPerSec: 96.5 },
  { model: 'Gemini 4 Carbon (High)',                    vendor: 'google',    intelligence: 60.1, costPerTaskUsd: 7.756,  outputTokensPerSec: 57.6 },
  { model: 'Claude Opus 5.5 (Max, Default Fallback)',   vendor: 'anthropic', intelligence: 59.1, costPerTaskUsd: 10.036, outputTokensPerSec: 114.6 },
  { model: 'GPT-6.2 Sol (Max)',                         vendor: 'openai',    intelligence: 57.3, costPerTaskUsd: 1.014,  outputTokensPerSec: 64.2 },
  { model: 'Claude Sonnet 5.5 (Max, Default Fallback)', vendor: 'anthropic', intelligence: 54.7, costPerTaskUsd: 10.021, outputTokensPerSec: 151.3 },
  { model: 'Gemini 4 Hydrogen (Xhigh)',                 vendor: 'google',    intelligence: 54.1, costPerTaskUsd: 3.160,  outputTokensPerSec: 159.0 },
  { model: 'Kimi K3.1 Pro',                             vendor: 'moonshot',  intelligence: 46.6, costPerTaskUsd: 3.681,  outputTokensPerSec: 33.6 },
  { model: 'Claude Haiku 5.5 (Max)',                    vendor: 'anthropic', intelligence: 36.5, costPerTaskUsd: 0.411,  outputTokensPerSec: 249.5 },
];

// The effort ladder, measured by AA on 2026-07-24 and captured 2026-07-27 — a
// DATED ARTIFACT (pages citing it must use OPUS5_EFFORT_CAPTURED, never the
// moving AA_SNAPSHOT). Still the single most
// decision-useful table in the Opus 5 release, because the dial is the only
// lever that moves both capability and the invoice at once. `costToRunIndexUsd`
// is what AA paid to run the whole Index at that setting, NOT a per-task figure
// — different denominator, kept in its own field so the two can never be
// confused.
export const OPUS5_EFFORT_CAPTURED = '2026-07-27';

export type EffortRow = {
  effort: string;
  intelligence: number;
  rankOf190: number;
  costToRunIndexUsd: number;
  outputTokensM: number;
  ttftSeconds: number;
};

export const OPUS5_EFFORT_LADDER: EffortRow[] = [
  { effort: 'low',    intelligence: 51.0, rankOf190: 23, costToRunIndexUsd: 556.06,  outputTokensM: 12,  ttftSeconds: 3.66 },
  { effort: 'medium', intelligence: 56.3, rankOf190: 8,  costToRunIndexUsd: 1114.96, outputTokensM: 29,  ttftSeconds: 5.88 },
  { effort: 'high',   intelligence: 58.9, rankOf190: 5,  costToRunIndexUsd: 1973.77, outputTokensM: 52,  ttftSeconds: 21.67 },
  { effort: 'xhigh',  intelligence: 60.1, rankOf190: 2,  costToRunIndexUsd: 2909.91, outputTokensM: 76,  ttftSeconds: 37.38 },
  { effort: 'max',    intelligence: 60.7, rankOf190: 1,  costToRunIndexUsd: 3835.51, outputTokensM: 100, ttftSeconds: 66.36 },
];
