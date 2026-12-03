import { useMemo, useState } from 'react';
import { AA_INDEX_VERSION, AA_MODELS, AA_SNAPSHOT } from '@/lib/artificial-analysis';
import { COPY_FAILURE_MESSAGE } from '@/lib/copy-feedback';
import { MODEL_RELEASES } from '@/lib/model-releases';
import { CopyLiveRegion, useCopy } from '@/widgets/useCopy';

export type WorkloadId =
  | 'ops'
  | 'finance'
  | 'coding'
  | 'multimodal'
  | 'science'
  | 'marketing'
  | 'triage';

export type ContextBand = 'under-100k' | '100k-272k' | '272k-1m';
export type GoalId = 'cost' | 'balanced' | 'ceiling';

export type RouterModelId =
  | 'gemini-4-neon'
  | 'gemini-4-hydrogen'
  | 'gemini-4-carbon'
  | 'gpt-6.2-astra'
  | 'gpt-6.2-sol'
  | 'claude-haiku-5-5'
  | 'claude-sonnet-5-5'
  | 'claude-opus-5-5'
  | 'claude-fable-5-2';

export interface ModelSpec {
  id: RouterModelId;
  name: string;
  inputPerMillion: number;
  outputPerMillion: number;
  aaIntelligence: number;
  aaCostPerTaskUsd: number;
  cacheKind: 'explicit' | 'implicit';
}

export interface RouteDecision {
  workload: WorkloadId;
  contextBand: ContextBand;
  goal: GoalId;
  primaryModel: ModelSpec;
  effortDial: 'low' | 'medium' | 'high' | 'xhigh' | 'max';
  escalationRule: string;
  receiptLabel: string;
  receiptCost: string;
  whyThisRoute: string;
  overthinkingGuard: string;
  orchestratorSplit: string;
  cliffAlerts: { severity: 'info' | 'warn'; title: string; detail: string }[];
  copyableRule: string;
}

export const WORKLOAD_OPTIONS: { id: WorkloadId; label: string; shortHint: string }[] = [
  { id: 'ops', label: 'Ops / 47-App Workflows', shortHint: 'CRM, inbox, sheets, deterministic runs' },
  { id: 'finance', label: 'Finance / Spreadsheets', shortHint: 'Reconciliation, models, audits' },
  { id: 'coding', label: 'Multi-File Coding / PRs', shortHint: 'Repo edits, refactors, test loops' },
  { id: 'multimodal', label: 'Messy Multimodal Data Rooms', shortHint: 'PDFs, decks, images, video, audio' },
  { id: 'science', label: 'Hard Science / Math / Proofs', shortHint: 'STEM, formal proofs, deep debug' },
  { id: 'marketing', label: 'Marketing / Long-Form Synthesis', shortHint: 'Briefs, strategy, multi-doc decks' },
  { id: 'triage', label: 'Fast Subagent / High-Volume Triage', shortHint: 'Routing, tagging, /goal evals' },
];

export const CONTEXT_BAND_OPTIONS: { id: ContextBand; label: string; detail: string }[] = [
  { id: 'under-100k', label: '< 100K', detail: 'Base rates on all models' },
  { id: '100k-272k', label: '100K to 272K', detail: 'Haiku 5.5 5x cliff active' },
  { id: '272k-1m', label: '272K to 1M', detail: 'Haiku 5x + GPT-6.2 272K cliff' },
];

export const GOAL_OPTIONS: { id: GoalId; label: string }[] = [
  { id: 'cost', label: 'Lowest Cost / Task' },
  { id: 'balanced', label: 'Balanced Workhorse' },
  { id: 'ceiling', label: 'Maximum Ceiling' },
];

const AA_NAME_BY_ID: Record<RouterModelId, { aaName: string; cacheKind: 'explicit' | 'implicit' }> = {
  'gemini-4-neon': { aaName: 'Gemini 4 Neon (Xhigh)', cacheKind: 'implicit' },
  'gemini-4-hydrogen': { aaName: 'Gemini 4 Hydrogen (Xhigh)', cacheKind: 'implicit' },
  'gemini-4-carbon': { aaName: 'Gemini 4 Carbon (High)', cacheKind: 'implicit' },
  'gpt-6.2-astra': { aaName: 'GPT-6.2 Astra (Max)', cacheKind: 'explicit' },
  'gpt-6.2-sol': { aaName: 'GPT-6.2 Sol (Max)', cacheKind: 'explicit' },
  'claude-haiku-5-5': { aaName: 'Claude Haiku 5.5 (Max)', cacheKind: 'explicit' },
  'claude-sonnet-5-5': { aaName: 'Claude Sonnet 5.5 (Max, Default Fallback)', cacheKind: 'explicit' },
  'claude-opus-5-5': { aaName: 'Claude Opus 5.5 (Max, Default Fallback)', cacheKind: 'explicit' },
  'claude-fable-5-2': { aaName: 'Claude Fable 5.2 (Max, Default Fallback)', cacheKind: 'explicit' },
};

function buildModelSpecs(): Record<RouterModelId, ModelSpec> {
  const releaseById = new Map(MODEL_RELEASES.map((m) => [m.modelId, m]));
  const aaByName = new Map(AA_MODELS.map((m) => [m.model, m]));

  const out = {} as Record<RouterModelId, ModelSpec>;
  for (const [id, meta] of Object.entries(AA_NAME_BY_ID) as [
    RouterModelId,
    { aaName: string; cacheKind: 'explicit' | 'implicit' },
  ][]) {
    const rel = releaseById.get(id);
    if (!rel) throw new Error(`ModelEffortRouter: missing MODEL_RELEASES row for "${id}"`);
    const aa = aaByName.get(meta.aaName);
    if (!aa) throw new Error(`ModelEffortRouter: missing AA_MODELS row for "${meta.aaName}"`);

    out[id] = {
      id,
      name: rel.name,
      inputPerMillion: rel.inputPerMillion,
      outputPerMillion: rel.outputPerMillion,
      aaIntelligence: aa.intelligence,
      aaCostPerTaskUsd: aa.costPerTaskUsd,
      cacheKind: meta.cacheKind,
    };
  }
  return out;
}

export const ROUTER_MODELS: Record<RouterModelId, ModelSpec> = buildModelSpecs();

function fmtRate(n: number): string {
  if (n < 1) return `$${n.toFixed(2)}`;
  return Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`;
}

function fmtSticker(m: ModelSpec): string {
  return `${fmtRate(m.inputPerMillion)} / ${fmtRate(m.outputPerMillion)} per 1M`;
}

export function getCliffAlerts(
  contextBand: ContextBand,
  primaryModel: ModelSpec,
): { severity: 'info' | 'warn'; title: string; detail: string }[] {
  const alerts: { severity: 'info' | 'warn'; title: string; detail: string }[] = [];

  if (contextBand === '100k-272k') {
    alerts.push({
      severity: 'warn',
      title: '100K Haiku 5.5 5x cliff active',
      detail:
        'Crossing 100K prompt tokens (including cached prefix) multiplies claude-haiku-5-5 rates 5x ($0.10/$0.50 -> $0.50/$2.50, cache $0.01 -> $0.05). Route >100K subagents to gemini-4-hydrogen or gpt-6.2-sol.',
    });
  } else if (contextBand === '272k-1m') {
    alerts.push({
      severity: 'warn',
      title: '272K GPT-6.2 whole-request cliff + 100K Haiku 5x cliff',
      detail:
        'Above 272K input tokens, gpt-6.2-astra ($8/$40 -> $16/$60) and gpt-6.2-sol ($2/$10 -> $4/$15) double input/cache and multiply output 1.5x for the entire request, while claude-haiku-5-5 is 5x ($0.50/$2.50). This router shifts 272K to 1M jobs onto flat-1M models.',
    });
  } else {
    alerts.push({
      severity: 'info',
      title: 'Standard base pricing (<100K)',
      detail:
        'All models stay on base rates under 100K prompt tokens. Audit legacy pipelines before Dec 15 (gemini-4-argon auto-routes to $4/$20 Carbon) and Jan 1 (gemini-3.8-flash doubles to $1.50/$7.50).',
    });
  }

  if (primaryModel.cacheKind === 'implicit') {
    alerts.push({
      severity: 'info',
      title: 'Gemini 4 implicit-only prefix caching',
      detail:
        'Gemini 4 Neon, Carbon, and Hydrogen deliver their 95% cache-read discount through implicit prefix matching only. Keep system prompts and tool schemas pinned first with zero dynamic timestamps above them.',
    });
  }

  return alerts;
}

export function resolveModelRoute(
  workload: WorkloadId,
  contextBand: ContextBand,
  goal: GoalId,
): RouteDecision {
  const M = ROUTER_MODELS;
  let primaryModel: ModelSpec = M['gemini-4-neon'];
  let effortDial: RouteDecision['effortDial'] = 'medium';
  let escalationRule = 'Retry one tier higher only after a deterministic assertion fails.';
  let receiptLabel = 'AA v5.0.2';
  let receiptCost = `$${primaryModel.aaCostPerTaskUsd.toFixed(3)} / AA task`;
  let whyThisRoute = '';
  let overthinkingGuard = '';
  let orchestratorSplit = '';

  switch (workload) {
    case 'ops': {
      primaryModel = M['gemini-4-neon'];
      if (goal === 'cost') {
        effortDial = 'low';
        receiptLabel = 'Zapier AutomationBench Ops: 68.0% pass rate';
        receiptCost = '$0.40 / task (low) vs $1.69 (xhigh)';
        whyThisRoute =
          'Operations tasks hit their exact 68.0% pass-rate peak at Neon low ($0.40/task). Paying 4.2x for xhigh buys zero additional passes.';
        escalationRule = 'Keep default at low; escalate to medium ($0.58) only on failed deterministic checks.';
      } else if (goal === 'balanced') {
        effortDial = 'low';
        receiptLabel = 'Zapier Ops: 68.0% at low; #1 overall 56.3% across 47 apps';
        receiptCost = '$0.40 / task base ($200/wk per 500 ops tasks)';
        whyThisRoute =
          'Start deterministic 47-app workflows on Neon low ($0.40) to preserve the 68.0% Operations pass rate while avoiding the 65.0% high-effort dip.';
        escalationRule = 'Auto-retry failed assertions at medium ($0.58); cap retries at 2 turns.';
      } else {
        effortDial = 'medium';
        receiptLabel = 'Zapier Ops: 68.0% ceiling at low/medium (657-task suite #1)';
        receiptCost = '$0.58 / task (medium) · $0.88 (high overall 54.3%)';
        whyThisRoute =
          'Even for maximum reliability on Operations, medium matches xhigh (68.0%) at one-third the cost while avoiding xhigh runaway retries.';
        escalationRule = 'Escalate to xhigh strictly for ambiguous cross-app edge cases after a deterministic check fails.';
      }
      overthinkingGuard =
        'Zapier Operations dips from 68.0% (low, $0.40) to 65.0% (high, $0.88). Across 657 tasks, failed xhigh runs cost $2.21 against $1.29 for passes (1.7x failure tax; 8.8x reasoning-token expansion).';
      orchestratorSplit =
        'Gemini 4 Neon (low/medium) plans and verifies cross-app mutations; Gemini 4 Hydrogen ($1.50/$7.50) handles clean payload parsing and extraction.';
      break;
    }

    case 'finance': {
      if (goal === 'ceiling' && contextBand !== '272k-1m') {
        primaryModel = M['gpt-6.2-astra'];
        effortDial = 'xhigh';
        receiptLabel = `AA v5.0.2 ${primaryModel.aaIntelligence.toFixed(1)} · ARC-AGI-2 95.83% at xhigh`;
        receiptCost = `$${primaryModel.aaCostPerTaskUsd.toFixed(3)} / AA task (6.6x below Fable 5.2)`;
        whyThisRoute =
          'Below the 272K input cliff, GPT-6.2 Astra at xhigh delivers tight quantitative precision with 6.7x fewer output tokens than Fable 5.2 at identical $8/$40 sticker.';
        escalationRule = 'Stop at xhigh: ARC-AGI-2 stays flat at 95.83% from xhigh ($0.50) to max ($0.97).';
      } else {
        primaryModel = M['gemini-4-neon'];
        effortDial = goal === 'ceiling' ? 'high' : 'medium';
        receiptLabel = 'Zapier Finance: 65.0% peak at medium · Box FinServ 87%';
        receiptCost = goal === 'ceiling' ? '$0.88 / Zapier task · flat $3/$15 across 1M' : '$0.58 / task (medium)';
        whyThisRoute =
          contextBand === '272k-1m'
            ? 'Above 272K input tokens, Neon avoids GPT-6.2 whole-request rate hikes ($16/$60) while keeping Box Financial Services 87% accuracy across full 1M workbooks.'
            : 'Zapier Finance reaches its 65.0% peak at Neon medium ($0.58/task), and Box evaluations hit 87% handling missing constants cleanly.';
        escalationRule = 'Hold Finance workflows at medium; escalate to high only when reconciliations fail deterministic balance checks.';
      }
      overthinkingGuard =
        'Zapier Finance drops from 65.0% at medium ($0.58) to 64.2% at high ($0.88) and stays flat at xhigh ($1.69). On AA GDP.pdf, Neon drops -5.4 pts from high (33.4%) to xhigh (28.0%).';
      orchestratorSplit =
        'Gemini 4 Neon (medium) reconciles formulas and exceptions; Gemini 4 Hydrogen ($1.50/$7.50) normalizes structured statements and tables.';
      break;
    }

    case 'coding': {
      if (goal === 'cost' && contextBand !== '272k-1m') {
        primaryModel = M['gpt-6.2-sol'];
        effortDial = 'medium';
        receiptLabel = `AA v5.0.2 ${primaryModel.aaIntelligence.toFixed(1)} · tbench.ai $0.3k total eval`;
        receiptCost = `$${primaryModel.aaCostPerTaskUsd.toFixed(3)} / AA task (9.9x below Sonnet 5.5)`;
        whyThisRoute =
          'Under 272K input tokens, GPT-6.2 Sol beats Sonnet 5.5 by +2.6 AA points at the exact same $2/$10 sticker while burning 7.1x fewer output tokens ($1.014 vs $10.021/task).';
        escalationRule = 'Escalate failed test runs to Gemini 4 Neon (high) or Claude Opus 5.5 (medium); note Sol rejects reasoning.effort="none".';
      } else if (goal === 'ceiling') {
        primaryModel = M['claude-opus-5-5'];
        effortDial = 'high';
        receiptLabel = 'tbench.ai 65.8% (tied #2 on Claude Code) · 28% of Fable bill';
        receiptCost = `$${primaryModel.aaCostPerTaskUsd.toFixed(3)} / AA task ($4.7k vs Fable $16.5k tbench)`;
        whyThisRoute =
          'Inside Claude Code, Opus 5.5 ties Fable 5.2 at 65.8% on Terminal-Bench 4.1 for 28% of Fable 5.2 eval spend, with flat pricing across the full 1M window.';
        escalationRule = 'Run Opus 5.5 at medium/high; escalate to Claude Fable 5.2 (xhigh, never global max) only on multi-file architecture deadlocks.';
      } else {
        primaryModel = M['gemini-4-neon'];
        effortDial = 'high';
        receiptLabel = `AA v5.0.2 ${primaryModel.aaIntelligence.toFixed(1)} · 39.0% SWE-sweep (3.0x harness lift)`;
        receiptCost = `$${primaryModel.aaCostPerTaskUsd.toFixed(3)} / AA task ($6.86 Coding Agent, -46% vs Opus)`;
        whyThisRoute =
          contextBand === '272k-1m'
            ? 'For 272K to 1M repository context, Neon keeps flat $3/$15 pricing (avoiding GPT-6.2 272K surges) and delivers 96.5 tok/s with strong multi-file coherence.'
            : 'Neon at high matches Opus 5.5 on independent coding-agent boards for 36% to 46% less per task while scaling cleanly across 1M unified context.';
        escalationRule = 'Fix the harness before raising effort (SWE-sweep jumped 12.8% -> 39.0% on identical weights); escalate only on failing CI checks.';
      }
      overthinkingGuard =
        'ARC-AGI-2 drops at max on both Opus 5.5 (93.33% high $0.41 -> 91.67% max $1.85) and Fable 5.2 (93.75% xhigh -> 92.50% max; -15.51 pts on ARC-AGI-3 Std). Avoid Sonnet 5.5 at max ($10.021/task, matching Opus 5.5).';
      orchestratorSplit =
        'Gemini 4 Neon (high) or Opus 5.5 (medium) plans PRs and reviews diffs; Gemini 4 Hydrogen ($1.50/$7.50) or GPT-6.2 Sol (<272K) executes scoped edits and unit tests.';
      break;
    }

    case 'multimodal': {
      if (goal === 'cost') {
        primaryModel = M['gemini-4-hydrogen'];
        effortDial = 'medium';
        receiptLabel = `Box Complex Work 79% · 8.5% hallucination · 159 tok/s`;
        receiptCost = `$${primaryModel.aaCostPerTaskUsd.toFixed(3)} / AA task ($1.50/$7.50 flat 1M)`;
        whyThisRoute =
          'Hydrogen accepts native text, image, audio, video, and PDF across 1M tokens at $1.50/$7.50 ($0.075 implicit cache) with frontier-low 8.5% AA-Omniscience hallucination.';
        escalationRule = 'Escalate messy files with embedded diagrams, late amendments, or timestamp skews to Gemini 4 Neon (high).';
      } else {
        primaryModel = M['gemini-4-neon'];
        effortDial = goal === 'ceiling' ? 'high' : 'medium';
        receiptLabel = 'GraphWalks 95.2% F1 (256K-1M) · Box Complex Work 84%';
        receiptCost = `$${primaryModel.aaCostPerTaskUsd.toFixed(3)} / AA task ($3/$15 flat 1M)`;
        whyThisRoute =
          'Neon leads GraphWalks 256K to 1M (95.2% F1 vs Opus 5.5 66.8% and Sol 80.1%), Legal Research Bench, and Tax Agent Bench, catching embedded image diagrams and late amendments that cheaper models miss.';
        escalationRule = 'Default to high on dense folders; retry xhigh only when conflicting clauses or cross-document math fail verification.';
      }
      overthinkingGuard =
        'Neon drops -5.4 pts on AA GDP.pdf from high (33.4%) to xhigh (28.0%) and -2.92 pts on ARC-AGI-2 above medium (93.75%). Remember GPT-6.2 Astra/Sol accept text and images only (no native video/audio/PDF).';
      orchestratorSplit =
        'Gemini 4 Neon (high) audits full 1M data rooms for hidden quirks; Gemini 4 Hydrogen (medium) extracts uniform batches of invoices, PDFs, and transcripts.';
      break;
    }

    case 'science': {
      if (goal === 'ceiling') {
        primaryModel = M['claude-fable-5-2'];
        effortDial = 'xhigh';
        receiptLabel = `AA v5.0.2 #1 (${primaryModel.aaIntelligence.toFixed(1)}) · ARC-AGI-2 93.75% at xhigh`;
        receiptCost = `$${primaryModel.aaCostPerTaskUsd.toFixed(3)} / AA task (max) · $0.20/M cache`;
        whyThisRoute =
          'Fable 5.2 holds the #1 composite AA v5.0.2 ceiling (64.8) with flat 1M pricing and 0.025x cache reads ($0.20/M). Start at xhigh rather than global max.';
        escalationRule = 'Run at xhigh ($0.98 ARC-AGI-2 vs $2.81 max); invoke max strictly with a formal verifier or proof checker.';
      } else if (contextBand !== '272k-1m') {
        primaryModel = M['gpt-6.2-astra'];
        effortDial = 'xhigh';
        receiptLabel = `AA v5.0.2 #2 (${primaryModel.aaIntelligence.toFixed(1)}) · #1 Terminal-Bench-Science 78.1%`;
        receiptCost = `$${primaryModel.aaCostPerTaskUsd.toFixed(3)} / AA task (6.6x below Fable 5.2)`;
        whyThisRoute =
          'Below 272K input tokens, GPT-6.2 Astra leads Terminal-Bench-Science (78.1%) and hits 95.83% on ARC-AGI-2 at xhigh while burning 6.7x fewer output tokens than Fable 5.2.';
        escalationRule = 'Hold at xhigh ($0.50 ARC-AGI-2); max nearly doubles spend ($0.97) for flat 95.83% accuracy.';
      } else {
        primaryModel = M['gemini-4-neon'];
        effortDial = 'xhigh';
        receiptLabel = `AA v5.0.2 #3 (${primaryModel.aaIntelligence.toFixed(1)}) · flat $3/$15 across 1M`;
        receiptCost = `$${primaryModel.aaCostPerTaskUsd.toFixed(3)} / AA task (no 272K surge)`;
        whyThisRoute =
          'Above 272K input tokens, GPT-6.2 Astra jumps to $16/$60 across the full request. Neon stays flat at $3/$15 and outscores Carbon (61.5 vs 60.1) at lower task cost.';
        escalationRule = 'Keep hard turn and wall-clock caps (complex xhigh runs average ~24.5 min on AA v5.0.2); verify outputs programmatically.';
      }
      overthinkingGuard =
        'All four Google/Anthropic leaders regress past their peak on ARC-AGI-2 (Fable 5.2 -1.25 pts at max; Opus 5.5 -1.66 pts; Neon -2.92 pts at high; Carbon -2.09 pts), while Astra stays flat from xhigh to max at nearly 2x spend.';
      orchestratorSplit =
        'GPT-6.2 Astra (xhigh, <272K) or Fable 5.2 (xhigh) synthesizes proofs and derivations; deterministic Python/Lean checks and Haiku 5.5 (<100K) validate steps.';
      break;
    }

    case 'marketing': {
      primaryModel = M['gemini-4-neon'];
      if (goal === 'cost') {
        effortDial = 'medium';
        receiptLabel = 'Zapier Marketing: 59.0% at medium · #1 AA-Briefcase Elo (1771)';
        receiptCost = '$0.58 / Zapier task ($3/$15 flat 1M)';
        whyThisRoute =
          'Neon at medium delivers strong multi-doc brief synthesis and deck structure at $0.58/task without paying the xhigh token premium.';
        escalationRule = 'Escalate high-stakes launches and multi-channel briefs to high ($0.88) or xhigh ($1.69).';
      } else if (goal === 'balanced') {
        effortDial = 'high';
        receiptLabel = 'Zapier Marketing: 64.0% (+9.0 pts over low) · 1771 Briefcase Elo';
        receiptCost = '$0.88 / Zapier task ($3/$15 flat 1M)';
        whyThisRoute =
          'Marketing is one of the few business domains with steady gains up the effort ladder (55.0% low -> 64.0% high) while staying under $1/task.';
        escalationRule = 'Reserve xhigh ($1.69, 68.0%) for flagship synthesis and complex multi-app campaign launches.';
      } else {
        effortDial = 'xhigh';
        receiptLabel = 'Zapier Marketing: 68.0% (+13.0 pts lift from low to xhigh)';
        receiptCost = '$1.69 / Zapier task (measured lift justifies xhigh)';
        whyThisRoute =
          'Unlike Operations or Finance, Zapier Marketing gains +13.0 points from low (55.0%) to xhigh (68.0%), making it a verified xhigh candidate.';
        escalationRule = 'Keep strict turn limits and wall-clock caps so failed xhigh attempts never burn $2.21 looping.';
      }
      overthinkingGuard =
        'Marketing is the exception that proves the domain-routing rule (+13.0 pts at xhigh). Never copy an xhigh Marketing preset onto Operations (flat 68.0%) or Support/HR (>55% unattended failure rate).';
      orchestratorSplit =
        'Gemini 4 Neon (high/xhigh) builds core briefs and narrative decks; Gemini 4 Hydrogen (low/medium) fans out channel variants and Batch translations (50% off).';
      break;
    }

    case 'triage': {
      if (goal === 'ceiling') {
        primaryModel = M['gemini-4-neon'];
        effortDial = 'low';
        receiptLabel = 'ARC-AGI-2 93.75% at low ($0.32) · Zapier Ops 68.0% ($0.40)';
        receiptCost = '$0.32 to $0.40 / task (low effort)';
        whyThisRoute =
          'When triage accuracy matters most, Neon at low captures 93.75% ARC-AGI-2 and 68.0% Zapier Ops for ~$0.32 to $0.40 without high-effort latency.';
        escalationRule = 'Keep at low; escalate only unresolved edge cases to Neon medium or Opus 5.5.';
      } else if (contextBand === 'under-100k' && goal === 'cost') {
        primaryModel = M['claude-haiku-5-5'];
        effortDial = 'low';
        receiptLabel = `249.5 tok/s · AA $${M['claude-haiku-5-5'].aaCostPerTaskUsd.toFixed(3)} / task · $0.01/M cache`;
        receiptCost = '$0.10 / $0.50 per 1M (strictly <=100K prompt tokens)';
        whyThisRoute =
          'Under 100K prompt tokens, Haiku 5.5 is the speed and cost floor for classification, tagging, and /goal transcript evaluation at $0.10/$0.50 ($0.01 cache reads).';
        escalationRule = 'Hard-cap prompt + cached prefix below 100K tokens to avoid the 5x cliff ($0.50/$2.50); fail over to Hydrogen for >100K logs.';
      } else if (contextBand === '100k-272k' && goal === 'balanced') {
        primaryModel = M['gpt-6.2-sol'];
        effortDial = 'low';
        receiptLabel = `AA v5.0.2 ${primaryModel.aaIntelligence.toFixed(1)} · compact 40.4k out tok/task`;
        receiptCost = `$${primaryModel.aaCostPerTaskUsd.toFixed(3)} / AA task ($2/$10 under 272K)`;
        whyThisRoute =
          'Past Haiku 5.5 100K cliff and below GPT-6.2 272K cliff, Sol at low handles tool-using subagents with high accuracy and minimal output verbosity.';
        escalationRule = 'Use effort="low" (Sol rejects "none"); switch to Hydrogen if prompt context approaches 272K.';
      } else {
        primaryModel = M['gemini-4-hydrogen'];
        effortDial = 'low';
        receiptLabel = `AA v5.0.2 ${primaryModel.aaIntelligence.toFixed(1)} · 159 tok/s · 8.5% hallucination`;
        receiptCost = `$${primaryModel.aaCostPerTaskUsd.toFixed(3)} / AA task ($1.50/$7.50 flat 1M; Batch $0.75/$3.75)`;
        whyThisRoute =
          contextBand === 'under-100k'
            ? 'Hydrogen pairs 159 tok/s speed and 8.5% AA-Omniscience hallucination with flat 1M context, replacing gemini-3.8-flash ahead of its Jan 1 price doubling.'
            : 'Dodges both the 100K Haiku 5.5 5x cliff and the 272K GPT-6.2 surge with flat $1.50/$7.50 pricing across 1M context ($0.075 implicit cache).';
        escalationRule = 'Use Batch/Flex API (50% off -> $0.75/$3.75) for async backfills; never send private repos to the Free API tier.';
      }
      overthinkingGuard =
        'High-volume triage and subagents lose both latency and margin when dialed up. Keep triage at low effort and route failures deterministically instead of raising global thinking budgets.';
      orchestratorSplit =
        'Haiku 5.5 (<100K) or Gemini 4 Hydrogen (100K-1M) handles 80% of fan-out subagents; escalate only failed checks to Gemini 4 Neon (high) or Opus 5.5 (medium).';
      break;
    }
  }

  const cliffAlerts = getCliffAlerts(contextBand, primaryModel);

  const copyableRule = [
    `# Proposed Routing Rule (Unrun: verify on 20-50 local fixtures first)`,
    `workload: ${workload}`,
    `context_band: ${contextBand}`,
    `optimization_goal: ${goal}`,
    `primary_model: ${primaryModel.id}`,
    `api_sticker: "${fmtSticker(primaryModel)}"`,
    `default_effort: ${effortDial}`,
    `escalation_policy: "${escalationRule}"`,
    `orchestrator_split: "${orchestratorSplit}"`,
    `overthinking_guard: "${overthinkingGuard}"`,
  ].join('\n');

  return {
    workload,
    contextBand,
    goal,
    primaryModel,
    effortDial,
    escalationRule,
    receiptLabel,
    receiptCost,
    whyThisRoute,
    overthinkingGuard,
    orchestratorSplit,
    cliffAlerts,
    copyableRule,
  };
}

export default function ModelEffortRouter() {
  const [workload, setWorkload] = useState<WorkloadId>('ops');
  const [contextBand, setContextBand] = useState<ContextBand>('under-100k');
  const [goal, setGoal] = useState<GoalId>('cost');
  const { status, copy, message } = useCopy(1800);

  const route = useMemo(
    () => resolveModelRoute(workload, contextBand, goal),
    [workload, contextBand, goal],
  );

  return (
    <div className="container-prose" style={{ marginTop: '2.5rem', marginBottom: '2.5rem' }}>
      <div
        className="rounded-xl overflow-hidden"
        style={{ background: 'rgb(var(--paper))', border: '1px solid rgb(var(--line))' }}
      >
        <div
          className="px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-2"
          style={{ borderColor: 'rgb(var(--line))' }}
        >
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgb(var(--accent-2))' }}>
              Interactive decision router · Proposed (unrun)
            </div>
            <div className="font-display text-lg mt-0.5" style={{ color: 'rgb(var(--fg))' }}>
              Which Model + Effort Dial Right Now?
            </div>
          </div>
          <div className="text-[11px] font-mono" style={{ color: 'rgb(var(--muted))' }}>
            {AA_INDEX_VERSION} ({AA_SNAPSHOT}) · Zapier 1.0.6 · ARC-AGI-2
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* Control 1: Workload (7 options) */}
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: 'rgb(var(--muted))' }}>
              1. Workload
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {WORKLOAD_OPTIONS.map((opt) => {
                const active = workload === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setWorkload(opt.id)}
                    className="text-left rounded-lg px-3 py-2.5 transition-colors"
                    style={
                      active
                        ? {
                            background: 'rgb(var(--accent))',
                            color: 'rgb(var(--on-accent))',
                            border: '1px solid rgb(var(--accent))',
                          }
                        : {
                            background: 'rgb(var(--bg))',
                            color: 'rgb(var(--fg))',
                            border: '1px solid rgb(var(--line))',
                          }
                    }
                  >
                    <div className="text-xs font-semibold leading-snug">{opt.label}</div>
                    <div
                      className="text-[11px] mt-0.5 leading-snug"
                      style={{ color: active ? 'rgb(var(--on-accent))' : 'rgb(var(--muted))', opacity: active ? 0.9 : 1 }}
                    >
                      {opt.shortHint}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Control 2 + 3: Context Band & Optimization Goal */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: 'rgb(var(--muted))' }}>
                2. Prompt + Cached Context Band
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {CONTEXT_BAND_OPTIONS.map((opt) => {
                  const active = contextBand === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setContextBand(opt.id)}
                      className="rounded-lg px-2 py-2 text-center transition-colors"
                      style={
                        active
                          ? {
                              background: 'rgb(var(--accent))',
                              color: 'rgb(var(--on-accent))',
                              border: '1px solid rgb(var(--accent))',
                            }
                          : {
                              background: 'rgb(var(--bg))',
                              color: 'rgb(var(--fg))',
                              border: '1px solid rgb(var(--line))',
                            }
                      }
                    >
                      <div className="font-mono text-xs font-semibold">{opt.label}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: 'rgb(var(--muted))' }}>
                3. Optimization Goal
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {GOAL_OPTIONS.map((opt) => {
                  const active = goal === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setGoal(opt.id)}
                      className="rounded-lg px-2 py-2 text-center transition-colors"
                      style={
                        active
                          ? {
                              background: 'rgb(var(--accent))',
                              color: 'rgb(var(--on-accent))',
                              border: '1px solid rgb(var(--accent))',
                            }
                          : {
                              background: 'rgb(var(--bg))',
                              color: 'rgb(var(--fg))',
                              border: '1px solid rgb(var(--line))',
                            }
                      }
                    >
                      <div className="text-[11px] font-semibold leading-tight">{opt.label}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Primary Recommendation Card */}
          <div
            className="rounded-xl p-4 space-y-3"
            style={{
              background: 'rgb(var(--bg))',
              border: '1px solid rgb(var(--accent-2) / 0.55)',
            }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div
                  className="text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: 'rgb(var(--accent-2-strong))' }}
                >
                  Recommended starting route
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="font-display text-2xl font-semibold" style={{ color: 'rgb(var(--fg))' }}>
                    {route.primaryModel.name}
                  </span>
                  <span
                    className="rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold uppercase"
                    style={{
                      background: 'rgb(var(--accent))',
                      color: 'rgb(var(--on-accent))',
                    }}
                  >
                    effort: {route.effortDial}
                  </span>
                </div>
                <div className="mt-1 font-mono text-xs" style={{ color: 'rgb(var(--muted))' }}>
                  API ID: {route.primaryModel.id} · Sticker: {fmtSticker(route.primaryModel)}
                </div>
              </div>

              <button
                type="button"
                onClick={() => copy(route.copyableRule)}
                className="rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
                style={{
                  background: 'rgb(var(--paper))',
                  color: status === 'copied' ? 'rgb(var(--accent-2-strong))' : 'rgb(var(--fg))',
                  border: `1px solid ${status === 'copied' ? 'rgb(var(--accent-2))' : 'rgb(var(--line))'}`,
                }}
              >
                {status === 'copied'
                  ? 'Copied routing rule'
                  : status === 'failed'
                    ? COPY_FAILURE_MESSAGE
                    : 'Copy Routing Rule'}
              </button>
              <CopyLiveRegion message={message} />
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <div
                className="rounded-lg p-3"
                style={{ background: 'rgb(var(--paper))', border: '1px solid rgb(var(--line))' }}
              >
                <div className="text-[10px] uppercase tracking-wider" style={{ color: 'rgb(var(--muted))' }}>
                  Verified benchmark receipt
                </div>
                <div className="mt-1 text-xs font-semibold" style={{ color: 'rgb(var(--fg))' }}>
                  {route.receiptLabel}
                </div>
                <div className="mt-0.5 font-mono text-xs" style={{ color: 'rgb(var(--accent-2-strong))' }}>
                  {route.receiptCost}
                </div>
              </div>

              <div
                className="rounded-lg p-3"
                style={{ background: 'rgb(var(--paper))', border: '1px solid rgb(var(--line))' }}
              >
                <div className="text-[10px] uppercase tracking-wider" style={{ color: 'rgb(var(--muted))' }}>
                  Escalation policy
                </div>
                <div className="mt-1 text-xs leading-relaxed" style={{ color: 'rgb(var(--fg))' }}>
                  {route.escalationRule}
                </div>
              </div>
            </div>

            <p className="text-sm leading-relaxed m-0" style={{ color: 'rgb(var(--fg))' }}>
              {route.whyThisRoute}
            </p>
          </div>

          {/* Overthinking Guard + Orchestrator Split */}
          <div className="grid gap-3 md:grid-cols-2">
            <div
              className="rounded-lg p-3.5"
              style={{
                background: 'rgb(var(--accent) / 0.08)',
                border: '1px solid rgb(var(--accent) / 0.45)',
              }}
            >
              <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'rgb(var(--accent))' }}>
                Overthinking guard
              </div>
              <p className="mt-1.5 text-xs leading-relaxed m-0" style={{ color: 'rgb(var(--fg))' }}>
                {route.overthinkingGuard}
              </p>
            </div>

            <div
              className="rounded-lg p-3.5"
              style={{
                background: 'rgb(var(--accent-2) / 0.08)',
                border: '1px solid rgb(var(--accent-2) / 0.40)',
              }}
            >
              <div
                className="text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: 'rgb(var(--accent-2-strong))' }}
              >
                Orchestrator split
              </div>
              <p className="mt-1.5 text-xs leading-relaxed m-0" style={{ color: 'rgb(var(--fg))' }}>
                {route.orchestratorSplit}
              </p>
            </div>
          </div>

          {/* Live Pricing-Cliff Alerts */}
          <div className="space-y-2">
            {route.cliffAlerts.map((alert) => (
              <div
                key={alert.title}
                className="rounded-lg px-3.5 py-2.5 text-xs leading-relaxed"
                style={
                  alert.severity === 'warn'
                    ? {
                        background: 'rgb(var(--bg))',
                        borderLeft: '3px solid rgb(var(--accent))',
                        borderTop: '1px solid rgb(var(--line))',
                        borderRight: '1px solid rgb(var(--line))',
                        borderBottom: '1px solid rgb(var(--line))',
                        color: 'rgb(var(--fg))',
                      }
                    : {
                        background: 'rgb(var(--bg))',
                        border: '1px solid rgb(var(--line))',
                        color: 'rgb(var(--muted))',
                      }
                }
              >
                <strong style={{ color: alert.severity === 'warn' ? 'rgb(var(--accent))' : 'rgb(var(--fg))' }}>
                  {alert.title}:
                </strong>{' '}
                {alert.detail}
              </div>
            ))}
          </div>
        </div>

        <div
          className="px-5 py-3 border-t text-xs leading-relaxed"
          style={{ borderColor: 'rgb(var(--line))', color: 'rgb(var(--muted))' }}
        >
          Derived from {AA_INDEX_VERSION} ({AA_SNAPSHOT}), Zapier AutomationBench 1.0.6, ARC-AGI-2 Semi-Private, and
          December 2026 official API pricing cards. All routing rules are proposed starting points (unrun against your
          billing ledger): sweep 20 to 50 real fixtures before locking production defaults.
        </div>
      </div>
    </div>
  );
}
