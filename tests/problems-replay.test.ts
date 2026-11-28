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
});
