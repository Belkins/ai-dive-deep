import type { APIRoute } from 'astro';
import {
  AA_AGENTIC_METHODOLOGY_URL,
  AA_AGENTIC_NOTE,
  AA_AGENTIC_URL,
  AA_ATTRIBUTION,
  AA_DISCLOSURE,
  AA_INDEX_VERSION,
  AA_METHODOLOGY_URL,
  AA_MODELS,
  AA_PRECISION,
  AA_SCOPE_NOTE,
  AA_SNAPSHOT,
  AA_SOURCE_URL,
  AA_TERMS_URL,
} from '@/lib/artificial-analysis';
import {
  ARENA_AGENT,
  ARENA_AGENT_META,
  LMARENA,
  LMARENA_LIVE,
  LMARENA_MIRROR,
  LMARENA_SNAPSHOT,
} from '@/lib/lmarena';
import { MODEL_RELEASES, MODEL_RELEASES_CHECKED } from '@/lib/model-releases';
import { MODEL_TIER_ORDER, MODEL_TIERS, MODEL_TIERS_UPDATED } from '@/lib/model-tiers';
import { CONTENT_LICENSE_NAME, CONTENT_LICENSE_URL } from '@/lib/license';

const SITE = 'https://dive.vladyslavpodoliako.com';

export const GET: APIRoute = async () => {
  const payload = {
    schemaVersion: '1.1.0',
    canonicalUrl: `${SITE}/benchmarks.json`,
    sourcePage: `${SITE}/tier-list/`,
    license: CONTENT_LICENSE_NAME,
    licenseUrl: CONTENT_LICENSE_URL,
    citationHint: 'Cite the source board and capture date; index versions are not numerically comparable across refreshes.',
    modelReleases: {
      checkedDate: MODEL_RELEASES_CHECKED,
      count: MODEL_RELEASES.length,
      models: MODEL_RELEASES,
    },
    artificialAnalysis: {
      capturedDate: AA_SNAPSHOT,
      indexVersion: AA_INDEX_VERSION,
      attribution: AA_ATTRIBUTION,
      disclosure: AA_DISCLOSURE,
      precision: AA_PRECISION,
      scope: AA_SCOPE_NOTE,
      codingAgents: {
        note: AA_AGENTIC_NOTE,
        sourceUrl: AA_AGENTIC_URL,
        methodologyUrl: AA_AGENTIC_METHODOLOGY_URL,
      },
      sourceUrl: AA_SOURCE_URL,
      methodologyUrl: AA_METHODOLOGY_URL,
      termsUrl: AA_TERMS_URL,
      models: AA_MODELS,
    },
    lmarena: {
      snapshotDate: LMARENA_SNAPSHOT,
      liveUrl: LMARENA_LIVE,
      mirrorUrl: LMARENA_MIRROR,
      dateNote: 'Use publishedISOString for Arena publication dates. The deprecated voteCutoffISOString field carries the same board date, as it did for the dataset boards in 1.0. Neither field gives the time of the last vote.',
      boards: LMARENA.map(board => ({
        ...board,
        source: {
          ...board.source,
          // The 1.0 feed stored leaderboard_publish_date under this legacy key.
          voteCutoffISOString: board.source.publishedISOString,
        },
      })),
      agentMeta: ARENA_AGENT_META,
      agentBoard: ARENA_AGENT,
    },
    operatorModelTiers: {
      updatedDate: MODEL_TIERS_UPDATED,
      note: 'Personal operator placements across SSS to Google, distinct from crowd and composite benchmark boards.',
      tierOrder: MODEL_TIER_ORDER,
      tiers: MODEL_TIERS,
    },
  };

  return new Response(JSON.stringify(payload, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
