# BoneFrame Core Skeleton — Requirements Spec (Kiro)

## 1. Objective
Provide a lean, zero-bloat, TypeScript-first skeleton (`BoneFrame`) that turns any domain-specific analysis workflow into a multi-tab, dark/light production SaaS app by supplying a single declarative `DomainPlugin` manifest.

## 2. Core Functional Requirements
- **FR-1 (Plugin Isolation)**: Domain logic MUST live exclusively inside a single `DomainPlugin` module (rules, sample inputs, scoring rubric, export formatter) without modifying core UI shell files.
- **FR-2 (4-Stage Deterministic + AI Pipeline)**: Every plugin executes `Ingest -> Rule Scan -> Risk/Root-Cause Synthesis -> Audit Report Export`.
- **FR-3 (Dual Showcase Proof)**: Ship two radically different applications powered by the exact same core shell:
  1. `Contract Sentinel` (Legal clause & liability analyzer)
  2. `Incident Postmortem` (SRE outage log parser & RCA timeline builder)
- **FR-4 (UX Standards)**: Full-width split canvas, multi-tab document management, instant Light/Dark theme switcher, and one-click Markdown/JSON export.
