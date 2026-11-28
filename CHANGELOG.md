# Changelog

All notable changes to `SciCalc-Trainer` are documented in this file following [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- **+24 University STEM Tricks (`109`–`132`)** in `src/data/tricks/part8-university-pro.ts` (bringing the Trick Vault to **132 bilingual recipes**, including **40 University STEM** across Linear Algebra, Multivariable Calculus, ODEs, Laplace/Fourier, Numerical Analysis, Probability/Stats, Finance, Discrete Math/RSA, Circuits, Analytical Chemistry & Lab Error Analysis).
- **Engine-Driven Visual Math Inspector** (`src/visuals/adapters.ts`, `src/components/visuals/VisualMathInspector.tsx`) — zero-dependency, state-driven live SVG visualizations across all **13 calculator modes** (definite integral area, derivative tangent, TABLE curve + MAX/MIN, EQN curves & 2-line intersections, INEQ synchronized sign chart, DIST Gauss/t/Binomial/Poisson, STAT grouped histogram + Box Plot + OLS residuals, CMPLX Argand plane, 3D Oxyz isometric vectors with 360° rotation, 2×2 Matrix linear transform + 3×3/4×4 heatmap, 32-bit BASE-N register, SPREADSHEET series, RATIO/VERIFY balance).
- **Infinite Procedural Practice Generator** (`src/data/proceduralGenerator.ts`) — 10 algorithmic templates (5 High School + 5 University) with auto-generated clean coefficients, 4 options, and verified `expectedKeys`.
- **Keystroke Recorder & Shareable `#recipe=` Links** (`src/utils/recipeCodec.ts`, `src/components/recorder/KeystrokeRecorderBar.tsx`) — record keystrokes directly on `SC-X1`, replay locally, copy compact URL hash links, or export `MathProblem` JSON for PRs.
- **Production Industrial Standards:** ESLint 9 flat config (+ React Hooks + TS + a11y), Prettier, `.editorconfig`, `.nvmrc`, `ErrorBoundary`, `React.lazy` code-splitting for `TrickVault` and `VisualMathInspector`, Cloudflare Pages `public/_headers` (strict CSP & immutable `/assets/*` caching) + `public/_redirects`, OpenGraph/Twitter social preview (`public/og-image.png`), `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, GitHub Actions `ci.yml` + bundle size budget script, Dependabot, Issue/PR templates, and `SECURITY.md`.

### Changed
- Consolidated `mathjs` into a single shared instance (`src/engine/mathInstance.ts`), split `jstat` into `vendor-dist`, and removed unused `decimal.js`.
- Default `vite.config.ts` `base` switched to `'/'` (still overridable via `VITE_BASE_PATH` for subpath deployments).
- Automated Vitest suite expanded from **44 → 58 tests** covering all 13 modes, 26 guided problems, 132 tricks, 30 multi-seed procedural replays, recipe codec, and Visual Inspector edge cases.

## [1.0.0] — Initial Clean-Room Release

### Added
- 13-mode clean-room `SC-X1` scientific calculator simulator (`COMP`, `CMPLX`, `BASE_N`, `MATRIX`, `VECTOR`, `STAT`, `DIST`, `TABLE`, `EQN`, `INEQ`, `SPREADSHEET`, `RATIO`, `VERIFY`) + 47 CODATA constants & 40 unit conversions.
- 26 original bilingual Guided Problems (16 High School + 10 University) with 2-way pulse highlight and 4-speed Auto-Play (`0.25×`–`1.5×`).
- 108 bilingual Trick Vault recipes across 7 modules (`part1`–`part7`).
- Swiss Editorial Dark Industrial / Light Braun theme, clean-room SVG branding, `LEGAL.md`, `THIRD_PARTY_NOTICES.md`, and 44 passing Vitest tests.
