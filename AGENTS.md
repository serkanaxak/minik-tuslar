# AGENTS.md — Minik Tuşlar
<!-- Single source of project rules for every agent. ≤60 lines, English. Shared working rules live in the harness plugin. -->

## Project
A calm, educational keyboard/touch game for ~2-year-olds, in the browser (Mac, Windows, mobile), installable as an offline PWA. Any key or tap shows one item (animal, colour, vehicle, number) with its Turkish/English word and natural sound; level mode teaches finding a glowing key. A parent configures profiles behind a lock. It must never overstimulate, never collect or send data, never ship an unlicensed asset. Full spec: `docs/spec.md`, storage: `docs/data-model.md`.

## Stack
- Vite + React + TypeScript (strict), pnpm, Vitest, Playwright (smoke e2e), vite-plugin-pwa.
- No backend. Persistence: IndexedDB on the device only. Hosting: Cloudflare Pages (static `dist/`).

## Unchangeable rules
1. Calmness: one main item at a time, ~2s default cooldown, no flashing (>3 luminance changes/s), capped volume, gentle transitions. Defaults never get faster or louder.
2. No network requests except the app's own static files. No analytics, ads, trackers, CDNs or fonts from third parties.
3. Every asset in `public/assets/` is listed in `assets/LICENSES.md` with source and licence: third-party assets CC0, CC-BY, CC-BY-SA, MIT only; audio we generate is "all rights reserved".
4. API keys (Gemini) only in build-time scripts under `scripts/`, read from `.env`; never imported by `src/`.
5. Game rules (item sequencing, letter mapping, levels, cooldown, session timer) are pure functions under `src/domain/`, tests first.
6. UI text in `src/i18n/tr.ts` and `src/i18n/en.ts`; content words in `content/*.json`; code identifiers in English.
7. Child-facing screens: no text required to play, no negative feedback, touch targets ≥ 64px.
8. Parent screens: keyboard-usable, WCAG AA contrast.

## Project-specific stop-and-ask
- See `stop_and_ask` in `.claude/project.json` (analytics/ads/network, asset licences, calmness, personal data).

## Commands
- Check: `bash scripts/check.sh` (typecheck, lint, unit). E2E and build run in CI (`--only-e2e`).
- Dev: `pnpm dev`. Audio generation: `pnpm gen:audio` (needs `.env`).

## For delegated agents (agy and others)
- Work only on the given plan file; max 3 local commits; no push, no PR, no branch switch, no edits to `.claude/`, CLAUDE.md, AGENTS.md, `.github/`.
- Never read `.env*` (except `.env.example`) or files outside the repo.
- Reply as JSON: `{durum: tamam|durdu|basarisiz, ozet, degisen_dosyalar, testler, sapmalar, engeller}`, summary ≤5 lines.
