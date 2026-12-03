// Master ordered list of chapters. Slugs match filenames in src/content/chapters/.
export type ChapterMeta = {
  number: number;
  slug: string;
  title: string;
  subtitle: string;
};

export const CHAPTERS: ChapterMeta[] = [
  { number: 1, slug: '01-killed-my-tabs', title: 'AI as an Operating System', subtitle: 'The Day I Killed My Tabs' },
  { number: 2, slug: '02-five-tools', title: 'The Five-Tool Stack', subtitle: 'Five Tools, Not Fifty' },
  { number: 3, slug: '03-temp-agency', title: 'Why Claude Forgets You', subtitle: 'AI Is a Temp Agency, Not a Genius' },
  { number: 4, slug: '04-the-vault', title: 'Obsidian as Working Memory', subtitle: 'The Vault — Where AI Becomes Useful' },
  { number: 5, slug: '05-skills', title: 'What a Skill Is', subtitle: 'Recipes the Chef Reads Before Cooking' },
  { number: 6, slug: '06-the-swarm', title: 'Parallel Subagents and Fan-Out', subtitle: 'The Swarm' },
  { number: 7, slug: '07-cron', title: 'Scheduled Tasks', subtitle: 'Make AI Work While You Sleep' },
  { number: 8, slug: '08-three-doors', title: 'Chat, Cowork, or Claude Code?', subtitle: 'Three Doors to Claude' },
  { number: 9, slug: '09-dont-get-owned', title: 'Blast Radius and Key Hygiene', subtitle: 'Don\'t Get Owned' },
  { number: 10, slug: '10-wild-stuff', title: 'Hosted Agents, Local Models, Frontier', subtitle: 'The Wild Stuff' },
  { number: 11, slug: '11-build-a-skill', title: 'Build a Skill in 30 Minutes', subtitle: 'How to Build a Skill, End to End' },
  { number: 12, slug: '12-connectors-mcp', title: 'Connectors and MCP', subtitle: 'Types, install paths, custom servers' },
  { number: 13, slug: '13-quickstart', title: 'Claude Code in 10 Minutes', subtitle: 'The 10-Minute Quickstart' },
  { number: 14, slug: '14-cheat-sheet', title: 'Slash Commands and Settings', subtitle: 'The Cheat Sheet' },
  { number: 15, slug: '15-permissions', title: 'When to Skip Permissions', subtitle: 'Permissions, Sandboxes, and Sharp Edges' },
  { number: 16, slug: '16-hooks-subagents', title: 'Hooks and Custom Subagents', subtitle: 'From Autocomplete to Coworker' },
  { number: 17, slug: '17-tips-tricks', title: '25 Operator Tips', subtitle: 'Hard-Won Wisdom from Hour 200' },
  { number: 18, slug: '18-headless-ci', title: 'Headless Claude and CI', subtitle: 'claude --print in Production' },
  { number: 19, slug: '19-build-products', title: 'Shipping a Product in a Saturday', subtitle: 'How to Build Products with AI' },
  { number: 20, slug: '20-terminal-windows', title: 'tmux, Worktrees, Named Sessions', subtitle: 'Running Six Claudes at Once' },
  { number: 21, slug: '21-three-modes', title: 'Which Mode Right Now?', subtitle: 'Interactive, Plan, Auto' },
  { number: 22, slug: '22-sessions', title: 'Resume, Replay, Fork', subtitle: 'Session Management' },
  { number: 23, slug: '23-vibe-coding', title: 'A Saturday Build, Hour by Hour', subtitle: 'Vibe Coding, with the Misfires Kept In' },
  { number: 24, slug: '24-tier-list', title: 'The Tier List', subtitle: 'Every Tool Ranked Without Mercy' },
  { number: 25, slug: '25-evals-or-hope', title: 'Evals — Smoke, Regression, Golden', subtitle: 'Evals or Hope, Pick One' },
  { number: 26, slug: '26-team-adoption', title: 'How Do I Get My Team to Adopt?', subtitle: 'Getting Twelve People to Use This' },
  { number: 27, slug: '27-voice-agents', title: 'Voice Agents — STT, LLM, TTS', subtitle: 'Phone Number to Production' },
  { number: 28, slug: '28-failure-receipts', title: 'Six Failures, Six Bills', subtitle: 'The Receipts I\'d Rather Not Show You' },
  { number: 29, slug: '29-cost-economics', title: 'Why Is My Bill So High?', subtitle: 'Token Math, Caching, Batch, Routing' },
  { number: 30, slug: '30-sdk-direct', title: 'When to Drop CC for the SDK', subtitle: 'Building with the Anthropic SDK Directly' },
  { number: 31, slug: '31-stages', title: 'Six Stages from Idea to Deploy', subtitle: 'Ideation, Foundation, Creation, Polishing, Security, Deploy' },
  { number: 32, slug: '32-archetypes-rick', title: 'Agent Archetypes (Rick Platform)', subtitle: 'OpenClaw, NemoClaw, Hermes' },
  { number: 33, slug: '33-browser-agents', title: 'Browser Agents with Playwright', subtitle: 'Login, Click, Scrape, Post' },
  { number: 34, slug: '34-write-on-behalf', title: 'Persona Agents and the Four NEVERs', subtitle: 'Writing on Your Behalf Without Becoming a Bot' },
  { number: 35, slug: '35-codex-and-cc', title: 'Codex or Claude Code — or Both?', subtitle: 'Day Shift, Night Shift' },
  { number: 36, slug: '36-frameworks-beyond', title: 'When Do I Outgrow Claude Code?', subtitle: 'Beyond CC — CrewAI, LangGraph, SDK' },
  { number: 37, slug: '37-context-files', title: 'Context Files — CLAUDE.md, memory, skills', subtitle: 'Where Conventions Live, Where They Die' },
  { number: 38, slug: '38-run-until-done', title: 'Run Until Done', subtitle: 'Goals, Loops, and the Evaluator That Tells the Agent to Stop' },
  { number: 39, slug: '39-skills-you-should-steal', title: 'Skills You Should Steal', subtitle: 'A tour of the 1M-skill ecosystem, the 73% that\'s broken, and the gaps an operator can fill' },
  { number: 40, slug: '40-prompting-knob', title: "Prompting, or the Knob You Probably Shouldn't Tune", subtitle: 'Why most prompt engineering content is wrong for operators' },
  { number: 41, slug: '41-send-the-link', title: 'Send the Link, Not the File', subtitle: 'Every Deliverable as a Live Artifact' },
  { number: 42, slug: '42-codex-on-a-loop', title: 'Codex on a Loop', subtitle: 'The Second Opinion, Proof-Checked While You Sleep' },
  { number: 43, slug: '43-codex-saviour', title: 'Codex as Saviour', subtitle: 'When a Second Prior Deletes 90,000 Lines and Hardens What\'s Left' },
  { number: 44, slug: '44-dreaming', title: 'Dreaming — Memory That Curates Itself', subtitle: 'The Surfacer That Proposes, Never Writes' },
  { number: 45, slug: '45-app-store-no-swift', title: 'The App Store Without Swift', subtitle: 'A Native iOS App, Real Recurring Revenue, and Not One Line of Swift I Wrote' },
  { number: 46, slug: '46-designing-with-ai', title: 'Designing with AI', subtitle: 'A Model Can Generate Any Interface in Seconds. It Still Can\'t Tell You Which One Is Right.' },
  { number: 47, slug: '47-measurement-layer', title: 'The Measurement Layer', subtitle: 'When the AI Output Is the Product, a Three-Line Eval Isn\'t Enough' },
  { number: 48, slug: '48-traffic-graph-that-lies', title: 'The Traffic Graph That Lies', subtitle: 'Agentic SEO Done Right vs. the Vanity Version' },
  { number: 49, slug: '49-gpt-6-astra', title: 'GPT-6 Astra for Real Work', subtitle: 'Performance, Use Cases, and the Cost of a Finished Job' },
  { number: 50, slug: '50-claude-fable-5-1', title: 'Claude Fable 5.1 for Difficult Workflows', subtitle: 'Best-Fit Workflows, Fallbacks, and Real Costs' },
  { number: 51, slug: '51-jev-system-one', title: 'Jev and the System One Layer', subtitle: 'Typed Questions, Calibrated Confidence, and the First Receipt From My Own Radar' },
  { number: 52, slug: '52-what-agents-cant-see', title: "What Agents Can't See", subtitle: 'Two Review Rounds That Caught the Code, and a Menu Design Nobody Rendered' },
  { number: 53, slug: '53-first-real-caller', title: 'The First Real Caller', subtitle: 'A Spelled Email, a Busy Signal and a Grader That Was Too Kind' },
  { number: 54, slug: '54-claude-opus-5-5', title: 'Claude Opus 5.5 as the Default', subtitle: 'The Effort Dial, Early Stops, and a Week of Receipts' },
  { number: 55, slug: '55-claude-sonnet-5-5', title: 'Claude Sonnet 5.5 for Everyday Work', subtitle: 'Same-Task Receipts Against Opus 5.5, and When the Cheaper Model Is Enough' },
  { number: 56, slug: '56-skill-leaderboard', title: 'Read Before You Install', subtitle: '700 Ranked Repos, 118 Read From Source and Nine Installs' },
  { number: 57, slug: '57-claude-code-mods', title: 'Claude Code Mods', subtitle: 'Six Built and Tested in 32 Minutes, and the Guard That Blocked Its Author' },
  { number: 58, slug: '58-conductor-never-codes', title: 'The Conductor Never Codes', subtitle: 'Two Products, Five Sessions at Once and the Homepage I Sent Back' },
  { number: 59, slug: '59-gemini-4-neon', title: 'Gemini 4 Neon for Real Work', subtitle: 'Where the $3/$15 workhorse beats bigger models, where xhigh burns money, and how Neon plans for Hydrogen.' },
  { number: 60, slug: '60-data-gold-rush', title: 'The Data Gold Rush', subtitle: 'AI labs have read the public internet. Now they pay for private work history, and most archives fail diligence.' },
  { number: 61, slug: '61-sticker-price-lies', title: 'Sticker Price Lies', subtitle: 'Same API sticker, 9.9x different bills, 3x harness swings, and where max effort lowers accuracy.' },
  { number: 62, slug: '62-post-ai-cryptography', title: 'Post-AI Cryptography', subtitle: "Why the NSA flagged 256-bit curves, why Sunday's Ed25519 swap backfired, and the 60-minute fix." },
  { number: 63, slug: '63-openai-dots-atlas', title: 'OpenAI Dots in Practice', subtitle: 'My Atlas setup: traffic-light briefings, local Codex orchestration, Slack drafts, and voice loops.' },
];

// Narrative parts — the journey shape. Different from SECTIONS (which is by topic).
// Parts tell a story: reframe → memory → workshop → building → frontier → tier.
export type PartKey = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI';

export const PARTS: { key: PartKey; label: string; tagline: string; intro: string; slugs: string[] }[] = [
  {
    key: 'I',
    label: 'Part I — The Reframe',
    tagline: 'Stop using AI like a chatbot. Start using it like an OS.',
    intro: "Three chapters that change the question. The tabs die. The temp agency replaces the genius. The tool count drops from fifty to five. Read these in order; everything after assumes you've crossed this line in your head.",
    slugs: ['01-killed-my-tabs', '02-five-tools', '03-temp-agency'],
  },
  {
    key: 'II',
    label: 'Part II — Working Memory',
    tagline: 'The handbook every new instance reads on wake-up.',
    intro: 'The model is the genius with amnesia. The vault is the journal you hand it every morning. Skills are the recipe cards. Connectors are the kitchen. Without these four, every session starts from zero.',
    slugs: ['04-the-vault', '44-dreaming', '05-skills', '11-build-a-skill', '12-connectors-mcp', '40-prompting-knob'],
  },
  {
    key: 'III',
    label: 'Part III — The Workshop',
    tagline: 'Three doors, one swarm, the modes that own you.',
    intro: "Where the work actually happens. Pick the right surface (Chat / Cowork / Code), pick the right mode (Interactive / Plan / Auto), spawn a swarm when one thread isn't enough. This is the chapter range you'll re-read at hour 200.",
    slugs: ['08-three-doors', '13-quickstart', '14-cheat-sheet', '06-the-swarm', '21-three-modes', '22-sessions', '20-terminal-windows', '17-tips-tricks'],
  },
  {
    key: 'IV',
    label: 'Part IV — Policy and Discipline',
    tagline: 'Hooks turn ad-hoc prompting into policy. Permissions turn speed into safety.',
    intro: "Don't get owned. Don't skip the gates. Don't let the agent off the leash on your main machine. This part is the one most operators skim and most postmortems start with.",
    slugs: ['09-dont-get-owned', '62-post-ai-cryptography', '15-permissions', '16-hooks-subagents', '57-claude-code-mods', '37-context-files'],
  },
  {
    key: 'V',
    label: 'Part V — The Building Site',
    tagline: 'From Saturday idea to deployed URL with receipts.',
    intro: "Six stages: ideation → foundation → creation → polishing → security → deploy. Plus cron, headless, vibe coding, evals, the bill. This is the part that turns reading into shipping.",
    slugs: ['31-stages', '07-cron', '18-headless-ci', '19-build-products', '23-vibe-coding', '25-evals-or-hope', '29-cost-economics', '61-sticker-price-lies', '30-sdk-direct', '38-run-until-done', '41-send-the-link', '45-app-store-no-swift', '46-designing-with-ai', '47-measurement-layer', '48-traffic-graph-that-lies', '52-what-agents-cant-see', '53-first-real-caller', '58-conductor-never-codes'],
  },
  {
    key: 'VI',
    label: 'Part VI — The Frontier and the Tier',
    tagline: 'Agents that talk, write, browse, and the honest tier list.',
    intro: 'Voice, browser, persona, archetype agents. Two-agent infrastructure. Frameworks beyond Claude Code. Team adoption when twelve people need to use it. Failure stories with dollar amounts. The tier list, ranked without diplomatic phrasing. Plus the community skill ecosystem — what to steal and what to publish.',
    slugs: ['10-wild-stuff', '27-voice-agents', '32-archetypes-rick', '33-browser-agents', '34-write-on-behalf', '35-codex-and-cc', '42-codex-on-a-loop', '43-codex-saviour', '63-openai-dots-atlas', '36-frameworks-beyond', '39-skills-you-should-steal', '26-team-adoption', '28-failure-receipts', '60-data-gold-rush', '24-tier-list', '49-gpt-6-astra', '50-claude-fable-5-1', '51-jev-system-one', '54-claude-opus-5-5', '55-claude-sonnet-5-5', '59-gemini-4-neon', '56-skill-leaderboard'],
  },
];

// Map: slug -> part metadata for hero pills.
const _partBySlug: Record<string, { key: PartKey; label: string }> = {};
for (const p of PARTS) {
  for (const s of p.slugs) _partBySlug[s] = { key: p.key, label: p.label };
}
export function getPart(slug: string): { key: PartKey; label: string } | null {
  return _partBySlug[slug] ?? null;
}

export type SectionKey = 'general' | 'claude' | 'security' | 'agents' | 'building' | 'resources';

export const SECTIONS: { key: SectionKey; label: string; description: string; slugs: string[] }[] = [
  {
    key: 'general',
    label: 'General',
    description: "Mental models. The temp-agency frame. Five tools, not fifty. The vault that makes any model durable.",
    slugs: ['01-killed-my-tabs', '02-five-tools', '03-temp-agency', '04-the-vault', '05-skills', '37-context-files', '44-dreaming', '17-tips-tricks', '63-openai-dots-atlas'],
  },
  {
    key: 'claude',
    label: 'Claude',
    description: 'Three doors (Chat / Cowork / Code), the swarm, the modes, sessions, the cheat sheet.',
    slugs: ['08-three-doors', '06-the-swarm', '13-quickstart', '14-cheat-sheet', '16-hooks-subagents', '21-three-modes', '22-sessions', '20-terminal-windows', '57-claude-code-mods', '11-build-a-skill', '12-connectors-mcp', '37-context-files', '38-run-until-done', '44-dreaming', '40-prompting-knob'],
  },
  {
    key: 'security',
    label: 'Security',
    description: "Don't get owned. Permissions. Sandboxes. The 11-minute leak. Real failures with receipts.",
    slugs: ['09-dont-get-owned', '62-post-ai-cryptography', '15-permissions', '28-failure-receipts', '60-data-gold-rush'],
  },
  {
    key: 'agents',
    label: 'AI Agents',
    description: 'The wild stuff. Rick archetypes. Browser agents. Persona agents. Frameworks beyond Claude Code.',
    slugs: ['10-wild-stuff', '32-archetypes-rick', '33-browser-agents', '34-write-on-behalf', '36-frameworks-beyond', '35-codex-and-cc', '42-codex-on-a-loop', '43-codex-saviour', '63-openai-dots-atlas', '27-voice-agents', '39-skills-you-should-steal', '56-skill-leaderboard', '59-gemini-4-neon'],
  },
  {
    key: 'building',
    label: 'Building Products',
    description: "From Saturday idea to deployed URL. Six stages. Cron. Headless. Vibe coding. The bill, demystified.",
    slugs: ['31-stages', '07-cron', '18-headless-ci', '19-build-products', '23-vibe-coding', '25-evals-or-hope', '29-cost-economics', '61-sticker-price-lies', '30-sdk-direct', '41-send-the-link', '45-app-store-no-swift', '46-designing-with-ai', '47-measurement-layer', '48-traffic-graph-that-lies', '52-what-agents-cant-see', '53-first-real-caller', '58-conductor-never-codes', '62-post-ai-cryptography'],
  },
  {
    key: 'resources',
    label: 'Team + Tier',
    description: "Get twelve people to use this. Rate every tool without diplomatic phrasing.",
    slugs: ['26-team-adoption', '24-tier-list', '49-gpt-6-astra', '50-claude-fable-5-1', '51-jev-system-one', '54-claude-opus-5-5', '55-claude-sonnet-5-5', '59-gemini-4-neon', '60-data-gold-rush', '61-sticker-price-lies'],
  },
];

// The reading order: the six PARTS in order, each part's slugs as listed there. Next and Previous
// follow it; chapter numbers, the contents lists and the feeds keep number order.
export const READING_ORDER: ChapterMeta[] = PARTS.flatMap((p) =>
  p.slugs.map((s) => CHAPTERS.find((c) => c.slug === s)).filter((c): c is ChapterMeta => Boolean(c)),
);

export function getNeighbors(slug: string) {
  const idx = READING_ORDER.findIndex((c) => c.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? READING_ORDER[idx - 1] : null,
    next: idx < READING_ORDER.length - 1 ? READING_ORDER[idx + 1] : null,
  };
}
