import { useMemo, useState } from 'react';
import { AA_INDEX_VERSION, AA_MODELS, AA_SNAPSHOT } from '@/lib/artificial-analysis';
import { MODEL_RELEASES } from '@/lib/model-releases';

export type PresetId =
  | 'claude-haiku-5-5'
  | 'claude-sonnet-5-5'
  | 'claude-opus-5-5'
  | 'claude-fable-5-2'
  | 'gpt-6.2-astra'
  | 'gpt-6.2-sol'
  | 'gemini-4-neon'
  | 'gemini-4-hydrogen';

export type FrontierPreset = {
  id: PresetId;
  label: string;
  shortLabel: string;
  vendor: 'Anthropic' | 'OpenAI' | 'Google';
  inputPerMillion: number;
  outputPerMillion: number;
  cachedInputPerMillion: number;
  cacheMultiplierLabel: string;
  cacheKind: 'explicit' | 'implicit';
  effortLabel: string;
  aaIntelligence: number;
  aaCostPerTaskUsd: number;
  aaAvgOutTokensPerTask: number | null;
  cliffNote: string;
};

export type ComparisonPairPreset = {
  id: string;
  label: string;
  badge: string;
  leftId: PresetId;
  rightId: PresetId;
};

type PresetSeed = {
  id: PresetId;
  shortLabel: string;
  vendor: 'Anthropic' | 'OpenAI' | 'Google';
  aaModelName: string;
  cachedInputPerMillion: number;
  cacheMultiplierLabel: string;
  cacheKind: 'explicit' | 'implicit';
  effortLabel: string;
  aaAvgOutTokensPerTask: number | null;
  cliffNote: string;
};

const PRESET_SEEDS: PresetSeed[] = [
  {
    id: 'claude-haiku-5-5',
    shortLabel: 'Haiku 5.5',
    vendor: 'Anthropic',
    aaModelName: 'Claude Haiku 5.5 (Max)',
    cachedInputPerMillion: 0.01,
    cacheMultiplierLabel: '0.10x ($0.01/M <=100K)',
    cacheKind: 'explicit',
    effortLabel: 'Max',
    aaAvgOutTokensPerTask: null,
    cliffNote: '5x price cliff ($0.50/$2.50, $0.05 cache) once prompt + cache crosses 100K tokens.',
  },
  {
    id: 'claude-sonnet-5-5',
    shortLabel: 'Sonnet 5.5',
    vendor: 'Anthropic',
    aaModelName: 'Claude Sonnet 5.5 (Max, Default Fallback)',
    cachedInputPerMillion: 0.10,
    cacheMultiplierLabel: '0.05x ($0.10/M)',
    cacheKind: 'explicit',
    effortLabel: 'Max, Default Fallback',
    aaAvgOutTokensPerTask: 285_387,
    cliffNote: 'Flat across 1M context; at max effort burns 285k out tok/task (~same AA bill as Opus 5.5).',
  },
  {
    id: 'claude-opus-5-5',
    shortLabel: 'Opus 5.5',
    vendor: 'Anthropic',
    aaModelName: 'Claude Opus 5.5 (Max, Default Fallback)',
    cachedInputPerMillion: 0.20,
    cacheMultiplierLabel: '0.05x ($0.20/M)',
    cacheKind: 'explicit',
    effortLabel: 'Max, Default Fallback',
    aaAvgOutTokensPerTask: 173_313,
    cliffNote: 'Flat across 1M context; default medium effort in API and Claude Code.',
  },
  {
    id: 'claude-fable-5-2',
    shortLabel: 'Fable 5.2',
    vendor: 'Anthropic',
    aaModelName: 'Claude Fable 5.2 (Max, Default Fallback)',
    cachedInputPerMillion: 0.20,
    cacheMultiplierLabel: '0.025x ($0.20/M)',
    cacheKind: 'explicit',
    effortLabel: 'Max, Default Fallback',
    aaAvgOutTokensPerTask: 273_776,
    cliffNote: '0.025x cache reads match Opus 5.5 dollar rate; max effort averages 273.8k out tok/task.',
  },
  {
    id: 'gpt-6.2-astra',
    shortLabel: 'GPT-6.2 Astra',
    vendor: 'OpenAI',
    aaModelName: 'GPT-6.2 Astra (Max)',
    cachedInputPerMillion: 0.40,
    cacheMultiplierLabel: '0.05x ($0.40/M)',
    cacheKind: 'explicit',
    effortLabel: 'Max',
    aaAvgOutTokensPerTask: 41_029,
    cliffNote: 'Above 272K input tokens, entire request bills at $16/$60 (cache 2x); rejects effort="none".',
  },
  {
    id: 'gpt-6.2-sol',
    shortLabel: 'GPT-6.2 Sol',
    vendor: 'OpenAI',
    aaModelName: 'GPT-6.2 Sol (Max)',
    cachedInputPerMillion: 0.10,
    cacheMultiplierLabel: '0.05x ($0.10/M)',
    cacheKind: 'explicit',
    effortLabel: 'Max',
    aaAvgOutTokensPerTask: 40_360,
    cliffNote: 'Above 272K input tokens, entire request bills at $4/$15 (cache 2x); rejects effort="none".',
  },
  {
    id: 'gemini-4-neon',
    shortLabel: 'Gemini 4 Neon',
    vendor: 'Google',
    aaModelName: 'Gemini 4 Neon (Xhigh)',
    cachedInputPerMillion: 0.15,
    cacheMultiplierLabel: '0.05x implicit ($0.15/M)',
    cacheKind: 'implicit',
    effortLabel: 'Xhigh',
    aaAvgOutTokensPerTask: 141_631,
    cliffNote: 'Flat across 1M context; implicit prefix caching only (pin static prompt prefixes first).',
  },
  {
    id: 'gemini-4-hydrogen',
    shortLabel: 'Gemini 4 Hydrogen',
    vendor: 'Google',
    aaModelName: 'Gemini 4 Hydrogen (Xhigh)',
    cachedInputPerMillion: 0.075,
    cacheMultiplierLabel: '0.05x implicit ($0.075/M)',
    cacheKind: 'implicit',
    effortLabel: 'Xhigh',
    aaAvgOutTokensPerTask: null,
    cliffNote: 'Flat across 1M context; implicit prefix caching only; Batch/Flex 50% off ($0.75/$3.75).',
  },
];

function buildFrontierPresets(): FrontierPreset[] {
  const releaseById = new Map(MODEL_RELEASES.map((m) => [m.modelId, m]));
  const aaByName = new Map(AA_MODELS.map((m) => [m.model, m]));

  return PRESET_SEEDS.map((seed) => {
    const release = releaseById.get(seed.id);
    if (!release) throw new Error(`TokenBurnCalculator: missing MODEL_RELEASES entry for "${seed.id}"`);
    const aa = aaByName.get(seed.aaModelName);
    if (!aa) throw new Error(`TokenBurnCalculator: missing AA_MODELS entry for "${seed.aaModelName}"`);

    return {
      id: seed.id,
      label: release.name,
      shortLabel: seed.shortLabel,
      vendor: seed.vendor,
      inputPerMillion: release.inputPerMillion,
      outputPerMillion: release.outputPerMillion,
      cachedInputPerMillion: seed.cachedInputPerMillion,
      cacheMultiplierLabel: seed.cacheMultiplierLabel,
      cacheKind: seed.cacheKind,
      effortLabel: seed.effortLabel,
      aaIntelligence: aa.intelligence,
      aaCostPerTaskUsd: aa.costPerTaskUsd,
      aaAvgOutTokensPerTask: seed.aaAvgOutTokensPerTask,
      cliffNote: seed.cliffNote,
    };
  });
}

export const FRONTIER_PRESETS: FrontierPreset[] = buildFrontierPresets();

export const PRESET_BY_ID: Record<PresetId, FrontierPreset> = Object.fromEntries(
  FRONTIER_PRESETS.map((preset) => [preset.id, preset]),
) as Record<PresetId, FrontierPreset>;

export const COMPARISON_PAIRS: ComparisonPairPreset[] = [
  {
    id: 'flagship-8-40',
    label: '$8/$40: Astra vs Fable 5.2',
    badge: '6.6x bill',
    leftId: 'gpt-6.2-astra',
    rightId: 'claude-fable-5-2',
  },
  {
    id: 'workhorse-2-10',
    label: '$2/$10: Sol vs Sonnet 5.5',
    badge: '9.9x bill',
    leftId: 'gpt-6.2-sol',
    rightId: 'claude-sonnet-5-5',
  },
  {
    id: 'midtier-neon-opus',
    label: '$3/$15 vs $4/$20: Neon vs Opus 5.5',
    badge: '-36% bill',
    leftId: 'gemini-4-neon',
    rightId: 'claude-opus-5-5',
  },
  {
    id: 'google-hydrogen-neon',
    label: '$1.50/$7.50 vs $3/$15: Hydrogen vs Neon',
    badge: '2.0x bill',
    leftId: 'gemini-4-hydrogen',
    rightId: 'gemini-4-neon',
  },
];

// Preserved November/December 2026 Claude 5.5 mix pricing (derived from MODEL_RELEASES).
const CLAUDE_55_PRICES = {
  haiku: {
    input: PRESET_BY_ID['claude-haiku-5-5'].inputPerMillion,
    output: PRESET_BY_ID['claude-haiku-5-5'].outputPerMillion,
    cached: PRESET_BY_ID['claude-haiku-5-5'].cachedInputPerMillion,
  },
  sonnet: {
    input: PRESET_BY_ID['claude-sonnet-5-5'].inputPerMillion,
    output: PRESET_BY_ID['claude-sonnet-5-5'].outputPerMillion,
    cached: PRESET_BY_ID['claude-sonnet-5-5'].cachedInputPerMillion,
  },
  opus: {
    input: PRESET_BY_ID['claude-opus-5-5'].inputPerMillion,
    output: PRESET_BY_ID['claude-opus-5-5'].outputPerMillion,
    cached: PRESET_BY_ID['claude-opus-5-5'].cachedInputPerMillion,
  },
};

export const SR_ENG_FULLY_LOADED = 120000; // USD/yr

export function calculateMonthlyBurn(params: {
  dailyInputM: number;
  dailyOutputM: number;
  cacheHitPct: number;
  activeModel: 'claude-5.5-mix' | PresetId;
  sonnetPct: number;
  opusPct: number;
}) {
  const { dailyInputM, dailyOutputM, cacheHitPct, activeModel, sonnetPct, opusPct } = params;
  const cacheRate = cacheHitPct / 100;
  const haikuPct = Math.max(0, 100 - sonnetPct - opusPct);

  let blendedInput = 0;
  let blendedOutput = 0;
  let noCacheInput = 0;

  if (activeModel === 'claude-5.5-mix') {
    const sonnetW = sonnetPct / 100;
    const opusW = opusPct / 100;
    const haikuW = haikuPct / 100;

    blendedInput =
      sonnetW * (CLAUDE_55_PRICES.sonnet.input * (1 - cacheRate) + CLAUDE_55_PRICES.sonnet.cached * cacheRate) +
      opusW * (CLAUDE_55_PRICES.opus.input * (1 - cacheRate) + CLAUDE_55_PRICES.opus.cached * cacheRate) +
      haikuW * (CLAUDE_55_PRICES.haiku.input * (1 - cacheRate) + CLAUDE_55_PRICES.haiku.cached * cacheRate);
    blendedOutput =
      sonnetW * CLAUDE_55_PRICES.sonnet.output +
      opusW * CLAUDE_55_PRICES.opus.output +
      haikuW * CLAUDE_55_PRICES.haiku.output;
    noCacheInput =
      sonnetW * CLAUDE_55_PRICES.sonnet.input +
      opusW * CLAUDE_55_PRICES.opus.input +
      haikuW * CLAUDE_55_PRICES.haiku.input;
  } else {
    const preset = PRESET_BY_ID[activeModel];
    blendedInput = preset.inputPerMillion * (1 - cacheRate) + preset.cachedInputPerMillion * cacheRate;
    blendedOutput = preset.outputPerMillion;
    noCacheInput = preset.inputPerMillion;
  }

  const dayTotal = dailyInputM * blendedInput + dailyOutputM * blendedOutput;
  const monthTotal = dayTotal * 30;
  const yearTotal = dayTotal * 365;
  const noCacheMonth = (dailyInputM * noCacheInput + dailyOutputM * blendedOutput) * 30;
  const monthTokensB = ((dailyInputM + dailyOutputM) * 30) / 1000;

  return {
    day: dayTotal,
    month: monthTotal,
    year: yearTotal,
    noCacheMonth,
    cacheSavingsMonth: Math.max(0, noCacheMonth - monthTotal),
    monthTokensB,
    engEquiv: yearTotal / SR_ENG_FULLY_LOADED,
    tokensPerDollar: monthTotal > 0 ? (monthTokensB * 1e9) / monthTotal : 0,
    haikuPct,
  };
}

export function calculatePairComparison(leftId: PresetId, rightId: PresetId, monthlyTasks: number) {
  const left = PRESET_BY_ID[leftId];
  const right = PRESET_BY_ID[rightId];
  const leftMonth = left.aaCostPerTaskUsd * monthlyTasks;
  const rightMonth = right.aaCostPerTaskUsd * monthlyTasks;
  const leftYear = leftMonth * 12;
  const rightYear = rightMonth * 12;

  const cheaper = left.aaCostPerTaskUsd <= right.aaCostPerTaskUsd ? left : right;
  const pricier = left.aaCostPerTaskUsd <= right.aaCostPerTaskUsd ? right : left;
  const costRatio = pricier.aaCostPerTaskUsd / cheaper.aaCostPerTaskUsd;
  const monthlyDelta = Math.abs(rightMonth - leftMonth);
  const annualDelta = monthlyDelta * 12;
  const cheaperPctSavings = ((pricier.aaCostPerTaskUsd - cheaper.aaCostPerTaskUsd) / pricier.aaCostPerTaskUsd) * 100;
  const sameSticker =
    left.inputPerMillion === right.inputPerMillion && left.outputPerMillion === right.outputPerMillion;

  let outTokenRatio: number | null = null;
  if (left.aaAvgOutTokensPerTask && right.aaAvgOutTokensPerTask) {
    outTokenRatio =
      Math.max(left.aaAvgOutTokensPerTask, right.aaAvgOutTokensPerTask) /
      Math.min(left.aaAvgOutTokensPerTask, right.aaAvgOutTokensPerTask);
  }

  return {
    left,
    right,
    leftMonth,
    rightMonth,
    leftYear,
    rightYear,
    cheaper,
    pricier,
    costRatio,
    monthlyDelta,
    annualDelta,
    cheaperPctSavings,
    sameSticker,
    outTokenRatio,
    intelligenceDelta: cheaper.aaIntelligence - pricier.aaIntelligence,
  };
}

function fmtUSD(n: number) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

function fmtRate(n: number) {
  if (n < 1) return `$${n.toFixed(2)}`;
  return Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`;
}

function fmtSticker(preset: FrontierPreset) {
  return `${fmtRate(preset.inputPerMillion)} / ${fmtRate(preset.outputPerMillion)}`;
}

export interface TokenBurnCalculatorProps {
  initialMode?: 'compare' | 'burn';
}

export default function TokenBurnCalculator({ initialMode = 'compare' }: TokenBurnCalculatorProps) {
  const [mode, setMode] = useState<'compare' | 'burn'>(initialMode);

  // Mode 1: Sticker vs. Reasoning Bill (AA v5.0.2)
  const [leftId, setLeftId] = useState<PresetId>('gpt-6.2-astra');
  const [rightId, setRightId] = useState<PresetId>('claude-fable-5-2');
  const [monthlyTasks, setMonthlyTasks] = useState(1000);

  // Mode 2: Daily Token Burn & Cache Mix (original sliders preserved intact)
  const [activeModel, setActiveModel] = useState<'claude-5.5-mix' | PresetId>('claude-5.5-mix');
  const [dailyInputM, setDailyInputM] = useState(120);
  const [dailyOutputM, setDailyOutputM] = useState(30);
  const [cacheHitPct, setCacheHitPct] = useState(78);
  const [sonnetPct, setSonnetPct] = useState(80);
  const [opusPct, setOpusPct] = useState(15);

  const comparison = useMemo(
    () => calculatePairComparison(leftId, rightId, monthlyTasks),
    [leftId, rightId, monthlyTasks],
  );

  const monthly = useMemo(
    () =>
      calculateMonthlyBurn({
        dailyInputM,
        dailyOutputM,
        cacheHitPct,
        activeModel,
        sonnetPct,
        opusPct,
      }),
    [dailyInputM, dailyOutputM, cacheHitPct, activeModel, sonnetPct, opusPct],
  );

  const verdict = useMemo(() => {
    if (monthly.monthTokensB < 0.1) return { label: "You haven't unlocked the swarm yet.", color: 'rgb(var(--muted))' };
    if (monthly.monthTokensB < 1) return { label: "You're typing prompts.", color: 'rgb(var(--muted))' };
    if (monthly.monthTokensB < 3) return { label: "You're using AI.", color: 'rgb(var(--accent-2))' };
    if (monthly.monthTokensB < 10) return { label: 'Operator-grade.', color: 'rgb(var(--accent))' };
    return { label: "You're running a workforce.", color: 'rgb(var(--accent))' };
  }, [monthly.monthTokensB]);

  const maxTaskCost = Math.max(comparison.left.aaCostPerTaskUsd, comparison.right.aaCostPerTaskUsd, 0.001);
  const activePreset = activeModel === 'claude-5.5-mix' ? null : PRESET_BY_ID[activeModel];

  return (
    <div className="container-prose" style={{ marginTop: '2.5rem', marginBottom: '2.5rem' }}>
      <div
        className="rounded-xl overflow-hidden"
        style={{ background: 'rgb(var(--paper))', border: '1px solid rgb(var(--line))' }}
      >
        <div
          className="px-5 py-3 border-b flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: 'rgb(var(--line))' }}
        >
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgb(var(--muted))' }}>
              Token burn &amp; reasoning bill calculator
            </div>
            <div className="text-[11px] mt-0.5" style={{ color: 'rgb(var(--muted))' }}>
              8 late-2026 frontier presets · {AA_INDEX_VERSION} ({AA_SNAPSHOT})
            </div>
          </div>

          <div
            className="inline-flex rounded-lg p-0.5"
            role="tablist"
            aria-label="Calculator mode"
            style={{ background: 'rgb(var(--bg))', border: '1px solid rgb(var(--line))' }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'compare'}
              onClick={() => setMode('compare')}
              className="px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
              style={
                mode === 'compare'
                  ? { background: 'rgb(var(--accent))', color: 'rgb(var(--on-accent))' }
                  : { background: 'transparent', color: 'rgb(var(--muted))' }
              }
            >
              Sticker vs. Reasoning Bill
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'burn'}
              onClick={() => setMode('burn')}
              className="px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
              style={
                mode === 'burn'
                  ? { background: 'rgb(var(--accent))', color: 'rgb(var(--on-accent))' }
                  : { background: 'transparent', color: 'rgb(var(--muted))' }
              }
            >
              Daily Token &amp; Cache Mix
            </button>
          </div>
        </div>

        {mode === 'compare' ? (
          <div className="p-5 space-y-4">
            {/* Viral pair quick toggles */}
            <div>
              <div className="text-[10px] uppercase tracking-wider mb-2" style={{ color: 'rgb(var(--muted))' }}>
                Quick-compare pairs (AA v5.0.2)
              </div>
              <div className="flex flex-wrap gap-2">
                {COMPARISON_PAIRS.map((pair) => {
                  const isSelected = leftId === pair.leftId && rightId === pair.rightId;
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setLeftId(pair.leftId);
                        setRightId(pair.rightId);
                      }}
                      className="px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
                      style={
                        isSelected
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
                      <span>{pair.label}</span>
                      <span
                        className="ml-1.5 font-mono text-[11px]"
                        style={{ color: isSelected ? 'rgb(var(--on-accent))' : 'rgb(var(--accent-2))' }}
                      >
                        {pair.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom selectors + monthly volume slider */}
            <div className="grid gap-3 sm:grid-cols-2">
              <ModelSelect label="Model A" id="tbc-model-a" value={leftId} onChange={setLeftId} />
              <ModelSelect label="Model B" id="tbc-model-b" value={rightId} onChange={setRightId} />
            </div>

            <div
              className="rounded-lg p-3.5"
              style={{ background: 'rgb(var(--bg))', border: '1px solid rgb(var(--line))' }}
            >
              <Slider
                label="Monthly agentic tasks"
                value={monthlyTasks}
                setValue={setMonthlyTasks}
                min={100}
                max={10000}
                step={100}
                unit=" tasks/mo"
                formatValue={(v) => v.toLocaleString('en-US')}
              />
            </div>

            {/* Side-by-side comparison cards */}
            <div className="grid gap-3 md:grid-cols-2">
              <CompareCard
                preset={comparison.left}
                monthlyUsd={comparison.leftMonth}
                annualUsd={comparison.leftYear}
                barPct={Math.max(8, (comparison.left.aaCostPerTaskUsd / maxTaskCost) * 100)}
                isCheaper={comparison.left.id === comparison.cheaper.id && leftId !== rightId}
              />
              <CompareCard
                preset={comparison.right}
                monthlyUsd={comparison.rightMonth}
                annualUsd={comparison.rightYear}
                barPct={Math.max(8, (comparison.right.aaCostPerTaskUsd / maxTaskCost) * 100)}
                isCheaper={comparison.right.id === comparison.cheaper.id && leftId !== rightId}
              />
            </div>

            {/* Divergence summary banner */}
            <div
              className="rounded-lg p-4"
              style={{
                background: 'rgb(var(--accent-2) / 0.10)',
                border: '1px solid rgb(var(--accent-2) / 0.45)',
              }}
            >
              {leftId === rightId ? (
                <div className="text-sm" style={{ color: 'rgb(var(--fg))' }}>
                  Pick two different models above to compare identical or adjacent API sticker prices against actual AA v5.0.2 task bills.
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span
                      className="text-xs font-semibold uppercase tracking-wider"
                      style={{ color: 'rgb(var(--accent-2-strong))' }}
                    >
                      {comparison.sameSticker
                        ? `Identical ${fmtSticker(comparison.left)} sticker price`
                        : `${fmtSticker(comparison.left)} vs ${fmtSticker(comparison.right)} sticker`}
                    </span>
                    <span className="font-display text-2xl font-semibold" style={{ color: 'rgb(var(--accent))' }}>
                      {comparison.costRatio.toFixed(1)}x invoice gap
                    </span>
                  </div>
                  <div className="text-sm leading-relaxed" style={{ color: 'rgb(var(--fg))' }}>
                    At <strong>{monthlyTasks.toLocaleString('en-US')} tasks/mo</strong>,{' '}
                    <strong>{comparison.cheaper.label}</strong> saves{' '}
                    <strong className="font-mono">{fmtUSD(comparison.monthlyDelta)}/mo</strong> (
                    <span className="font-mono">{fmtUSD(comparison.annualDelta)}/yr</span>,{' '}
                    {comparison.cheaperPctSavings.toFixed(0)}% less) against{' '}
                    <strong>{comparison.pricier.label}</strong>
                    {comparison.outTokenRatio
                      ? `, driven by ${comparison.outTokenRatio.toFixed(1)}x different output-token burn`
                      : ''}
                    .{' '}
                    {comparison.intelligenceDelta > 0
                      ? `The cheaper model also scores +${comparison.intelligenceDelta.toFixed(1)} points higher on AA v5.0.2.`
                      : comparison.intelligenceDelta < 0
                        ? `${comparison.pricier.shortLabel} leads by +${Math.abs(comparison.intelligenceDelta).toFixed(1)} AA v5.0.2 points for that extra spend.`
                        : 'Both models sit at the same AA v5.0.2 score.'}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="p-5 space-y-4">
            {/* Model selector pills for daily token burn */}
            <div>
              <div className="text-[10px] uppercase tracking-wider mb-2" style={{ color: 'rgb(var(--muted))' }}>
                Pricing preset
              </div>
              <div className="flex flex-wrap gap-1.5">
                <PresetPill
                  label="Claude 5.5 Mix"
                  sub="Haiku/Sonnet/Opus"
                  active={activeModel === 'claude-5.5-mix'}
                  onClick={() => setActiveModel('claude-5.5-mix')}
                />
                {FRONTIER_PRESETS.map((preset) => (
                  <PresetPill
                    key={preset.id}
                    label={preset.shortLabel}
                    sub={fmtSticker(preset)}
                    active={activeModel === preset.id}
                    onClick={() => setActiveModel(preset.id)}
                  />
                ))}
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-[1fr_1fr]">
              <div className="space-y-4">
                <Slider
                  label="Daily input tokens"
                  value={dailyInputM}
                  setValue={setDailyInputM}
                  min={1}
                  max={1000}
                  unit="M"
                />
                <Slider
                  label="Daily output tokens"
                  value={dailyOutputM}
                  setValue={setDailyOutputM}
                  min={1}
                  max={250}
                  unit="M"
                />
                <Slider
                  label="Cache hit rate"
                  value={cacheHitPct}
                  setValue={setCacheHitPct}
                  min={0}
                  max={95}
                  unit="%"
                />

                {activeModel === 'claude-5.5-mix' ? (
                  <div>
                    <div className="text-[10px] uppercase tracking-wider mb-2" style={{ color: 'rgb(var(--muted))' }}>
                      Model mix (Claude 5.5)
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <ModelStat label="Haiku 5.5" value={monthly.haikuPct} color="rgb(var(--accent-2))" />
                      <ModelStat label="Sonnet 5.5" value={sonnetPct} color="rgb(var(--accent))" />
                      <ModelStat label="Opus 5.5" value={opusPct} color="rgb(var(--fg))" />
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <Slider
                        label="Sonnet %"
                        value={sonnetPct}
                        setValue={(v) => setSonnetPct(Math.min(v, 100 - opusPct))}
                        min={0}
                        max={100}
                        unit="%"
                        small
                      />
                      <Slider
                        label="Opus %"
                        value={opusPct}
                        setValue={(v) => setOpusPct(Math.min(v, 100 - sonnetPct))}
                        min={0}
                        max={100}
                        unit="%"
                        small
                      />
                    </div>
                  </div>
                ) : activePreset ? (
                  <div
                    className="rounded-md p-3 space-y-1.5"
                    style={{ background: 'rgb(var(--bg))', border: '1px solid rgb(var(--line))' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold" style={{ color: 'rgb(var(--fg))' }}>
                        {activePreset.label}
                      </span>
                      <span className="font-mono text-xs" style={{ color: 'rgb(var(--accent))' }}>
                        {fmtSticker(activePreset)} / 1M
                      </span>
                    </div>
                    <div className="text-xs font-mono" style={{ color: 'rgb(var(--muted))' }}>
                      Cache read: {activePreset.cacheMultiplierLabel} · AA v5.0.2: {activePreset.aaIntelligence.toFixed(1)} ($
                      {activePreset.aaCostPerTaskUsd.toFixed(3)}/task)
                    </div>
                    <div className="text-xs leading-relaxed" style={{ color: 'rgb(var(--muted))' }}>
                      {activePreset.cliffNote}
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="space-y-3">
                <Stat label="Monthly spend" value={fmtUSD(monthly.month)} accent />
                <Stat label="Annual spend" value={fmtUSD(monthly.year)} />
                <Stat label="Senior eng equivalents" value={`${monthly.engEquiv.toFixed(1)} x @ $120K/yr`} />
                <Stat label="Tokens / month" value={`${monthly.monthTokensB.toFixed(1)}B`} />
                <Stat label="Tokens per $" value={`~${(monthly.tokensPerDollar / 1e6).toFixed(1)}M`} />

                <div
                  className="rounded-md p-3"
                  style={{ background: 'rgb(var(--bg))', border: '1px solid rgb(var(--line))' }}
                >
                  <div className="text-[10px] uppercase tracking-wider mb-1" style={{ color: 'rgb(var(--muted))' }}>
                    Without prompt caching
                  </div>
                  <div className="text-sm font-mono" style={{ color: 'rgb(var(--fg))' }}>
                    {fmtUSD(monthly.noCacheMonth)} / mo ·{' '}
                    <span style={{ color: 'rgb(var(--accent))' }}>+{fmtUSD(monthly.cacheSavingsMonth)} extra</span>
                  </div>
                </div>

                <div
                  className="rounded-md p-3"
                  style={{ background: 'rgb(var(--bg))', border: '1px solid', borderColor: verdict.color }}
                >
                  <div className="text-[10px] uppercase tracking-wider mb-1" style={{ color: 'rgb(var(--muted))' }}>
                    Verdict
                  </div>
                  <div className="font-display text-lg" style={{ color: verdict.color }}>
                    {verdict.label}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div
          className="px-5 py-3 border-t text-xs leading-relaxed"
          style={{ borderColor: 'rgb(var(--line))', color: 'rgb(var(--muted))' }}
        >
          {mode === 'compare' ? (
            <>
              Per-task figures come from Artificial Analysis {AA_INDEX_VERSION} ({AA_SNAPSHOT}); Claude Fable 5.2,
              Opus 5.5, and Sonnet 5.5 are measured with Default Fallback as served. API sticker and cache rates match
              official December 2026 rate cards (standard context window tiers).
            </>
          ) : (
            <>
              Rates aligned with December 2026 API pricing: Claude 5.5 mix (Haiku 5.5 $0.10/$0.50, Sonnet 5.5 $2/$10,
              Opus 5.5 $4/$20; 0.05x cache reads on Opus/Sonnet 5.5), Fable 5.2 ($8/$40, 0.025x cache), GPT-6.2 Astra
              ($8/$40) &amp; Sol ($2/$10, 0.05x cache), and Gemini 4 Neon ($3/$15) &amp; Hydrogen ($1.50/$7.50, 0.05x
              implicit cache). Cache caps at 95% in the slider.
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ModelSelect({
  label,
  id,
  value,
  onChange,
}: {
  label: string;
  id: string;
  value: PresetId;
  onChange: (id: PresetId) => void;
}) {
  return (
    <label htmlFor={id} className="block">
      <span className="block text-[10px] uppercase tracking-wider mb-1" style={{ color: 'rgb(var(--muted))' }}>
        {label}
      </span>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as PresetId)}
        className="w-full rounded-md px-3 py-2 text-sm font-mono"
        style={{
          background: 'rgb(var(--bg))',
          color: 'rgb(var(--fg))',
          border: '1px solid rgb(var(--line))',
        }}
      >
        {FRONTIER_PRESETS.map((preset) => (
          <option key={preset.id} value={preset.id}>
            {preset.label} ({fmtSticker(preset)})
          </option>
        ))}
      </select>
    </label>
  );
}

function CompareCard({
  preset,
  monthlyUsd,
  annualUsd,
  barPct,
  isCheaper,
}: {
  preset: FrontierPreset;
  monthlyUsd: number;
  annualUsd: number;
  barPct: number;
  isCheaper: boolean;
}) {
  return (
    <div
      className="rounded-lg p-4 flex flex-col justify-between gap-3"
      style={{
        background: 'rgb(var(--bg))',
        border: `1px solid ${isCheaper ? 'rgb(var(--accent-2) / 0.65)' : 'rgb(var(--line))'}`,
      }}
    >
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] uppercase tracking-wider" style={{ color: 'rgb(var(--muted))' }}>
              {preset.vendor} · {preset.effortLabel}
            </div>
            <div className="font-display text-lg leading-snug" style={{ color: 'rgb(var(--fg))' }}>
              {preset.label}
            </div>
          </div>
          {isCheaper && (
            <span
              className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
              style={{
                background: 'rgb(var(--accent-2) / 0.14)',
                color: 'rgb(var(--accent-2-strong))',
                border: '1px solid rgb(var(--accent-2) / 0.45)',
              }}
            >
              Lower bill
            </span>
          )}
        </div>

        <div className="flex items-baseline justify-between gap-2 pt-1">
          <span className="font-mono text-2xl font-bold" style={{ color: isCheaper ? 'rgb(var(--accent-2))' : 'rgb(var(--accent))' }}>
            {fmtUSD(monthlyUsd)}
            <span className="text-xs font-normal" style={{ color: 'rgb(var(--muted))' }}>
              /mo
            </span>
          </span>
          <span className="font-mono text-xs" style={{ color: 'rgb(var(--muted))' }}>
            {fmtUSD(annualUsd)}/yr
          </span>
        </div>

        <div className="h-2 w-full rounded-full overflow-hidden" style={{ background: 'rgb(var(--line))' }}>
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${barPct}%`,
              background: isCheaper ? 'rgb(var(--accent-2))' : 'rgb(var(--accent))',
            }}
          />
        </div>

        <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-1 text-xs">
          <div>
            <dt className="text-[10px] uppercase tracking-wider" style={{ color: 'rgb(var(--muted))' }}>
              API sticker
            </dt>
            <dd className="font-mono" style={{ color: 'rgb(var(--fg))' }}>
              {fmtSticker(preset)} / 1M
            </dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-wider" style={{ color: 'rgb(var(--muted))' }}>
              AA cost / task
            </dt>
            <dd className="font-mono" style={{ color: 'rgb(var(--fg))' }}>
              ${preset.aaCostPerTaskUsd.toFixed(3)}
            </dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-wider" style={{ color: 'rgb(var(--muted))' }}>
              AA v5.0.2 score
            </dt>
            <dd className="font-mono" style={{ color: 'rgb(var(--fg))' }}>
              {preset.aaIntelligence.toFixed(1)}
            </dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-wider" style={{ color: 'rgb(var(--muted))' }}>
              Avg out tok / task
            </dt>
            <dd className="font-mono" style={{ color: 'rgb(var(--fg))' }}>
              {preset.aaAvgOutTokensPerTask ? preset.aaAvgOutTokensPerTask.toLocaleString('en-US') : 'n/a'}
            </dd>
          </div>
        </dl>
      </div>

      <div className="pt-2 border-t text-[11px] leading-snug" style={{ borderColor: 'rgb(var(--line))', color: 'rgb(var(--muted))' }}>
        Cache: {preset.cacheMultiplierLabel}. {preset.cliffNote}
      </div>
    </div>
  );
}

function PresetPill({
  label,
  sub,
  active,
  onClick,
}: {
  label: string;
  sub: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="px-2.5 py-1 rounded-full text-xs font-medium transition-colors"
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
      <span>{label}</span>
      <span
        className="ml-1 font-mono text-[10px]"
        style={{ color: active ? 'rgb(var(--on-accent))' : 'rgb(var(--muted))' }}
      >
        {sub}
      </span>
    </button>
  );
}

function Slider({
  label,
  value,
  setValue,
  min,
  max,
  step = 1,
  unit,
  small,
  formatValue,
}: {
  label: string;
  value: number;
  setValue: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  unit: string;
  small?: boolean;
  formatValue?: (v: number) => string;
}) {
  return (
    <label className="block">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] uppercase tracking-wider" style={{ color: 'rgb(var(--muted))' }}>
          {label}
        </span>
        <span className={`font-mono ${small ? 'text-xs' : 'text-sm'}`} style={{ color: 'rgb(var(--accent))' }}>
          {formatValue ? formatValue(value) : value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => setValue(parseInt(e.target.value, 10))}
        className="w-full h-1 rounded appearance-none"
        style={{ background: 'rgb(var(--line))', accentColor: 'rgb(var(--accent))' }}
      />
    </label>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-md p-3" style={{ background: 'rgb(var(--bg))', border: '1px solid rgb(var(--line))' }}>
      <div className="text-[10px] uppercase tracking-wider mb-0.5" style={{ color: 'rgb(var(--muted))' }}>
        {label}
      </div>
      <div
        className={`${accent ? 'font-display text-2xl' : 'font-mono text-base'}`}
        style={{ color: accent ? 'rgb(var(--accent))' : 'rgb(var(--fg))' }}
      >
        {value}
      </div>
    </div>
  );
}

function ModelStat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div
      className="rounded-md p-2"
      style={{ background: 'rgb(var(--bg))', border: '1px solid rgb(var(--line))', textAlign: 'center' }}
    >
      <div className="text-[10px]" style={{ color: 'rgb(var(--muted))' }}>
        {label}
      </div>
      <div className="font-mono text-sm" style={{ color }}>
        {value}%
      </div>
    </div>
  );
}
