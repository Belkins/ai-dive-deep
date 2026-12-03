import { useMemo, useState } from 'react';

export type AssetCategoryId =
  | 'standing-code-repo'
  | 'task-grade-repo'
  | 'real-code-tasks'
  | 'agent-trajectories'
  | 'labeled-eval-sets'
  | 'company-archive'
  | 'parametric-cad'
  | 'shipped-game';

export type ConfidenceLevel = 'Medium' | 'Low';

export interface DataAssetCategory {
  id: AssetCategoryId;
  label: string;
  unitLabel: string;
  unitPlural: string;
  lowUsd: number;
  highUsd: number;
  openUpper: boolean;
  publishedRangeText: string;
  confidence: ConfidenceLevel;
  source: string;
  minUnits: number;
  maxUnits: number;
  step: number;
  defaultUnits: number;
  historySensitive: boolean;
  testsSensitive: boolean;
}

export const DATA_ASSET_CATEGORIES: readonly DataAssetCategory[] = [
  {
    id: 'standing-code-repo',
    label: 'Standing-rate private code repo',
    unitLabel: 'repo',
    unitPlural: 'repos',
    lowUsd: 150,
    highUsd: 1500,
    openUpper: false,
    publishedRangeText: '$150 to $1,500 per repo',
    confidence: 'Medium',
    source: 'Rightmark summary of public code licensing programs, Q3 2026',
    minUnits: 1,
    maxUnits: 200,
    step: 1,
    defaultUnits: 10,
    historySensitive: true,
    testsSensitive: true,
  },
  {
    id: 'task-grade-repo',
    label: 'Task-grade repo with passing tests',
    unitLabel: 'repo',
    unitPlural: 'repos',
    lowUsd: 10000,
    highUsd: 100000,
    openUpper: true,
    publishedRangeText: '$10,000 to $100,000+ per repo',
    confidence: 'Low',
    source: 'Rightmark estimate, Q3 2026',
    minUnits: 1,
    maxUnits: 25,
    step: 1,
    defaultUnits: 2,
    historySensitive: true,
    testsSensitive: true,
  },
  {
    id: 'real-code-tasks',
    label: 'Real-code training tasks',
    unitLabel: 'task',
    unitPlural: 'tasks',
    lowUsd: 200,
    highUsd: 2000,
    openUpper: false,
    publishedRangeText: '$200 to $2,000 per task',
    confidence: 'Medium',
    source: 'Epoch AI, Jan 2026',
    minUnits: 10,
    maxUnits: 2000,
    step: 10,
    defaultUnits: 50,
    historySensitive: true,
    testsSensitive: true,
  },
  {
    id: 'agent-trajectories',
    label: 'Recorded AI agent trajectories',
    unitLabel: 'run',
    unitPlural: 'runs',
    lowUsd: 5,
    highUsd: 100,
    openUpper: false,
    publishedRangeText: '$5 to $100 per run',
    confidence: 'Low',
    source: 'Rightmark estimate, Q4 2026',
    minUnits: 100,
    maxUnits: 25000,
    step: 100,
    defaultUnits: 1000,
    historySensitive: true,
    testsSensitive: true,
  },
  {
    id: 'labeled-eval-sets',
    label: 'Labeled evaluation sets (per 1k items)',
    unitLabel: '1k-item set',
    unitPlural: '1k-item sets',
    lowUsd: 20,
    highUsd: 1000,
    openUpper: false,
    publishedRangeText: '$20 to $1,000 per 1k items',
    confidence: 'Low',
    source: 'Rightmark estimate, Q4 2026',
    minUnits: 1,
    maxUnits: 500,
    step: 1,
    defaultUnits: 10,
    historySensitive: false,
    testsSensitive: true,
  },
  {
    id: 'company-archive',
    label: 'Operating company archive (30+ staff)',
    unitLabel: 'company',
    unitPlural: 'companies',
    lowUsd: 185000,
    highUsd: 1000000,
    openUpper: true,
    publishedRangeText: '$185,000 to $1M+ per company',
    confidence: 'Medium',
    source: 'Rightmark summary of public company data programs, 2026',
    minUnits: 1,
    maxUnits: 5,
    step: 1,
    defaultUnits: 1,
    historySensitive: true,
    testsSensitive: false,
  },
  {
    id: 'parametric-cad',
    label: 'Parametric CAD with design history',
    unitLabel: 'file',
    unitPlural: 'files',
    lowUsd: 5,
    highUsd: 75,
    openUpper: false,
    publishedRangeText: '$5 to $75 per file',
    confidence: 'Low',
    source: 'Rightmark estimate, Q4 2026',
    minUnits: 50,
    maxUnits: 10000,
    step: 50,
    defaultUnits: 250,
    historySensitive: true,
    testsSensitive: false,
  },
  {
    id: 'shipped-game',
    label: 'Complete shipped game (non-exclusive)',
    unitLabel: 'game',
    unitPlural: 'games',
    lowUsd: 10000,
    highUsd: 50000,
    openUpper: false,
    publishedRangeText: '$10,000 to $50,000 per game',
    confidence: 'Low',
    source: 'Rightmark estimate, Q4 2026',
    minUnits: 1,
    maxUnits: 10,
    step: 1,
    defaultUnits: 1,
    historySensitive: false,
    testsSensitive: true,
  },
] as const;

export const CATEGORY_BY_ID: Record<AssetCategoryId, DataAssetCategory> = DATA_ASSET_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<AssetCategoryId, DataAssetCategory>,
);

export interface DiligenceState {
  fullHistory: boolean;
  passingTests: boolean;
  cleanIpTitle: boolean;
  scrubbedPiiSecrets: boolean;
  liveAccessOption: boolean;
}

export const DEFAULT_DILIGENCE: DiligenceState = {
  fullHistory: true,
  passingTests: true,
  cleanIpTitle: true,
  scrubbedPiiSecrets: true,
  liveAccessOption: false,
};

export interface EstimateOutput {
  category: DataAssetCategory;
  units: number;
  blocked: boolean;
  blockers: string[];
  adjustments: string[];
  lowTotalUsd: number;
  highTotalUsd: number;
  formattedRange: string;
  headlineValue: string;
}

export function formatDollarAmount(usd: number): string {
  const safe = Number.isFinite(usd) && usd > 0 ? Math.round(usd) : 0;
  if (safe >= 1000000 && safe % 1000000 === 0) {
    return `$${safe / 1000000}M`;
  }
  return `$${safe.toLocaleString('en-US')}`;
}

export function formatIndicativeRange(lowUsd: number, highUsd: number, openUpper: boolean): string {
  const lowStr = formatDollarAmount(lowUsd);
  const highStr = formatDollarAmount(highUsd);
  return `${lowStr} to ${highStr}${openUpper ? '+' : ''}`;
}

export function calculateDataEstimate(
  categoryId: AssetCategoryId,
  rawUnits: number,
  diligence: DiligenceState,
): EstimateOutput {
  const category = CATEGORY_BY_ID[categoryId] ?? DATA_ASSET_CATEGORIES[0];
  const clamped = Math.min(
    category.maxUnits,
    Math.max(category.minUnits, Number.isFinite(rawUnits) ? Math.round(rawUnits) : category.defaultUnits),
  );

  const blockers: string[] = [];
  if (diligence.cleanIpTitle === false) {
    blockers.push(
      'Commingled client IP or NDA-bound code fails legal title review. Isolate first-party modules and document rights provenance before appraisal.',
    );
  }
  if (diligence.scrubbedPiiSecrets === false) {
    blockers.push(
      'Unredacted PII or hardcoded credentials in git history turn an archive into a compliance liability. Scrub secrets and personal data locally first.',
    );
  }

  if (blockers.length > 0) {
    return {
      category,
      units: clamped,
      blocked: true,
      blockers,
      adjustments: [],
      lowTotalUsd: 0,
      highTotalUsd: 0,
      formattedRange: '$0 until remediated',
      headlineValue: '$0 until remediated',
    };
  }

  let lowFactor = 1;
  let highFactor = 1;
  const adjustments: string[] = [];

  if (diligence.fullHistory === false && category.historySensitive) {
    lowFactor *= 0.45;
    highFactor *= 0.55;
    adjustments.push('Squashed or missing revision history reduces indicative band (45% to 55% of baseline).');
  }

  if (diligence.passingTests === false && category.testsSensitive) {
    lowFactor *= 0.65;
    highFactor *= 0.7;
    adjustments.push('No reproducible build or passing test harness reduces indicative band (65% to 70% of baseline).');
  }

  if (diligence.liveAccessOption) {
    lowFactor *= 1.15;
    highFactor *= 1.25;
    adjustments.push('Live-access or recurring stream option adds indicative recurring premium (1.15x to 1.25x).');
  }

  const lowTotalUsd = Math.max(1, Math.round(category.lowUsd * clamped * lowFactor));
  const highTotalUsd = Math.max(lowTotalUsd, Math.round(category.highUsd * clamped * highFactor));
  const formattedRange = formatIndicativeRange(lowTotalUsd, highTotalUsd, category.openUpper);

  return {
    category,
    units: clamped,
    blocked: false,
    blockers: [],
    adjustments,
    lowTotalUsd,
    highTotalUsd,
    formattedRange,
    headlineValue: formattedRange,
  };
}

export interface DataValueEstimatorProps {
  initialCategory?: AssetCategoryId;
  initialUnits?: number;
  initialDiligence?: Partial<DiligenceState>;
}

const DILIGENCE_TOGGLES: readonly {
  key: keyof DiligenceState;
  label: string;
  detail: string;
  gate: boolean;
}[] = [
  {
    key: 'fullHistory',
    label: 'Full un-squashed git or revision history',
    detail: 'Preserves bug-fix diffs, failed attempts, and reasoning trail.',
    gate: false,
  },
  {
    key: 'passingTests',
    label: 'Passing automated tests or reproducible build',
    detail: 'Allows deterministic verification and runnable evaluation tasks.',
    gate: false,
  },
  {
    key: 'cleanIpTitle',
    label: 'Clean IP title (zero client NDA overlap)',
    detail: 'Hard diligence gate: first-party rights without third-party carve-out conflicts.',
    gate: true,
  },
  {
    key: 'scrubbedPiiSecrets',
    label: 'Scrubbed of unredacted PII and secrets',
    detail: 'Hard diligence gate: no customer emails, tokens, or raw credentials in history.',
    gate: true,
  },
  {
    key: 'liveAccessOption',
    label: 'Live-access or recurring stream option',
    detail: 'Reflects buyer preference for fresh operational feeds over static dumps.',
    gate: false,
  },
];

export default function DataValueEstimator({
  initialCategory = 'standing-code-repo',
  initialUnits,
  initialDiligence,
}: DataValueEstimatorProps) {
  const [categoryId, setCategoryId] = useState<AssetCategoryId>(initialCategory);
  const activeCategory = CATEGORY_BY_ID[categoryId] ?? DATA_ASSET_CATEGORIES[0];
  const [units, setUnits] = useState<number>(initialUnits ?? activeCategory.defaultUnits);
  const [diligence, setDiligence] = useState<DiligenceState>({
    ...DEFAULT_DILIGENCE,
    ...initialDiligence,
  });

  const estimate = useMemo(
    () => calculateDataEstimate(categoryId, units, diligence),
    [categoryId, units, diligence],
  );

  const handleCategoryChange = (nextId: AssetCategoryId) => {
    const nextCat = CATEGORY_BY_ID[nextId] ?? DATA_ASSET_CATEGORIES[0];
    setCategoryId(nextCat.id);
    setUnits(nextCat.defaultUnits);
  };

  const toggleDiligence = (key: keyof DiligenceState) => {
    setDiligence((prev) => ({ ...prev, [key]: prev[key] === false }));
  };

  return (
    <div className="container-prose" style={{ marginTop: '2.5rem', marginBottom: '2.5rem' }}>
      <div
        className="rounded-xl overflow-hidden"
        style={{ background: 'rgb(var(--paper))', border: '1px solid rgb(var(--line))' }}
      >
        <div
          className="px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: 'rgb(var(--line))' }}
        >
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgb(var(--muted))' }}>
              Private data asset value range estimator
            </div>
            <div className="text-[11px] mt-0.5" style={{ color: 'rgb(var(--muted))' }}>
              Client-side only, zero egress · Q4 2026 Price Index (CC BY 4.0, 50 prices / 36 sources)
            </div>
          </div>
          <span
            className="text-[11px] font-mono px-2.5 py-1 rounded-full"
            style={{
              background: 'rgb(var(--bg))',
              border: '1px solid rgb(var(--line))',
              color: estimate.category.confidence === 'Medium' ? 'rgb(var(--accent-2))' : 'rgb(var(--muted))',
            }}
          >
            {estimate.category.confidence} confidence
          </span>
        </div>

        <div className="p-5 space-y-5">
          <div>
            <label
              htmlFor="dve-category-select"
              className="block text-xs font-medium uppercase tracking-wider mb-2"
              style={{ color: 'rgb(var(--muted))' }}
            >
              Asset category (8 verified Q4 2026 index rows)
            </label>
            <select
              id="dve-category-select"
              value={categoryId}
              onChange={(e) => handleCategoryChange(e.target.value as AssetCategoryId)}
              className="w-full rounded-lg px-3 py-2.5 text-sm font-medium"
              style={{
                background: 'rgb(var(--bg))',
                border: '1px solid rgb(var(--line))',
                color: 'rgb(var(--fg))',
              }}
            >
              {DATA_ASSET_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label} ({cat.publishedRangeText})
                </option>
              ))}
            </select>
          </div>

          <div
            className="rounded-lg p-4 space-y-2.5"
            style={{ background: 'rgb(var(--bg))', border: '1px solid rgb(var(--line))' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="dve-unit-slider" className="text-xs font-medium" style={{ color: 'rgb(var(--fg))' }}>
                Unit count ({estimate.units === 1 ? estimate.category.unitLabel : estimate.category.unitPlural})
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="dve-unit-number"
                  type="number"
                  min={estimate.category.minUnits}
                  max={estimate.category.maxUnits}
                  step={estimate.category.step}
                  value={estimate.units}
                  aria-label="Unit count number"
                  onChange={(e) => setUnits(Number(e.target.value))}
                  className="w-24 rounded-md px-2.5 py-1 text-xs font-mono text-right"
                  style={{
                    background: 'rgb(var(--paper))',
                    border: '1px solid rgb(var(--line))',
                    color: 'rgb(var(--fg))',
                  }}
                />
                <span className="text-xs font-mono" style={{ color: 'rgb(var(--muted))' }}>
                  {estimate.units === 1 ? estimate.category.unitLabel : estimate.category.unitPlural}
                </span>
              </div>
            </div>
            <input
              id="dve-unit-slider"
              type="range"
              min={estimate.category.minUnits}
              max={estimate.category.maxUnits}
              step={estimate.category.step}
              value={estimate.units}
              onChange={(e) => setUnits(Number(e.target.value))}
              className="w-full"
              style={{ accentColor: 'rgb(var(--accent))' }}
            />
            <div className="flex justify-between text-[11px] font-mono" style={{ color: 'rgb(var(--muted))' }}>
              <span>{estimate.category.minUnits.toLocaleString('en-US')}</span>
              <span>Published unit band: {estimate.category.publishedRangeText}</span>
              <span>{estimate.category.maxUnits.toLocaleString('en-US')}</span>
            </div>
          </div>

          <div>
            <div className="text-xs font-medium uppercase tracking-wider mb-2" style={{ color: 'rgb(var(--muted))' }}>
              Diligence reality toggles
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {DILIGENCE_TOGGLES.map((item) => {
                const checked = diligence[item.key];
                return (
                  <label
                    key={item.key}
                    className="flex items-start gap-2.5 rounded-lg p-3 cursor-pointer"
                    style={{
                      background: 'rgb(var(--bg))',
                      border: `1px solid ${
                        item.gate && checked === false ? 'rgb(var(--accent))' : 'rgb(var(--line))'
                      }`,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleDiligence(item.key)}
                      className="mt-0.5"
                      style={{ accentColor: 'rgb(var(--accent))' }}
                    />
                    <span className="text-xs leading-snug">
                      <span className="block font-medium" style={{ color: 'rgb(var(--fg))' }}>
                        {item.label}
                      </span>
                      <span className="block mt-0.5 text-[11px]" style={{ color: 'rgb(var(--muted))' }}>
                        {item.detail}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div
            className="rounded-xl p-4 sm:p-5 space-y-3"
            style={{
              background: 'rgb(var(--bg))',
              border: `1px solid ${estimate.blocked ? 'rgb(var(--accent))' : 'rgb(var(--line))'}`,
            }}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="text-xs uppercase tracking-wider font-medium" style={{ color: 'rgb(var(--muted))' }}>
                {estimate.blocked ? 'Diligence gate status' : 'Indicative range'}
              </div>
              <div className="text-[11px] font-mono" style={{ color: 'rgb(var(--muted))' }}>
                Indicative estimate, not an offer.
              </div>
            </div>

            <div
              className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight"
              style={{ color: estimate.blocked ? 'rgb(var(--accent))' : 'rgb(var(--fg))' }}
            >
              {estimate.headlineValue}
            </div>

            {estimate.blocked ? (
              <ul className="space-y-1.5 text-xs pl-4 list-disc" style={{ color: 'rgb(var(--fg))' }}>
                {estimate.blockers.map((msg) => (
                  <li key={msg}>{msg}</li>
                ))}
              </ul>
            ) : (
              <div className="space-y-1.5 text-xs" style={{ color: 'rgb(var(--muted))' }}>
                <div>
                  Baseline: <span style={{ color: 'rgb(var(--fg))' }}>{estimate.category.publishedRangeText}</span> across{' '}
                  <span style={{ color: 'rgb(var(--fg))' }}>
                    {estimate.units.toLocaleString('en-US')}{' '}
                    {estimate.units === 1 ? estimate.category.unitLabel : estimate.category.unitPlural}
                  </span>
                  .
                </div>
                {estimate.adjustments.map((adj) => (
                  <div key={adj}>{adj}</div>
                ))}
              </div>
            )}

            <div
              className="pt-3 border-t flex flex-wrap items-center justify-between gap-3 text-xs"
              style={{ borderColor: 'rgb(var(--line))', color: 'rgb(var(--muted))' }}
            >
              <span>
                Source: <span style={{ color: 'rgb(var(--fg))' }}>{estimate.category.source}</span>
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="https://rightmark.ai/repo-check/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-md font-medium no-underline"
                  style={{ background: 'rgb(var(--accent))', color: 'rgb(var(--on-accent))' }}
                >
                  Run Repo Check locally
                </a>
                <a
                  href="https://rightmark.ai/price-index/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-md font-medium no-underline"
                  style={{
                    background: 'rgb(var(--paper))',
                    border: '1px solid rgb(var(--line))',
                    color: 'rgb(var(--fg))',
                  }}
                >
                  Q4 2026 Price Index
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
