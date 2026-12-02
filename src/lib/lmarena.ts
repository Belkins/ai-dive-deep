// Arena (formerly LMArena) leaderboard snapshot — a hand-verified static mirror
// of the public boards. The live page blocks iframe embedding and returned
// HTTP 403 to automated requests on 2026-12-02, so ten of eleven Elo boards and
// the overall Agent board were captured from Arena's official Hugging Face
// dataset (`lmarena-ai/leaderboard-dataset`, lastModified 2026-12-01).
//
// Elo rows retain Arena's published rank and display name; scores are
// Math.round(rating). Each `source` retains the exact `leaderboard_publish_date`
// and total model count separately from our capture date (`2026-12-02`). Text
// and Vision use Arena's default style-controlled overall boards; the other nine
// use raw overall boards.
//
// IMAGE-TO-CODE RETENTION: `image_to_webdev` (Image-to-Code) is absent from
// `lmarena-ai/leaderboard-dataset` and from the community mirror (which stopped
// capturing non-empty boards after 2026-10-07). Rather than fabricating rows,
// Image-to-Code retains its dated 2026-09-05 single-sourced capture (`votes
// through 2026-08-25`) with explicit provenance.
//
// THE BOARDS DO NOT SHARE A DATE. Arena recomputes each board on its own
// cadence. Across the ten HF-sourced Elo boards, publish dates span 2026-11-10
// to 2026-11-30 (and Image-to-Code remains 2026-08-25). Each category's visible
// `freshness` reflects the source cutoff, not our capture date.
//
// Note on `totalVotes`: Arena's official HF Parquet stores per-model `vote_count`
// rather than a pre-aggregated board total, so `totalVotes` stays optional and
// is retained only where directly published (Image-to-Code).

export type Row = { rank: number; model: string; score: number; vendor: Vendor };
export type Vendor =
  | 'anthropic' | 'openai' | 'google' | 'meta' | 'xai'
  | 'zhipu' | 'moonshot' | 'alibaba' | 'baidu' | 'bytedance'
  | 'deepseek' | 'minimax' | 'nvidia' | 'amazon' | 'microsoft' | 'other';

export type ArenaSource = {
  url: string;
  snapshotId: string;
  captured: string;
  voteCutoffISOString: string;
  totalVotes?: number;
  totalModels: number;
};

export type Category = {
  id: string;
  name: string;
  blurb: string;
  freshness: string;
  source: ArenaSource;
  rows: Row[];
  // Rendered under the board when the rows carry a caveat a reader would
  // otherwise miss — thin vote samples, display defects, absent models.
  note?: string;
};

export const LMARENA_SNAPSHOT = '2026-12-02';
export const LMARENA_LIVE = 'https://arena.ai/leaderboard';
export const LMARENA_MIRROR = 'https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset';

export const VENDOR_META: Record<Vendor, { label: string; color: string }> = {
  anthropic: { label: 'Anthropic', color: '#FF6B2C' },
  openai:    { label: 'OpenAI',    color: '#2E9D7A' },
  google:    { label: 'Google',    color: '#5B8DEF' },
  meta:      { label: 'Meta',      color: '#4A6EE5' },
  xai:       { label: 'xAI',       color: '#9CA3AF' },
  zhipu:     { label: 'Zhipu',     color: '#C77DFF' },
  moonshot:  { label: 'Moonshot',  color: '#F5C24A' },
  alibaba:   { label: 'Alibaba',   color: '#8B5CF6' },
  baidu:     { label: 'Baidu',     color: '#4F86C6' },
  bytedance: { label: 'ByteDance', color: '#5EC8C8' },
  deepseek:  { label: 'DeepSeek',  color: '#4D6BFE' },
  minimax:   { label: 'MiniMax',   color: '#E8554E' },
  nvidia:    { label: 'NVIDIA',    color: '#77B900' },
  amazon:    { label: 'Amazon',    color: '#FF9900' },
  microsoft: { label: 'Microsoft', color: '#00A4EF' },
  other:     { label: '',          color: '#71717A' },
};

// Effort parentheticals are load-bearing. `Gemini 4 Carbon (High)` is Google's
// ceiling on Carbon (no xHigh); `Claude Fable 5.2 (xHigh)` on Code is not a
// result for `High` or default API settings. Board intervals in notes are
// rounded endpoints from Arena's rating bounds; overlapping intervals do not
// establish a statistically resolved winner.
export const LMARENA: Category[] = [
  {
    id: 'text',
    name: 'Text',
    blurb: 'The headline board — head-to-head chat votes.',
    freshness: 'votes through 2026-11-22 · 427 models · official HF dataset',
    source: {
      url: 'https://arena.ai/leaderboard/text',
      snapshotId: 'leaderboard-sets/public/leaderboards/text-overall-style_control/leaderboard-snapshots/latest',
      captured: '2026-12-02',
      voteCutoffISOString: '2026-11-22T00:00:00.000Z',
      totalModels: 427,
    },
    rows: [
      { rank: 1,  model: 'Gemini 4 Carbon (High)',  score: 1527, vendor: 'google' },
      { rank: 2,  model: 'Gemini 4 Argon (High)',   score: 1520, vendor: 'google' },
      { rank: 3,  model: 'Gemini 4 Neon (High)',    score: 1512, vendor: 'google' },
      { rank: 4,  model: 'Muse Wonder (Max)',       score: 1512, vendor: 'meta' },
      { rank: 5,  model: 'Claude Opus 5.5 (High)',  score: 1507, vendor: 'anthropic' },
      { rank: 6,  model: 'Claude Fable 5 (High)',   score: 1504, vendor: 'anthropic' },
      { rank: 7,  model: 'Claude Opus 4.6 (High)',  score: 1503, vendor: 'anthropic' },
      { rank: 8,  model: 'Claude Fable 5.2 (Max)',  score: 1502, vendor: 'anthropic' },
      { rank: 9,  model: 'Claude Fable 5.1 (Max)',  score: 1502, vendor: 'anthropic' },
      { rank: 10, model: 'Claude Opus 4.7 (High)',  score: 1501, vendor: 'anthropic' },
      { rank: 11, model: 'Gemini 3.8 Flash (High)', score: 1498, vendor: 'google' },
      { rank: 12, model: 'Muse Spark 1.3 (Max)',    score: 1498, vendor: 'meta' },
    ],
    note: 'Style-controlled overall board. Google sweeps #1–#3: Gemini 4 Carbon (High) leads at 1527 on 4,255 votes (1517–1536), overlapping #2 Gemini 4 Argon (High) at 1520 (1515–1525; deprecated effective 2026-12-15, routing to Carbon) and Argon overlapping #3 Gemini 4 Neon (High) at 1512 (1504–1521, 5,611 votes). Neon (#3) and Muse Wonder (Max) (#4) both round to 1512 with distinct unrounded ratings (1512.2 vs 1511.9). No OpenAI model appears in the top 12 on style-controlled Text.',
  },
  {
    id: 'code',
    name: 'Code',
    blurb: 'Build a working web app from a prompt.',
    freshness: 'votes through 2026-11-23 · 162 models · official HF dataset',
    source: {
      url: 'https://arena.ai/leaderboard/code',
      snapshotId: 'leaderboard-sets/public/leaderboards/webdev-overall-raw/leaderboard-snapshots/latest',
      captured: '2026-12-02',
      voteCutoffISOString: '2026-11-23T00:00:00.000Z',
      totalModels: 162,
    },
    rows: [
      { rank: 1,  model: 'Claude Fable 5.2 (xHigh)',  score: 1822, vendor: 'anthropic' },
      { rank: 2,  model: 'Claude Opus 5.5 (Max)',     score: 1820, vendor: 'anthropic' },
      { rank: 3,  model: 'Claude Sonnet 5.5 (xHigh)', score: 1773, vendor: 'anthropic' },
      { rank: 4,  model: 'Gemini 4 Carbon (High)',    score: 1769, vendor: 'google' },
      { rank: 5,  model: 'Gemini 4 Neon (xHigh)',     score: 1765, vendor: 'google' },
      { rank: 6,  model: 'GPT-6 Astra (Max)',         score: 1764, vendor: 'openai' },
      { rank: 7,  model: 'GPT-6.2 Astra (Max)',       score: 1761, vendor: 'openai' },
      { rank: 8,  model: 'GPT-6.2 Sol (Max)',         score: 1755, vendor: 'openai' },
      { rank: 9,  model: 'Qwen4-Max (xHigh)',         score: 1752, vendor: 'alibaba' },
      { rank: 10, model: 'GPT-6.1 Sol (Max)',         score: 1745, vendor: 'openai' },
      { rank: 11, model: 'Claude Fable 5.1 (Max)',    score: 1742, vendor: 'anthropic' },
      { rank: 12, model: 'Muse Wonder Full (Max)',    score: 1724, vendor: 'meta' },
    ],
    note: 'The dataset still names this board webdev. Anthropic sweeps #1–#3: Claude Fable 5.2 (xHigh) at 1822 on 2,159 votes (1806–1837) and Claude Opus 5.5 (Max) at 1820 on 5,121 votes (1810–1831) are statistically tied ~50 Elo points ahead of the #3–#9 cluster (1752–1773, overlapping CIs across Sonnet 5.5, Gemini 4 Carbon/Neon, GPT-6/6.2, and Qwen4-Max). Web-app preference is not repository-resolution or general-agent evidence.',
  },
  {
    id: 'image-to-code',
    name: 'Image-to-Code',
    blurb: 'Turn a screenshot into a working front-end.',
    freshness: 'votes through 2026-08-25 · 110K votes · 44 models · dated 2026-09-05 capture (omitted from HF dataset)',
    source: {
      url: 'https://arena.ai/leaderboard/image-to-code',
      snapshotId: 'leaderboard-sets/public/leaderboards/image_to_webdev-overall-raw/leaderboard-snapshots/latest',
      captured: '2026-09-05',
      voteCutoffISOString: '2026-08-25T00:00:00.000Z',
      totalVotes: 110117,
      totalModels: 44,
    },
    rows: [
      { rank: 1,  model: 'claude-opus-5-max',                  score: 1664, vendor: 'anthropic' },
      { rank: 2,  model: 'claude-fable-5',                     score: 1623, vendor: 'anthropic' },
      { rank: 3,  model: 'qwen3.8-max',                        score: 1618, vendor: 'alibaba' },
      { rank: 4,  model: 'gpt-5.6-sol-xhigh (codex-harness)',  score: 1606, vendor: 'openai' },
      { rank: 5,  model: 'claude-opus-4-7-high',               score: 1576, vendor: 'anthropic' },
      { rank: 6,  model: 'grok-4.5',                           score: 1574, vendor: 'xai' },
      { rank: 7,  model: 'qwen3.8-27b',                        score: 1574, vendor: 'alibaba' },
      { rank: 8,  model: 'kimi-k3-max',                        score: 1573, vendor: 'moonshot' },
      { rank: 9,  model: 'claude-opus-4-7',                    score: 1564, vendor: 'anthropic' },
      { rank: 10, model: 'gemini-3.6-flash-high',              score: 1544, vendor: 'google' },
    ],
    note: 'Dated 2026-09-05 single-sourced capture retained honestly: Arena\'s official Hugging Face dataset omits image_to_webdev, and direct arena.ai requests returned HTTP 403 on 2026-12-02. Opus 5 at max led on 1,765 votes (1649–1680). Do not transfer December Text or Code scores for Fable 5.2, GPT-6.2, or Gemini 4 here.',
  },
  {
    id: 'document',
    name: 'Document',
    blurb: 'Long-document reasoning and synthesis.',
    freshness: 'votes through 2026-11-30 · 48 models · official HF dataset',
    source: {
      url: 'https://arena.ai/leaderboard/document',
      snapshotId: 'leaderboard-sets/public/leaderboards/document-overall-raw/leaderboard-snapshots/latest',
      captured: '2026-12-02',
      voteCutoffISOString: '2026-11-30T00:00:00.000Z',
      totalModels: 48,
    },
    rows: [
      { rank: 1,  model: 'Claude Fable 5.1 (Max)',  score: 1514, vendor: 'anthropic' },
      { rank: 2,  model: 'Claude Opus 5 (High)',    score: 1509, vendor: 'anthropic' },
      { rank: 3,  model: 'Claude Opus 4.6 (High)',  score: 1507, vendor: 'anthropic' },
      { rank: 4,  model: 'Claude Opus 4.6',         score: 1506, vendor: 'anthropic' },
      { rank: 5,  model: 'Claude Fable 5 (High)',   score: 1496, vendor: 'anthropic' },
      { rank: 6,  model: 'Claude Opus 4.7 (High)',  score: 1495, vendor: 'anthropic' },
      { rank: 7,  model: 'Claude Opus 4.7',         score: 1495, vendor: 'anthropic' },
      { rank: 8,  model: 'GPT-5.5 (High)',          score: 1485, vendor: 'openai' },
      { rank: 9,  model: 'Gemini 3.8 Flash (High)', score: 1484, vendor: 'google' },
      { rank: 10, model: 'Claude Sonnet 4.6',       score: 1482, vendor: 'anthropic' },
    ],
    note: 'Finally advanced past the July cutoff (now published 2026-11-30 across 48 models). Claude Fable 5.1 (Max) leads at 1514 on 1,443 votes (1499–1529), overlapping #2 Opus 5 (High) (1503–1514) through #4 Opus 4.6 (1501–1512). Neither Fable 5.2, GPT-6.2, nor Gemini 4 ranks in the top 15 on this board yet.',
  },
  {
    id: 'vision',
    name: 'Vision',
    blurb: 'Understanding images, charts, and screenshots.',
    freshness: 'votes through 2026-11-25 · 170 models · official HF dataset',
    source: {
      url: 'https://arena.ai/leaderboard/vision',
      snapshotId: 'leaderboard-sets/public/leaderboards/vision-overall-style_control/leaderboard-snapshots/latest',
      captured: '2026-12-02',
      voteCutoffISOString: '2026-11-25T00:00:00.000Z',
      totalModels: 170,
    },
    rows: [
      { rank: 1,  model: 'Claude Fable 5 (High)',   score: 1309, vendor: 'anthropic' },
      { rank: 2,  model: 'Claude Fable 5.2 (Max)',  score: 1302, vendor: 'anthropic' },
      { rank: 3,  model: 'Claude Opus 4.7',         score: 1299, vendor: 'anthropic' },
      { rank: 4,  model: 'Claude Opus 4.6 (High)',  score: 1298, vendor: 'anthropic' },
      { rank: 5,  model: 'Claude Opus 4.7 (High)',  score: 1298, vendor: 'anthropic' },
      { rank: 6,  model: 'Qwen3.8-Max',             score: 1295, vendor: 'alibaba' },
      { rank: 7,  model: 'Gemini 3.7 Flash (High)', score: 1294, vendor: 'google' },
      { rank: 8,  model: 'Muse Spark',              score: 1294, vendor: 'meta' },
      { rank: 9,  model: 'Claude Opus 4.6',         score: 1293, vendor: 'anthropic' },
      { rank: 10, model: 'Muse Spark 1.2 (xHigh)',  score: 1293, vendor: 'meta' },
    ],
    note: 'Style-controlled overall board. Claude Fable 5 (High) holds #1 at 1309 on 15,428 votes (1302–1316), overlapping #2 Claude Fable 5.2 (Max) at 1302 on 1,776 votes (1287–1317). Ranks 2–10 sit within 9 Elo points. Neither GPT-6.2 nor Gemini 4 ranks in the top 10 yet.',
  },
  {
    id: 'search',
    name: 'Search',
    blurb: 'Grounded answers with live web retrieval.',
    freshness: 'votes through 2026-11-19 · 45 models · official HF dataset',
    source: {
      url: 'https://arena.ai/leaderboard/search',
      snapshotId: 'leaderboard-sets/public/leaderboards/search-overall-raw/leaderboard-snapshots/latest',
      captured: '2026-12-02',
      voteCutoffISOString: '2026-11-19T00:00:00.000Z',
      totalModels: 45,
    },
    rows: [
      { rank: 1,  model: 'Amazon-Web-Search-Agent',  score: 1266, vendor: 'amazon' },
      { rank: 2,  model: 'Qwen3.8-Max',              score: 1261, vendor: 'alibaba' },
      { rank: 3,  model: 'GPT-5.6 Sol (xHigh)',      score: 1256, vendor: 'openai' },
      { rank: 4,  model: 'Claude Opus 4.6 (Search)', score: 1252, vendor: 'anthropic' },
      { rank: 5,  model: 'GPT-5.5 (Search)',         score: 1246, vendor: 'openai' },
      { rank: 6,  model: 'Claude Opus 5 (High)',     score: 1238, vendor: 'anthropic' },
      { rank: 7,  model: 'Claude Fable 5.1 (High)',  score: 1237, vendor: 'anthropic' },
      { rank: 8,  model: 'GPT-6 Astra (Max)',        score: 1231, vendor: 'openai' },
      { rank: 9,  model: 'Claude Opus 4.7',          score: 1230, vendor: 'anthropic' },
      { rank: 10, model: 'GPT-6.1 Sol (Max)',        score: 1230, vendor: 'openai' },
    ],
    note: 'Amazon-Web-Search-Agent enters at #1 with 1266 on 1,565 votes (1251–1281), overlapping #2 Qwen3.8-Max (1250–1272) and #3 GPT-5.6 Sol (xHigh) (1250–1263, 68,265 votes). Search scores measure retrieval-and-synthesis pipelines and should not be substituted for base chat rankings.',
  },
  {
    id: 'text-to-image',
    name: 'Text-to-Image',
    blurb: 'Generate an image from a prompt.',
    freshness: 'votes through 2026-11-29 · 88 models · official HF dataset',
    source: {
      url: 'https://arena.ai/leaderboard/text-to-image',
      snapshotId: 'leaderboard-sets/public/leaderboards/text_to_image-overall-raw/leaderboard-snapshots/latest',
      captured: '2026-12-02',
      voteCutoffISOString: '2026-11-29T00:00:00.000Z',
      totalModels: 88,
    },
    rows: [
      { rank: 1,  model: 'GPT-Image-2.5 Sunburst',          score: 1430, vendor: 'openai' },
      { rank: 2,  model: 'GPT-Image-2.6 Sunburst (Medium)', score: 1414, vendor: 'openai' },
      { rank: 3,  model: 'GPT-Image-2.5 Flare',             score: 1397, vendor: 'openai' },
      { rank: 4,  model: 'GPT-Image-2 (Medium)',            score: 1382, vendor: 'openai' },
      { rank: 5,  model: 'MAI-Image-2.7',                   score: 1378, vendor: 'microsoft' },
      { rank: 6,  model: 'GPT-Image-2.6 Flare (Medium)',    score: 1377, vendor: 'openai' },
      { rank: 7,  model: 'MAI-Image-2.6',                   score: 1329, vendor: 'microsoft' },
      { rank: 8,  model: 'Grok Imagine Image 2.0',          score: 1318, vendor: 'xai' },
      { rank: 9,  model: 'Gemini Nano Banana 2.1',          score: 1305, vendor: 'google' },
      { rank: 10, model: 'Reve 2.1',                        score: 1302, vendor: 'other' },
    ],
    note: 'OpenAI sweeps #1–#4 and #6: GPT-Image-2.5 Sunburst leads at 1430 on 83,564 votes (1425–1434), clear of #2 GPT-Image-2.6 Sunburst (Medium) at 1414 (1407–1421). Microsoft\'s MAI-Image-2.7 moves to #5 (1378), and Gemini Nano Banana 2.1 enters at #9 (1305). Preserve quality-tier labels when comparing.',
  },
  {
    id: 'image-edit',
    name: 'Image Edit',
    blurb: 'Edit an existing image to instruction.',
    freshness: 'votes through 2026-11-29 · 65 models · official HF dataset',
    source: {
      url: 'https://arena.ai/leaderboard/image-edit',
      snapshotId: 'leaderboard-sets/public/leaderboards/image_edit-overall-raw/leaderboard-snapshots/latest',
      captured: '2026-12-02',
      voteCutoffISOString: '2026-11-29T00:00:00.000Z',
      totalModels: 65,
    },
    rows: [
      { rank: 1,  model: 'GPT-Image-2.5 Sunburst',          score: 1519, vendor: 'openai' },
      { rank: 2,  model: 'GPT-Image-2.5 Flare',             score: 1484, vendor: 'openai' },
      { rank: 3,  model: 'GPT-Image-2.6 Sunburst (Medium)', score: 1480, vendor: 'openai' },
      { rank: 4,  model: 'MAI-Image-2.7',                   score: 1472, vendor: 'microsoft' },
      { rank: 5,  model: 'GPT-Image-2 (Medium)',            score: 1461, vendor: 'openai' },
      { rank: 6,  model: 'GPT-Image-2.6 Flare (Medium)',    score: 1458, vendor: 'openai' },
      { rank: 7,  model: 'Grok Imagine Image 2.0',          score: 1438, vendor: 'xai' },
      { rank: 8,  model: 'MAI-Image-2.6',                   score: 1427, vendor: 'microsoft' },
      { rank: 9,  model: 'Grok Imagine Image 2.0 (20260801)', score: 1419, vendor: 'xai' },
      { rank: 10, model: 'Gemini Nano Banana 2.1',          score: 1417, vendor: 'google' },
    ],
    note: 'GPT-Image-2.5 Sunburst leads cleanly at 1519 on 172,922 votes (1515–1523), 35 points ahead of #2 GPT-Image-2.5 Flare (1484, 1480–1488), which overlaps #3 GPT-Image-2.6 Sunburst (Medium) (1475–1486). Gemini Nano Banana 2.1 sits at #10 on 215,621 votes.',
  },
  {
    id: 'text-to-video',
    name: 'Text-to-Video',
    blurb: 'Generate video from a prompt.',
    freshness: 'votes through 2026-11-30 · 51 models · official HF dataset',
    source: {
      url: 'https://arena.ai/leaderboard/text-to-video',
      snapshotId: 'leaderboard-sets/public/leaderboards/text_to_video-overall-raw/leaderboard-snapshots/latest',
      captured: '2026-12-02',
      voteCutoffISOString: '2026-11-30T00:00:00.000Z',
      totalModels: 51,
    },
    rows: [
      { rank: 1,  model: 'Gemini Omni 1.2 Flash',        score: 1541, vendor: 'google' },
      { rank: 2,  model: 'Gemini Omni 1.1 Flash',        score: 1514, vendor: 'google' },
      { rank: 3,  model: 'gemini-omni-flash',            score: 1511, vendor: 'google' },
      { rank: 4,  model: 'kling-4.0-20261103',           score: 1505, vendor: 'other' },
      { rank: 5,  model: 'Grok Imagine Video 1.5',       score: 1487, vendor: 'xai' },
      { rank: 6,  model: 'Dreamina Seedance 2.5 (720p)', score: 1487, vendor: 'bytedance' },
      { rank: 7,  model: 'Dreamina Seedance 2.0 (720p)', score: 1480, vendor: 'bytedance' },
      { rank: 8,  model: 'Wan 3.0',                      score: 1476, vendor: 'alibaba' },
      { rank: 9,  model: 'Muse Video',                   score: 1458, vendor: 'meta' },
      { rank: 10, model: 'SkyReels V4',                  score: 1458, vendor: 'other' },
    ],
    note: 'Gemini Omni 1.2 Flash leads cleanly at 1541 on 32,626 votes (1532–1549), clear of #2 Gemini Omni 1.1 Flash (1498–1529) and #3 gemini-omni-flash (1503–1519). Ranks #5/#6 (1487.4 vs 1487.0) and #9/#10 (1458.3 vs 1457.8) round to identical integers; published ranks preserve exact unrounded ratings.',
  },
  {
    id: 'image-to-video',
    name: 'Image-to-Video',
    blurb: 'Animate a still image into video.',
    freshness: 'votes through 2026-11-30 · 51 models · official HF dataset',
    source: {
      url: 'https://arena.ai/leaderboard/image-to-video',
      snapshotId: 'leaderboard-sets/public/leaderboards/image_to_video-overall-raw/leaderboard-snapshots/latest',
      captured: '2026-12-02',
      voteCutoffISOString: '2026-11-30T00:00:00.000Z',
      totalModels: 51,
    },
    rows: [
      { rank: 1,  model: 'Gemini Omni 1.2 Flash',        score: 1510, vendor: 'google' },
      { rank: 2,  model: 'kling-4.0-20261103',           score: 1498, vendor: 'other' },
      { rank: 3,  model: 'MiniMax H3',                   score: 1495, vendor: 'minimax' },
      { rank: 4,  model: 'Dreamina Seedance 2.5 (720p)', score: 1495, vendor: 'bytedance' },
      { rank: 5,  model: 'Gemini Omni 1.1 Flash',        score: 1488, vendor: 'google' },
      { rank: 6,  model: 'Wan 3.0',                      score: 1483, vendor: 'alibaba' },
      { rank: 7,  model: 'Dreamina Seedance 2.0 (720p)', score: 1479, vendor: 'bytedance' },
      { rank: 8,  model: 'SkyReels V4',                  score: 1477, vendor: 'other' },
      { rank: 9,  model: 'gemini-omni-flash',            score: 1466, vendor: 'google' },
      { rank: 10, model: 'HiDream-O1-Video-1.0',         score: 1457, vendor: 'other' },
    ],
    note: 'Gemini Omni 1.2 Flash takes #1 at 1510 on 69,629 votes (1504–1517), overlapping #2 kling-4.0-20261103 (1478–1518 on 1,380 votes) but clear of #3 MiniMax H3 (1490–1501 on 152,480 votes). MiniMax H3 (#3, 1495.4) and Dreamina Seedance 2.5 (#4, 1495.1) both round to 1495.',
  },
  {
    id: 'video-to-video',
    name: 'Video-to-Video',
    blurb: 'Edit an existing clip to instruction.',
    freshness: 'votes through 2026-11-10 · 12 models · official HF dataset',
    source: {
      url: 'https://arena.ai/leaderboard/video-to-video',
      snapshotId: 'leaderboard-sets/public/leaderboards/video_to_video-overall-raw/leaderboard-snapshots/latest',
      captured: '2026-12-02',
      voteCutoffISOString: '2026-11-10T00:00:00.000Z',
      totalModels: 12,
    },
    rows: [
      { rank: 1,  model: 'Wan 3.0',                      score: 1424, vendor: 'alibaba' },
      { rank: 2,  model: 'Dreamina Seedance 2.5 (720p)', score: 1419, vendor: 'bytedance' },
      { rank: 3,  model: 'Gemini Omni 1.2 Flash',        score: 1396, vendor: 'google' },
      { rank: 4,  model: 'gemini-omni-flash',            score: 1380, vendor: 'google' },
      { rank: 5,  model: 'MiniMax H3',                   score: 1378, vendor: 'minimax' },
      { rank: 6,  model: 'Dreamina Seedance 2.0 (720p)', score: 1368, vendor: 'bytedance' },
      { rank: 7,  model: 'SkyReels V4',                  score: 1364, vendor: 'other' },
      { rank: 8,  model: 'HappyHorse 1.0',               score: 1306, vendor: 'other' },
      { rank: 9,  model: 'Kling O3 Pro',                 score: 1266, vendor: 'other' },
      { rank: 10, model: 'Grok Imagine Video',           score: 1250, vendor: 'xai' },
    ],
    note: 'The board holds 12 models (top 10 shown; Kling O1 Pro at #11 and Runway Gen-4 Aleph at #12 sit below). Wan 3.0 leads at 1424 on 2,062 votes (1410–1437), overlapping #2 Dreamina Seedance 2.5 (1407–1431) and clear of #3 Gemini Omni 1.2 Flash (1379–1412 on 1,167 votes). Still a thin-sample board compared with Text or Image Edit.',
  },
];

// ---------------------------------------------------------------------------
// Arena's Agent board — deliberately NOT a Category.
//
// It does not use Elo. Its metric is a "Net Improvement Score" expressed as a
// percentage, and it renders prettified display names rather than model slugs.
// Coercing it into the `score: number` Elo shape above would render 27.44 in a
// column that reads 1527 two tabs over — the exact category error this chapter
// exists to argue against. It gets its own shape and its own panel.

export type AgentRow = { rank: number; model: string; net: string; vendor: Vendor };

export const ARENA_AGENT_META = {
  published: '2026-11-22',
  captured: '2026-12-02',
  lastUpdatedISOString: '2026-11-22T00:00:00.000Z',
  source: 'https://arena.ai/leaderboard/agent',
  totalModels: 69,
  sessions: '69 models · official HF leaderboard dataset (updated 2026-12-01)',
  metric: 'Net Improvement Score',
  note: 'Overall Agent board from Arena\'s official HF dataset (2026-12-01). Percentages are 100 × score with half-width 95% CI, not Elo or a task-success rate. Claude Fable 5.2 (Max) leads cleanly at 27.44% ± 3.00% (12,418 sessions, p50 $9.15/task), ahead of #2 Claude Opus 5.5 (Max) at 19.12% ± 2.07% (15,162 sessions, p50 $5.79) and #3 Gemini 4 Neon (High) at 18.29% ± 2.50% (5,666 sessions, p50 $2.48 — overlapping #2 at 43% of its median task cost).',
};

export const ARENA_AGENT: AgentRow[] = [
  { rank: 1,  model: 'Claude Fable 5.2 (Max)',    net: '27.44% ± 3.00%', vendor: 'anthropic' },
  { rank: 2,  model: 'Claude Opus 5.5 (Max)',     net: '19.12% ± 2.07%', vendor: 'anthropic' },
  { rank: 3,  model: 'Gemini 4 Neon (High)',      net: '18.29% ± 2.50%', vendor: 'google' },
  { rank: 4,  model: 'Gemini 4 Carbon (High)',    net: '16.13% ± 0.69%', vendor: 'google' },
  { rank: 5,  model: 'Claude Sonnet 5.5 (Max)',   net: '15.21% ± 2.90%', vendor: 'anthropic' },
  { rank: 6,  model: 'GPT-6 Astra (Max)',         net: '14.64% ± 2.04%', vendor: 'openai' },
  { rank: 7,  model: 'GPT-6.2 Astra (Max)',       net: '13.91% ± 2.90%', vendor: 'openai' },
  { rank: 8,  model: 'Claude Opus 5.5 (High)',    net: '13.86% ± 1.07%', vendor: 'anthropic' },
  { rank: 9,  model: 'Gemini 4 Hydrogen (High)',  net: '13.59% ± 1.76%', vendor: 'google' },
  { rank: 10, model: 'Claude Fable 5.1 (Max)',    net: '13.15% ± 2.08%', vendor: 'anthropic' },
];

// ---------------------------------------------------------------------------
// Lab-claimed agentic benchmarks — launch-deck numbers, NOT arena votes.
// Every figure traces to a dated entry in src/lib/research-notes.ts.
// Historical July evidence, deliberately not refreshed with the Arena capture.
//
// Framing discipline (Ch 24): launch numbers get the Berkeley-RDI discount
// before they get respect; models you can't buy (Mythos 5) don't appear.
//
// New in the 2026-07-27 refresh: an optional SECOND column. Three of these four
// cards now carry the vendor's own number beside the public independent board's
// — which is the whole editorial thesis rendered as a table instead of asserted
// as a claim. Where a model is absent from the public board, the cell says so.

export type LabClaim = {
  bench: string;
  what: string;
  // When present, the entries render as two columns under these headers.
  columns?: [string, string];
  entries: { model: string; score: string; score2?: string; vendor: Vendor }[];
  source: string;
  caveat: string;
  // 'vendor' = launch-deck claim · 'independent' = run by a third party.
  tier: 'vendor' | 'independent';
};

export const LAB_CLAIMS: LabClaim[] = [
  {
    bench: 'SWE-Bench Pro',
    what: 'agentic coding — resolving real GitHub issues in real repos',
    tier: 'vendor',
    entries: [
      { model: 'claude-fable-5',  score: '80.0', vendor: 'anthropic' },
      { model: 'claude-opus-5',   score: '79.2', vendor: 'anthropic' },
      { model: 'claude-opus-4-8', score: '69.2', vendor: 'anthropic' },
      { model: 'gpt-5.6-sol',     score: '64.6', vendor: 'openai' },
    ],
    source: 'Anthropic · Claude Opus 5 System Card, Table 8.1.A · 2026-07-24',
    caveat: 'Max effort, mean of 5 trials — max is NOT the API default. Fable 5 still wins this row. Opus 5 appears on no independent SWE-Bench board. And Cursor\'s June study found 63% of Opus 4.8\'s passes retrieved a known fix rather than deriving one; sealing git history AND cutting internet access together dropped it 87.1% → 73.0% (of audited retrievals, web lookup was 57% and git-history mining only 9% — the internet is the bigger leak). Discount accordingly.',
  },
  {
    bench: 'FrontierBench v0.1',
    what: 'hard agentic terminal work — the Terminal-Bench successor',
    tier: 'vendor',
    columns: ['Anthropic\'s table', 'Public board'],
    entries: [
      { model: 'claude-opus-5',   score: '43.3', score2: '43.5', vendor: 'anthropic' },
      { model: 'gpt-5.6-sol',     score: '37.5', score2: '34.4', vendor: 'openai' },
      { model: 'claude-fable-5',  score: '33.7', score2: '33.8', vendor: 'anthropic' },
      { model: 'claude-opus-4-8', score: '18.7', score2: '21.1', vendor: 'anthropic' },
    ],
    source: 'Anthropic System Card Table 8.1.A · 2026-07-24 — vs. frontierbench.ai public board, read 2026-07-27',
    caveat: 'The most instructive row on this page, and not for the reason you would expect: the independent board AGREES on Opus 5 (43.5 ±1.65, rank 1) and disagrees sharply about its rival — Anthropic re-ran GPT-5.6 Sol itself at 37.5, while the public board has Sol at 34.4 on OpenAI\'s own agent. Two caveats survive the agreement. Anthropic\'s separate §8.5 run scores best at xhigh (44.4), not the max its headline prints. And in that run Opus 4.8 silently substituted whenever a safety classifier refused — 4% of Opus 5\'s trials, 26% of Fable 5\'s — so both Anthropic scores are two-model blends while the OpenAI score is clean. Note also that the public board mixes harnesses: Opus 5\'s rank-1 row runs on Princeton\'s mini-SWE-agent, Fable 5\'s on Anthropic\'s own.',
  },
  {
    bench: 'OSWorld 2.0',
    what: 'computer use — long-horizon desktop automation',
    tier: 'vendor',
    entries: [
      { model: 'claude-opus-5',   score: '70.6', vendor: 'anthropic' },
      { model: 'claude-fable-5',  score: '66.1', vendor: 'anthropic' },
      { model: 'gpt-5.6-sol',     score: '62.6', vendor: 'openai' },
      { model: 'claude-opus-4-8', score: '55.7', vendor: 'anthropic' },
    ],
    source: 'Anthropic · Claude Opus 5 System Card, Table 8.1.A · 2026-07-24',
    caveat: 'This is PARTIAL/checkpoint credit, not task completion — the OSWorld 2.0 paper scores Opus 4.8 at 20.6% binary against 54.8% partial, so "70.6% on computer tasks" reads about 3× what it means. Opus 4.8 was the grader. The GPT-5.6 figure was lifted from OpenAI\'s own post, so the gap is cross-harness. Opus 5 is absent from the official board.',
  },
  {
    bench: 'ARC-AGI-3',
    what: 'novel-environment reasoning, scored against human action efficiency',
    tier: 'independent',
    entries: [
      { model: 'claude-opus-5 (high)',  score: '30.16%', vendor: 'anthropic' },
      { model: 'anthropic fable-class', score: '~20%',   vendor: 'anthropic' },
      { model: 'gpt-5.6-sol (max)',     score: '13.33%', vendor: 'openai' },
    ],
    source: 'ARC Prize Foundation · arcprize.org · 2026-07-24 — run by ARC Prize, not by Anthropic',
    caveat: 'The one launch-window number on this page that earns full credit, because a third party executed and scored it. Read the config honestly: ARC Prize evaluated HIGH effort only — "due to the short testing window" — so no max-effort figure exists. All three rows above are the same Public Demo set; Anthropic\'s own table mixes in a Semi-Private score for GPT-5.6 (7.8%), which inflates the gap from ~2.3× to ~4×. One unresolved discrepancy worth stating rather than smoothing: Anthropic\'s §8.14.2 describes these same results as semi-private, while ARC Prize\'s own results page files them under the Public Demo set. We follow ARC Prize, since ARC Prize ran it.',
  },
];
