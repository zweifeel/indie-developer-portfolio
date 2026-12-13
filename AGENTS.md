# AGENTS.md — Portable Cross-Agent Operating Rules

> Canonical portable guide for any AI coding agent working in `indie-developer-portfolio` (**SleepyKoala Studio**).
> Always read together with [`GEMINI.md`](./GEMINI.md) (Protocols 1–4), [`ARCHITECTURE_MAP.md`](./ARCHITECTURE_MAP.md), and [`CURRENT_CHECKPOINT.md`](./CURRENT_CHECKPOINT.md).

## 1. Tech Stack & Runtime Architecture
- **Frontend:** React 19 + TypeScript + Vite 8 + Tailwind CSS v4 (Warm Studio Anti-Slop palette, zero neon).
- **3D & Audio:** Three.js WebGL virtual office (`ThreeCampusCanvas`), Blender CC0 assets, micro-SFX `.ogg` (`studioAudioService.ts`).
- **Edge & Backend:** Cloudflare Pages + Cloudflare Pages Functions (`functions/api/*`) + Google Apps Script / Google Sheets CMS (`backend/gas/Code.gs`).
- **Domains:** `https://sleepykoala.pages.dev` (permanent zero-cost anchor for Google Play & `app-ads.txt`) + `https://sleepykoala.cv` (custom showcase domain).

## 2. Mandatory Safety & Architecture Boundaries
- **Read Before Editing:** Inspect `ARCHITECTURE_MAP.md` and `CURRENT_CHECKPOINT.md` before changing any code. Never break modules marked `KRITIS (JANGAN RUSAK)` (Tester API, Admin OTP, CMS Progress, GitHub Webhook, Security Scanners).
- **Three-Layer Build Order:** Data Schema first -> Headless Logic & CLI Tests -> UI connected to real state (zero `TODO`, `dummy`, or `mock_data` in production code).
- **Bilingual Parity (`ID / EN`):** Every user-facing string in `src/pages/` and `src/components/` must flow through `src/locales/id.ts` and `src/locales/en.ts` (`DeepWiden<typeof id>`).
- **Mobile-First & Privacy:** Zero horizontal overflow on `390x844` mobile and `1440x900` desktop (`GEMINI.md` Protocol 4). Never place raw phone numbers, NIK, secrets, or local OS paths in `src/`, `public/`, or tracked docs.

## 3. Pre-Code Briefs (`docs/briefs/`)
- Before starting any multi-file feature or architectural change, create a dated brief using [`docs/briefs/TEMPLATE.md`](./docs/briefs/TEMPLATE.md) (`yymmdd-NN-short-title.md`).
- Lock scope, security boundaries, and concrete verification gates in the brief before editing code.

## 4. Machine-Local Configuration (`AGENTS.local.md`)
- Never commit machine-specific absolute paths, local ports, or personal tool directories to `AGENTS.md` or any tracked file.
- Store machine-local overrides in `AGENTS.local.md` (gitignored and blocked by `scripts/check-file-policy.js`).
- If `AGENTS.local.md` does not exist on a fresh checkout, copy from [`AGENTS.local.example.md`](./AGENTS.local.example.md) or ask the owner before assuming local paths.

## 5. Verification Commands (All Must Pass Before Completion)
```bash
npm run lint
npm run build
npm test -- --run --fileParallelism=false
npm run security:scan
npm run security:privacy
npm run security:files
npm run security:test
```
- For SPA UI changes, verify live routes via `npx vite preview --port 4173` (never `python -m http.server`, which returns 404 on SPA routes).
- For final checkpoint sync, follow `GEMINI.md` Protocol 2 (`END_TO_END_PROOF.md` + `python auto_sync.py save "<summary>"`).
