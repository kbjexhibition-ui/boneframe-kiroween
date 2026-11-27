import type { DomainPlugin } from '../../src/core/types';

/**
 * 파생 앱 ②: Incident Postmortem (DevOps / SRE 장애 로그 분석 & RCA 타임라인 생성기)
 * - 법무 앱과 100% 동일한 BoneFrame Core 위에서 완전히 다른 SRE 도메인으로 동작
 */
export const incidentPostmortemPlugin: DomainPlugin = {
  id: 'incident-postmortem',
  name: 'Incident Postmortem',
  subtitle: 'SRE Outage Log Parser & RCA Timeline Builder',
  accentHex: '#059669',
  badgeText: 'App #2 · DevOps / SRE',
  inputLabel: 'Raw Production Logs / Alert Stream (Editable)',
  outputLabel: 'Root-Cause Signals & SRE Runbook Actions',
  actionButtonLabel: 'Analyze Outage & Build RCA',
  rules: [
    {
      id: 'oom-killed',
      label: 'Container OOMKilled (Memory Exhaustion)',
      severity: 'critical',
      pattern: /OOMKilled|OutOfMemoryError|exit code 137/i,
      remediation: 'Raise memory limit, profile heap allocation spike, and add memory pressure HPA.',
      weight: 30,
    },
    {
      id: 'db-pool',
      label: 'Database Connection Pool Exhaustion',
      severity: 'critical',
      pattern: /connection pool exhausted|too many clients|FATAL:\s+remaining connection/i,
      remediation: 'Enable PgBouncer transaction pooling and enforce strict query timeouts (5s).',
      weight: 28,
    },
    {
      id: 'http-5xx',
      label: 'Elevated 5xx Gateway / Upstream Failure',
      severity: 'warning',
      pattern: /\b50[0234]\b|Bad Gateway|Service Unavailable/i,
      remediation: 'Trigger automated canary rollback and verify upstream circuit breaker thresholds.',
      weight: 18,
    },
    {
      id: 'timeout',
      label: 'Upstream RPC / Context Deadline Exceeded',
      severity: 'warning',
      pattern: /DeadlineExceeded|ETIMEDOUT|socket hang up/i,
      remediation: 'Add exponential backoff with jitter and decouple slow writes into an async queue.',
      weight: 15,
    },
    {
      id: 'deploy-marker',
      label: 'Correlated Deployment / Config Rollout',
      severity: 'info',
      pattern: /deploy|rollout|helm upgrade|v\d+\.\d+\.\d+/i,
      remediation: 'Pinpoint exact commit diff in deployment window and verify feature flag state.',
      weight: 8,
    },
  ],
  samples: [
    {
      id: 'sev1-checkout',
      title: 'SEV-1 Checkout API Outage (2026-11-24)',
      tag: 'SEV-1 Log',
      content: `2026-11-24T09:12:01Z INFO  ci-runner: helm upgrade checkout-api v4.18.2 rollout started
2026-11-24T09:14:22Z WARN  envoy-gw: upstream response 502 Bad Gateway (p99=8420ms)
2026-11-24T09:14:35Z ERROR db-proxy: connection pool exhausted (active=200/200)
2026-11-24T09:15:09Z ERROR worker-7: rpc call failed: DeadlineExceeded after 10000ms
2026-11-24T09:15:44Z FATAL kubelet: pod checkout-api-7f9b exited with exit code 137 (OOMKilled)`,
    },
    {
      id: 'sev2-webhook',
      title: 'SEV-2 Webhook Worker Latency Spike',
      tag: 'SEV-2 Log',
      content: `2026-11-25T03:40:10Z INFO  deploy-bot: deploy v2.9.1 webhook-dispatcher
2026-11-25T03:43:51Z WARN  dispatcher: ETIMEDOUT connecting to partner endpoint
2026-11-25T03:44:12Z ERROR ingress: 504 Gateway Timeout on /v1/hooks/deliver`,
    },
  ],
  synthesizeSummary: (docTitle, _text, findings) => {
    const crit = findings.filter((f) => f.severity === 'critical').length;
    const hasDeploy = findings.some((f) => f.ruleId === 'deploy-marker');
    return [
      `Parsed "${docTitle}" and extracted ${findings.length} structured incident signal(s).`,
      hasDeploy
        ? `Deployment correlation detected — immediate canary rollback is recommended as first mitigation.`
        : `No deployment marker in snippet — inspect upstream infrastructure or traffic surge.`,
      crit > 0
        ? `${crit} CRITICAL resource saturation event(s) (OOM / DB Pool) identified as primary root cause.`
        : `No hard resource crash detected; focus on latency & retry tuning.`,
    ];
  },
};

