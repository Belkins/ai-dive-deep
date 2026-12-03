// Canonical dated model, pricing, and compliance cliffs tracked by the Playbook.
// Consumed by src/pages/deprecations.json.ts and kept in lockstep with
// scripts/numbers-ledger.json `upcoming_cliffs`.

export type DeprecationCliff = {
  id: string;
  effectiveDate: string; // ISO yyyy-mm-dd
  category: 'model-deprecation' | 'pricing-change' | 'compliance-mandate' | 'billing-change';
  title: string;
  summary: string;
  replacementOrAction: string;
  affectedPages: string[];
};

export const DEPRECATIONS_UPDATED = '2026-12-03';

export const UPCOMING_CLIFFS: DeprecationCliff[] = [
  {
    id: 'gemini-4-argon-deprecation',
    effectiveDate: '2026-12-15',
    category: 'model-deprecation',
    title: 'Gemini 4 Argon API and app deprecation',
    summary: 'Google retires gemini-4-argon on December 15, 2026, routing traffic to Gemini 4 Carbon and Gemini 4 Neon.',
    replacementOrAction: 'Migrate pinned gemini-4-argon callers to gemini-4-neon (cost/speed workhorse) or gemini-4-carbon (max capability) before December 15, 2026.',
    affectedPages: ['/chapters/59-gemini-4-neon/', '/chapters/61-sticker-price-lies/', '/tier-list/'],
  },
  {
    id: 'gemini-3-8-flash-2x-hike',
    effectiveDate: '2027-01-01',
    category: 'pricing-change',
    title: 'Gemini 3.8 Flash 2x API pricing hike',
    summary: 'Legacy Gemini 3.8 Flash API pricing doubles on January 1, 2027, pushing high-volume batch workloads onto Gemini 4 Hydrogen or Neon.',
    replacementOrAction: 'Benchmark high-volume Flash pipelines on Gemini 4 Hydrogen ($0.75/$4.50) or Gemini 4 Neon before January 1, 2027.',
    affectedPages: ['/chapters/61-sticker-price-lies/', '/tier-list/'],
  },
  {
    id: 'cnsa-2-0-new-acquisitions',
    effectiveDate: '2027-01-01',
    category: 'compliance-mandate',
    title: 'NSA CNSA 2.0 software and firmware acquisition milestone',
    summary: 'CNSA 2.0 requirements take effect for new National Security System software/firmware acquisitions on January 1, 2027, cascading into enterprise vendor questionnaires.',
    replacementOrAction: 'Enable RFC 10024 X25519MLKEM768 on TLS 1.3 edges, upgrade OpenSSH to 10.6+, add WireGuard 256-bit PSKs, and publish a 1-page CBOM.',
    affectedPages: ['/chapters/62-post-ai-cryptography/', '/research-notes/'],
  },
  {
    id: 'openai-dots-enterprise-billing',
    effectiveDate: '2027-01-14',
    category: 'billing-change',
    title: 'OpenAI Dots Enterprise billing activation',
    summary: 'OpenAI Dots transitions Enterprise workspaces from launch preview into metered/seat billing on January 14, 2027.',
    replacementOrAction: 'Audit scheduled Dots jobs, proactive monitors, and workspace seat assignments prior to January 14, 2027.',
    affectedPages: ['/chapters/63-openai-dots-atlas/'],
  },
];
