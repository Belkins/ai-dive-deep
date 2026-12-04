import { useMemo, useState } from 'react';
import { COPY_FAILURE_MESSAGE } from '@/lib/copy-feedback';
import { CopyLiveRegion, useCopy } from '@/widgets/useCopy';

export interface AtlasConfigState {
  agentName: string;
  timezone: string;
  workTime: string;
  personalTime: string;
  projectTags: string;
  routineWatch: string;
  trafficLightBriefs: boolean;
  failClosedCustomRules: boolean;
  localCodexBridge: boolean;
  slackDraftOnly: boolean;
  antiSlopVoice: boolean;
  voiceStandupLoop: boolean;
  geoAndCheckoutLink: boolean;
}

export const TIMEZONE_OPTIONS = [
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Berlin',
  'Europe/Kyiv',
  'UTC',
] as const;

export const DEFAULT_ATLAS_CONFIG: AtlasConfigState = {
  agentName: 'Atlas',
  timezone: 'America/New_York',
  workTime: '09:00',
  personalTime: '18:00',
  projectTags: '#launch, #ops, #home, #travel',
  routineWatch: 'Ping me when NASDAQ: ANT dips past my alert band or tracked gear drops >15%',
  trafficLightBriefs: true,
  failClosedCustomRules: true,
  localCodexBridge: true,
  slackDraftOnly: true,
  antiSlopVoice: true,
  voiceStandupLoop: true,
  geoAndCheckoutLink: true,
};

export const ATLAS_PRESETS: Array<{ id: string; label: string; config: AtlasConfigState }> = [
  {
    id: 'founder',
    label: 'Founder / CEO (Atlas)',
    config: DEFAULT_ATLAS_CONFIG,
  },
  {
    id: 'engineer',
    label: 'Staff Engineer (Codex)',
    config: {
      agentName: 'Forge',
      timezone: 'America/Los_Angeles',
      workTime: '08:30',
      personalTime: '18:30',
      projectTags: '#infra, #prs, #incidents, #personal',
      routineWatch: 'Watch release feeds for Go 1.26, Node 26, and PQC TLS advisories',
      trafficLightBriefs: true,
      failClosedCustomRules: true,
      localCodexBridge: true,
      slackDraftOnly: true,
      antiSlopVoice: true,
      voiceStandupLoop: false,
      geoAndCheckoutLink: false,
    },
  },
  {
    id: 'personal',
    label: 'Plus ($20/mo) Starter',
    config: {
      agentName: 'Nova',
      timezone: 'Europe/London',
      workTime: '09:00',
      personalTime: '18:00',
      projectTags: '#work, #study, #home, #travel',
      routineWatch: 'Track flight price drops and weekly calendar conflicts',
      trafficLightBriefs: true,
      failClosedCustomRules: true,
      localCodexBridge: false,
      slackDraftOnly: false,
      antiSlopVoice: true,
      voiceStandupLoop: true,
      geoAndCheckoutLink: true,
    },
  },
];

export interface AtlasPackOutput {
  setupPrompt: string;
  customRules: string;
  checklist: string;
  fullPack: string;
  activeCount: number;
}

function cleanName(raw: string): string {
  const trimmed = raw.trim().replace(/[^a-zA-Z0-9 _-]/g, '');
  return trimmed || 'Atlas';
}

export function buildAtlasPack(cfg: AtlasConfigState): AtlasPackOutput {
  const name = cleanName(cfg.agentName);
  const tz = cfg.timezone.trim() || 'UTC';
  const workTime = cfg.workTime.trim() || '09:00';
  const personalTime = cfg.personalTime.trim() || '18:00';
  const tags = cfg.projectTags.trim() || '#work, #home';
  const watch = cfg.routineWatch.trim();

  const toggleFlags = [
    cfg.trafficLightBriefs,
    cfg.failClosedCustomRules,
    cfg.localCodexBridge,
    cfg.slackDraftOnly,
    cfg.antiSlopVoice,
    cfg.voiceStandupLoop,
    cfg.geoAndCheckoutLink,
  ];
  const activeCount = toggleFlags.filter(Boolean).length;

  const setupLines: string[] = [
    `Your name is ${name}. Operate as my persistent personal chief of staff across work and personal life.`,
    '',
  ];

  if (cfg.trafficLightBriefs) {
    setupLines.push(
      '1. DAILY TRAFFIC-LIGHT BRIEFINGS & LIVING TO-DO MEMORY:',
      `   - Work briefing: weekdays at ${workTime} (${tz}) covering work Gmail, Calendar, watched Slack channels, active coding runs, and work-tagged To-Do notes.`,
      `   - Personal briefing: daily at ${personalTime} (${tz}) covering personal Gmail, personal Calendar, errands, travel/orders, and personal To-Do notes.`,
      '   - Format BOTH briefings as one numbered list grouped strictly by traffic light:',
      '     🔴 Red: urgent blockers, today\'s hard deadlines, or decisions needing me now',
      '     🟡 Yellow: important priorities, ready drafts, and high-leverage follow-ups',
      '     🟢 Green: in-progress background tasks or items waiting on someone else',
      `   - Living To-Do inbox: whenever I drop a raw note tagged with ${tags}, file it under that project and merge it automatically into the next relevant briefing until I close it.`,
      ''
    );
  }

  if (cfg.antiSlopVoice) {
    setupLines.push(
      '2. WRITING STYLE (ANTI-SLOP MIRROR):',
      '   - Study my recent sent emails and Slack messages and mirror my cadence, length, and directness.',
      '   - Ban corporate filler ("hope this finds you well", "delighted to circle back", "synergies"). Keep drafts crisp and human.',
      ''
    );
  }

  if (cfg.slackDraftOnly) {
    setupLines.push(
      '3. SLACK DRAFT-ONLY HANDOFF:',
      '   - Never send external or team Slack messages autonomously. Prepare a clean draft in Slack or chat so I can review and press send myself.',
      ''
    );
  }

  if (cfg.localCodexBridge) {
    setupLines.push(
      '4. CLOUD LINUX + LOCAL CODEX ORCHESTRATION:',
      '   - Use your cloud Linux workspace for research, parsing, and lightweight utilities.',
      '   - For multi-file engineering work or sites that block cloud browsers, orchestrate scoped Codex sessions on my connected local machine, collect status, and summarize results into my next briefing.',
      ''
    );
  }

  if (cfg.voiceStandupLoop) {
    setupLines.push(
      '5. VOICE STANDUP PROTOCOL (30-MIN SYNC):',
      '   - During voice calls, never guess or fabricate facts. Pause to search the exact Gmail/Slack/To-Do source I name, confirm back the action items, and let the text engine convert our transcript into structured tasks and drafts.',
      ''
    );
  }

  if (cfg.geoAndCheckoutLink) {
    setupLines.push(
      '6. LOCATION, BOOKING & CHECKOUT-LINK FALLBACK:',
      '   - Verify my current location when booking rides, pickup food (Uber / Uber Eats), or local travel.',
      '   - For purchases outside US card-in-wallet support, prepare the cart and drop the direct checkout link in chat (or ask me for cloud-browser Take Over) instead of stalling.',
      ''
    );
  }

  if (watch) {
    setupLines.push(
      '7. READ-ONLY BACKGROUND MONITOR:',
      `   - Schedule a low-noise read-only proactive check: ${watch}. Alert me only when the threshold triggers.`,
      ''
    );
  }

  const ruleLines: string[] = [
    `Save these standing Custom Rules for ${name} (Auto-review):`,
    '',
    'PRE-APPROVED WITHOUT ASKING:',
    '- Read-only checks across my connected Gmail accounts, Calendar, GitHub, and watched Slack channels.',
    '- Researching options, comparing prices, filing tagged To-Do notes, and refreshing my daily traffic-light briefings.',
    '- Preparing email and Slack DRAFTS (never sending) and retrying transient read-only lookups or Codex status checks.',
  ];

  if (cfg.failClosedCustomRules) {
    ruleLines.push(
      '',
      'ALWAYS REQUIRE MY APPROVAL OR CLOUD-BROWSER TAKE OVER (FAIL-CLOSED):',
      '- Sending any external email, Slack post, calendar invite to external guests, or third-party message.',
      '- Any payment, checkout, subscription change, or irreversible delete/deploy.',
      '- Any credential login, 2FA prompt, account security change, or human-verification gate: pause cleanly and hand me cloud-browser Take Over instead of guessing.'
    );
  } else {
    ruleLines.push(
      '',
      'CONFIRM BEFORE IRREVERSIBLE ACTIONS:',
      '- Always ask before external sends, payments, credential logins, or destructive repo/account changes.'
    );
  }

  const checklistLines: string[] = [
    `Week-1 Setup Checklist for ${name}:`,
    '[ ] 1. Open chatgpt.com/dots on desktop web, desktop app, or iOS/Android (mobile web unsupported).',
    `[ ] 2. Rename your handle to ${name} and generate a custom avatar so delegation feels persistent.`,
    '[ ] 3. Connect ALL Gmail accounts (multi-account supported in plugin settings), Calendar, and GitHub.',
  ];
  if (cfg.slackDraftOnly) {
    checklistLines.push(
      '[ ] 4. Wire Slack in user-plugin mode for draft handoffs (and optionally dedicated bot mode with workspace admin approval for key channels).'
    );
  }
  if (cfg.localCodexBridge) {
    checklistLines.push(
      '[ ] 5. Enable local computer access explicitly inside your dot profile on your always-on machine (note: Codex/Work Sync alone does not grant local dot access).'
    );
  }
  checklistLines.push(
    '[ ] 6. Paste the Day-1 Setup Prompt and Custom Rules Block, then run a 5-minute test briefing.',
    '[ ] 7. Remember OpenAI gotchas: disconnecting an app does not wipe saved memory, 1Password integration is personal-vault only, and deleting a dot does not halt already-spawned Codex/Work jobs.'
  );

  const setupPrompt = setupLines.join('\n').trim();
  const customRules = ruleLines.join('\n').trim();
  const checklist = checklistLines.join('\n').trim();
  const fullPack = [
    `=== ${name.toUpperCase()} — DAY-1 SETUP PROMPT ===`,
    setupPrompt,
    '',
    `=== ${name.toUpperCase()} — AUTO-REVIEW CUSTOM RULES ===`,
    customRules,
    '',
    `=== ${name.toUpperCase()} — WEEK-1 CHECKLIST ===`,
    checklist,
  ].join('\n');

  return { setupPrompt, customRules, checklist, fullPack, activeCount };
}

type OutputTab = 'setup' | 'rules' | 'checklist';

export default function AtlasConfigBuilder() {
  const [cfg, setCfg] = useState<AtlasConfigState>(DEFAULT_ATLAS_CONFIG);
  const [activeTab, setActiveTab] = useState<OutputTab>('setup');
  const copyTab = useCopy();
  const copyFull = useCopy();

  const pack = useMemo(() => buildAtlasPack(cfg), [cfg]);

  const activeText =
    activeTab === 'setup'
      ? pack.setupPrompt
      : activeTab === 'rules'
        ? pack.customRules
        : pack.checklist;

  function toggle<K extends keyof AtlasConfigState>(key: K) {
    setCfg((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <section
      aria-label="OpenAI Dots Atlas Config Builder"
      style={{
        margin: '2rem 0',
        padding: '1.25rem',
        borderRadius: '14px',
        border: '1px solid var(--line)',
        background: 'var(--surface)',
        color: 'var(--ink)',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '0.75rem',
          marginBottom: '1rem',
          paddingBottom: '0.85rem',
          borderBottom: '1px solid var(--line)',
        }}
      >
        <div>
          <div
            style={{
              fontSize: '0.72rem',
              fontFamily: 'var(--font-mono, ui-monospace, monospace)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--accent)',
              fontWeight: 700,
            }}
          >
            Interactive Builder · Chapter 63
          </div>
          <h3 style={{ margin: '0.25rem 0 0.25rem', fontSize: '1.15rem', lineHeight: 1.3 }}>
            OpenAI Dots (&ldquo;Atlas&rdquo;) Setup &amp; Custom Rules Generator
          </h3>
          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
            Configure your handle, briefing schedule, and fail-closed Auto-review rules, then paste
            straight into <code>chatgpt.com/dots</code>. Zero network calls; runs 100% in your
            browser.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
          {ATLAS_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setCfg(preset.config)}
              style={{
                padding: '0.35rem 0.65rem',
                fontSize: '0.75rem',
                fontFamily: 'var(--font-mono, ui-monospace, monospace)',
                borderRadius: '8px',
                border: '1px solid var(--line)',
                background: 'var(--surface-2)',
                color: 'var(--ink)',
                cursor: 'pointer',
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inputs Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: '0.75rem',
          marginBottom: '1rem',
        }}
      >
        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.78rem' }}>
          <span style={{ color: 'var(--ink-muted)', fontWeight: 600 }}>Agent Name</span>
          <input
            type="text"
            value={cfg.agentName}
            onChange={(e) => setCfg((p) => ({ ...p, agentName: e.target.value }))}
            maxLength={24}
            style={{
              padding: '0.45rem 0.6rem',
              borderRadius: '8px',
              border: '1px solid var(--line)',
              background: 'var(--surface-2)',
              color: 'var(--ink)',
              fontSize: '0.85rem',
            }}
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.78rem' }}>
          <span style={{ color: 'var(--ink-muted)', fontWeight: 600 }}>Timezone</span>
          <select
            value={cfg.timezone}
            onChange={(e) => setCfg((p) => ({ ...p, timezone: e.target.value }))}
            style={{
              padding: '0.45rem 0.6rem',
              borderRadius: '8px',
              border: '1px solid var(--line)',
              background: 'var(--surface-2)',
              color: 'var(--ink)',
              fontSize: '0.85rem',
            }}
          >
            {TIMEZONE_OPTIONS.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.78rem' }}>
          <span style={{ color: 'var(--ink-muted)', fontWeight: 600 }}>Work Brief (Weekdays)</span>
          <input
            type="time"
            value={cfg.workTime}
            onChange={(e) => setCfg((p) => ({ ...p, workTime: e.target.value }))}
            style={{
              padding: '0.45rem 0.6rem',
              borderRadius: '8px',
              border: '1px solid var(--line)',
              background: 'var(--surface-2)',
              color: 'var(--ink)',
              fontSize: '0.85rem',
            }}
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.78rem' }}>
          <span style={{ color: 'var(--ink-muted)', fontWeight: 600 }}>Personal Brief (Daily)</span>
          <input
            type="time"
            value={cfg.personalTime}
            onChange={(e) => setCfg((p) => ({ ...p, personalTime: e.target.value }))}
            style={{
              padding: '0.45rem 0.6rem',
              borderRadius: '8px',
              border: '1px solid var(--line)',
              background: 'var(--surface-2)',
              color: 'var(--ink)',
              fontSize: '0.85rem',
            }}
          />
        </label>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '0.75rem',
          marginBottom: '1rem',
        }}
      >
        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.78rem' }}>
          <span style={{ color: 'var(--ink-muted)', fontWeight: 600 }}>Living To-Do Project Tags</span>
          <input
            type="text"
            value={cfg.projectTags}
            onChange={(e) => setCfg((p) => ({ ...p, projectTags: e.target.value }))}
            style={{
              padding: '0.45rem 0.6rem',
              borderRadius: '8px',
              border: '1px solid var(--line)',
              background: 'var(--surface-2)',
              color: 'var(--ink)',
              fontSize: '0.84rem',
            }}
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.78rem' }}>
          <span style={{ color: 'var(--ink-muted)', fontWeight: 600 }}>Background Read-Only Monitor</span>
          <input
            type="text"
            value={cfg.routineWatch}
            onChange={(e) => setCfg((p) => ({ ...p, routineWatch: e.target.value }))}
            placeholder="Optional price, Slack keyword, or stock watch"
            style={{
              padding: '0.45rem 0.6rem',
              borderRadius: '8px',
              border: '1px solid var(--line)',
              background: 'var(--surface-2)',
              color: 'var(--ink)',
              fontSize: '0.84rem',
            }}
          />
        </label>
      </div>

      {/* Practice Toggles */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
          gap: '0.5rem',
          marginBottom: '1rem',
        }}
      >
        {(
          [
            ['trafficLightBriefs', 'Traffic-light briefings + living To-Do'],
            ['failClosedCustomRules', 'Fail-closed Auto-review Custom Rules'],
            ['localCodexBridge', 'Always-on local Codex host bridge'],
            ['slackDraftOnly', 'Slack draft-only handoff (no auto-send)'],
            ['antiSlopVoice', 'Anti-slop voice mirror from sent mail'],
            ['voiceStandupLoop', '30-min Voice standup search guard'],
            ['geoAndCheckoutLink', 'Geo + Uber + non-US checkout link'],
          ] as Array<[keyof AtlasConfigState, string]>
        ).map(([key, label]) => {
          const checked = Boolean(cfg[key]);
          return (
            <label
              key={key}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.5rem 0.65rem',
                borderRadius: '8px',
                border: '1px solid var(--line)',
                background: 'var(--surface-2)',
                fontSize: '0.8rem',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggle(key)}
                style={{ accentColor: 'var(--accent)' }}
              />
              <span>{label}</span>
            </label>
          );
        })}
      </div>

      {/* Output Tabs & Actions */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.6rem',
          marginBottom: '0.65rem',
        }}
      >
        <div role="tablist" aria-label="Generated Atlas config views" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
          {(
            [
              ['setup', 'Day-1 Setup Prompt'],
              ['rules', 'Custom Rules Block'],
              ['checklist', 'Week-1 Checklist'],
            ] as Array<[OutputTab, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              onClick={() => setActiveTab(id)}
              style={{
                padding: '0.4rem 0.7rem',
                fontSize: '0.78rem',
                fontFamily: 'var(--font-mono, ui-monospace, monospace)',
                borderRadius: '8px',
                border: '1px solid var(--line)',
                background: activeTab === id ? 'var(--accent)' : 'var(--surface-2)',
                color: activeTab === id ? 'var(--surface)' : 'var(--ink)',
                fontWeight: activeTab === id ? 700 : 500,
                cursor: 'pointer',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
          <span
            style={{
              fontSize: '0.74rem',
              fontFamily: 'var(--font-mono, ui-monospace, monospace)',
              color: 'var(--ink-muted)',
            }}
          >
            {pack.activeCount}/7 practices active
          </span>
          <button
            type="button"
            onClick={() => void copyTab.copy(activeText)}
            style={{
              padding: '0.42rem 0.75rem',
              fontSize: '0.78rem',
              fontFamily: 'var(--font-mono, ui-monospace, monospace)',
              borderRadius: '8px',
              border: '1px solid var(--line)',
              background: 'var(--surface-2)',
              color: 'var(--ink)',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {copyTab.status === 'copied'
              ? 'Copied tab'
              : copyTab.status === 'failed'
                ? COPY_FAILURE_MESSAGE
                : 'Copy Active Tab'}
          </button>
          <button
            type="button"
            onClick={() => void copyFull.copy(pack.fullPack)}
            style={{
              padding: '0.42rem 0.75rem',
              fontSize: '0.78rem',
              fontFamily: 'var(--font-mono, ui-monospace, monospace)',
              borderRadius: '8px',
              border: '1px solid var(--line)',
              background: 'var(--accent)',
              color: 'var(--surface)',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {copyFull.status === 'copied'
              ? 'Copied full pack'
              : copyFull.status === 'failed'
                ? COPY_FAILURE_MESSAGE
                : 'Copy Full Pack'}
          </button>
        </div>
      </div>

      <pre
        style={{
          margin: 0,
          padding: '0.9rem 1rem',
          borderRadius: '10px',
          border: '1px solid var(--line)',
          background: 'var(--surface-2)',
          color: 'var(--ink)',
          fontSize: '0.8rem',
          lineHeight: 1.55,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          overflowX: 'auto',
          maxHeight: '340px',
        }}
      >
        {activeText}
      </pre>

      <CopyLiveRegion message={copyFull.message || copyTab.message} />
    </section>
  );
}
