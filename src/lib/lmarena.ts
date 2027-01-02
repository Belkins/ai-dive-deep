// Arena snapshot captured 2027-01-02. Ten crowd boards and the Agent Arena
// Index use the official lmarena-ai/leaderboard-dataset (updated 2026-12-31).
// Keep the published rank when rounding ratings. Text and Vision are style
// controlled. The other eight dataset boards use raw overall scores.
// Image-to-WebDev is absent from the dataset. Arena's public board lists the
// ranks, and its per-model pages show the numeric top ten together, e.g.
// https://arena.ai/leaderboard/code/image-to-webdev/models/claude-fable-5.1-max-qoha
// Board publication dates differ from the capture date and from vote cutoffs.

export type Row = { rank: number; model: string; score: number; vendor: Vendor };
export type Vendor =
  | 'anthropic' | 'openai' | 'google' | 'meta' | 'xai'
  | 'zhipu' | 'moonshot' | 'alibaba' | 'baidu' | 'bytedance'
  | 'deepseek' | 'minimax' | 'nvidia' | 'amazon' | 'microsoft'
  | 'kling' | 'bfl' | 'skyreel' | 'aorizon' | 'hidream' | 'mistral' | 'other';

export type ArenaSource = {
  url: string;
  snapshotId: string;
  captured: string;
  publishedISOString: string;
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

export const LMARENA_SNAPSHOT = '2027-01-02';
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
  kling:     { label: 'Kling',     color: '#D97706' },
  bfl:       { label: 'Black Forest Labs', color: '#7C3AED' },
  skyreel:   { label: 'SkyReels',  color: '#0EA5E9' },
  aorizon:   { label: 'Aorizon',   color: '#EAB308' },
  hidream:   { label: 'HiDream',   color: '#14B8A6' },
  mistral:   { label: 'Mistral',   color: '#F97316' },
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
    freshness: 'published 2026-12-28 · 437 models · official HF dataset (updated 2026-12-31)',
    source: {
      url: 'https://arena.ai/leaderboard/chat/text',
      snapshotId: 'leaderboard-sets/public/leaderboards/text-overall-style_control/leaderboard-snapshots/latest',
      captured: '2027-01-02',
      publishedISOString: '2026-12-28T00:00:00.000Z',
      totalModels: 437,
    },
    rows: [
      { rank: 1,  model: 'GPT-6.3 Astra (Max)',     score: 1551, vendor: 'openai' },
      { rank: 2,  model: 'Gemini 4 Carbon (High)',  score: 1531, vendor: 'google' },
      { rank: 3,  model: 'Gemini 4 Argon (High)',   score: 1523, vendor: 'google' },
      { rank: 4,  model: 'Gemini 4 Neon (xHigh)',   score: 1519, vendor: 'google' },
      { rank: 5,  model: 'Muse Wonder (Max)',       score: 1514, vendor: 'meta' },
      { rank: 6,  model: 'Claude Fable 5 (High)',   score: 1504, vendor: 'anthropic' },
      { rank: 7,  model: 'Claude Fable 5.2 (Max)',  score: 1504, vendor: 'anthropic' },
      { rank: 8,  model: 'Claude Opus 5.5 (High)',  score: 1503, vendor: 'anthropic' },
      { rank: 9,  model: 'Claude Opus 4.6 (High)',  score: 1503, vendor: 'anthropic' },
      { rank: 10, model: 'Claude Opus 4.7 (High)',  score: 1501, vendor: 'anthropic' },
      { rank: 11, model: 'Claude Fable 5.1 (Max)',  score: 1500, vendor: 'anthropic' },
      { rank: 12, model: 'Gemini 4 Hydrogen (xHigh)', score: 1498, vendor: 'google' },
    ],
    note: 'Style-controlled overall board. GPT-6.3 Astra (Max) leads at 1551 on 5,463 votes (1541–1561), ahead of #2 Gemini 4 Carbon (High) at 1531 (1525–1537). Carbon’s interval overlaps with #3 Gemini 4 Argon (1519–1528). Google now redirects existing Gemini API projects from Argon to Carbon. Ranks 6 and 7 both round to 1504.',
  },
  {
    id: 'code',
    name: 'Code',
    blurb: 'Build a working web app from a prompt.',
    freshness: 'published 2026-12-29 · 180 models · official HF dataset (updated 2026-12-31)',
    source: {
      url: 'https://arena.ai/leaderboard/code/webdev',
      snapshotId: 'leaderboard-sets/public/leaderboards/webdev-overall-raw/leaderboard-snapshots/latest',
      captured: '2027-01-02',
      publishedISOString: '2026-12-29T00:00:00.000Z',
      totalModels: 180,
    },
    rows: [
      { rank: 1,  model: 'GPT-6.3 Astra (Max)',     score: 1933, vendor: 'openai' },
      { rank: 2,  model: 'Claude Opus 5.6 (Max)',   score: 1914, vendor: 'anthropic' },
      { rank: 3,  model: 'Claude Opus 5.6 (High)',  score: 1862, vendor: 'anthropic' },
      { rank: 4,  model: 'Claude Opus 5.5 (Max)',   score: 1821, vendor: 'anthropic' },
      { rank: 5,  model: 'Claude Fable 5.2 (xHigh)', score: 1816, vendor: 'anthropic' },
      { rank: 6,  model: 'GPT-6.2 Astra (Max)',     score: 1778, vendor: 'openai' },
      { rank: 7,  model: 'Kimi K3.2 Flash (Max)',   score: 1772, vendor: 'moonshot' },
      { rank: 8,  model: 'Claude Sonnet 5.5 (xHigh)', score: 1769, vendor: 'anthropic' },
      { rank: 9,  model: 'GPT-6 Astra (Max)',       score: 1766, vendor: 'openai' },
      { rank: 10, model: 'Gemini 4 Neon (xHigh)',   score: 1760, vendor: 'google' },
      { rank: 11, model: 'Gemini 4 Carbon (High)',  score: 1758, vendor: 'google' },
      { rank: 12, model: 'GPT-6.2 Sol (Max)',       score: 1756, vendor: 'openai' },
    ],
    note: 'This board measures web app development. GPT-6.3 Astra (Max) leads at 1933 on 2,279 votes (1915–1951), overlapping #2 Claude Opus 5.6 (Max) at 1914 (1893–1934). The 19-point lead comes from votes on web apps. It may not carry over to fixing bugs in an existing repository.',
  },
  {
    id: 'image-to-code',
    name: 'Image-to-Code',
    blurb: 'Turn a screenshot into a working front end.',
    freshness: 'published 2026-12-28 · 255,931 votes · 77 models · Arena Image-to-WebDev',
    source: {
      url: 'https://arena.ai/leaderboard/code/image-to-webdev',
      snapshotId: 'leaderboard-sets/public/leaderboards/image_to_webdev-overall-raw/leaderboard-snapshots/latest',
      captured: '2027-01-02',
      publishedISOString: '2026-12-28T00:00:00.000Z',
      totalVotes: 255931,
      totalModels: 77,
    },
    rows: [
      { rank: 1,  model: 'GPT-6.3 Astra (Max)',      score: 1872, vendor: 'openai' },
      { rank: 2,  model: 'Claude Opus 5.5 (Max)',    score: 1768, vendor: 'anthropic' },
      { rank: 3,  model: 'GPT-6.2 Astra (Max)',      score: 1749, vendor: 'openai' },
      { rank: 4,  model: 'Claude Sonnet 5.5 (xHigh)', score: 1741, vendor: 'anthropic' },
      { rank: 5,  model: 'Claude Fable 5.1 (Max)',   score: 1720, vendor: 'anthropic' },
      { rank: 6,  model: 'GPT-6 Astra (Max)',        score: 1717, vendor: 'openai' },
      { rank: 7,  model: 'GPT-6.2 Sol (Max)',        score: 1715, vendor: 'openai' },
      { rank: 8,  model: 'Kimi K3.2 Flash (Max)',    score: 1706, vendor: 'moonshot' },
      { rank: 9,  model: 'MiniMax-M4',               score: 1703, vendor: 'minimax' },
      { rank: 10, model: 'GPT-6.1 Sol (Max)',        score: 1702, vendor: 'openai' },
    ],
    note: 'Arena calls this board Image-to-WebDev. GPT-6.3 Astra (Max) leads Claude Opus 5.5 (Max) by 104 points on screenshot tasks. The Code tab starts from a text prompt.',
  },
  {
    id: 'document',
    name: 'Document',
    blurb: 'Long-document reasoning and synthesis.',
    freshness: 'published 2026-12-28 · 55 models · official HF dataset (updated 2026-12-31)',
    source: {
      url: 'https://arena.ai/leaderboard/chat/document',
      snapshotId: 'leaderboard-sets/public/leaderboards/document-overall-raw/leaderboard-snapshots/latest',
      captured: '2027-01-02',
      publishedISOString: '2026-12-28T00:00:00.000Z',
      totalModels: 55,
    },
    rows: [
      { rank: 1,  model: 'GPT-6.3 Astra (Max)',     score: 1578, vendor: 'openai' },
      { rank: 2,  model: 'Claude Fable 5.1 (Max)',  score: 1513, vendor: 'anthropic' },
      { rank: 3,  model: 'Claude Opus 5 (High)',    score: 1509, vendor: 'anthropic' },
      { rank: 4,  model: 'Claude Opus 4.6 (High)',  score: 1507, vendor: 'anthropic' },
      { rank: 5,  model: 'Claude Opus 4.6',         score: 1507, vendor: 'anthropic' },
      { rank: 6,  model: 'Claude Fable 5 (High)',   score: 1496, vendor: 'anthropic' },
      { rank: 7,  model: 'Claude Opus 4.7',         score: 1495, vendor: 'anthropic' },
      { rank: 8,  model: 'Claude Opus 4.7 (High)',  score: 1495, vendor: 'anthropic' },
      { rank: 9,  model: 'GPT-5.5 (High)',          score: 1485, vendor: 'openai' },
      { rank: 10, model: 'Gemini 3.7 Flash (High)', score: 1484, vendor: 'google' },
      { rank: 11, model: 'Claude Sonnet 4.6',       score: 1482, vendor: 'anthropic' },
      { rank: 12, model: 'Gemini 3.8 Flash (High)', score: 1482, vendor: 'google' },
    ],
    note: 'GPT-6.3 Astra (Max) leads at 1578 on only 533 votes (1551–1606), above #2 Claude Fable 5.1 (Max) at 1513 (1498–1528). The next rows remain the familiar Claude-heavy cluster; ranks 4–8 overlap within their confidence bounds. A high score with a thin vote sample deserves more caution than the headline rank suggests.',
  },
  {
    id: 'vision',
    name: 'Vision',
    blurb: 'Understanding images, charts, and screenshots.',
    freshness: 'published 2026-12-28 · 181 models · official HF dataset (updated 2026-12-31)',
    source: {
      url: 'https://arena.ai/leaderboard/chat/vision',
      snapshotId: 'leaderboard-sets/public/leaderboards/vision-overall-style_control/leaderboard-snapshots/latest',
      captured: '2027-01-02',
      publishedISOString: '2026-12-28T00:00:00.000Z',
      totalModels: 181,
    },
    rows: [
      { rank: 1,  model: 'GPT-6.3 Astra (Max)',     score: 1361, vendor: 'openai' },
      { rank: 2,  model: 'Claude Fable 5 (High)',   score: 1309, vendor: 'anthropic' },
      { rank: 3,  model: 'Muse Wonder (Max)',       score: 1307, vendor: 'meta' },
      { rank: 4,  model: 'Claude Fable 5.2 (Max)',  score: 1303, vendor: 'anthropic' },
      { rank: 5,  model: 'Claude Opus 4.6 (High)',  score: 1298, vendor: 'anthropic' },
      { rank: 6,  model: 'Claude Opus 4.7 (High)',  score: 1298, vendor: 'anthropic' },
      { rank: 7,  model: 'Claude Opus 4.7',         score: 1296, vendor: 'anthropic' },
      { rank: 8,  model: 'Muse Spark',              score: 1295, vendor: 'meta' },
      { rank: 9,  model: 'Gemini 3.8 Flash (High)', score: 1294, vendor: 'google' },
      { rank: 10, model: 'Qwen3.8-Max',             score: 1293, vendor: 'alibaba' },
      { rank: 11, model: 'Gemini 3.7 Flash (High)', score: 1293, vendor: 'google' },
      { rank: 12, model: 'Claude Opus 4.6',         score: 1293, vendor: 'anthropic' },
    ],
    note: 'Style-controlled overall board. GPT-6.3 Astra (Max) leads at 1361 on 1,118 votes (1341–1381), ahead of #2 Claude Fable 5 (High) at 1309 (1302–1316). That lead has a much thinner sample than the Claude and Muse rows below it; ranks 2–12 span only 16 Elo points and several confidence intervals overlap.',
  },
  {
    id: 'search',
    name: 'Search',
    blurb: 'Grounded answers with live web retrieval.',
    freshness: 'published 2026-11-19 · 45 models · official HF dataset (no newer Search release in 2026-12-31 feed)',
    source: {
      url: 'https://arena.ai/leaderboard/chat/search',
      snapshotId: 'leaderboard-sets/public/leaderboards/search-overall-raw/leaderboard-snapshots/latest',
      captured: '2027-01-02',
      publishedISOString: '2026-11-19T00:00:00.000Z',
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
    note: 'Arena’s dataset dates Search to November 19. The public page displays November 20 with the same top ten. Amazon-Web-Search-Agent remains #1 at 1266 on 1,565 votes (1251–1281), overlapping #2 Qwen3.8-Max and #3 GPT-5.6 Sol (xHigh). Search scores measure retrieval-and-synthesis pipelines and should not be substituted for base chat rankings.',
  },
  {
    id: 'text-to-image',
    name: 'Text-to-Image',
    blurb: 'Generate an image from a prompt.',
    freshness: 'published 2026-12-29 · 91 models · official HF dataset (updated 2026-12-31)',
    source: {
      url: 'https://arena.ai/leaderboard/image/text-to-image',
      snapshotId: 'leaderboard-sets/public/leaderboards/text_to_image-overall-raw/leaderboard-snapshots/latest',
      captured: '2027-01-02',
      publishedISOString: '2026-12-29T00:00:00.000Z',
      totalModels: 91,
    },
    rows: [
      { rank: 1,  model: 'GPT-Image-2.5 Sunburst',          score: 1429, vendor: 'openai' },
      { rank: 2,  model: 'GPT-Image-2.6 Sunburst (Medium)', score: 1416, vendor: 'openai' },
      { rank: 3,  model: 'GPT-Image-2.5 Flare',             score: 1399, vendor: 'openai' },
      { rank: 4,  model: 'GPT-Image-2 (Medium)',            score: 1380, vendor: 'openai' },
      { rank: 5,  model: 'GPT-Image-2.6 Flare (Medium)',    score: 1376, vendor: 'openai' },
      { rank: 6,  model: 'MAI-Image-2.7',                   score: 1374, vendor: 'microsoft' },
      { rank: 7,  model: 'Muse Image 2',                    score: 1365, vendor: 'meta' },
      { rank: 8,  model: 'Qwen-Image-3.5',                  score: 1338, vendor: 'alibaba' },
      { rank: 9,  model: 'Gemini Nano Banana 3',             score: 1338, vendor: 'google' },
      { rank: 10, model: 'MAI-Image-2.6',                   score: 1329, vendor: 'microsoft' },
      { rank: 11, model: 'Grok Imagine Image 2.0',          score: 1317, vendor: 'xai' },
      { rank: 12, model: 'Gemini Nano Banana 2.1',           score: 1302, vendor: 'google' },
    ],
    note: 'OpenAI holds #1–#5: GPT-Image-2.5 Sunburst leads at 1429 on 115,230 votes (1425–1433), clear of #2 GPT-Image-2.6 Sunburst (Medium) at 1416 (1410–1423). Muse Image 2, Qwen-Image-3.5, and Gemini Nano Banana 3 enter the visible top 10. Preserve quality-tier labels when comparing.',
  },
  {
    id: 'image-edit',
    name: 'Image Edit',
    blurb: 'Edit an existing image to instruction.',
    freshness: 'published 2026-12-29 · 68 models · official HF dataset (updated 2026-12-31)',
    source: {
      url: 'https://arena.ai/leaderboard/image/image-edit/single-image',
      snapshotId: 'leaderboard-sets/public/leaderboards/image_edit-overall-raw/leaderboard-snapshots/latest',
      captured: '2027-01-02',
      publishedISOString: '2026-12-29T00:00:00.000Z',
      totalModels: 68,
    },
    rows: [
      { rank: 1,  model: 'GPT-Image-2.5 Sunburst',          score: 1517, vendor: 'openai' },
      { rank: 2,  model: 'GPT-Image-2.5 Flare',             score: 1485, vendor: 'openai' },
      { rank: 3,  model: 'GPT-Image-2.6 Sunburst (Medium)', score: 1481, vendor: 'openai' },
      { rank: 4,  model: 'Qwen-Image-3.5',                  score: 1481, vendor: 'alibaba' },
      { rank: 5,  model: 'MAI-Image-2.7',                   score: 1476, vendor: 'microsoft' },
      { rank: 6,  model: 'Gemini Nano Banana 3',             score: 1470, vendor: 'google' },
      { rank: 7,  model: 'GPT-Image-2 (Medium)',            score: 1460, vendor: 'openai' },
      { rank: 8,  model: 'GPT-Image-2.6 Flare (Medium)',    score: 1457, vendor: 'openai' },
      { rank: 9,  model: 'Muse Image 2',                    score: 1451, vendor: 'meta' },
      { rank: 10, model: 'Grok Imagine Image 2.0',          score: 1438, vendor: 'xai' },
      { rank: 11, model: 'MAI-Image-2.6',                   score: 1427, vendor: 'microsoft' },
      { rank: 12, model: 'Seedream 5.5',                    score: 1419, vendor: 'bytedance' },
    ],
    note: 'GPT-Image-2.5 Sunburst leads at 1517 on 221,933 votes (1513–1521), 32 displayed points ahead of #2 GPT-Image-2.5 Flare (1485, 1481–1488). Qwen-Image-3.5 (#4) overlaps #3 GPT-Image-2.6 Sunburst (Medium) within their intervals; Gemini Nano Banana 3 enters at #6.',
  },
  {
    id: 'text-to-video',
    name: 'Text-to-Video',
    blurb: 'Generate video from a prompt.',
    freshness: 'published 2026-12-22 · 53 models · Arena dataset (public page dated December 21)',
    source: {
      url: 'https://arena.ai/leaderboard/video/text-to-video',
      snapshotId: 'leaderboard-sets/public/leaderboards/text_to_video-overall-raw/leaderboard-snapshots/latest',
      captured: '2027-01-02',
      publishedISOString: '2026-12-22T00:00:00.000Z',
      totalModels: 53,
    },
    rows: [
      { rank: 1,  model: 'Muse Video 2',                 score: 1612, vendor: 'meta' },
      { rank: 2,  model: 'Dreamina Seedance 2.6 (720p)', score: 1583, vendor: 'bytedance' },
      { rank: 3,  model: 'Gemini Omni 1.2 Flash',        score: 1539, vendor: 'google' },
      { rank: 4,  model: 'Gemini Omni 1.1 Flash',        score: 1513, vendor: 'google' },
      { rank: 5,  model: 'Gemini Omni Flash',            score: 1511, vendor: 'google' },
      { rank: 6,  model: 'kling-4.0-20261103',           score: 1507, vendor: 'kling' },
      { rank: 7,  model: 'Grok Imagine Video 1.5',       score: 1487, vendor: 'xai' },
      { rank: 8,  model: 'Dreamina Seedance 2.5 (720p)', score: 1487, vendor: 'bytedance' },
      { rank: 9,  model: 'Dreamina Seedance 2.0 (720p)', score: 1479, vendor: 'bytedance' },
      { rank: 10, model: 'Wan 3.0',                      score: 1476, vendor: 'alibaba' },
      { rank: 11, model: 'FLUX 3 Video',                score: 1458, vendor: 'bfl' },
      { rank: 12, model: 'SkyReels V4',                 score: 1457, vendor: 'skyreel' },
    ],
    note: 'Muse Video 2 leads at 1612 on 2,524 votes (1588–1635), ahead of #2 Dreamina Seedance 2.6 (720p) at 1583 (1561–1605). Gemini Omni 1.2 Flash is now #3 at 1539; the two top rows have wide intervals because their samples are thin. Published ranks preserve exact unrounded ratings when displayed scores tie.',
  },
  {
    id: 'image-to-video',
    name: 'Image-to-Video',
    blurb: 'Animate a still image into video.',
    freshness: 'published 2026-12-22 · 53 models · Arena dataset (public page dated December 21)',
    source: {
      url: 'https://arena.ai/leaderboard/video/image-to-video',
      snapshotId: 'leaderboard-sets/public/leaderboards/image_to_video-overall-raw/leaderboard-snapshots/latest',
      captured: '2027-01-02',
      publishedISOString: '2026-12-22T00:00:00.000Z',
      totalModels: 53,
    },
    rows: [
      { rank: 1,  model: 'Muse Video 2',                 score: 1584, vendor: 'meta' },
      { rank: 2,  model: 'Dreamina Seedance 2.6 (720p)', score: 1571, vendor: 'bytedance' },
      { rank: 3,  model: 'Gemini Omni 1.2 Flash',        score: 1511, vendor: 'google' },
      { rank: 4,  model: 'MiniMax H3',                   score: 1498, vendor: 'minimax' },
      { rank: 5,  model: 'kling-4.0-20261103',           score: 1498, vendor: 'kling' },
      { rank: 6,  model: 'Dreamina Seedance 2.5 (720p)', score: 1497, vendor: 'bytedance' },
      { rank: 7,  model: 'Gemini Omni 1.1 Flash',        score: 1489, vendor: 'google' },
      { rank: 8,  model: 'Wan 3.0',                      score: 1484, vendor: 'alibaba' },
      { rank: 9,  model: 'Dreamina Seedance 2.0 (720p)', score: 1483, vendor: 'bytedance' },
      { rank: 10, model: 'SkyReels V4',                 score: 1478, vendor: 'skyreel' },
      { rank: 11, model: 'Gemini Omni Flash',            score: 1470, vendor: 'google' },
      { rank: 12, model: 'HiDream-O1-Video-1.0',         score: 1457, vendor: 'hidream' },
    ],
    note: 'Muse Video 2 leads at 1584 on 5,746 votes (1571–1597), ahead of #2 Dreamina Seedance 2.6 (720p) at 1571 (1552–1590). Gemini Omni 1.2 Flash is #3 at 1511; MiniMax H3 (#4, 1498.2) and Kling (#5, 1497.8) round to the same score while their intervals overlap.',
  },
  {
    id: 'video-to-video',
    name: 'Video-to-Video',
    blurb: 'Edit an existing clip to instruction.',
    freshness: 'published 2026-12-22 · 14 models · Arena dataset (public page dated December 21)',
    source: {
      url: 'https://arena.ai/leaderboard/video/video-edit',
      snapshotId: 'leaderboard-sets/public/leaderboards/video_to_video-overall-raw/leaderboard-snapshots/latest',
      captured: '2027-01-02',
      publishedISOString: '2026-12-22T00:00:00.000Z',
      totalModels: 14,
    },
    rows: [
      { rank: 1,  model: 'Muse Video 2',                 score: 1454, vendor: 'meta' },
      { rank: 2,  model: 'Dreamina Seedance 2.6 (720p)', score: 1443, vendor: 'bytedance' },
      { rank: 3,  model: 'Wan 3.0',                      score: 1425, vendor: 'alibaba' },
      { rank: 4,  model: 'Dreamina Seedance 2.5 (720p)', score: 1409, vendor: 'bytedance' },
      { rank: 5,  model: 'MiniMax H3',                   score: 1389, vendor: 'minimax' },
      { rank: 6,  model: 'Gemini Omni 1.2 Flash',        score: 1388, vendor: 'google' },
      { rank: 7,  model: 'Gemini Omni Flash',            score: 1384, vendor: 'google' },
      { rank: 8,  model: 'SkyReels V4',                 score: 1362, vendor: 'skyreel' },
      { rank: 9,  model: 'Dreamina Seedance 2.0 (720p)', score: 1360, vendor: 'bytedance' },
      { rank: 10, model: 'HappyHorse 1.0',              score: 1305, vendor: 'aorizon' },
      { rank: 11, model: 'Kling O3 Pro',                score: 1271, vendor: 'kling' },
      { rank: 12, model: 'Grok Imagine Video',          score: 1248, vendor: 'xai' },
    ],
    note: 'The board holds 14 models (top 12 shown; Kling O1 Pro and Runway Gen-4 Aleph sit below). Muse Video 2 leads at 1454 on only 1,023 votes (1434–1474), overlapping #2 Dreamina Seedance 2.6 (720p) at 1443 (1421–1465). The data here cover fewer votes per model than the Text board.',
  },
];

// ---------------------------------------------------------------------------
// Arena's Agent board — deliberately NOT a Category.
//
// It does not use Elo. The current headline uses the anchored Agent Arena Index
// (`agent_capability` in the official HF dataset), so its score and 95% CI are
// kept separate from the crowd-board Elo shape. The legacy `agent` subset still
// publishes net-improvement IPS percentages, retained only for feed readers.

export type AgentRow = {
  rank: number;
  model: string;
  score: number;
  ci: string;
  // Compatibility with /benchmarks.json 1.0. Same-date agent (IPS) rows,
  // matched by model and effort. The current UI uses only score and ci.
  net: string;
  vendor: Vendor;
  preliminary?: boolean;
};

export const ARENA_AGENT_META = {
  published: '2026-12-28',
  captured: '2027-01-02',
  lastUpdatedISOString: '2026-12-28T00:00:00.000Z',
  source: 'https://arena.ai/leaderboard/agent',
  totalModels: 82,
  sessions: '5,729,549 sessions',
  legacyMetric: 'net is the separate Net Improvement Score from the agent subset with its 95% interval. It is not the Agent Arena Index.',
  metric: 'Agent Arena Index Score',
  note: 'The 95% confidence intervals for Claude Fable 5.2 (Max) and GPT-6.3 Astra (Max) overlap. Fable leads on the published point estimate. The gap alone does not establish a clear winner.',
};

export const ARENA_AGENT: AgentRow[] = [
  { rank: 1,  model: 'Claude Fable 5.2 (Max)',   score: 1441, ci: '1,416–1,466', net: '34.16% ± 2.51%', vendor: 'anthropic' },
  { rank: 2,  model: 'GPT-6.3 Astra (Max)',      score: 1395, ci: '1,369–1,421', net: '29.54% ± 2.57%', vendor: 'openai' },
  { rank: 3,  model: 'Claude Opus 5.5 (Max)',    score: 1383, ci: '1,354–1,412', net: '28.41% ± 2.90%', vendor: 'anthropic' },
  { rank: 4,  model: 'Claude Opus 5.6 (High)',   score: 1380, ci: '1,362–1,397', net: '28.05% ± 1.71%', vendor: 'anthropic' },
  { rank: 5,  model: 'Claude Sonnet 5.6 (Max)',  score: 1349, ci: '1,326–1,373', net: '25.01% ± 2.31%', vendor: 'anthropic' },
  { rank: 6,  model: 'Gemini 4 Neon (xHigh)',    score: 1336, ci: '1,320–1,353', net: '23.70% ± 1.67%', vendor: 'google' },
  { rank: 7,  model: 'Gemini 4 Carbon (High)',   score: 1313, ci: '1,305–1,321', net: '21.39% ± 0.80%', vendor: 'google' },
  { rank: 8,  model: 'GPT-6.3 Astra (Medium)',  score: 1309, ci: '1,284–1,333', net: '20.93% ± 2.40%', vendor: 'openai' },
  { rank: 9,  model: 'Claude Sonnet 5.5 (Max)', score: 1308, ci: '1,265–1,351', net: '20.86% ± 4.30%', vendor: 'anthropic' },
  { rank: 10, model: 'Gemini Helium (xHigh)',   score: 1284, ci: '1,261–1,307', net: '18.44% ± 2.27%', vendor: 'google', preliminary: true },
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
