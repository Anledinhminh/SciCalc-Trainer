<p align="center">
  <img src="./docs/logo-banner.svg" alt="SciCalc-Trainer — SC-X1 Gen-2 13-Mode Scientific Calculator Simulator & 212-Recipe Trick Vault" width="100%" />
</p>

<p align="center">
  <a href="https://scicalc-trainer.minhan6099.workers.dev"><img src="https://img.shields.io/badge/Live%20Demo-Cloudflare%20Workers-f38020?style=flat-square&logo=cloudflare&logoColor=white" alt="Live Demo on Cloudflare Workers" /></a>
  <a href="https://github.com/Anledinhminh/SciCalc-Trainer/actions/workflows/ci.yml"><img src="https://github.com/Anledinhminh/SciCalc-Trainer/actions/workflows/ci.yml/badge.svg" alt="CI Status" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-10b981?style=flat-square" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/Stack-React%2018%20%C2%B7%20TypeScript%20%C2%B7%20Vite%207%20%C2%B7%20KaTeX-181c22?style=flat-square" alt="Tech Stack" />
  <img src="https://img.shields.io/badge/Engine-SC--X1%20v1.2%20(13%20Modes)-e85d2a?style=flat-square" alt="SC-X1 v1.2 13 Modes" />
  <img src="https://img.shields.io/badge/Guided%20Problems-26%20%2B%2010%20Generators-2563eb?style=flat-square" alt="26 Guided Problems and 10 Procedural Generators" />
  <img src="https://img.shields.io/badge/Trick%20Vault-212%20(52%20Adv%20%C2%B7%2093%20Uni)-dc2626?style=flat-square" alt="212-Recipe Trick Vault" />
  <img src="https://img.shields.io/badge/Vitest-184%2F184%20Passing-16a34a?style=flat-square" alt="184/184 Vitest Passing" />
  <img src="https://img.shields.io/badge/index.js-76.58%20KiB%20gzip-0ea5e9?style=flat-square" alt="index.js 76.58 KiB gzip" />
</p>

<p align="center">
  🌐 <strong>English</strong> (<a href="./README.md">README.md</a>) | <strong>Tiếng Việt</strong> (<a href="./README.vi.md">README.vi.md</a>)
</p>

<br />

**SciCalc-Trainer** is an independent, **100% clean-room open-source (MIT)** static web application — zero backend required — built for mastering modern scientific calculators across High School and University STEM curricula. It combines the **`SC-X1` v1.2 13-mode hardware-fidelity calculator engine**, **two-way synchronized step-by-step math walkthroughs** (26 bilingual problems + 10 infinite procedural generators + 4-speed Auto-Play), **13-mode live visual math plots**, and a **212-recipe bilingual Trick Vault** (119 High School + 93 University STEM).

> [!IMPORTANT]
> **Clean-Room & Legal Disclaimer:**
> `SciCalc-Trainer` is an independent educational open-source project and is **not affiliated with, endorsed by, sponsored by, or connected to CASIO Computer Co., Ltd.** or any other hardware calculator manufacturer. All math engines, parsers, SVG artwork, and UI components are written 100% clean-room in TypeScript — containing **zero** proprietary ROMs, firmware dumps, extracted fonts, or copyrighted assets. See [LEGAL.md](./LEGAL.md) and [LICENSE](./LICENSE) for full details.

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/screenshot-trainer-dark.png" alt="SciCalc-Trainer Dark Industrial Theme — Split-screen Guided Trainer and SC-X1 2D Definite Integral" width="100%" />
      <sub><strong>Dark Industrial Theme</strong> — Guided Trainer + 2D Integral &amp; Memory Registers on <code>SC-X1</code></sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/screenshot-tricks-light.png" alt="SciCalc-Trainer Light Braun Theme — 212-Recipe Trick Vault and Exact Symbolic Radical sin(15°)" width="100%" />
      <sub><strong>Light Braun Theme</strong> — 212-Recipe Trick Vault + Exact Radical <code>sin(15°) = (√6−√2)/4</code></sub>
    </td>
  </tr>
</table>

---

## 1. Gen-2 `SC-X1` Clean-Room Engine

Re-architected from the ground up in strict TypeScript to deliver authentic **580-class / natural-textbook** mathematical fidelity with zero `mathjs` runtime overhead:

- **10-Level Natural-Textbook Precedence Parser:** Implicit multiplication binds tighter than `÷` and `×` (`1÷2π`, `6÷2(1+2) = 1`, `6÷2×10^3 = 0.003`), right-associative exponentiation (`2^3^2 = 512` in both value and 2D KaTeX rendering), `sin²(x)`, `sin 30 cos 60`, sexagesimal DMS input (`° ' "`), `%` suffix, `ENG` / `←ENG` engineering shifts, real odd roots of negatives (`(-8)^(1/3) = -2`), `0^0 → Math ERROR`, and `Stack ERROR` guards (>24 nesting levels).
- **24-Digit Internal / 15-Digit Mantissa `decimal.js` Core:** Completely eliminates IEEE-754 floating-point artifacts (`(0.1 + 0.2) - 0.3 = 0`, `sin(180°) = 0`, `cos(90°) = 0`, `tan(90°) = Math ERROR`), enforces authentic `±10^100` overflow bounds (`70! → Math ERROR`), and supports `Fix 0~9`, `Sci 0~9`, `Norm 1`, `Norm 2`, `SHIFT + = (≈)` forced decimals, repeating decimals (`0.\overline{3}`) in the `S⇔D` cycle, `ab/c ⇔ d/c`, 2-way `FACT`, and `Rnd()`.
- **Exact Symbolic Radical Field $\mathbb{Q}(\sqrt{d_1}, \sqrt{d_2}) \cup \mathbb{Q}\pi$:** Computes exact surds and multiples of $\pi$ natively — including trig/inverse-trig at $15^\circ$ increments (`sin(15°) = (√6 − √2)/4`, `atan(2 − √3) = π/12`), denominator rationalization (`1/(√2 + 1) = √2 − 1`), and exact quadratic roots (`1 ± √2`).
- **2D Natural Textbook Cursor, Multi-Statement `:` & Battery-Backed CMOS Persistence:** Full `◄ ► ▲ ▼` navigation across nested 2D templates (`frac`, `int`, `sum`, `prod`, `logBase`, `^`, `sqrt`, `nthRoot`, `diff`), smart `KEY_FRAC` term lifting, structure-aware `DEL` unwrapping, `INS/OVR` (`SHIFT + DEL`), horizontal LCD cursor auto-scroll, `Multi-statement (:)` (`ALPHA + ∫`) with `Disp`, `PreAns` (`ALPHA + Ans`), 4-mode `Input/Output` (`MathI/MathO`, `MathI/DecimalO`, `LineI/LineO`, `LineI/DecimalO`), `SHIFT + 9 (RESET)` confirmation, `OFF` power lock, `Syntax ERROR → [◄][►] Goto`, and durable `localStorage` persistence for settings, registers, matrices, vectors, tables, and `Replay` history.
- **High-Precision Numerical Analysis:**
  - **Integration (`∫`):** Global **Adaptive Gauss–Kronrod `G7-K15`** priority-queue quadrature with **Tanh–Sinh** endpoint fallback — handles weak singularities (`∫₀¹ 1/√x dx`, `∫₀¹ ln(x) dx`) and non-smooth integrands (`|x − 0.3|`).
  - **Root Solving (`SOLVE`):** Multivariable **Hybrid Brent–Dekker + Damped Newton–Raphson + Secant** with interactive target variable selection (`▲/▼`, `◄/►`) and domain-safe evaluation guards (solves `ln(X) = 1` from `x₀ = 0.1` and even-multiplicity roots like `(X − 2)² = 0`).
  - **Differentiation (`d/dx`):** **Ridders' Adaptive Richardson Extrapolation**.
  - **Multivariable `CALC` & Nested Calculus:** Prompts all active variables (`A–F, X, Y, M`), accepts full expressions (`π/4`, `√2`, `1/3`, `Ans`), loops seamlessly on `=`, and evaluates nested operators outer-first (`sum(int(X^2, 0, X), 1, 3)`).

---

## 2. 13-Mode Deep Fidelity Matrix

All 13 modes, modifier keys (`SHIFT`, `ALPHA`, contextual `OPTN`, `STO`, `RCL`, `CLR`, `S⇔D`, `d/c`, `DMS`, `ENG`, `M+/M-`, `▲▼` Replay), **3-page `SETUP`**, and 1-bit monochrome LCD status indicators (`S A M STO RCL D/R/G Fix/Sci Math OVR ▲▼◄►`) run live in TypeScript — supporting mouse clicks, physical keyboard shortcuts, and optional Web Audio key clicks.

| `MENU` | Mode | Implemented & Tested Capabilities |
| :---: | :--- | :--- |
| **`1`** | `COMP` | 2D Natural Textbook display (KaTeX), multivariable `CALC`, `SOLVE` (`X = …` / `L−R = 0`), `d/dx` (Ridders), `∫` (`G7-K15` + Tanh–Sinh), `∑`, `∏`, `x!`, `nPr`/`nCr`, `Pol`/`Rec`, `FACT`, `GCD/LCM`, `Rnd`, `Ran#`, `RanInt`, `S⇔D`, `ab/c ⇔ d/c`, DMS `°'"`, `%`, `ENG/←ENG`, **47 CODATA constants** (`SHIFT+7`) & **40 unit conversions** (`SHIFT+8`) |
| **`2`** | `CMPLX` | Complex arithmetic $a+bi \leftrightarrow r\angle\theta$, stores complex values directly into memory variables (`A–F, X, Y, M, Ans`), general `r∠θ` parser operator (`√2∠(45)`), contextual `OPTN` (`Arg`, `Conjg`, `ReP`, `ImP`, `▶r∠θ`, `▶a+bi`), `Abs` |
| **`3`** | `BASE-N` | Hardware radix switches (`DEC`/`HEX`/`BIN`/`OCT`), mixed-radix prefixes (`d`/`h`/`b`/`o`, e.g., `hFF + b1010 + d5`), bitwise `AND`, `OR`, `XOR`, `XNOR`, `Not`, `Neg`, strict signed 32-bit overflow checking (`Math ERROR`), `Ans` |
| **`4`** | `MATRIX` | 1×1 to 4×4 `MatA–D`, expression input inside cells (`1/3`, `√2`, `sin(30)`), 2-page `OPTN` (`Det`, `Trn`, `Identity`, `Rank`, **`Rref`** Gauss–Jordan, `MatAns`), inverse `MatA^(-1)`, and mixed scalar–matrix expressions (`2*Det(MatA)+1`, `(1/2)*MatA`) |
| **`5`** | `VECTOR` | 2D/3D `VctA–D`, expression input inside coordinates, 2-page `OPTN` (`VctA×VctB`, `· Dot`, `Angle`, `UnitV`, **`Proj`**, `Abs`, `VctAns`), and mixed scalar–vector expressions (`(VctA·VctB)*VctC`) |
| **`6`** | `STAT` | **9 statistical models** (1-Var raw, **1-Var grouped `[a; b)` for Vietnam 2018 Grade 12 Math**, plus 7 two-variable regressions: linear, quadratic, log, $ae^{bx}$, $ab^x$, $ax^b$, $a+b/x$), `Freq ON/OFF`, full sums (`Σy`, `Σy²`, `Σxy`, `ȳ`, `σy`, `sy`), regression forecasting `ŷ(x)` / `x̂(y)`, and Tukey quartiles `Q1/Q3` |
| **`7`** | `DIST` | **9 distributions across 3 pages** (`Normal PD/CD`, `Inverse Normal`, `Binomial PD/CD`, `Poisson PD/CD`, `Student-t CD`, **`Student-t Inv`**) powered by `jstat`, with **`Tail: Left / Center / Right`** selection for inverse distributions |
| **`8`** | `TABLE` | `f(x)` & optional `g(x)`, expression support for `Start/End/Step`, **live in-place `x`-column editing** in `VIEW`, automatic `MAX / MIN` highlighting & sign-change counter |
| **`9`** | `EQN` | Linear systems (2–4 unknowns) & polynomial equations (degree 2–4) with expression coefficients; exact quadratic radical roots (`1 ± √2`), **Cardano/Vieta + Rational Root + Aberth–Ehrlich** for degree 3–4 (clean multiple roots), and exact degree 2–3 extrema |
| **`A`** | `INEQ` | Polynomial inequalities (degree 2–4, `>`, `<`, `≥`, `≤`) backed by Cardano + Aberth–Ehrlich, outputting clean KaTeX interval sets (preserving isolated roots such as `(x − 1)⁴ ≤ 0 → {1}`) |
| **`B`** | `SPREADSHEET` | **5 columns × 45 scrollable rows**, absolute/mixed cell references (`$A$1`, `$A1`, `A$1`), dynamic `OPTN → Fill Formula` & `Fill Value`, recursive formulas (`=2*A1+1`, `=SUM(A1:A5)`), and empty-cell-safe `MEAN`/`MIN`/`MAX` |
| **`C`** | `RATIO` | Proportion solver (`1: A:B = X:D`, `2: A:B = C:X`) with direct expression input |
| **`D`** | `VERIFY` | Relation checker (`=`, `≠`, `>`, `<`, `≥`, `≤`) supporting **chained two-operator inequalities** (e.g., `1 < √2 < 2`) → `TRUE / FALSE` |

---

## 3. Interactive Trainer, Visuals & 212-Recipe Trick Vault

### A. Two-Way Guided Practice, Infinite Generators & Keystroke Sharing
- **Two-Way Pulse Sync:** Selecting any step on the left highlights the exact next key in `expectedKeys` on the `SC-X1` keypad on the right; pressing the right key automatically advances the guide.
- **4-Speed Auto-Play:** Watch keystroke sequences execute live at **`0.25×`** *(1.8 s/key — beginner pace)*, **`0.5×`**, **`1×`**, or **`1.5×`**, with instant **Replay Step** and **Sync to Step Start** controls.
- **26 Original Bilingual Problems + 10 Infinite Procedural Generators (`∞`):** 16 High School + 10 University static walkthroughs plus 10 seeded generators producing fresh clean coefficients, 4 options, and verified `expectedKeys` on demand (cubic extrema, quadratic inequalities, complex ops, 3D Oxyz, definite integrals, 3×3 determinants, 3×3 linear systems, binomial probability, `0/0` limits, and HEX bitwise ops).
- **13-Mode Live Visual Math Inspector:** Real-time SVG visualizations synchronized to calculator state (definite integral area, tangent lines, `TABLE`/`EQN` plots, `INEQ` sign axis, `DIST` Gaussian/PMF, `STAT` histogram + box plot + OLS regression, Argand plane, interactive 360° 3D Oxyz, 2×2 matrix linear transforms, and 32-bit `BASE-N` registers).
- **Zero-Backend Keystroke Recorder (`#recipe=...`):** Record any keystroke sequence directly on `SC-X1`, replay it, share it via a compressed URL hash `#recipe=...`, or export structured JSON for Pull Requests.

### B. 212-Recipe Calculator Trick Vault (Bilingual EN / VI)
Docked alongside the pinned `SC-X1` simulator so learners can read a technique and practice every keystroke immediately (**119 High School + 93 University STEM** across 13 modular packs):

| Filter Tier | Count | Representative Workflows |
| :--- | :---: | :--- |
| **Advanced 9+ (`VDC 9+`)** | **52** | Characteristic-function base-100 decoding (`Y = 100`), root deflation `f(x)/(X−A)`, integer-pair counting, 3-parameter integral extraction (`e^A + FACT`), implicit-function trial selection, integrating factors for linear ODEs, complex-modulus trigonometric parameterization, 3D Oxyz coordinate embedding, 4-unknown circumsphere systems, real-root-free quartic factorization |
| **Applied 8+ (`VD 8+`)** | **24** | Parameter isolation, compound annuity series (`∑`), dual-function `TABLE` binomial expansion, 2018-curriculum Bayes formula, 3D projections & reflections, trigonometric root counting (`DEG Step 15°`), grouped-data quartile & spread verification |
| **Quick 5–10s** | **44** | Derivative-vs-antiderivative matching, asymptote probing (`±10⁶ / x₀±10⁻⁵`), instant cubic extrema readout, single-line combinatorics, grouped-data `STAT`, 3-point graph identification, `RATIO` & `VERIFY` checks |
| **University STEM** | **92** | Eigenvalues & eigenvectors, SVD/QR/Gram–Schmidt, Sylvester's criterion, 2-variable Hessian extrema, double/line integrals, 2nd-order ODEs & Euler/RK4 in `SPREADSHEET`, Laplace/Fourier checks, `Ans`-loop Newton–Raphson, Lagrange interpolation via `EQN`, Simpson/Trapezoid rules, $B(n,p)$/Poisson/Student-$t$/CI/OLS, NPV & IRR via `SOLVE`, RSA modular inverse, two's-complement `BASE-N`, AC phasor circuits ($S = UI^*$), $K_a$ pH equilibrium & experimental error $s_x$ |

---

## 4. Production Quality, Offline PWA & Bundle Engineering

Every commit is gated by `npm run check` (`eslint` + `tsc -b` + `vitest` + `vite build` + `check-bundle-size.mjs`). Full audit and fidelity benchmarks are documented in [docs/SIMULATOR_FIDELITY_RESEARCH.md](./docs/SIMULATOR_FIDELITY_RESEARCH.md) and [docs/V1_1_ARCHITECTURE_PWA_PLAN.md](./docs/V1_1_ARCHITECTURE_PWA_PLAN.md).

- **184 / 184 Vitest Passing (7 suites):** 58 core regression tests (13-mode engine, automated keystroke replay of all 26 problems, strict KaTeX validation across all 212 tricks, 10 procedural generators × multiple seeds, 13 visual adapters) + **29 Golden Fidelity suites** (`tests/fidelity-golden.test.ts`) + **82 Trick Expansion verification tests** (`tests/tricks-expansion-verify.test.ts`) + **8 mobile & full virtual keypad tests** (`tests/mobile-keypad-modes.test.ts`) + **7 real DOM UI, keyboard, persistence & haptics tests** (`tests/ui-dom.test.tsx`).
- **Offline-First PWA & Mobile UX:** Same-origin Service Worker (`public/sw.js`) under strict CSP (`script-src 'self'; connect-src 'self'`), 4-tab mobile bottom navigation, optional Web Audio + `navigator.vibrate` tactile haptics, battery-backed `localStorage` persistence, and full virtual keypad entry across all 13 modes.
- **Aggressive Code-Splitting & Lean Bundle Size:** Eliminating `mathjs` and lazy-loading secondary LCD screens, overlays, `proceduralGenerator.ts`, `TrickVault`, and `VisualMathInspector` cut `vendor-math` by **−92.0%**, brought `index-*.js` down to **`76.58 KiB` gzip** (budget tightened to `100 KiB`), and reduced total Initial JS by **−38.3%**:

| Chunk (`dist/assets`) | Before Gen-2 | v1.2.0 (Gzip) | Budget | Delta |
| :--- | ---: | ---: | ---: | :--- |
| `vendor-math-*.js` | `184.68 KiB` | **`14.84 KiB`** | `45 KiB` | **−169.84 KiB (−92.0%)** |
| `index-*.js` | `85.07 KiB` | **`76.58 KiB`** | `100 KiB` | **−8.49 KiB (−10.0%)** |
| `data-problems-*.js` | *(inlined)* | **`20.60 KiB`** | `35 KiB` | *(cached problem bank)* |
| `vendor-katex-*.js` | `75.29 KiB` | **`75.66 KiB`** | `90 KiB` | `+0.37 KiB` |
| `vendor-react-*.js` | `47.88 KiB` | **`48.03 KiB`** | `65 KiB` | `+0.15 KiB` |
| `vendor-dist-*.js` | `17.30 KiB` | **`17.35 KiB`** | `35 KiB` | `+0.05 KiB` |
| **Total Initial JS (gzip)** | **`410.22 KiB`** | **`253.06 KiB`** | — | **−157.16 KiB (−38.3%)** |

---

## 5. Architecture Overview

```text
SciCalc-Trainer/
├── public/                        # Static assets, PWA manifest, offline sw.js, strict CSP _headers
├── docs/
│   ├── logo-banner.svg            # Repository hero banner
│   ├── SIMULATOR_FIDELITY_RESEARCH.md  # Gen-2 fidelity audit, 7-axis rubric & benchmarks
│   ├── V1_1_ARCHITECTURE_PWA_PLAN.md   # v1.1 modular store/LCD refactor & PWA design
│   ├── RESEARCH.md                # Clean-room stack & architecture notes
│   └── DESIGN.md                  # Visual & interaction design specification
├── scripts/
│   └── check-bundle-size.mjs      # Enforced gzip bundle budget gate
├── src/
│   ├── engine/
│   │   ├── ast/expressionEditor.ts     # 2D Natural Textbook cursor, smart DEL/FRAC, INS/OVR, Goto
│   │   ├── parser/                     # tokenizer.ts, 10-level precedenceParser.ts, CalcError taxonomy
│   │   ├── exact/                      # 24-digit decimalMath.ts & exactField.ts Q(√d1, √d2) ∪ Qπ
│   │   ├── calculus.ts                 # Adaptive G7-K15 + Tanh-Sinh, Hybrid Brent–Newton, Ridders d/dx
│   │   ├── evaluator.ts & formatting.ts
│   │   └── {complex,baseN,matrix,vector,equations,stats,distributions,table,spreadsheet,utilities}.ts
│   ├── store/
│   │   ├── calculatorStore.ts     # Public Zustand barrel & pressKey dispatcher
│   │   ├── calculatorPersistence.ts # Battery-backed CMOS localStorage persistence
│   │   ├── handlers/              # 10 modular domain key handlers & typed state slices
│   │   └── trainerStore.ts        # Walkthrough & Auto-Play state machine
│   ├── visuals/adapters.ts        # Live 13-mode SVG visual adapters
│   ├── components/
│   │   ├── calculator/            # Chassis, Keypad, LcdScreen + screens/ (11 lazy-split LCD views)
│   │   └── {walkthrough,tricks,visuals,recorder,layout,common}/
│   ├── data/
│   │   ├── problems/              # 26 static bilingual JSON problems (16 High School + 10 Uni)
│   │   ├── tricks/                # 13 modular packs totaling 212 bilingual tricks
│   │   └── proceduralGenerator.ts # Lazy-loaded 10 seeded infinite problem generators
│   ├── i18n/                      # English (en.ts) & Vietnamese (vi.ts) dictionaries
│   └── types/                     # Strict TypeScript schemas (keyIds, calculator, problem)
├── tests/
│   ├── engine.test.ts             # Unit tests across all 13 engine modules (14)
│   ├── features.test.ts           # 10 procedural generators & 13 visual adapters (14)
│   ├── problems-replay.test.ts    # Auto-replays 26 problems + strict KaTeX on 212 tricks (30)
│   ├── fidelity-golden.test.ts    # 29 Golden Fidelity suites (140+ hardware-parity assertions)
│   ├── tricks-expansion-verify.test.ts # Automated keystroke & KaTeX verification for Trick Vault (82)
│   ├── mobile-keypad-modes.test.ts # Full virtual keypad verification for STAT/SHEET/VERIFY (8)
│   └── ui-dom.test.tsx            # Real DOM UI, keyboard, persistence & haptics tests (7)
├── cloudflare.config.ts           # Cloudflare Workers Static Assets SPA deployment config
└── .github/workflows/             # CI (ci.yml), Cloudflare Workers deploy (deploy-workers.yml) & Pages fallback (deploy.yml)
```

---

## 6. Quick Start & Deployment

### Local Development
> Requires **Node.js `>= 20.19.0`** and **npm `>= 10.0.0`**.

```bash
git clone https://github.com/Anledinhminh/SciCalc-Trainer.git
cd SciCalc-Trainer
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser.

### Automated Verification, Lint & Production Build
```bash
# Run full CI gate: ESLint 9 + strict TypeScript + 184/184 Vitest + Vite build + Bundle Budget
npm run check

# Or run individual steps:
npm run lint
npm run typecheck
npm test
npm run build && npm run check:bundle
```

### Production Deployment (Cloudflare Workers Static Assets)
- **Live Demo:** https://scicalc-trainer.minhan6099.workers.dev
- Configured out of the box with [cloudflare.config.ts](./cloudflare.config.ts) (`notFoundHandling: "single-page-application"`), [public/_headers](./public/_headers) (strict CSP + immutable `/assets/*` caching), and `@cloudflare/vite-plugin` in [vite.config.ts](./vite.config.ts):
  1. Authenticate with the Cloudflare CLI (`npx cf auth login`) and deploy with `npm run deploy` (`cf deploy`).
  2. For automated CI/CD on push to `main`, add `CLOUDFLARE_API_TOKEN` (and optional `CLOUDFLARE_ACCOUNT_ID`) in GitHub Repository Secrets — [.github/workflows/deploy-workers.yml](./.github/workflows/deploy-workers.yml) runs `npm run check` and deploys automatically.
  3. *(Optional)* A manual `workflow_dispatch` GitHub Pages fallback is preserved in [.github/workflows/deploy.yml](./.github/workflows/deploy.yml).

---

## 7. Contributing

Both the Problem Bank (`src/data/problems/`) and Trick Vault (`src/data/tricks/`) are cleanly decoupled as strictly typed static datasets:

1. Read the clean-origin content policy (100% original problems, zero copied commercial textbooks or exams, neutral non-trademarked terminology) in [CONTRIBUTING.md](./CONTRIBUTING.md).
2. Add a new bilingual (`en` & `vi`) JSON problem under `src/data/problems/` and register it in `src/data/problems/index.ts`, or add a recipe to the matching module under `src/data/tricks/`.
3. Run `npm run check` — Vitest automatically replays every keystroke in `expectedKeys` on the live `SC-X1` engine and validates every KaTeX formula before you open a Pull Request.

---

## 8. License, Governance & Legal Notices

- [LICENSE](./LICENSE) — **MIT License** (provided *"AS IS"* strictly for educational use).
- [LEGAL.md](./LEGAL.md) — Clean-room implementation statement, non-affiliation & trade dress disclaimer, and DMCA/copyright notice.
- [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) — Attributions for open-source dependencies (React, Vite, Tailwind CSS, KaTeX, `decimal.js`, `fraction.js`, `jstat`, Zustand, Lucide).
- [SECURITY.md](./SECURITY.md) · [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) · [CHANGELOG.md](./CHANGELOG.md)
