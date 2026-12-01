# BoneFrame Steering — Architecture & Code Standards

- **Strict Separation**: `src/core/` MUST have zero imports from `apps/` (`apps/contract-sentinel/`, `apps/incident-postmortem/`).
- **Type Safety**: All plugins implement `DomainPlugin` from `src/core/types.ts` with `strict: true` TypeScript checking.
- **Minimal Dependencies**: Keep runtime bundle lightweight (React + Tailwind v4 + Lucide icons only; zero heavy runtime bloat).
- **Accessibility & Theming**: Every core component must support both Light and Dark themes via Tailwind `dark:` variants.
