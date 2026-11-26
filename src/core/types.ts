// BoneFrame Core Skeleton Types (Zero domain coupling)

export type FindingSeverity = 'critical' | 'warning' | 'info';

export interface DomainRule {
  id: string;
  label: string;
  severity: FindingSeverity;
  pattern: RegExp;
  remediation: string;
  weight: number;
}

export interface DomainSampleDoc {
  id: string;
  title: string;
  tag: string;
  content: string;
}

export interface PipelineFinding {
  ruleId: string;
  label: string;
  severity: FindingSeverity;
  matchedText: string;
  lineNumber: number;
  remediation: string;
}

export interface PipelineReport {
  pluginId: string;
  docTitle: string;
  score: number; // 0 (high risk) ~ 100 (healthy)
  grade: 'A' | 'B' | 'C' | 'D';
  findings: PipelineFinding[];
  summaryBullets: string[];
  markdownExport: string;
  executedAt: string;
}

export interface DomainPlugin {
  id: string;
  name: string;
  subtitle: string;
  accentHex: string;
  badgeText: string;
  inputLabel: string;
  outputLabel: string;
  actionButtonLabel: string;
  rules: DomainRule[];
  samples: DomainSampleDoc[];
  synthesizeSummary: (docTitle: string, text: string, findings: PipelineFinding[]) => string[];
}
