# Changelog

All notable changes to `SciCalc-Trainer` are documented in this file following [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [1.2.0] — Hardware-Fidelity Overhaul, 212 Trick Vault, CMOS Persistence & Bundle Optimization

### Added
- **Hardware-Fidelity Core (`COMP` / 2D Editor / Modifier Flow):**
  - `SHIFT + =` (`≈`) forced decimal evaluation directly from any exact expression (also via `Shift+Enter` on physical keyboards).
  - Full `Ans` auto-chaining for postfix operators including `x³` and `x⁻¹`; `STO` evaluates an unsaved expression before storing into `A–F, X, Y, M`.
  - Repeating decimal notation `0.\overline{3}` in the `S⇔D` cycle (`EXACT → REPEATING → DECIMAL`), 2-way `FACT` prime factorization toggle with integer guard and clean multi-digit `{}` exponents, and `Rnd()` honoring active `Fix`/`Sci` digits.
  - Multi-statement (`:`) via `ALPHA + ∫` with `Disp` indicator and step-through execution, plus `PreAns` (`ALPHA + Ans`).
  - Multivariable `SOLVE` target variable selector (`▲/▼` or `◄/►`) allowing solving for any active variable (`A–F, X, Y, M`) rather than locking to `X`.
  - Interactive `SHIFT + 9 (RESET)` confirmation prompt (`[=]: Yes / [AC]: Cancel`), contextual `OPTN` menu in `COMP` (Hyperbolic, Angle Unit, `ⁿ√□`, `PreAns`), and inline `RCL` variable insertion while editing.
  - Full 4-mode `SETUP → Input/Output` (`MathI/MathO`, `MathI/DecimalO`, `LineI/LineO`, `LineI/DecimalO`), `SETUP` Table (`f(x)` 45 rows vs `f,g` 30 rows) & Spreadsheet (`AutoCalc`, `Show Formula/Value`), and LCD status bar indicators (`Math`/`Line`, `√`, `DMS`, `Disp`, `◄/►`).
- **13-Mode Hardware Keypad Parity:**
  - `BASE-N` Row-1 hardware radix switches (`DEC/HEX/BIN/OCT` on `x²`, `x^□`, `log_□`, `ln`) freeing Row-2 for `A–F`, preserving `Ans` on `AC`.
  - `CMPLX` inline `▶r∠θ` / `▶a+bi` conversion suffixes and complex transcendental/combinatorial functions (`asin`, `acos`, `atan`, `sinh`, `cosh`, `tanh`, `logBase`, `nthRoot`, `nPr`, `nCr`).
  - `EQN` separated `Max/Min of x=` and `y=` extrema readout + `S⇔D` toggle; `MATRIX`/`VECTOR` `MatAns`/`VctAns` auto-chaining, `MatAMatB` implicit multiplication, and `S⇔D`; `TABLE` `AC` preserves `f(x)/g(x)` with overwrite-on-type range inputs and `g(x)` domain `ERROR`; `STAT Calc` expression screen + 2-page `OPTN` variables (`x̄, σx, sx, n, ŷ, x̂, a, b, r`); `DIST` full keypad `Tail` picker; `SPREADSHEET` 2-page `OPTN` (`MEAN`, `MIN`, `MAX`, `Edit Cell`, `Recalc`, `Show Form`).
- **Battery-Backed CMOS Persistence & Mobile Haptics:**
  - Durable `localStorage` persistence (`src/store/calculatorPersistence.ts`) preserving `SETUP`, variables (`A–F, X, Y, M, Ans, PreAns`), complex memory, matrices, vectors, `STAT` rows, `SPREADSHEET` cells, and `Replay` history across page reloads — cleanly wiped on `SHIFT+9 → Reset All`.
  - Optional mobile tactile haptic feedback (`navigator.vibrate`) paired with the key-click toggle in `src/utils/sound.ts`.
- **Expanded 212-Recipe Trick Vault (`src/data/tricks/part1`–`part13`):** Expanded from 132 to **212 bilingual recipes** (119 High School + 93 University STEM across 13 packs).
- **Real DOM UI Tests & Workers Auto-Deploy:** Added `tests/ui-dom.test.tsx` (`happy-dom` + `@testing-library/react`, 7 DOM tests bringing total to **184/184 Vitest across 7 suites**) and `.github/workflows/deploy-workers.yml` for automatic Cloudflare Workers deployment on `main`.

### Changed
- **Code-Splitting & Bundle Headroom:** Lazy-loaded secondary LCD screens (`Table`, `EqnIneq`, `MatrixVector`, `StatDist`, `Spreadsheet`, `RatioVerify`), overlays (`Setup`, `Optn`), and `proceduralGenerator.ts`, and split `data-problems` into a dedicated cacheable chunk — cutting `index-*.js` from `115.57 KiB` down to **`76.58 KiB` gzip** (budget tightened from `120 KiB` to `100 KiB`) and total Initial JS to **`253.06 KiB` gzip**.
- **2D Editor & Physical Keyboard Polish:** Smarter `□/□` term lifting (`2²`, `2X`, `3!`), structure-aware `DEL` unwrapping, full 2D `▲/▼` traversal across `^`/`diff`/`nthRoot`/`∫`/`∑`/`∏`, horizontal LCD cursor auto-scroll with blinking caret, `Replay` restoring both `(expression, result)`, and clean `Escape`/`Enter` blur inside LCD inputs without hijacking `Tab`.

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
