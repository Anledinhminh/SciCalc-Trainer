import { describe, it, expect, beforeEach } from 'vitest';
import katex from 'katex';
import { PROBLEMS } from '../src/data/problems';
import { CALCULATOR_TRICKS } from '../src/data/tricks';
import { ALL_KEY_IDS } from '../src/types/keyIds';
import { useCalculatorStore } from '../src/store/calculatorStore';
import { exprToLatex } from '../src/engine';

const VALID_KEY_SET = new Set<string>(ALL_KEY_IDS);

function getComparableOutput(): string {
  const s = useCalculatorStore.getState();
  switch (s.mode) {
    case 'COMP':
    case 'CMPLX':
      return `${s.result?.decimal ?? ''} ${s.result?.displayLatex ?? ''} ${s.statusMessage ?? ''}`;
    case 'TABLE':
      return `MAX:${s.tableMaxRow?.fx ?? ''}|MIN:${s.tableMinRow?.fx ?? ''}|SIGNS:${s.tableSignChanges.length}`;
    case 'EQN':
      return s.eqnResults.join(' | ');
    case 'INEQ':
      return `${s.ineqResultText} ${s.ineqResultLatex}`;
    case 'MATRIX':
      return `${s.matrixResultLabel} ${s.matrixResultLatex}`;
    case 'VECTOR':
      return `${s.vectorResultLabel} ${s.vectorResultLatex}`;
    case 'DIST':
      return s.distResult !== null ? s.distResult.toFixed(6) : s.distError ?? '';
    case 'BASE_N':
      return `${s.baseNResult.dec} ${s.baseNResult.hex} ${s.baseNResult.bin}`;
    case 'STAT':
      return s.statResult ? `n=${s.statResult.n} mean=${s.statResult.meanX}` : '';
    case 'RATIO':
      return s.ratioResultLatex;
    default:
      return '';
  }
}

describe('Automated Keystroke Replay Verification for All 26 JSON Problems & 212 Trick Vault Entries', () => {
  beforeEach(() => {
    useCalculatorStore.getState().resetAll();
  });

  it('contains at least 26 valid bilingual High School & University problems and 212+ verified Trick Vault recipes with zero KaTeX errors', () => {
    expect(PROBLEMS.length).toBeGreaterThanOrEqual(26);
    const hsCount = PROBLEMS.filter((p) => p.level === 'high_school').length;
    const uniCount = PROBLEMS.filter((p) => p.level === 'university').length;
    expect(hsCount).toBeGreaterThanOrEqual(16);
    expect(uniCount).toBeGreaterThanOrEqual(10);

    expect(CALCULATOR_TRICKS.length).toBeGreaterThanOrEqual(212);
    const vdcCount = CALCULATOR_TRICKS.filter((t) => t.speedTag === 'vdc').length;
    const uniTrickCount = CALCULATOR_TRICKS.filter((t) => t.level === 'university').length;
    expect(vdcCount).toBeGreaterThanOrEqual(50);
    expect(uniTrickCount).toBeGreaterThanOrEqual(90);

    const problemIds = new Set(PROBLEMS.map((p) => p.id));
    const seenIds = new Set<string>();
    const seenCodes = new Set<string>();
    const mathRegex = /\$([^$]+)\$/g;

    for (const tr of CALCULATOR_TRICKS) {
      expect(seenIds.has(tr.id), `Duplicate trick id: ${tr.id}`).toBe(false);
      expect(seenCodes.has(tr.code), `Duplicate trick code: ${tr.code}`).toBe(false);
      seenIds.add(tr.id);
      seenCodes.add(tr.code);

      expect(tr.title.vi.trim().length).toBeGreaterThan(0);
      expect(tr.title.en.trim().length).toBeGreaterThan(0);
      for (const kId of tr.keySequence) {
        expect(VALID_KEY_SET.has(kId), `Invalid keyId "${kId}" in trick ${tr.id}`).toBe(true);
      }
      if (tr.linkedProblemId) {
        expect(problemIds.has(tr.linkedProblemId), `Missing linked problem ${tr.linkedProblemId}`).toBe(true);
      }

      // Strictly compile EVERY inline $...$ KaTeX formula in VI & EN across all 108 tricks!
      const texts = [
        tr.title.vi, tr.title.en,
        tr.trigger.vi, tr.trigger.en,
        tr.procedure.vi, tr.procedure.en,
        tr.trapWarning.vi, tr.trapWarning.en,
      ];
      for (const txt of texts) {
        let m: RegExpExecArray | null;
        mathRegex.lastIndex = 0;
        while ((m = mathRegex.exec(txt)) !== null) {
          const formula = m[1];
          expect(
            () => katex.renderToString(formula, { throwOnError: true, strict: false }),
            `KaTeX error in trick ${tr.id}: "${formula}"`
          ).not.toThrow();
        }
      }
    }

    // Strict KaTeX stress-test on tricky exponent edge cases (with cursor!)
    const trickyExprs = [
      'X^3-3X^2+2',
      'X^3-3X^2+',
      'X^2^2',
      'e^(X^3)',
      'e^(',
      '1*10^',
      'int(e^(-2X),0,15',
      'frac(2X^3-1,X^2-3',
    ];
    for (const expr of trickyExprs) {
      const latex = exprToLatex(expr, true);
      expect(
        () => katex.renderToString(latex, { throwOnError: true, strict: false }),
        `KaTeX error on "${expr}" -> "${latex}"`
      ).not.toThrow();
    }
  });

  for (const problem of PROBLEMS) {
    it(`replays all steps cleanly for [${problem.id}]`, () => {
      const store = useCalculatorStore.getState();
      store.resetAll();

      // Schema completeness check (VI + EN)
      expect(problem.title.vi.trim().length).toBeGreaterThan(0);
      expect(problem.title.en.trim().length).toBeGreaterThan(0);
      expect(problem.options.length).toBe(4);
      expect(problem.steps.length).toBeGreaterThan(0);

      for (const step of problem.steps) {
        for (const keyId of step.expectedKeys) {
          expect(VALID_KEY_SET.has(keyId), `Invalid keyId "${keyId}" in ${problem.id}`).toBe(true);
          useCalculatorStore.getState().pressKey(keyId);

          // Regression guard: EVERY intermediate LCD expression (with cursor!) MUST compile cleanly in KaTeX (0 red errors!)
          const cur = useCalculatorStore.getState();
          const activeExpr =
            cur.mode === 'TABLE'
              ? cur.tableStage === 'GX'
                ? cur.tableGx
                : cur.tableFx
              : cur.expression;
          if (activeExpr) {
            const latexWithCursor = exprToLatex(activeExpr, true);
            expect(
              () => katex.renderToString(latexWithCursor, { throwOnError: true, strict: false }),
              `KaTeX error on "${activeExpr}" -> "${latexWithCursor}" in ${problem.id}`
            ).not.toThrow();
          }
        }

        const state = useCalculatorStore.getState();
        if (step.verifyMode) {
          expect(state.mode).toBe(step.verifyMode);
        }
        if (step.verifyOutputContains) {
          const actual = getComparableOutput();
          expect(actual).toContain(step.verifyOutputContains);
        }
      }

      // Verify CALC & SOLVE problems record calculation history
      if (problem.id === 'hs-01-calc-log' || problem.id === 'hs-04-solve-sto') {
        expect(useCalculatorStore.getState().history.length).toBeGreaterThan(0);
      }
    });
  }

  it('supports authentic 580-class hardware behaviors (Ans chaining, M+/M-, DMS, SETUP, D-pad MENU, ▲ Replay)', () => {
    const press = (k: Parameters<ReturnType<typeof useCalculatorStore.getState>['pressKey']>[0]) =>
      useCalculatorStore.getState().pressKey(k);

    useCalculatorStore.getState().resetAll();

    // 1. Ans chaining: 5 = -> + 3 = => 8
    press('KEY_5');
    press('KEY_EXE');
    expect(Number(useCalculatorStore.getState().result?.raw)).toBe(5);
    press('KEY_ADD');
    press('KEY_3');
    press('KEY_EXE');
    expect(Number(useCalculatorStore.getState().result?.raw)).toBe(8);

    // 2. M+ / SHIFT M-: add 8 to M, then subtract 2 -> M = 6
    press('KEY_MPLUS');
    expect(useCalculatorStore.getState().variables.M).toBe(8);
    press('KEY_2');
    press('KEY_EXE');
    press('KEY_SHIFT');
    press('KEY_MPLUS');
    expect(useCalculatorStore.getState().variables.M).toBe(6);

    // 3. DMS toggle (SHIFT + S⇔D): 1.5 -> 1° 30' 0''
    press('KEY_1');
    press('KEY_DOT');
    press('KEY_5');
    press('KEY_EXE');
    press('KEY_SHIFT');
    press('KEY_SD');
    expect(useCalculatorStore.getState().result?.displayLatex).toContain("30'");

    // 4. SHIFT + MENU opens SETUP, KEY_1 selects DEG
    press('KEY_SHIFT');
    press('KEY_MODE');
    expect(useCalculatorStore.getState().setupOpen).toBe(true);
    press('KEY_1');
    expect(useCalculatorStore.getState().angleUnit).toBe('DEG');

    // 5. D-pad navigation in MENU icon grid: MENU -> RIGHT -> EXE selects CMPLX
    press('KEY_MODE');
    press('KEY_RIGHT');
    press('KEY_EXE');
    expect(useCalculatorStore.getState().mode).toBe('CMPLX');

    // 6. ▲ Replay recalls previous expression in COMP
    press('KEY_ON');
    expect(useCalculatorStore.getState().mode).toBe('COMP');
    press('KEY_UP');
    expect(useCalculatorStore.getState().expression).toBe('1.5');
  });

  it('reproduces authentic 580-class screen flows across EQN, MATRIX OPTN, VECTOR OPTN, CMPLX OPTN, STAT OPTN, DIST pagination, and SOLVE L-R', () => {
    const press = (k: Parameters<ReturnType<typeof useCalculatorStore.getState>['pressKey']>[0]) =>
      useCalculatorStore.getState().pressKey(k);

    useCalculatorStore.getState().resetAll();

    // 1. EQN: MENU -> 9 -> 2 (Poly) -> 2 (Deg 2): x^2 - 3x + 2 = 0 -> steps through x1=2, x2=1
    press('KEY_MODE');
    press('KEY_9');
    expect(useCalculatorStore.getState().eqnStage).toBe('TYPE');
    press('KEY_2');
    expect(useCalculatorStore.getState().eqnStage).toBe('SIZE');
    press('KEY_2');
    expect(useCalculatorStore.getState().eqnStage).toBe('INPUT');
    press('KEY_1'); press('KEY_EXE');
    press('KEY_NEG'); press('KEY_3'); press('KEY_EXE');
    press('KEY_2'); press('KEY_EXE');
    expect(useCalculatorStore.getState().eqnStage).toBe('RESULT');
    expect(useCalculatorStore.getState().eqnResultIdx).toBe(0);
    press('KEY_EXE');
    expect(useCalculatorStore.getState().eqnResultIdx).toBe(1);

    // 2. CMPLX context-sensitive OPTN: MENU -> 2 -> OPTN -> 2 (conj) -> 3+4i ) = => 3 - 4i
    press('KEY_MODE'); press('KEY_2');
    press('KEY_OPTN');
    expect(useCalculatorStore.getState().optnOpen).toBe(true);
    expect(useCalculatorStore.getState().optnTab).toBe('mode');
    press('KEY_2'); // conj(
    press('KEY_3'); press('KEY_ADD'); press('KEY_4'); press('KEY_I'); press('KEY_RPAREN'); press('KEY_EXE');
    expect(useCalculatorStore.getState().result?.decimal).toBe('3 - 4i');
    // OPTN -> 5 switches to polar r∠θ
    press('KEY_OPTN'); press('KEY_5');
    expect(useCalculatorStore.getState().result?.displayLatex).toContain('\\angle');

    // 3. STAT: MENU -> 6 -> 1 (1-Var) -> OPTN -> 2 (Calc) -> RESULT
    press('KEY_MODE'); press('KEY_6');
    expect(useCalculatorStore.getState().statStage).toBe('SELECT');
    press('KEY_1');
    expect(useCalculatorStore.getState().statStage).toBe('DATA');
    press('KEY_OPTN'); press('KEY_2');
    expect(useCalculatorStore.getState().statStage).toBe('RESULT');
    expect(useCalculatorStore.getState().statResult?.n).toBeGreaterThan(0);

    // 4. DIST pagination: MENU -> 7 -> DOWN switches page 0 -> 1, KEY_2 picks POISSON_PD
    press('KEY_MODE'); press('KEY_7');
    expect(useCalculatorStore.getState().distPage).toBe(0);
    press('KEY_DOWN');
    expect(useCalculatorStore.getState().distPage).toBe(1);
    press('KEY_2');
    expect(useCalculatorStore.getState().distType).toBe('POISSON_PD');
    expect(useCalculatorStore.getState().distStage).toBe('INPUT');

    // 5. SOLVE shows authentic 2-line x = ... and L - R = 0
    press('KEY_ON');
    press('KEY_2'); press('KEY_X'); press('KEY_ALPHA'); press('KEY_CALC'); press('KEY_6');
    press('KEY_SHIFT'); press('KEY_CALC'); press('KEY_1'); press('KEY_EXE');
    expect(useCalculatorStore.getState().result?.displayLatex).toContain('\\text{L}-\\text{R} &= 0');
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(3, 8);
  });

  it('verifies all remaining modes & printed SHIFT keys (Pol/Rec, d/c, RCL, CLR, BASE-N, INEQ, SPREADSHEET, RATIO, VERIFY)', () => {
    const press = (k: Parameters<ReturnType<typeof useCalculatorStore.getState>['pressKey']>[0]) =>
      useCalculatorStore.getState().pressKey(k);

    useCalculatorStore.getState().resetAll();

    // 1. Pol(3, 4) in DEG -> r = 5 -> X = 5, Y ≈ 53.13°
    press('KEY_SHIFT'); press('KEY_MODE'); press('KEY_1'); // DEG
    press('KEY_SHIFT'); press('KEY_ADD'); // Pol(
    press('KEY_3'); press('KEY_SHIFT'); press('KEY_RPAREN'); // ,
    press('KEY_4'); press('KEY_RPAREN'); press('KEY_EXE');
    expect(useCalculatorStore.getState().variables.X).toBeCloseTo(5, 8);
    expect(useCalculatorStore.getState().variables.Y).toBeCloseTo(53.1301, 3);

    // 2. SHIFT + STO (RCL) -> KEY_RPAREN (X) recalls 5
    press('KEY_SHIFT'); press('KEY_STO');
    expect(useCalculatorStore.getState().rclOpen).toBe(true);
    press('KEY_RPAREN');
    expect(useCalculatorStore.getState().rclOpen).toBe(false);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(5, 8);

    // 3. SHIFT + □/□ (d/c mixed fraction): 7 / 2 = -> 7/2 -> SHIFT + FRAC -> 3\frac{1}{2}
    press('KEY_AC');
    press('KEY_7'); press('KEY_DIV'); press('KEY_2'); press('KEY_EXE');
    expect(useCalculatorStore.getState().result?.displayLatex).toBe('\\frac{7}{2}');
    press('KEY_SHIFT'); press('KEY_FRAC');
    expect(useCalculatorStore.getState().result?.displayLatex).toBe('3\\frac{1}{2}');

    // 4. SHIFT + 9 (CLR) -> 2 -> = (Confirm) clears memory (X resets to 0)
    press('KEY_SHIFT'); press('KEY_9');
    expect(useCalculatorStore.getState().clrOpen).toBe(true);
    press('KEY_2');
    expect(useCalculatorStore.getState().clrPendingChoice).toBe(2);
    press('KEY_EXE');
    expect(useCalculatorStore.getState().variables.X).toBe(0);

    // 5. BASE-N (MENU -> 3) hardware base keys (x^□ = HEX, x² = DEC) + OPTN AND
    press('KEY_MODE'); press('KEY_3');
    press('KEY_POW'); // HEX
    expect(useCalculatorStore.getState().baseN).toBe('HEX');
    press('KEY_TAN'); press('KEY_TAN'); // FF
    press('KEY_EXE');
    expect(useCalculatorStore.getState().baseNResult.dec).toBe('255');
    press('KEY_OPTN'); press('KEY_1'); // AND
    expect(useCalculatorStore.getState().baseNExpr).toContain('AND');

    // 6. INEQ (MENU -> A -> 2 -> 4 (<=)): x^2 - 5x + 6 <= 0 -> [2; 3]
    press('KEY_MODE'); press('KEY_A');
    press('KEY_2'); press('KEY_4');
    press('KEY_1'); press('KEY_EXE');
    press('KEY_NEG'); press('KEY_5'); press('KEY_EXE');
    press('KEY_6'); press('KEY_EXE');
    expect(useCalculatorStore.getState().ineqStage).toBe('RESULT');
    expect(useCalculatorStore.getState().ineqResultText).toBe('[2; 3]');

    // 7. SPREADSHEET (MENU -> B): D-pad navigation A1 -> B1 -> B2
    press('KEY_MODE'); press('KEY_B');
    press('KEY_RIGHT'); press('KEY_DOWN');
    expect(useCalculatorStore.getState().sheetSelectedCell).toBe('B2');

    // 8. RATIO (MENU -> C -> 2 (A:B = C:X)): 3 : 4 = 9 : X -> X = 12
    press('KEY_MODE'); press('KEY_C');
    expect(useCalculatorStore.getState().ratioStage).toBe('SELECT');
    press('KEY_2');
    press('KEY_3'); press('KEY_EXE');
    press('KEY_4'); press('KEY_EXE');
    press('KEY_9'); press('KEY_EXE');
    expect(useCalculatorStore.getState().ratioStage).toBe('RESULT');
    expect(useCalculatorStore.getState().ratioResultLatex).toBe('X = 12');

    // 9. VERIFY (MENU -> D): OPTN -> 4 (<) + EXE -> TRUE (sqrt(2)+sqrt(3) < sqrt(10))
    press('KEY_MODE'); press('KEY_D');
    press('KEY_OPTN'); press('KEY_4');
    expect(useCalculatorStore.getState().verifyOp).toBe('<');
    press('KEY_EXE');
    expect(useCalculatorStore.getState().verifyVerdict).toBe(true);

    // 10. Authentic postfix x! (5! = 120), infix nPr (5P2 = 20), infix nCr (5C2 = 10) & AC closes COMP OPTN
    press('KEY_ON');
    press('KEY_5'); press('KEY_SHIFT'); press('KEY_LPAREN'); press('KEY_EXE');
    expect(Number(useCalculatorStore.getState().result?.raw)).toBe(120);

    press('KEY_5'); press('KEY_SHIFT'); press('KEY_MUL'); press('KEY_2'); press('KEY_EXE');
    expect(Number(useCalculatorStore.getState().result?.raw)).toBe(20);

    press('KEY_5'); press('KEY_SHIFT'); press('KEY_DIV'); press('KEY_2'); press('KEY_EXE');
    expect(Number(useCalculatorStore.getState().result?.raw)).toBe(10);

    press('KEY_OPTN');
    expect(useCalculatorStore.getState().optnOpen).toBe(true);
    press('KEY_AC');
    expect(useCalculatorStore.getState().optnOpen).toBe(false);
  });
});
