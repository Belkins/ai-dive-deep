// Onyx Open Source LLM Leaderboard snapshot — captured 2026-12-02 (Onyx last updated 2026-10-13, Roshan Desai).
// Source: https://onyx.app/open-llm-leaderboard
// This is a snapshot. The live source is the link above. Re-snap when ranking shifts.
// Note: Onyx's 2026-10-13 update predates Kimi K3.1 Pro (Oct 23), Mistral Large 4 (Oct 29),
// Tencent Hy4 (Nov 3), Inkling 2 Small (Nov 5), and ERNIE 5.5 Flash Preview (Nov 23).

export type Tier = 'S' | 'A' | 'B' | 'C' | 'D';
export type Category = 'overall' | 'coding' | 'math' | 'chat' | 'reasoning';

export type Lab =
  | 'zai'       // Z.ai (Zhipu)  — GLM
  | 'moonshot'  // Moonshot     — Kimi
  | 'minimax'   // MiniMax
  | 'deepseek'
  | 'stepfun'   // Stepfun      — Step
  | 'alibaba'   // Alibaba      — Qwen
  | 'mimo'      // Xiaomi       — MiMo
  | 'mistral'
  | 'nvidia'    // Nemotron
  | 'openai'    // gpt-oss
  | 'meta'      // Llama
  | 'google'    // Gemma
  | 'tencent'   // Hunyuan
  | 'cohere'    // Command
  | 'ant';      // Ant Group    — Ling

export type Model = {
  name: string;
  params: string;       // "753B" / "2.8T" / "31B"
  lab: Lab;
  // What this model is actually good at (used for the comparison strip).
  bestAt?: string;
  // Open-weights license type.
  license: 'open' | 'open-non-commercial' | 'open-permissive';
};

export const LAB_META: Record<Lab, { label: string; color: string; country: 'CN' | 'US' | 'FR' | 'CA' }> = {
  zai:       { label: 'Z.ai',     color: '#6D5DF6', country: 'CN' },
  moonshot:  { label: 'Moonshot', color: '#111111', country: 'CN' },
  minimax:   { label: 'MiniMax',  color: '#E94B3C', country: 'CN' },
  deepseek:  { label: 'DeepSeek', color: '#3D7DEB', country: 'CN' },
  stepfun:   { label: 'Stepfun',  color: '#7A2EE6', country: 'CN' },
  alibaba:   { label: 'Alibaba',  color: '#9B5DFF', country: 'CN' },
  mimo:      { label: 'MiMo',     color: '#FF7A1E', country: 'CN' },
  mistral:   { label: 'Mistral',  color: '#FF6B2C', country: 'FR' },
  nvidia:    { label: 'NVIDIA',   color: '#76B900', country: 'US' },
  openai:    { label: 'OpenAI',   color: '#10A37F', country: 'US' },
  meta:      { label: 'Meta',     color: '#1877F2', country: 'US' },
  google:    { label: 'Google',   color: '#34A853', country: 'US' },
  tencent:   { label: 'Tencent',  color: '#5CB9FF', country: 'CN' },
  cohere:    { label: 'Cohere',   color: '#39594D', country: 'CA' },
  ant:       { label: 'Ant',      color: '#1677FF', country: 'CN' },
};

// Canonical model facts — same set across all categories, only tier placement changes.
export const MODELS: Record<string, Model> = {
  'Kimi K3':              { name: 'Kimi K3',              params: '2.8T',  lab: 'moonshot', license: 'open',                bestAt: 'overall, chat, agentic search' },
  'GLM-5.3':              { name: 'GLM-5.3',              params: '753B',  lab: 'zai',      license: 'open-permissive',     bestAt: 'overall, coding, chat, reasoning' },
  'DeepSeek-V4.1-Flash':  { name: 'DeepSeek-V4.1-Flash',  params: '552B',  lab: 'deepseek', license: 'open-permissive',     bestAt: 'overall, coding, chat, fast MoE' },
  'MiMo-V2.6-Pro':        { name: 'MiMo-V2.6-Pro',        params: '1.02T', lab: 'mimo',     license: 'open-permissive',     bestAt: 'overall, coding, reasoning' },
  'GLM-5.2':              { name: 'GLM-5.2',              params: '753B',  lab: 'zai',      license: 'open-permissive',     bestAt: 'overall, chat, reasoning' },
  'DeepSeek-V4-Pro':      { name: 'DeepSeek-V4-Pro',      params: '1.6T',  lab: 'deepseek', license: 'open',                bestAt: 'overall, coding, reasoning' },
  'Kimi K2.6':            { name: 'Kimi K2.6',            params: '1T',    lab: 'moonshot', license: 'open',                bestAt: 'overall, coding, reasoning' },
  'MiniMax M3':           { name: 'MiniMax M3',           params: '428B',  lab: 'minimax',  license: 'open',                bestAt: 'coding, chat, long context' },
  'GLM-5.3-Flash':        { name: 'GLM-5.3-Flash',        params: '321B',  lab: 'zai',      license: 'open-permissive',     bestAt: 'fast coding, reasoning' },
  'Qwen3.8-27B':          { name: 'Qwen3.8-27B',          params: '27B',   lab: 'alibaba',  license: 'open-permissive',     bestAt: 'small-model overall, coding' },
  'DeepSeek-V4-Flash':    { name: 'DeepSeek-V4-Flash',    params: '284B',  lab: 'deepseek', license: 'open-permissive',     bestAt: 'fast coding, reasoning' },
  'Hunyuan Hy3':          { name: 'Hunyuan Hy3',          params: '295B',  lab: 'tencent',  license: 'open',                bestAt: 'coding, reasoning' },
  'Step-3.7-Flash':       { name: 'Step-3.7-Flash',       params: '198B',  lab: 'stepfun',  license: 'open',                bestAt: 'speed, coding' },
  'Qwen3.6-27B':          { name: 'Qwen3.6-27B',          params: '27B',   lab: 'alibaba',  license: 'open-permissive',     bestAt: 'small-model coding, reasoning' },
  'Qwen3.6-35B-A3B':      { name: 'Qwen3.6-35B-A3B',      params: '35B',   lab: 'alibaba',  license: 'open-permissive',     bestAt: 'ultra-light MoE reasoning' },
  'Nemotron 3 Ultra':     { name: 'Nemotron 3 Ultra',     params: '550B',  lab: 'nvidia',   license: 'open',                bestAt: 'highest US open-weights coding, reasoning' },
  'GLM-4.7':              { name: 'GLM-4.7',              params: '355B',  lab: 'zai',      license: 'open-permissive',     bestAt: 'coding, math, chat, reasoning' },
  'MiMo-V2-Flash':        { name: 'MiMo-V2-Flash',        params: '309B',  lab: 'mimo',     license: 'open-permissive',     bestAt: 'math, fast inference' },
  'DeepSeek R1':          { name: 'DeepSeek R1',          params: '671B',  lab: 'deepseek', license: 'open-permissive',     bestAt: 'math, reasoning' },
  'MiniMax M2.7':         { name: 'MiniMax M2.7',         params: '230B',  lab: 'minimax',  license: 'open',                bestAt: 'chat, general' },
  'Gemma 4 31B':          { name: 'Gemma 4 31B',          params: '31B',   lab: 'google',   license: 'open-permissive',     bestAt: 'small-model chat, local 24GB GPU' },
  'Mistral Medium 3.5':   { name: 'Mistral Medium 3.5',   params: '128B',  lab: 'mistral',  license: 'open',                bestAt: 'chat, multilingual' },
  'Command A+':           { name: 'Command A+',           params: '218B',  lab: 'cohere',   license: 'open-non-commercial', bestAt: 'enterprise chat, RAG' },
  'Ling-2.6-1T':          { name: 'Ling-2.6-1T',          params: '1T',    lab: 'ant',      license: 'open',                bestAt: 'general, coding' },
  'Nemotron 3 Super':     { name: 'Nemotron 3 Super',     params: '120B',  lab: 'nvidia',   license: 'open',                bestAt: 'math, reasoning' },
  'MiMo-V2.5-Pro':        { name: 'MiMo-V2.5-Pro',        params: '1.02T', lab: 'mimo',     license: 'open-permissive',     bestAt: 'general' },
  'Mistral Small 4':      { name: 'Mistral Small 4',      params: '119B',  lab: 'mistral',  license: 'open-permissive',     bestAt: 'fast sparse MoE' },
  'GPT-oss 120B':         { name: 'GPT-oss 120B',         params: '117B',  lab: 'openai',   license: 'open-permissive',     bestAt: 'reasoning, general' },
  'Nemotron Ultra 253B':  { name: 'Nemotron Ultra 253B',  params: '253B',  lab: 'nvidia',   license: 'open',                bestAt: 'general' },
  'Nemotron Super 49B':   { name: 'Nemotron Super 49B',   params: '49B',   lab: 'nvidia',   license: 'open',                bestAt: 'small-model general' },
  'Step3':                { name: 'Step3',                params: '316B',  lab: 'stepfun',  license: 'open',                bestAt: 'general' },
  'Llama 4 Maverick':     { name: 'Llama 4 Maverick',     params: '400B',  lab: 'meta',     license: 'open',                bestAt: 'chat, vision' },
  'Gemma 3 27B':          { name: 'Gemma 3 27B',          params: '27B',   lab: 'google',   license: 'open',                bestAt: 'small-model chat' },
  'Nemotron Nano 30B':    { name: 'Nemotron Nano 30B',    params: '30B',   lab: 'nvidia',   license: 'open',                bestAt: 'small-model general' },
  'Qwen 3.5':             { name: 'Qwen 3.5',             params: '397B',  lab: 'alibaba',  license: 'open-permissive',     bestAt: 'coding, reasoning, chat' },
  'Step-3.5-Flash':       { name: 'Step-3.5-Flash',       params: '196B',  lab: 'stepfun',  license: 'open-permissive',     bestAt: 'coding, math, speed' },
  'DeepSeek V3.2':        { name: 'DeepSeek V3.2',        params: '685B',  lab: 'deepseek', license: 'open-permissive',     bestAt: 'coding, math, reasoning' },
};

export type CategoryDef = {
  id: Category;
  label: string;
  blurb: string;
  tiers: Record<Tier, string[]>; // model names, S→D
};

export const CATEGORIES: CategoryDef[] = [
  {
    id: 'overall',
    label: 'Overall',
    blurb: 'Aggregate ranking across reasoning, coding, math, chat, and instruction-following (Onyx 2026-10-13 snapshot; 7 of 7 S-tier slots are Chinese labs).',
    tiers: {
      S: ['Kimi K3', 'GLM-5.3', 'DeepSeek-V4.1-Flash', 'MiMo-V2.6-Pro', 'GLM-5.2', 'DeepSeek-V4-Pro', 'Kimi K2.6'],
      A: ['MiniMax M3', 'GLM-5.3-Flash', 'Qwen3.8-27B', 'DeepSeek-V4-Flash', 'Hunyuan Hy3', 'Step-3.7-Flash', 'Qwen3.6-27B', 'Qwen3.6-35B-A3B', 'Nemotron 3 Ultra', 'GLM-4.7', 'MiMo-V2-Flash', 'DeepSeek R1'],
      B: ['MiniMax M2.7', 'Gemma 4 31B', 'Mistral Medium 3.5', 'Command A+', 'Ling-2.6-1T', 'Nemotron 3 Super', 'MiMo-V2.5-Pro', 'Mistral Small 4', 'GPT-oss 120B', 'Nemotron Ultra 253B', 'Nemotron Super 49B', 'Step3'],
      C: ['Llama 4 Maverick', 'Gemma 3 27B', 'Nemotron Nano 30B'],
      D: [],
    },
  },
  {
    id: 'coding',
    label: 'Coding',
    blurb: 'SWE-Bench Verified + LiveCodeBench + agentic coding loops. The benchmark that maps to Claude Code replacement.',
    tiers: {
      S: ['DeepSeek-V4-Pro', 'GLM-5.3', 'DeepSeek-V4.1-Flash', 'Kimi K2.6', 'MiniMax M3', 'GLM-4.7', 'Qwen 3.5', 'Step-3.5-Flash'],
      A: ['DeepSeek-V4-Flash', 'MiMo-V2.6-Pro', 'GLM-5.3-Flash', 'Step-3.7-Flash', 'Hunyuan Hy3', 'Qwen3.6-27B', 'Nemotron 3 Ultra', 'MiMo-V2-Flash', 'DeepSeek V3.2', 'DeepSeek R1'],
      B: ['Kimi K3', 'Qwen3.8-27B', 'Qwen3.6-35B-A3B', 'Gemma 4 31B', 'Mistral Medium 3.5', 'GLM-5.2', 'Nemotron 3 Super', 'Ling-2.6-1T', 'Nemotron Super 49B', 'Nemotron Ultra 253B', 'GPT-oss 120B'],
      C: ['MiniMax M2.7', 'Command A+', 'Mistral Small 4', 'MiMo-V2.5-Pro', 'Llama 4 Maverick', 'Step3'],
      D: ['Gemma 3 27B', 'Nemotron Nano 30B'],
    },
  },
  {
    id: 'math',
    label: 'Math',
    blurb: 'AIME + MATH + Olympiad-style proofs. Where reasoning models eat.',
    tiers: {
      S: ['GLM-4.7', 'MiMo-V2-Flash', 'DeepSeek R1', 'Step-3.5-Flash'],
      A: ['Kimi K3', 'DeepSeek-V4-Pro', 'Kimi K2.6', 'GLM-5.2', 'GLM-5.3', 'DeepSeek-V4.1-Flash', 'MiMo-V2.6-Pro', 'DeepSeek-V4-Flash', 'Nemotron 3 Super', 'Qwen3.6-27B', 'Qwen 3.5', 'DeepSeek V3.2'],
      B: ['MiniMax M3', 'Step-3.7-Flash', 'Hunyuan Hy3', 'Qwen3.6-35B-A3B', 'Nemotron 3 Ultra', 'Gemma 4 31B', 'Mistral Medium 3.5', 'GPT-oss 120B', 'Nemotron Super 49B', 'Nemotron Ultra 253B', 'Step3'],
      C: ['MiniMax M2.7', 'Command A+', 'Mistral Small 4', 'MiMo-V2.5-Pro', 'Ling-2.6-1T', 'Llama 4 Maverick'],
      D: ['Gemma 3 27B', 'Nemotron Nano 30B'],
    },
  },
  {
    id: 'chat',
    label: 'Chat',
    blurb: 'MT-Bench + Arena-Hard + instruction-following. The "is this a good drafting partner" axis.',
    tiers: {
      S: ['Kimi K3', 'GLM-5.2', 'GLM-5.3', 'DeepSeek-V4.1-Flash', 'GLM-4.7'],
      A: ['MiniMax M3', 'Gemma 4 31B', 'Kimi K2.6', 'DeepSeek-V4-Pro', 'Qwen 3.5'],
      B: ['Mistral Medium 3.5', 'MiniMax M2.7', 'Hunyuan Hy3', 'DeepSeek-V4-Flash', 'Step-3.7-Flash', 'Nemotron 3 Ultra', 'Command A+', 'DeepSeek R1', 'MiMo-V2-Flash', 'Nemotron Ultra 253B', 'Nemotron Super 49B'],
      C: ['Qwen3.6-27B', 'Qwen3.6-35B-A3B', 'Mistral Small 4', 'MiMo-V2.5-Pro', 'Ling-2.6-1T', 'Nemotron 3 Super', 'GPT-oss 120B', 'DeepSeek V3.2', 'Llama 4 Maverick', 'Gemma 3 27B', 'Step-3.5-Flash'],
      D: ['Nemotron Nano 30B', 'Step3'],
    },
  },
  {
    id: 'reasoning',
    label: 'Reasoning',
    blurb: 'GPQA-Diamond + ARC + multi-step proofs. The honest "can this model think" benchmark.',
    tiers: {
      S: ['DeepSeek-V4-Pro', 'Kimi K2.6', 'GLM-5.2', 'GLM-5.3', 'Qwen 3.5', 'GLM-4.7'],
      A: ['Kimi K3', 'DeepSeek-V4-Flash', 'DeepSeek-V4.1-Flash', 'MiMo-V2.6-Pro', 'GLM-5.3-Flash', 'Hunyuan Hy3', 'Qwen3.6-27B', 'Qwen3.6-35B-A3B', 'Nemotron 3 Ultra', 'MiniMax M3', 'MiMo-V2-Flash', 'GPT-oss 120B', 'DeepSeek V3.2', 'DeepSeek R1', 'Step-3.5-Flash'],
      B: ['Gemma 4 31B', 'Nemotron 3 Super', 'Step-3.7-Flash', 'Mistral Medium 3.5', 'Command A+', 'Ling-2.6-1T', 'Nemotron Ultra 253B', 'Nemotron Super 49B', 'Step3'],
      C: ['Mistral Small 4', 'MiniMax M2.7', 'MiMo-V2.5-Pro', 'Llama 4 Maverick', 'Nemotron Nano 30B'],
      D: ['Gemma 3 27B'],
    },
  },
];

export const TIER_COLOR: Record<Tier, string> = {
  S: '#FF4D4D',  // red
  A: '#FF8E2C',  // orange
  B: '#FFC83D',  // yellow
  C: '#3EBA70',  // green
  D: '#3D8DEB',  // blue
};

export const TIER_DESC: Record<Tier, string> = {
  S: 'Frontier — competitive with closed-source flagships',
  A: 'Excellent — close gap, ship at this tier for production',
  B: 'Strong — fine for batch and tool-use loops',
  C: 'Useful — small-task, specific-domain',
  D: 'Limited — pre-frontier, mostly historical interest',
};

export const SNAPSHOT_DATE = '2026-10-13';
export const SOURCE_URL = 'https://onyx.app/open-llm-leaderboard';
export const SOURCE_LABEL = 'Onyx Open Source LLM Leaderboard';
