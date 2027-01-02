// Artificial Analysis: a limited editorial selection of public benchmark facts.
// Captured 2027-01-02 from /models public embedded data and its public output
// speed route, with Coding Agent Index rows cross-checked against the exact
// model + effort labels. No keyed API, source-page archive, or live feed.
// Public accessibility is not an open redistribution license; retain attribution
// and terms, and do not expand this into a mirror of AA's datasets.
// AA does not expose a capture timestamp in the public page payload: this is OUR
// capture date, not AA's update date.

import type { Vendor } from './lmarena';

export const AA_SNAPSHOT = '2027-01-02';
export const AA_INDEX_VERSION = 'Intelligence Index v5.1.1';
export const AA_SOURCE_URL = 'https://artificialanalysis.ai/models';
export const AA_METHODOLOGY_URL = 'https://artificialanalysis.ai/methodology/intelligence-benchmarking';
export const AA_AGENTIC_URL = 'https://artificialanalysis.ai/agents/coding-agents';
export const AA_AGENTIC_METHODOLOGY_URL = 'https://artificialanalysis.ai/methodology/coding-agents-benchmarking/';
export const AA_TERMS_URL = 'https://artificialanalysis.ai/docs/legal/Terms-of-Use.pdf';
export const AA_ATTRIBUTION = 'Artificial Analysis (2025). LLM benchmarks dataset.';

export const AA_DISCLOSURE =
  'Artificial Analysis ran these evaluations. Its Coding Agent Index results for Claude Opus 5.6, Claude Fable 5.2 and Claude Sonnet 5.6 include Default Fallback. The public results do not establish whether the labs coordinated with Artificial Analysis before release.';

export const AA_METHODOLOGY: { version: string; since: string; categories: { name: string; weight: number; benches: string[] }[]; retired: string[]; changes: string } = {
  version: 'v5.1.1',
  since: 'December 2026 (v5.1.1 current)',
  categories: [
    { name: 'Knowledge Work', weight: 25, benches: ['AA-Briefcase v1.1 · 15%', 'AutomationBench-AA v1.5 · 5%', 'GDP.pdf v1.1 · 5%'] },
    { name: 'Coding', weight: 25, benches: ['FrontierCode-AA 2.0 · 15%', 'Terminal-Bench 4.1 · 10%'] },
    { name: 'Science', weight: 25, benches: ['Terminal-Bench-Science 0.1 · 15%', 'FrontierPhysics · 10%'] },
    { name: 'General', weight: 25, benches: ['AA-Omniscience v1.1 · 15% (accuracy 10% + non-hallucination 5%)', 'HLE-Diamond · 10%'] },
  ],
  retired: ['CritPt v2 (Hard Subset)', 'GDPval-AA v2', 'SciCode', 'AA-LCR v1.1', 'Humanity\'s Last Exam', 'HLE', '𝜏³-Banking', 'GPQA Diamond'],
  changes: 'Nine evaluations across four equal 25% categories: v5.1 replaced CritPt v2 (Hard Subset) with FrontierPhysics, upgraded AutomationBench-AA to v1.5 and GDP.pdf to v1.1; v5.1.1 moved Terminal-Bench 4.1 and Terminal-Bench-Science 0.1 to mini-swe-agent 3.1.0 with context compaction and included FrontierPhysics runs reaching the 20-hour tool-call limit. Scores and per-task costs are not a like-for-like trend against v5.0.2 captures.',
};

export const AA_AGENTIC_NOTE =
  'The public Coding Agent Index is available at capture as v2.1: an equal-weight composite of FrontierCode-AA 2.0, Terminal-Bench 4.1, and SWE-Atlas-QnA-AA. Agentic values below are that Index multiplied by 100 for exact model + effort rows; each public row is an agent variant, not a generic model score. Unmatched models stay unscored rather than inferred.';

export const AA_SCOPE_NOTE =
  'Thirteen selected model settings with verified same-capture Intelligence Index v5.1.1 scores and weighted task costs — not the full leaderboard. Exact effort labels are preserved; models without a matched cost row are omitted. Missing values stay unverified, never zero.';

export const AA_SPEED_NOTE =
  'Speed is the /models headline output rate (output tokens divided by total request time including time to first token), not end-to-end multi-turn agent wall-clock time. Values are the 2027-01-02 bucket returned by AA\'s public output-speed route for the same model IDs.';

export const AA_PRECISION = 'The Index is a 0–100 composite across four equal-weight categories. Close scores should be read with the benchmark, harness, fallback and version caveats; they do not establish a universal winner or a published pairwise significance test.';

export type AAMetric = 'intelligence' | 'agentic' | 'cost' | 'speed';

export type AAModel = {
  model: string;
  vendor: Vendor;
  // Same-capture AA Intelligence Index v5.1.1. Higher is better.
  intelligence: number;
  // Same-capture Coding Agent Index v2.1, multiplied by 100. This is an
  // agent-variant score, not a standalone model capability score.
  agentic?: number;
  // The harness named by AA for the matching Coding Agent Index row.
  agenticHarness?: string;
  // Weighted USD cost per Intelligence Index task, NOT a standalone benchmark,
  // entire-Index run, subscription price, or dollars per million tokens.
  costPerTaskUsd: number;
  // Public /models headline output rate, tokens/sec. Missing stays undefined.
  outputTokensPerSec?: number;
};

// Limited comparison: the current public /models rows with a matched
// Intelligence Index and cost-per-task value. Index, agentic and speed are
// rounded to 1 decimal; task costs to 3. Muse Wonder Full is omitted because
// the public cost chart has no matched value at this capture.
export const AA_MODELS: AAModel[] = [
  { model: 'Claude Opus 5.6 (Max, Default Fallback)',  vendor: 'anthropic', intelligence: 65.2, agentic: 59.8, agenticHarness: 'Claude Code', costPerTaskUsd: 11.536, outputTokensPerSec: 119.5 },
  { model: 'Claude Fable 5.2 (Max, Default Fallback)', vendor: 'anthropic', intelligence: 61.9, agentic: 55.7, agenticHarness: 'Claude Code', costPerTaskUsd: 32.671, outputTokensPerSec: 107.3 },
  { model: 'GPT-6.3 Astra (max)',                      vendor: 'openai',    intelligence: 61.5, agentic: 55.3, agenticHarness: 'Codex', costPerTaskUsd: 9.327,  outputTokensPerSec: 48.2 },
  { model: 'Grok 5 (max)',                             vendor: 'xai',       intelligence: 59.6, costPerTaskUsd: 6.965,  outputTokensPerSec: 122.6 },
  { model: 'Gemini 4 Neon (xhigh)',                    vendor: 'google',    intelligence: 59.4, agentic: 58.8, agenticHarness: 'Antigravity CLI', costPerTaskUsd: 10.791, outputTokensPerSec: 122.7 },
  { model: 'Claude Sonnet 5.6 (Max, Default Fallback)', vendor: 'anthropic', intelligence: 59.3, agentic: 57.3, agenticHarness: 'Claude Code', costPerTaskUsd: 7.962, outputTokensPerSec: 166.9 },
  { model: 'Gemini Helium (xhigh)',                     vendor: 'google',    intelligence: 55.3, agentic: 50.1, agenticHarness: 'Antigravity CLI', costPerTaskUsd: 3.777, outputTokensPerSec: 234.8 },
  { model: 'GPT-6.2 Sol (max)',                        vendor: 'openai',    intelligence: 53.8, agentic: 48.6, agenticHarness: 'Codex', costPerTaskUsd: 1.142,  outputTokensPerSec: 81.0 },
  { model: 'Kimi K3.1 Pro (max)',                      vendor: 'moonshot',  intelligence: 43.2, agentic: 48.6, agenticHarness: 'Kimi Code CLI', costPerTaskUsd: 4.553,  outputTokensPerSec: 39.0 },
  { model: 'DeepSeek V4.1 Flash 1214 (max)',           vendor: 'deepseek',  intelligence: 39.6, agentic: 49.0, agenticHarness: 'DeepSeek Harness', costPerTaskUsd: 1.172,  outputTokensPerSec: 231.5 },
  { model: 'Qwen4 Max',                                vendor: 'alibaba',   intelligence: 39.4, costPerTaskUsd: 2.383,  outputTokensPerSec: 90.5 },
  { model: 'Mistral 5 Flash (max)',                    vendor: 'mistral',   intelligence: 36.7, agentic: 47.5, agenticHarness: 'Mistral Vibe', costPerTaskUsd: 0.966,  outputTokensPerSec: 263.0 },
  { model: 'Amazon Ergo',                              vendor: 'amazon',    intelligence: 35.1, costPerTaskUsd: 2.154,  outputTokensPerSec: 337.7 },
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
