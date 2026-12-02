export type GlossaryEntry = {
  term: string;
  definition: string;
  related?: string[];
};

export const glossary: Record<string, GlossaryEntry> = {
  'Agentic SEO': {
    term: 'Agentic SEO',
    definition:
      'Using AI agents as the labor to build and maintain an SEO footprint end to end — research, pages, internal links, monitoring. The agents are cheap; the moat is a per-page differentiated dataset, not the fact that an agent wrote it. Google judges the output, not the production method.',
    related: ['Programmatic SEO', 'AEO', 'GEO'],
  },
  AEO: {
    term: 'AEO',
    definition:
      'Answer Engine Optimization — structuring content to be the direct answer a search or AI surface returns (featured snippets, FAQ, 40–60-word answers), not just a blue link. Sibling of GEO.',
    related: ['GEO', 'Zero-click', 'Agentic SEO'],
  },
  GEO: {
    term: 'GEO',
    definition:
      'Generative Engine Optimization — earning a citation inside an AI-generated answer (ChatGPT, AI Overviews, Perplexity). Driven by evidential authority — stats, named sources, quotable claims — not keyword density. The one term in this family with a peer-reviewed origin.',
    related: ['AEO', 'Zero-click', 'Agentic SEO'],
  },
  'Zero-click': {
    term: 'Zero-click',
    definition:
      'A search that ends without a click — the answer was already on the results page or in an AI Overview. Now the default for most searches, which is why clicks are necessary-but-not-sufficient and the real KPI is conversions per source cohort.',
    related: ['AEO', 'GEO'],
  },
  'Programmatic SEO': {
    term: 'Programmatic SEO',
    definition:
      'Generating many pages from a template plus a dataset (one URL per city, tool, or query). Durable when each page carries genuinely unique data; the churn-and-burn version — boilerplate that differs only by a swapped variable — is what Google\'s scaled-content-abuse policy deindexes.',
    related: ['Agentic SEO'],
  },
  Agent: {
    term: 'Agent',
    definition:
      'An LLM in a loop with tools, working toward a goal across multiple turns. The bar isn\'t "uses tools once" — it\'s "decides for itself what to do next."',
    related: ['Subagent', 'Swarm'],
  },
  'Anthropic SDK': {
    term: 'Anthropic SDK',
    definition:
      'Anthropic\'s official client libraries for calling Claude from application code. Use the SDK when Claude is part of a product or backend service; use Claude Code or Cowork when the user is you.',
    related: ['Claude Code', 'Function calling', 'Tool use'],
  },
  'CLAUDE.md': {
    term: 'CLAUDE.md',
    definition:
      'A markdown file loaded on every turn of every session. Stacks: global <code>~/.claude/CLAUDE.md</code> + repo-local + subdirectory, nearest wins. Under 100 lines — every line is billed in perpetuity and edits void the prompt cache.',
    related: ['Prompt caching', 'Context window'],
  },
  'Claude Code': {
    term: 'Claude Code',
    definition:
      "Anthropic's CLI tool. <code>claude</code> in your terminal. Reads/writes your repo, spawns subagents, talks to MCP servers.",
  },
  'Design system': {
    term: 'Design system',
    definition:
      'The written-down rules a product\'s look obeys — color/spacing/type tokens, component recipes, and the principles behind them. Your past taste decisions encoded so the next screen, or the next model, starts from your judgment instead of the internet\'s average.',
    related: ['Design token', 'Skill'],
  },
  'Design token': {
    term: 'Design token',
    definition:
      'A named design value — an accent color, a spacing step, a radius — stored once and referenced everywhere, so a theme change is one edit. The atom of a design system; the W3C DTCG format is the portable spec.',
    related: ['Design system'],
  },
  'Contrast ratio': {
    term: 'Contrast ratio',
    definition:
      'The measured luminance ratio between text and its background, from 1:1 to 21:1. WCAG AA wants at least 4.5:1 for body text — a number, not an opinion, which is why a check catches what the eye approves.',
  },
  Connector: {
    term: 'Connector',
    definition:
      'Friendly UI for an MCP server. In Cowork & the Claude apps, "connector" is what you see; MCP is what\'s underneath.',
    related: ['MCP'],
  },
  'Context window': {
    term: 'Context window',
    definition:
      "The total tokens an instance can hold at once. The bigger the window, the more you can stuff in — but more isn't free.",
    related: ['Token', 'Instance'],
  },
  Cowork: {
    term: 'Cowork',
    definition:
      "Anthropic's desktop app for knowledge work. Connectors, skills, scheduled tasks, mounted folders.",
  },
  Cron: {
    term: 'Cron',
    definition:
      'A scheduling syntax. <code>0 7 * * 1-5</code> = 7 AM weekdays. Most modern surfaces hide it behind a UI.',
  },
  // [VLAD: the four definitions below are factual drafts from the design swarm — revoice in your register. Keys/related-wiring are infra.]
  Dreaming: {
    term: 'Dreaming',
    definition:
      'An automated memory-curation pass — an agent reads its own recent sessions, finds patterns, and improves its persistent memory. Anthropic ships it in Managed Agents (a research preview as of mid-2026), where it can auto-update memory; the local Claude Code build in <a href="/chapters/44-dreaming/">Ch 44</a> is deliberately propose-only — it surfaces candidates and never writes.',
    related: ['Agent memory', 'Memory curation', 'Propose-only', 'CLAUDE.md'],
  },
  'Agent memory': {
    term: 'Agent memory',
    definition:
      'What an agent carries between sessions. In Claude Code it is four layers — CLAUDE.md, memory/, skills, and the session itself. The hard part is not writing it; it is curating it so it stays deduped and true.',
    related: ['Dreaming', 'Memory curation', 'CLAUDE.md'],
  },
  'Memory curation': {
    term: 'Memory curation',
    definition:
      'Keeping the memory layer clean across hundreds of sessions — deduping, verifying each lesson against its source, and holding the index under its bloat ceiling. The failure modes are a confident duplicate write and quiet abandonment.',
    related: ['Dreaming', 'Agent memory', 'Propose-only'],
  },
  'Propose-only': {
    term: 'Propose-only',
    definition:
      'A tool that can read and recommend but structurally cannot write. The safety ceiling, not just the default — the most a propose-only dreaming pass can do is surface a review file a human acts on.',
    related: ['Dreaming', 'Memory curation', 'Hallucination'],
  },
  Eval: {
    term: 'Eval',
    definition:
      "A test for your AI workflow. If you don't have evals, you don't have a workflow — you have a hope.",
  },
  'Function calling': {
    term: 'Function calling',
    definition:
      'A model output format that says "I want to call X with Y." Your code does the actual call.',
    related: ['Tool use'],
  },
  Hallucination: {
    term: 'Hallucination',
    definition:
      'When the model confidently invents something. Less common in 2026 than 2023, still possible. Verify destructive actions.',
  },
  'Headless mode': {
    term: 'Headless mode',
    definition:
      'Running Claude Code with no interactive UI via <code>claude --print</code> (<code>-p</code>). Prints to stdout, exits — pipeable, cron-able, drops straight into a GitHub Action.',
    related: ['Night shift'],
  },
  Hook: {
    term: 'Hook',
    definition:
      'A command, HTTP endpoint, or short LLM prompt Claude Code runs automatically at lifecycle points (PreToolUse, PostToolUse, Stop, SessionStart, …). Lives in <code>settings.json</code>, not the chat — the model can\'t skip it. Ten real configs with verdicts and failure receipts: <a href="/claude-code-hooks/">Claude Code hooks</a>.',
    related: ['PreToolUse', 'PostToolUse', 'Stop hook'],
  },
  Inference: {
    term: 'Inference',
    definition:
      'The act of running a model on an input to produce an output. Each chat turn is one inference.',
  },
  Instance: {
    term: 'Instance',
    definition:
      'A single context window with a system prompt, tools, and history. When the window closes, the instance dies.',
  },
  'Knowledge cutoff': {
    term: 'Knowledge cutoff',
    definition:
      "The date past which the model can't reliably answer without search or tools. Typically a few months before release — June 2026 on the current Claude 5.5 and Fable 5.2 lineup, April–June 2026 on the GPT-6 family.",
  },
  MCP: {
    term: 'MCP',
    definition:
      'Model Context Protocol. The open standard that lets any AI client talk to any tool. USB-C for AI.',
    related: ['Connector'],
  },
  Tokenization: {
    term: 'Tokenization',
    definition:
      'Turning a thing into a short sequence of discrete symbols a model can predict. The unglamorous step that decides whether a whole domain is reachable: sound becomes a few hundred codec symbols a second instead of 44,100 raw numbers, a protein is already 20 letters, a robot action becomes binned integers. Find the alphabet and the sentence-finishing machine works unmodified.',
    related: ['Token', 'Neural codec', 'Diffusion'],
  },
  'Neural codec': {
    term: 'Neural codec',
    definition:
      'The encoder/decoder pair that gives audio its alphabet — squash a chunk of sound into one of a fixed set of learned entries, and turn it back afterwards. MusicGen runs one at 50 frames a second with four codebooks of 2,048 entries. Note it emits a stack of codes per instant, not a single stream of words.',
    related: ['Tokenization', 'Token'],
  },
  Diffusion: {
    term: 'Diffusion',
    definition:
      'The other way to generate: start from noise and repeatedly denoise until the finished thing emerges, rather than predicting one piece after another. How images, video and weather forecasts are made. Its faster sibling, flow matching, is what moves a robot arm in the frontier policies.',
    related: ['Tokenization', 'Autoregressive'],
  },
  Autoregressive: {
    term: 'Autoregressive',
    definition:
      'Predict the next piece given all the pieces so far — plain autocomplete, and the objective behind text, MusicGen, and RT-2 robot actions. Not the only reading order: masked models like ESM3 generate by unmasking in any order instead.',
    related: ['Diffusion', 'Tokenization', 'Token'],
  },
  Multimodal: {
    term: 'Multimodal',
    definition: 'Models that handle more than text — images, audio, video, code.',
  },
  Plugin: {
    term: 'Plugin',
    definition:
      'A bundle of skills, MCP servers, commands, and hooks. Install once, get many capabilities.',
    related: ['Skill', 'Hook'],
  },
  Permissions: {
    term: 'Permissions',
    definition:
      'The rules that bound what an agent, tool, token, or user can read, write, or execute. Grant the narrowest scope the workflow needs, then make broader access an explicit decision.',
    related: ['Permission mode', 'Sandbox', 'Hook'],
  },
  'Prompt injection': {
    term: 'Prompt injection',
    definition:
      'When adversarial text in tool output tricks an agent into doing something unintended. The new XSS.',
  },
  Quantization: {
    term: 'Quantization',
    definition:
      "Compressing a model's weights to run on smaller hardware. Q4 quant of a 70B is shockingly close to full precision.",
  },
  RAG: {
    term: 'RAG',
    definition:
      'Retrieval-Augmented Generation. Pull relevant chunks from a vector DB, stuff into context, generate.',
  },
  Skill: {
    term: 'Skill',
    definition:
      'A folder with a SKILL.md the model auto-loads when its description matches your request. Procedural memory.',
    related: ['Plugin'],
  },
  Subagent: {
    term: 'Subagent',
    definition:
      'A child instance spawned from your main session: own context window, own tool allow-list (restrict it to bound blast radius), own system prompt, returns one summary.',
    related: ['Agent', 'Swarm'],
  },
  Swarm: {
    term: 'Swarm',
    definition:
      'Multiple subagents running in parallel. Fan-out / fan-in is the default pattern.',
    related: ['Subagent'],
  },
  'System prompt': {
    term: 'System prompt',
    definition:
      'The instruction that boots up an instance. Sets identity, constraints, defaults.',
  },
  Token: {
    term: 'Token',
    definition: 'About 0.75 of a word. Models count by tokens. So do bills.',
  },
  'Tool use': {
    term: 'Tool use',
    definition: "The model's ability to call functions/connectors during a turn.",
    related: ['Function calling'],
  },
  Vault: {
    term: 'Vault',
    definition:
      'Your second brain. A folder of markdown files an AI can read, link, and update. Obsidian is the typical home.',
  },
  Webhook: {
    term: 'Webhook',
    definition: 'An HTTP callback. Useful for event-triggered scheduled tasks.',
  },
  Sandbox: {
    term: 'Sandbox',
    definition:
      'An isolated environment (Docker, VM, devcontainer) where an agent can run with skip-permissions safely. Rebuild the container if anything goes wrong.',
  },
  Worktree: {
    term: 'Worktree',
    definition:
      "Git's built-in way to check out multiple branches of the same repo into separate folders. The single most useful Unix trick when running parallel CC sessions.",
  },
  PreToolUse: {
    term: 'PreToolUse',
    definition:
      'A <code>Hook</code> event that fires before any tool call. Validate, block, or audit-log; exit 2 blocks the call and the stderr goes back into the model\'s context. Exit 1 and other non-zero codes without valid JSON output are non-blocking errors: by default the call goes ahead.',
    related: ['Hook', 'PostToolUse', 'Permission mode'],
  },
  PostToolUse: {
    term: 'PostToolUse',
    definition:
      'A <code>Hook</code> event that fires after a tool call succeeds. The format-on-save / lint / test / notify slot.',
    related: ['Hook', 'PreToolUse'],
  },
  'Stop hook': {
    term: 'Stop hook',
    definition:
      'A <code>Hook</code> that fires when the agent\'s turn ends. The custom-logic autonomous-loop primitive — the next turn runs if your script exits 2, stops on 0. Exit 1 without valid JSON output is a non-blocking error, so it stops too. Determinism beats vibes.',
    related: ['Hook', '/goal', '/loop'],
  },
  '/goal': {
    term: '/goal',
    definition:
      '<code>/goal &lt;condition&gt;</code> runs turns until a small evaluator reading the transcript says the condition holds. Removes per-turn approval the way Auto mode removes per-tool. Always add an "or stop after N turns" clause.',
    related: ['Stop hook', '/loop', 'Auto mode', 'Evaluator', 'Eval'],
  },
  '/loop': {
    term: '/loop',
    definition:
      '<code>/loop [interval] [prompt]</code> — interval-driven, no evaluator. Run this prompt every N minutes (polling). The slash-command replacement for rigging cron.',
    related: ['/goal', 'Cron', 'Stop hook'],
  },
  Evaluator: {
    term: 'Evaluator',
    definition:
      'The small fast model (Haiku 5.5 on the Anthropic API by default; Haiku 4.5 on cloud providers) that judges a <code>/goal</code> condition from the transcript after each turn. It has no tools — if your output can\'t prove "done," it loops forever.',
    related: ['/goal', 'Eval'],
  },
  'Plan mode': {
    term: 'Plan mode',
    definition:
      'The agent describes what it WOULD do — every file, every line — without writing a byte. Approve the plan as one unit. The safety stop between Interactive and Auto that nobody uses.',
    related: ['Auto mode', 'Interactive mode'],
  },
  'Auto mode': {
    term: 'Auto mode',
    definition:
      'No prompts, no approvals — <code>--dangerously-skip-permissions</code> (nuclear), an <code>--allowed-tools</code> allow-list (what pros use), or <code>--auto</code> (a classifier). The flag isn\'t the problem; the environment is.',
    related: ['Plan mode', 'Interactive mode', 'Permission mode', 'Sandbox'],
  },
  'Interactive mode': {
    term: 'Interactive mode',
    definition:
      'The default. Every Edit/Write/Bash/WebFetch shows a preview and asks "approve?" Slow on purpose — the slowness is the safety margin.',
    related: ['Plan mode', 'Auto mode'],
  },
  'Permission mode': {
    term: 'Permission mode',
    definition:
      'The settings layer evaluated <code>deny → ask → allow</code> across managed/user/project files. Deny wins and is sticky upward. Tool names are case-sensitive.',
    related: ['Auto mode', 'Sandbox', 'Hook'],
  },
  '.mcp.json': {
    term: '.mcp.json',
    definition:
      'The repo-root file declaring <code>MCP</code> servers for Claude Code, committed so the whole team gets the same connector set. (Codex CLI configures MCP in <code>.codex/config.toml</code>, only reading <code>.mcp.json</code> inside a packaged plugin.)',
    related: ['MCP', 'Connector', 'MCP server'],
  },
  stdio: {
    term: 'stdio',
    definition:
      'An <code>MCP</code> transport where the server runs as a local subprocess piping JSON-RPC over stdin/stdout. Zero network exposure — the filesystem/local-DB default.',
    related: ['MCP', '.mcp.json'],
  },
  'MCP server': {
    term: 'MCP server',
    definition:
      'The tool side of <code>MCP</code> — the thing exposing Slack messages or Stripe charges. Same object a consumer UI labels a "connector," seen from the build side.',
    related: ['MCP', 'Connector', '.mcp.json'],
  },
  'Prompt caching': {
    term: 'Prompt caching',
    definition:
      'Not a feature you turn on — a contract about what changes between calls. A cache read costs ~1/10th of full input; one CLAUDE.md edit voids the prefix and the bill spikes downstream.',
    related: ['Cache breakpoint', 'CLAUDE.md', 'Token'],
  },
  'Cache breakpoint': {
    term: 'Cache breakpoint',
    definition:
      'The <code>cache_control</code> point in a prompt marking the cached prefix. Put volatile content (new CLAUDE.md sections) <em>behind</em> it or you pay the write premium for a discount you never collect.',
    related: ['Prompt caching', 'Token'],
  },
  'Batch API': {
    term: 'Batch API',
    definition:
      'Half-price async inference if you can wait (up to 24h). The cost lever for non-interactive bulk work.',
    related: ['Token', 'Inference'],
  },
  Fork: {
    term: 'Fork',
    definition:
      'Resuming an old session and submitting a new prompt grows a new branch — the original timeline survives on disk. You can\'t overwrite; every new prompt on an old session is a new branch.',
    related: ['Instance', 'Context window'],
  },
  'Persona agent': {
    term: 'Persona agent',
    definition:
      'An agent that writes/posts in one specific human\'s voice behind an approval gate. Default is always <em>wait</em>, never time-based auto-post, with the Four NEVERs (deals, hires, firings, condolences) off-limits.',
    related: ['Skill', 'Agent', 'Hook'],
  },
  LSP: {
    term: 'LSP',
    definition:
      'A Language Server Protocol server wired into CC for symbol-level navigation ("go to definition") instead of string <code>grep</code>. Not automatic — install the code-intelligence plugin + a language-server binary.',
    related: ['Subagent', 'Plugin'],
  },
  'Night shift': {
    term: 'Night shift',
    definition:
      'A monitoring agent (typically Codex) running 24/7 against Sentry, issues, and cron failures — opens a PR, posts a summary, goes back to watching. The day driver (Claude Code) reviews and merges.',
    related: ['Agent', 'Headless mode'],
  },
  'HTML-ization': {
    term: 'HTML-ization',
    definition:
      'Shipping every deliverable — report, pitch, audit, deck, model — as a live interactive HTML artifact on a deployed link instead of a dead PDF/slide attachment. It gets opened, clicked into, forwarded; it stays current because it\'s re-rendered, not re-attached. See <a href="/html-first/">HTML-ization</a>.',
    related: ['Persona agent', 'Swarm'],
  },
  'Sovereign stack': {
    term: 'Sovereign stack',
    definition:
      'A second LLM stack you run yourself — open-weights models (GLM-4.7, Kimi K2.5, Qwen 3.5, DeepSeek) on hardware you own, behind a runtime you control (Ollama / LM Studio / vLLM). Not a replacement for Claude / GPT / Gemini — insurance against the deprecation calendar, plus a 10–30× cheaper batch tier for evaluators, summarization, and RAG. See <a href="/sovereign-stack/">The Sovereign Stack</a>.',
    related: ['Mythos', 'Heretic model'],
  },
  'Heretic model': {
    term: 'Heretic model',
    definition:
      'An open-weights model whose refusal direction has been surgically removed via abliteration — orthogonalizing weight matrices against the linear refusal direction in the residual stream (Arditi et al., 2024). Not jailbreaking: the weights themselves no longer encode the refusal, persistent across all sessions. Trade-off: 1–6% benchmark regression, and the model is no longer aligned by its lab — alignment becomes your problem. See <a href="/sovereign-stack/#heretic">The heretic question</a>.',
    related: ['Sovereign stack'],
  },
  'Mythos': {
    term: 'Mythos',
    definition:
      'Vlad\'s private name for Claude Opus 3 — the model his team had learned to write against, retired by Anthropic on January 5, 2026. The Mythos lesson: any model you build a moat around is on someone else\'s calendar. Treat as a tail risk; eval-suite the alternative before the deprecation email arrives, not after. See <a href="/sovereign-stack/#mythos">The Mythos lesson</a>. Not the same thing as <a href="/glossary/#Mythos%205">Claude Mythos 5</a>, the model Anthropic shipped in June 2026 — three uses of one name, kept apart on purpose.',
    related: ['Sovereign stack', 'Mythos 5', 'Fable 5'],
  },
  'Fable 5': {
    term: 'Fable 5',
    definition:
      'Anthropic\'s June 2026 Mythos-class flagship (released June 9, 2026; model id <code>claude-fable-5</code>), since superseded by <a href="/glossary/#Fable%205.1">Fable 5.1</a> and <a href="/glossary/#Fable%205.2">Fable 5.2</a>. A Mythos-class model made safe for general use: safety classifiers gate offensive-cyber, bio/chem, and distillation requests — fallback to Opus 4.8 was built into the Claude apps and Managed Agents, opt-in on the API (blocked API requests error, unbilled). $10/$50 per Mtok, 1M context, 128K output. See <a href="/fable-5/">the model file</a>.',
    related: ['Fable 5.2', 'Fable 5.1', 'Mythos 5', 'Mythos-class'],
  },
  'Fable 5.1': {
    term: 'Fable 5.1',
    definition:
      'Anthropic\'s September 2026 Mythos-class update (released September 1, 2026; model id <code>claude-fable-5-1</code>), since superseded by <a href="/glossary/#Fable%205.2">Fable 5.2</a>. Kept Fable 5\'s $10/$50 per Mtok base rates while cutting prompt-cache reads to $0.25/Mtok (0.025× input), and expanded classifier fallback to Opus 5 and Sonnet 5. See <a href="/chapters/50-claude-fable-5-1/">Ch 50</a>.',
    related: ['Fable 5.2', 'Fable 5', 'Mythos-class'],
  },
  'Fable 5.2': {
    term: 'Fable 5.2',
    definition:
      'Anthropic\'s current capability ceiling (released November 9, 2026; model id <code>claude-fable-5-2</code>), launched alongside gated twin <code>claude-mythos-5-2</code>. Cuts Mythos-class pricing 20% to $8/$40 per Mtok (2× <a href="/glossary/#Opus%205.5">Opus 5.5</a>) with $0.20/Mtok cache reads (0.025× input — matching Opus 5.5\'s dollar cache-read rate). 1M context, 128K output, June 2026 cutoff, adaptive thinking always on (API default effort <code>high</code>, Claude Code default <code>medium</code>).',
    related: ['Fable 5.1', 'Opus 5.5', 'Mythos-class'],
  },
  'Opus 5': {
    term: 'Opus 5',
    definition:
      'Anthropic\'s July 2026 Opus-tier model (released July 24, 2026; model id <code>claude-opus-5</code>), since superseded by <a href="/glossary/#Opus%205.5">Opus 5.5</a>. $5/$25 per Mtok — unchanged from Opus 4.8, half of <a href="/glossary/#Fable%205">Fable 5</a> — with a 1M context window, 128K output, and a May 2026 training cutoff. At launch it was the default on Claude Max and strongest model on Claude Pro (Opus 5.5 is now the default across all Claude Code plans). Its headline feature was the five-position <a href="/glossary/#Effort%20dial">effort dial</a>. See <a href="/opus-5/">the model file</a> and <a href="/opus-5/use-cases/">the use cases</a>.',
    related: ['Opus 5.5', 'Effort dial', 'Fable 5', 'Sonnet 5'],
  },
  'Effort dial': {
    term: 'Effort dial',
    definition:
      'The five-position <code>effort</code> parameter on <a href="/glossary/#Opus%205">Opus 5</a> — <code>low</code>, <code>medium</code>, <code>high</code>, <code>xhigh</code>, <code>max</code> — that trades capability against token spend and latency. <strong>The API default is <code>high</code>; every vendor launch benchmark is reported at <code>max</code></strong>, so an app that never sets the parameter is running a different configuration from the one the launch table describes. Measured span: 6.9× cost from <code>low</code> to <code>max</code> for about ten index points. It is not monotonic — on agentic coding evals the score peaks at <code>medium</code> and declines above <code>high</code>, because the model starts making changes the task did not require. It also does not shorten output (prompt for length instead), and changing it mid-conversation invalidates the prompt cache. Not the same thing as <a href="/glossary/#%2Feffort">/effort</a>, the Claude Code slash command — that sets the dial from the CLI; this is the API parameter it maps onto. See <a href="/opus-5/#effort">the effort ladder</a>.',
    related: ['Opus 5', '/effort'],
  },
  'Sonnet 5': {
    term: 'Sonnet 5',
    definition:
      'Anthropic\'s volume tier, released June 30, 2026 (model id <code>claude-sonnet-5</code>). $2/$10 per Mtok — launched as an introductory price with a step to $3/$15 scheduled for September 1, 2026, but Anthropic cancelled the increase and made $2/$10 the standard price. 1M context, 128K output, January 2026 cutoff, adaptive thinking on by default. It is the right call for high-volume well-defined work and the wrong one for long-horizon agent loops, where <a href="/glossary/#Opus%205">Opus 5</a> beats it by a wide margin on the agentic boards. Uses the tokenizer introduced with Opus 4.7, which produces roughly 30% more tokens for the same text than Sonnet 4.6 and earlier — per-token price is flat, token count is not.',
    related: ['Opus 5', 'Fable 5'],
  },
  'Opus 5.5': {
    term: 'Opus 5.5',
    definition:
      'Anthropic\'s Opus-tier model, released September 22, 2026 (model id <code>claude-opus-5-5</code>), the first of the 5.5 family and the model Anthropic\'s docs tell most workloads to start with. $4/$20 per Mtok with cache reads at $0.20, 1M context, 128K output, June 2026 cutoff. Thinking is always on and <a href="/glossary/#Effort%20dial">effort</a> is the only dial: the API default is <code>medium</code>, and Claude Code ignores a user-level <code>effortLevel</code> for it until a level is saved for the model. A refusal arrives as HTTP 200 with <code>stop_reason: "refusal"</code>. Not a Covered Model; available with zero data retention. See <a href="/chapters/54-claude-opus-5-5/">the field guide</a>.',
    related: ['Opus 5', 'Sonnet 5.5', 'Effort dial'],
  },
  'Sonnet 5.5': {
    term: 'Sonnet 5.5',
    definition:
      'Anthropic\'s Sonnet-tier model, released September 28, 2026 (model id <code>claude-sonnet-5-5</code>), at Sonnet 5\'s price of $2/$10 per Mtok, half of <a href="/glossary/#Opus%205.5">Opus 5.5</a> per token; cache reads cost $0.10 per Mtok (0.05× input, half of Opus 5.5\'s $0.20). 1M context, 128K output, June 2026 cutoff. Default effort is <code>high</code> on the API and <code>medium</code> in Claude Code and the apps, and in Claude Code the <code>sonnet</code> alias resolves to it only on the Anthropic API. See <a href="/chapters/55-claude-sonnet-5-5/">the field guide</a>, which runs it against Opus 5.5 on the same review.',
    related: ['Sonnet 5', 'Opus 5.5', 'Haiku 5.5', 'Effort dial'],
  },
  'Haiku 5.5': {
    term: 'Haiku 5.5',
    definition:
      'Anthropic\'s triage and evaluator tier, released October 7, 2026 (model id <code>claude-haiku-5-5</code>). $0.10/$0.50 per Mtok for prompts up to 100K tokens ($0.50/$2.50 over 100K), cache reads at $0.01/Mtok, 1M context, 64K output, June 2026 cutoff. Default model for the <code>haiku</code> alias and <code>/goal</code> evaluator on the Anthropic API.',
    related: ['Sonnet 5.5', 'Opus 5.5', 'Evaluator'],
  },
  'Mythos 5': {
    term: 'Mythos 5',
    definition:
      'The raw twin of <a href="/glossary/#Fable%205">Fable 5</a> — same underlying model, safeguards lifted in some areas, restricted to Project Glasswing partners and vetted biology researchers. Reported scores sit within 1–3 points of Fable 5 except where the safeguards bite. Followed by Mythos 5.1 (September 2026) and Mythos 5.2 (November 9, 2026). Not Vlad\'s "Mythos" (that was Opus 3), and not Mythos Preview (the withheld March 2026 disclosure). See <a href="/fable-5/vs-mythos-5/">Fable 5 vs Mythos 5</a>.',
    related: ['Fable 5', 'Fable 5.2', 'Mythos'],
  },
  'Mythos-class': {
    term: 'Mythos-class',
    definition:
      'Anthropic\'s tier above Opus — currently <a href="/glossary/#Fable%205.2">Fable 5.2</a> (generally available at $8/$40 per Mtok) and Mythos 5.2 (gated, verification required), following Fable 5.1 / Mythos 5.1 and the June 2026 Fable 5 / Mythos 5 launch. Mythos-class traffic carries a limited 30-day retention requirement (misuse detection only, not training) and the classifier-plus-fallback safety architecture. See <a href="/fable-5/">Fable 5</a> and <a href="/chapters/50-claude-fable-5-1/">Ch 50</a>.',
    related: ['Fable 5.2', 'Fable 5.1', 'Fable 5', 'Mythos 5'],
  },
  'Abliteration': {
    term: 'Abliteration',
    definition:
      'A technique (coined by FailSpy in 2024, automated by the Heretic CLI in 2025) for permanently removing a model\'s refusal behavior by orthogonalizing every weight matrix that writes into the residual stream against the empirically-found refusal direction. Produces a "<a href="/glossary/#Heretic%20model">heretic model</a>" — same weights minus one specific behavior. See <a href="/sovereign-stack/#heretic">The heretic question</a>.',
    related: ['Heretic model', 'Sovereign stack'],
  },
  'Dynamic workflows': {
    term: 'Dynamic workflows',
    definition:
      'Opus 4.8\'s headline Claude Code feature: Claude writes a JavaScript script that plans a big task, fans out subagents (up to 16 at once, 1,000 per run), runs an adversarial verifier pass, and returns one answer — the orchestration runs in the background, outside your context. A research preview. See <a href="/dynamic-workflows/">Dynamic Workflows</a>.',
    related: ['ultracode', '/effort', 'Agent teams', 'Subagent'],
  },
  'Agent teams': {
    term: 'Agent teams',
    definition:
      'The other shape of Claude Code parallelism: a roster you define up front (one lead session plus named roles like Frontend Specialist, Backend Engineer) — for work that decomposes cleanly into domains. Contrast <a href="/dynamic-workflows/#teams-vs-workflows">dynamic workflows</a>, where Claude writes the decomposition itself.',
    related: ['Dynamic workflows', 'Subagent'],
  },
  '/effort': {
    term: '/effort',
    definition:
      'The Claude Code slash command that sets how hard the model thinks before it acts: low → medium (the Claude Code default on Fable 5.2, Opus 5.5, Sonnet 5.5, and Haiku 5.5) → high → xhigh → max, plus a separate <a href="/glossary/#ultracode">ultracode</a> toggle. Introduced on Opus 4.7/4.8; on <a href="/glossary/#Opus%205">Opus 5</a> and the 5.5/5.2 lineup it maps onto the API <a href="/glossary/#Effort%20dial">effort dial</a>. Most people leave it on the default and never feel the ceiling. See <a href="/dynamic-workflows/#the-on-ramp">Dynamic Workflows — turning it on</a>.',
    related: ['Effort dial', 'ultracode', 'Dynamic workflows'],
  },
  'ultracode': {
    term: 'ultracode',
    definition:
      'The Claude Code toggle inside <a href="/glossary/#%2Feffort">/effort</a> (or <code>"ultracode": true</code> in settings) that enables <a href="/glossary/#Dynamic%20workflows">dynamic workflows</a> alongside your chosen effort level. Originally the top notch of the Opus 4.8 effort slider (forcing <code>xhigh</code>), it is now an independent switch. See <a href="/dynamic-workflows/#the-loop">Dynamic Workflows</a>.',
    related: ['/effort', 'Dynamic workflows'],
  },
  'Self-Audit': {
    term: 'Self-Audit',
    definition:
      'The multi-agent code audit pointed at the agent\'s own configuration — skills, hooks, memory, permissions, schedulers — with an adversarial red-team re-verifying every finding before anything executes. Config rot is silent by construction; the audit is what makes it visible. Method and receipts: <a href="/self-audit/">The Self-Audit</a>.',
    related: ['Dynamic workflows', 'Agent teams'],
  },
  'CAD-as-code': {
    term: 'CAD-as-code',
    definition:
      'Designing a physical part as a program — parametric Python (build123d, CadQuery) or OpenSCAD — instead of sculpting it with a mouse. The source of truth is a parameter block plus boolean geometry; the STL your slicer eats and the STEP a machinist edits are build artifacts, regenerated in seconds when a number changes. What makes hardware legible to an agent loop: read the vendor drawing, emit the parts, render the evidence, commit. The worked example: <a href="/cad-as-code/">CAD-as-code</a>.',
    related: ['Agent', 'Claude Code'],
  },
  'Fleet paint': {
    term: 'Fleet paint',
    definition:
      'Automatically coloring each terminal window by the project its agent is working in — background, cursor, title emoji, and a matching statusline badge, all driven from one palette file by a watcher process. Passes the glance test: with 6–8 parallel sessions, you can tell which window is which project, and which one is waiting for you, from across the room. The setup: <a href="/terminal-setup/">Fleet paint</a>.',
    related: ['Claude Code', 'Design system'],
  },
  'Review fleet': {
    term: 'Review fleet',
    definition:
      'A set of read-only review agents — scope, simplicity, test quality, security, database, contracts — that run in parallel on a branch before a human sees it. Which ones wake is decided by path globs in a committed config, not by the model\'s mood. None of them gates the merge; CI does. What binds: every finding is fixed or dismissed with a written reason in the PR. The full setup: <a href="/agent-workflow/">Agent workflow</a>.',
    related: ['Definition of Ready', 'Claude Code'],
  },
  'Definition of Ready': {
    term: 'Definition of Ready',
    definition:
      'The bar an issue passes before an agent may pick it up: entry points name real paths plus an explicit must-not-touch list, every acceptance criterion is checkable by someone who did not write the code, and Open questions literally says "none". Fail any of it and the pickup command refuses — a vague issue produces a plausible PR that solves the wrong problem, which costs more than the refusal. See <a href="/agent-workflow/">Agent workflow</a>.',
    related: ['Review fleet', 'Claude Code'],
  },
  'System One model': {
    term: 'System One model',
    definition:
      'A model trained to make fast, typed decisions instead of generating text: you send state and questions with a defined answer space, it returns a calibrated probability per option, and your code decides. TypeSafe\u2019s Jev (September 2026) is the first public one. It cannot write, count, or compare dates; it can answer hundreds of narrow questions about one state in a single pass.',
    related: ['Noul', 'Calibration', 'Receipt'],
  },
  Noul: {
    term: 'Noul',
    definition:
      'Jev\u2019s yes/no primitive: the probability that a statement about the state is true, from 0 to 1. It carries no confidence field, so you threshold the probability itself, and a value near 0.5 means as likely yes as no, not medium. Its siblings are Choice (one option from a set) and Score (a position on an ordered rubric).',
    related: ['System One model', 'Calibration'],
  },
  Calibration: {
    term: 'Calibration',
    definition:
      'Whether a model\u2019s stated probabilities match reality in aggregate: among answers given at 0.9, about 90% should be right. Measured on a labelled sample as expected calibration error (ECE) and as accuracy per confidence band. It is per task, not per model, so a threshold tuned on one question never transfers to another.',
    related: ['Receipt', 'Eval'],
  },
  Receipt: {
    term: 'Receipt',
    definition:
      'The evidence a model decision must carry before it ships: a labelled sample from the real surface, accuracy with an interval, calibration per band, cost and latency measured by you, and the same rows scored by the cheapest alternative. No receipt, no rollout. A vendor benchmark is not one.',
    related: ['Calibration', 'Eval'],
  },
  'Text reconstruction': {
    term: 'Text reconstruction',
    definition:
      'A written-out stand-in for a screen: rows and labels as lines, bars drawn in block characters. It reads fine as a list and says nothing about weight, contrast, width or wrapping, so a design judged from one has not been seen.',
    related: ['Offscreen render', 'Contrast ratio', 'Review fleet'],
  },
  'Offscreen render': {
    term: 'Offscreen render',
    definition:
      'An app\u2019s real views drawn to an image file without appearing on screen, so an agent can open the PNG and judge what a person would see. Only as honest as the background it is drawn on.',
    related: ['Text reconstruction', 'Contrast ratio'],
  },
  'Fail closed': {
    term: 'Fail closed',
    definition:
      'A guard that refuses when it cannot tell whether an action is safe, instead of allowing it. Its opposite, failing open, drops the protection in exactly the case nobody is watching.',
    related: ['Hook', 'Permissions'],
  },
  'Speech-to-speech': {
    term: 'Speech-to-speech',
    definition:
      'A voice model that listens to audio and answers in audio directly, instead of chaining speech-to-text, a text model and text-to-speech. Faster and more natural on a call, and it streams silence as well as speech, which a phone bridge has to handle.',
    related: ['Multimodal', 'Inference', 'Agent'],
  },
  'SIP response code': {
    term: 'SIP response code',
    definition:
      'The three-digit answer the far end of a phone call sends back, like an HTTP status: 486 means busy, 603 means declined. When a call fails in seconds it is often the only record of whose decision it was, so log it before you retry.',
    related: ['Webhook'],
  },
  Mod: {
    term: 'Mod',
    definition:
      'A Claude Code plugin of function hooks that changes how Claude Code behaves or what it draws: a band above the prompt, a status line, a pane, a toast or its own slash command. Installed with /plugin, or loaded from a folder with --plugin-dir. Six real ones and a first mod to copy: <a href="/claude-code-mods/">Claude Code mods</a>.',
    related: ['Function hook', 'Plugin', 'Hook'],
  },
  'Function hook': {
    term: 'Function hook',
    definition:
      'A TypeScript or JavaScript function a mod registers on an event, shaped ($, e, next): it can let the event carry on, change it on the way, or answer it itself. Unlike a settings hook, it runs inside the session and can draw on screen.',
    related: ['Mod', 'Hook'],
  },
  'Data licensing': {
    term: 'Data licensing',
    definition:
      'Granting an AI developer scoped rights to train on or query private data while the owner keeps ownership of the asset, like leasing a building rather than selling it. Priced per unit (repository, company archive, hour, task, or agent trajectory) by scarcity, structure, and clean rights rather than per gigabyte. Market benchmarks live in <a href="/research-notes/#the-data-gold-rush-what-ai-labs-pay-for-private-data">Research Notes</a>.',
    related: ['Data provenance', 'Zero-egress local custody', 'Receipt'],
  },
  'Data provenance': {
    term: 'Data provenance',
    definition:
      'Verifiable evidence of where a dataset came from, who owns the rights, what consents exist, and what redaction or scrubbing ran before delivery. As synthetic generation drops toward zero cost, clean title and human-origin history become the scarce bottleneck.',
    related: ['Data licensing', 'Receipt', 'Eval'],
  },
  'Zero-egress local custody': {
    term: 'Zero-egress local custody',
    definition:
      'Running inspection, valuation, or redaction locally on the owner\u2019s own machine (for example through a local <code>stdio</code> MCP server) so only bounded counts and fixed labels leave the environment, never raw source code, operational archives, or credentials.',
    related: ['MCP', 'stdio', 'Fail closed', 'Data licensing'],
  },
};

export const glossaryTerms = Object.keys(glossary);
