# Contributing to SciCalc-Trainer / Hướng dẫn Đóng góp

We welcome clean, original problem sets (both High School / THPT and University levels) and bug fixes!

## Rules for Contributing Problems (Mandatory)
1. **Clean Original Content Only:** Every problem in `src/data/problems/` must be newly authored or have freshly generated coefficients/scenarios based on public standard curricula. **Never copy verbatim from commercial textbooks, paid courses, or copyrighted mock exams.**
2. **Bilingual Required:** Include both Vietnamese (`vi`) and English (`en`) fields (`title`, `statementLatex`, `trickSummary`, `steps[].title`, `steps[].explanation`).
3. **Keystroke Verification Required:** Every step's `expectedKeys` must use valid `KeyId` values from `src/types/keyIds.ts` and pass the automated replay test suite (`npm test`).
4. **Neutral Terminology:** Do not use trademarked calculator brand names inside problem statements, titles, or hints.

## How to Add a Problem
1. Create or update a JSON problem file under `src/data/problems/` following `src/types/problem.ts`.
2. Register it in `src/data/problems/index.ts`.
3. Run `npm test` and `npm run build` — all engine tests and automated keystroke-replay tests must pass with zero errors.
4. Open a Pull Request clearly stating that your submission is original and licensed under the MIT License.
