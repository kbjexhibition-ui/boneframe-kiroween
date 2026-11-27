import type { DomainPlugin } from '../../src/core/types';

/**
 * 파생 앱 ①: Contract Sentinel (스타트업 법무 계약서 독소조항 자동 감지기)
 * - BoneFrame Core를 1줄도 수정하지 않고 플러그인 선언만으로 독립 앱 구성
 */
export const contractSentinelPlugin: DomainPlugin = {
  id: 'contract-sentinel',
  name: 'Contract Sentinel',
  subtitle: 'Startup Legal Clause & Liability Analyzer',
  accentHex: '#4F46E5',
  badgeText: 'App #1 · LegalTech',
  inputLabel: 'Contract / MSA Draft (Editable)',
  outputLabel: 'Clause Risk Radar & Redlines',
  actionButtonLabel: 'Run Legal Risk Scan',
  rules: [
    {
      id: 'uncapped-liability',
      label: 'Uncapped Liability / Indemnification',
      severity: 'critical',
      pattern: /uncapped|unlimited liability|without limitation/i,
      remediation: 'Cap aggregate liability at 12 months of fees paid under the agreement.',
      weight: 30,
    },
    {
      id: 'auto-renewal',
      label: 'Silent Auto-Renewal Trap',
      severity: 'warning',
      pattern: /automatically renew|auto-renew/i,
      remediation: 'Require 30-day affirmative written notice before any renewal term.',
      weight: 18,
    },
    {
      id: 'short-cure',
      label: 'Aggressive Termination / Cure Window',
      severity: 'warning',
      pattern: /\b(5|7|10|15)\s*(calendar\s*)?days/i,
      remediation: 'Extend cure period to at least 30 business days with written notice.',
      weight: 16,
    },
    {
      id: 'broad-ip',
      label: 'Broad Background IP Assignment',
      severity: 'critical',
      pattern: /all intellectual property|assigns all rights|work made for hire/i,
      remediation: 'Explicitly carve out pre-existing Background IP and general-purpose tooling.',
      weight: 26,
    },
    {
      id: 'non-compete',
      label: 'Restrictive Exclusivity / Non-Compete',
      severity: 'info',
      pattern: /exclusive|non-compete|sole provider/i,
      remediation: 'Narrow exclusivity scope to a single named vertical and time-box to 12 months.',
      weight: 10,
    },
  ],
  samples: [
    {
      id: 'msa-saas',
      title: 'Enterprise SaaS MSA v2.4',
      tag: 'Vendor MSA',
      content: `MASTER SUBSCRIPTION AGREEMENT — ACME CLOUD CORP

1. Term & Renewal
This Agreement shall automatically renew for successive 24-month terms unless terminated in writing.

2. Liability & Indemnification
Vendor accepts unlimited liability and uncapped indemnification for any third-party claim arising from platform downtime.

3. Intellectual Property
Contractor assigns all rights and all intellectual property conceived during or adjacent to the engagement as work made for hire.

4. Termination
Client may terminate immediately upon 10 calendar days notice without refund.`,
    },
    {
      id: 'advisor-nda',
      title: 'Strategic Advisor Agreement',
      tag: 'Advisor NDA',
      content: `ADVISOR CONFIDENTIALITY & EXCLUSIVITY AGREEMENT

1. Exclusivity
Advisor agrees to a strict non-compete obligation as a sole provider within the AI developer tooling sector for 36 months.

2. Cure Period
Any alleged breach must be cured within 7 days of email notification.`,
    },
  ],
  synthesizeSummary: (docTitle, _text, findings) => {
    const crit = findings.filter((f) => f.severity === 'critical').length;
    const warn = findings.filter((f) => f.severity === 'warning').length;
    return [
      `Scanned "${docTitle}" against 5 startup-critical legal risk rules.`,
      crit > 0
        ? `${crit} CRITICAL deal-breaker clause(s) found — do NOT sign before redlining liability/IP caps.`
        : `Zero critical deal-breakers detected in this draft.`,
      warn > 0
        ? `${warn} operational warning(s) detected around renewal or notice windows.`
        : `Operational renewal and termination timelines look balanced.`,
    ];
  },
};

