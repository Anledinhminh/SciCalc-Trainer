import { describe, it, expect, beforeEach } from 'vitest';
import { PROBLEMS } from '../src/data/problems';
import { ALL_KEY_IDS } from '../src/types/keyIds';
import { useCalculatorStore } from '../src/store/calculatorStore';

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
    default:
      return '';
  }
}

describe('Automated Keystroke Replay Verification for All 12 JSON Problems', () => {
  beforeEach(() => {
    useCalculatorStore.getState().resetAll();
  });

  it('contains at least 12 valid bilingual High School & University problems', () => {
    expect(PROBLEMS.length).toBeGreaterThanOrEqual(12);
    const hsCount = PROBLEMS.filter((p) => p.level === 'high_school').length;
    const uniCount = PROBLEMS.filter((p) => p.level === 'university').length;
    expect(hsCount).toBeGreaterThanOrEqual(6);
    expect(uniCount).toBeGreaterThanOrEqual(5);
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
});
