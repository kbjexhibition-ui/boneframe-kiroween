# BoneFrame — Modular AI Audit Skeleton (Kiroween 2026 · Skeleton Crew)

> **One lean, zero-bloat skeleton (`src/core/`) powering two radically different production SaaS apps (`Contract Sentinel` + `Incident Postmortem`) with zero core edits.**

## Architecture (`.kiro/` Spec-Driven)
- `.kiro/specs/boneframe/requirements.md` — Core functional specification
- `.kiro/steering/architecture.md` — Zero-coupling steering rules (`src/core/` never imports `apps/`)
- `.kiro/hooks/verify-build.json` — Automated `tsc --noEmit && npm run build` verification hook
- `.kiro/settings/mcp.json` — Local filesystem MCP server configuration

## Derived Apps Included
1. **App #1 — `Contract Sentinel` ([`apps/contract-sentinel/`](./apps/contract-sentinel/))**: Startup Legal Clause & Liability Analyzer (`apps/contract-sentinel/index.ts`)
2. **App #2 — `Incident Postmortem` ([`apps/incident-postmortem/`](./apps/incident-postmortem/))**: SRE Outage Log Parser & RCA Timeline Builder (`apps/incident-postmortem/index.ts`)

## Live Demo
- https://kbjexhibition-ui.github.io/boneframe-kiroween/

## Run Locally
```bash
npm install
npm run dev   # http://localhost:5180
```
