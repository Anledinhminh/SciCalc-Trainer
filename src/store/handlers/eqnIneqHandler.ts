import type { KeyId } from '../../types/keyIds';
import type { EqnSubMode, IneqOperator } from '../../types/calculator';
import { moveCursorRight, solveLinearSystem, solvePolynomial, solvePolynomialInequality } from '../../engine';
import type { CalculatorGet, CalculatorSet, EqnKind, KeyHandler } from './types';
import { appendExprBufferKey, getEqnCoeffCount, parseExprInput } from './helpers';

export function createEqnIneqActions(set: CalculatorSet, get: CalculatorGet) {
  return {
    setEqnKind: (kind: EqnKind) => set({ eqnKind: kind, eqnStage: 'SIZE' }),

    setEqnSubMode: (subMode: EqnSubMode) => {
      const count = getEqnCoeffCount(subMode);
      set({
        eqnKind: subMode.startsWith('SIMUL') ? 'SIMUL' : 'POLY',
        eqnSubMode: subMode,
        eqnStage: 'INPUT',
        eqnCoeffs: Array.from({ length: count }, () => ''),
        eqnActiveIdx: 0,
        eqnResults: [],
        eqnExtrema: [],
        eqnResultIdx: 0,
      });
    },

    setEqnCoeff: (idx: number, val: string) =>
      set((s) => {
        const next = [...s.eqnCoeffs];
        next[idx] = val;
        return { eqnCoeffs: next, eqnActiveIdx: idx };
      }),

    solveEqnNow: () => {
      const s = get();
      let nums: number[];
      try {
        nums = s.eqnCoeffs.map((c) => parseExprInput(c, s.variables, s.angleUnit, 0));
      } catch {
        set({ eqnStage: 'RESULT', eqnResults: ['\\text{Syntax ERROR}'], eqnExtrema: [], eqnResultIdx: 0 });
        return;
      }
      if (nums.some((n) => !Number.isFinite(n))) {
        set({ eqnStage: 'RESULT', eqnResults: ['\\text{Syntax ERROR}'], eqnExtrema: [], eqnResultIdx: 0 });
        return;
      }
      if (s.eqnSubMode.startsWith('SIMUL_')) {
        const n = s.eqnSubMode === 'SIMUL_2' ? 2 : s.eqnSubMode === 'SIMUL_3' ? 3 : 4;
        const mat: number[][] = [];
        const rhs: number[] = [];
        for (let r = 0; r < n; r++) {
          const row: number[] = [];
          for (let c = 0; c < n; c++) row.push(nums[r * (n + 1) + c]);
          mat.push(row);
          rhs.push(nums[r * (n + 1) + n]);
        }
        const sol = solveLinearSystem(mat, rhs);
        set({
          eqnStage: 'RESULT',
          eqnResults: sol.latexLines,
          eqnDecimalResults: sol.decimalLines ?? sol.latexLines,
          eqnExtrema: [],
          eqnExtremaDecimal: [],
          eqnDecimalMode: false,
          eqnResultIdx: 0,
          variables: sol.values && sol.values[0] !== undefined ? { ...s.variables, Ans: sol.values[0] } : s.variables,
        });
      } else {
        const sol = solvePolynomial(nums);
        const firstReal = sol.roots.find((r) => Math.abs(r.im) < 1e-9);
        set({
          eqnStage: 'RESULT',
          eqnResults: sol.latexLines,
          eqnDecimalResults: sol.decimalLines ?? sol.latexLines,
          eqnExtrema: sol.extrema ?? [],
          eqnExtremaDecimal: sol.extremaDecimal ?? sol.extrema ?? [],
          eqnDecimalMode: false,
          eqnResultIdx: 0,
          variables: firstReal ? { ...s.variables, Ans: firstReal.re } : s.variables,
        });
      }
    },

    setIneqConfig: (degree: 2 | 3 | 4, op: IneqOperator) =>
      set({
        ineqDegree: degree,
        ineqOp: op,
        ineqStage: 'INPUT',
        ineqCoeffs: Array.from({ length: degree + 1 }, () => ''),
        ineqActiveIdx: 0,
        ineqResultText: '',
        ineqResultLatex: '',
      }),

    setIneqCoeff: (idx: number, val: string) =>
      set((s) => {
        const next = [...s.ineqCoeffs];
        next[idx] = val;
        return { ineqCoeffs: next, ineqActiveIdx: idx };
      }),

    solveIneqNow: () => {
      const s = get();
      try {
        const nums = s.ineqCoeffs.map((c) => parseExprInput(c, s.variables, s.angleUnit, 0));
        const sol = solvePolynomialInequality(nums, s.ineqOp);
        set({ ineqStage: 'RESULT', ineqResultText: sol.text, ineqResultLatex: sol.latex });
      } catch {
        set({ ineqStage: 'RESULT', ineqResultText: 'Syntax ERROR', ineqResultLatex: '\\text{Syntax ERROR}' });
      }
    },
  };
}

export const handleEqnIneqKey: KeyHandler = (keyId, s, set) => {
  if (s.mode === 'EQN') {
    if (keyId === 'KEY_AC') {
      if (s.eqnStage === 'RESULT') {
        set({ eqnStage: 'INPUT', eqnResultIdx: 0, eqnDecimalMode: false });
      } else if (s.eqnStage === 'INPUT' && (s.eqnCoeffs[s.eqnActiveIdx] ?? '') !== '') {
        s.setEqnCoeff(s.eqnActiveIdx, '');
      } else {
        set({ eqnStage: 'TYPE', eqnResults: [], eqnDecimalResults: [], eqnExtrema: [], eqnExtremaDecimal: [], eqnResultIdx: 0 });
      }
      return true;
    }
    if (s.eqnStage === 'TYPE') {
      if (keyId === 'KEY_1') s.setEqnKind('SIMUL');
      else if (keyId === 'KEY_2') s.setEqnKind('POLY');
      return true;
    }
    if (s.eqnStage === 'SIZE') {
      if (keyId === 'KEY_2') s.setEqnSubMode(s.eqnKind === 'SIMUL' ? 'SIMUL_2' : 'POLY_2');
      else if (keyId === 'KEY_3') s.setEqnSubMode(s.eqnKind === 'SIMUL' ? 'SIMUL_3' : 'POLY_3');
      else if (keyId === 'KEY_4') s.setEqnSubMode(s.eqnKind === 'SIMUL' ? 'SIMUL_4' : 'POLY_4');
      return true;
    }
    if (s.eqnStage === 'RESULT') {
      const totalLines = s.eqnResults.length + s.eqnExtrema.length;
      if (keyId === 'KEY_EXE' || keyId === 'KEY_DOWN') {
        if (s.eqnResultIdx + 1 < totalLines) set({ eqnResultIdx: s.eqnResultIdx + 1 });
        else set({ eqnStage: 'INPUT', eqnActiveIdx: 0, eqnResultIdx: 0 });
      } else if (keyId === 'KEY_UP') {
        set({ eqnResultIdx: Math.max(0, s.eqnResultIdx - 1) });
      }
      return true;
    }
    const cur = s.eqnCoeffs[s.eqnActiveIdx] ?? '';
    if (keyId === 'KEY_DEL') { s.setEqnCoeff(s.eqnActiveIdx, cur.slice(0, -1)); return true; }
    if (keyId === 'KEY_EXE') {
      const nextIdx = s.eqnActiveIdx + 1;
      if (nextIdx >= s.eqnCoeffs.length) s.solveEqnNow();
      else set({ eqnActiveIdx: nextIdx });
      return true;
    }
    if (keyId === 'KEY_LEFT') { set({ eqnActiveIdx: Math.max(0, s.eqnActiveIdx - 1) }); return true; }
    if (keyId === 'KEY_RIGHT') {
      // Advance unclosed template (e.g. frac(1,3 -> frac(1,3)) first, else move to next coeff
      if (cur.includes('(') && (cur.match(/\(/g)?.length ?? 0) > (cur.match(/\)/g)?.length ?? 0)) {
        s.setEqnCoeff(s.eqnActiveIdx, moveCursorRight(cur, cur.length).expression);
      } else {
        set({ eqnActiveIdx: Math.min(s.eqnCoeffs.length - 1, s.eqnActiveIdx + 1) });
      }
      return true;
    }
    if (s.eqnSubMode.startsWith('SIMUL_') && (keyId === 'KEY_UP' || keyId === 'KEY_DOWN')) {
      const cols = s.eqnSubMode === 'SIMUL_2' ? 3 : s.eqnSubMode === 'SIMUL_3' ? 4 : 5;
      const delta = keyId === 'KEY_DOWN' ? cols : -cols;
      const next = s.eqnActiveIdx + delta;
      if (next >= 0 && next < s.eqnCoeffs.length) set({ eqnActiveIdx: next });
      return true;
    }
    const nextVal = appendExprBufferKey(cur, keyId, s.shiftActive, s.alphaActive);
    if (nextVal !== null) {
      s.setEqnCoeff(s.eqnActiveIdx, nextVal);
      set({ shiftActive: false, alphaActive: false });
    }
    return true;
  }

  if (s.mode === 'INEQ') {
    if (keyId === 'KEY_AC') {
      if (s.ineqStage === 'INPUT' && (s.ineqCoeffs[s.ineqActiveIdx] ?? '') !== '') {
        s.setIneqCoeff(s.ineqActiveIdx, '');
      } else {
        set({ ineqStage: 'DEGREE', ineqResultText: '', ineqResultLatex: '' });
      }
      return true;
    }
    if (s.ineqStage === 'DEGREE') {
      if (keyId === 'KEY_2') set({ ineqDegree: 2, ineqStage: 'OP' });
      else if (keyId === 'KEY_3') set({ ineqDegree: 3, ineqStage: 'OP' });
      else if (keyId === 'KEY_4') set({ ineqDegree: 4, ineqStage: 'OP' });
      return true;
    }
    if (s.ineqStage === 'OP') {
      const opMap: Partial<Record<KeyId, IneqOperator>> = { KEY_1: '>', KEY_2: '<', KEY_3: '>=', KEY_4: '<=' };
      if (opMap[keyId]) s.setIneqConfig(s.ineqDegree, opMap[keyId]!);
      return true;
    }
    if (s.ineqStage === 'RESULT') {
      if (keyId === 'KEY_EXE') set({ ineqStage: 'INPUT', ineqActiveIdx: 0 });
      return true;
    }
    const cur = s.ineqCoeffs[s.ineqActiveIdx] ?? '';
    if (keyId === 'KEY_DEL') { s.setIneqCoeff(s.ineqActiveIdx, cur.slice(0, -1)); return true; }
    if (keyId === 'KEY_LEFT') { set({ ineqActiveIdx: Math.max(0, s.ineqActiveIdx - 1) }); return true; }
    if (keyId === 'KEY_RIGHT') {
      if (cur.includes('(') && (cur.match(/\(/g)?.length ?? 0) > (cur.match(/\)/g)?.length ?? 0)) {
        s.setIneqCoeff(s.ineqActiveIdx, moveCursorRight(cur, cur.length).expression);
      } else {
        set({ ineqActiveIdx: Math.min(s.ineqCoeffs.length - 1, s.ineqActiveIdx + 1) });
      }
      return true;
    }
    if (keyId === 'KEY_EXE') {
      const nextIdx = s.ineqActiveIdx + 1;
      if (nextIdx >= s.ineqCoeffs.length) s.solveIneqNow();
      else set({ ineqActiveIdx: nextIdx });
      return true;
    }
    const nextVal = appendExprBufferKey(cur, keyId, s.shiftActive, s.alphaActive);
    if (nextVal !== null) {
      s.setIneqCoeff(s.ineqActiveIdx, nextVal);
      set({ shiftActive: false, alphaActive: false });
    }
    return true;
  }

  return false;
};
