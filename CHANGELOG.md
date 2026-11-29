# Changelog

All notable changes to `SciCalc-Trainer` are documented in this file following [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [1.1.0] — Gen-2 `SC-X1` Fidelity, Modular Architecture & Offline-First PWA

### Added
- **Gen-2 `SC-X1` Clean-Room Math Core (`src/engine/`):**
  - 10-level natural-textbook precedence parser (`src/engine/parser/`) with tighter implicit multiplication (`1÷2π`, `6÷2(1+2)=1`, `6÷2×10^3=0.003`), right-associative `2^3^2=512`, `sin²(x)`, `sin 30 cos 60`, DMS `° ' "`, `%`, `ENG/←ENG`, real odd roots `(-8)^(1/3)=-2`, `0^0 → Math ERROR`, and `Stack ERROR` (>24 nesting levels).
  - 24-digit internal / 15-digit mantissa `decimal.js` arithmetic (`src/engine/exact/decimalMath.ts`) eliminating IEEE-754 drift (`0.1+0.2-0.3=0`, `sin(180°)=0`, `tan(90°)=Math ERROR`), `±10^100` overflow bounds, and `Fix 0~9 / Sci 0~9 / Norm 1 / Norm 2`.
  - Exact symbolic radical field $\mathbb{Q}(\sqrt{d_1}, \sqrt{d_2}) \cup \mathbb{Q}\pi$ (`src/engine/exact/exactField.ts`) with exact multiples of $15^\circ$, inverse trig, denominator rationalization, and exact quadratic radical roots.
  - 2D Natural Textbook cursor (`src/engine/ast/expressionEditor.ts`) supporting nested `◄ ► ▲ ▼` traversal, smart `KEY_FRAC` numerator lifting, `INS/OVR`, `OFF` power lock, and interactive `Syntax ERROR → [◄][►] Goto`.
  - Upgraded numerical calculus (`src/engine/calculus.ts`): global **Adaptive Gauss–Kronrod `G7-K15` + Tanh–Sinh** integration, multivariable **Hybrid Brent–Dekker + Damped Newton** `SOLVE`, **Ridders' Adaptive Extrapolation** `d/dx`, and expression-capable multivariable `CALC`.
- **Deep 13-Mode & 3-Page `SETUP` Fidelity:**
  - `CMPLX` complex memory storage (`A–F, Ans`) & general `r∠θ`; `BASE-N` mixed-radix prefixes (`d/h/b/o`), `XNOR/Neg` & signed 32-bit overflow; `MATRIX` `Rref` & mixed expressions; `VECTOR` `Proj` & mixed expressions; `STAT` 9 models + `Freq ON/OFF` + `Σy/Σy²/Σxy` + `ŷ(x)/x̂(y)` + Tukey `Q1/Q3`; `DIST` 9 distributions across 3 pages (`Student-t Inv` + `Tail: Left/Center/Right`); `TABLE` live `x`-column editing; `EQN`/`INEQ` Cardano + Aberth–Ehrlich; `SPREADSHEET` 45 rows + `$A$1` + dynamic `Fill Formula/Value`; `VERIFY` chained 2-operator inequalities.
- **Full Virtual Keypad Entry & Mobile Offline-First PWA:**
  - Full `SC-X1` virtual keypad editing across `STAT`, `SPREADSHEET`, and `VERIFY` (`tests/mobile-keypad-modes.test.ts`).
  - Same-origin Offline-First Service Worker (`public/sw.js`, `src/utils/registerSW.ts`) with strict CSP compliance and mobile 4-tab navigation bar.
- **+24 University STEM Tricks (`109`–`132`)** (`src/data/tricks/part8-university-pro.ts`), **13-Mode Live Visual Math Inspector** (`src/visuals/adapters.ts`), **10 Infinite Procedural Generators** (`src/data/proceduralGenerator.ts`), and **Zero-Backend Keystroke Recorder (`#recipe=...`)**.
- **Bilingual Documentation & OSS Governance:** English default `README.md`, Vietnamese `README.vi.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, Issue/PR templates, Dependabot, ESLint 9, GitHub Actions CI, and Cloudflare Workers Static Assets deployment (`cloudflare.config.ts`).

### Changed
- **Removed `mathjs` completely** in favor of the clean-room parser + `decimal.js`, shrinking `vendor-math` by **−92.0%** (`184.68 → 14.84 KiB` gzip) and tightening its bundle budget from `225 KiB` to `45 KiB`.
- **Modularized Store & LCD Architecture:** Refactored `src/store/calculatorStore.ts` into 10 focused domain handlers (`src/store/handlers/`) and `src/components/calculator/LcdScreen.tsx` into 11 modular screens/overlays (`src/components/calculator/screens/`).
- **Automated Test Suite expanded to 89/89 Vitest passing** across 5 files (58 core regression + 23 Golden Fidelity suites + 8 mobile/keypad mode tests).
- Migrated production deployment to **Cloudflare Workers Static Assets** (`npm run deploy` via `cf deploy`) with manual GitHub Pages fallback.

## [1.0.0] — Initial Clean-Room Release

### Added
- 13-mode clean-room `SC-X1` scientific calculator simulator (`COMP`, `CMPLX`, `BASE_N`, `MATRIX`, `VECTOR`, `STAT`, `DIST`, `TABLE`, `EQN`, `INEQ`, `SPREADSHEET`, `RATIO`, `VERIFY`) + 47 CODATA constants & 40 unit conversions.
- 26 original bilingual Guided Problems (16 High School + 10 University) with 2-way pulse highlight and 4-speed Auto-Play (`0.25×`–`1.5×`).
- 108 bilingual Trick Vault recipes across 7 modules (`part1`–`part7`).
- Swiss Editorial Dark Industrial / Light Braun theme, clean-room SVG branding, `LEGAL.md`, `THIRD_PARTY_NOTICES.md`, and 44 passing Vitest tests.
