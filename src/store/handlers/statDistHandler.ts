import type { KeyId } from '../../types/keyIds';
import type { DistTail, DistType, StatResult, StatRow, StatSubMode } from '../../types/calculator';
import {
  computeDistribution,
  computeInverseDistributionBounds,
  computeStatistics,
  evaluateComp,
  evaluateNumeric,
  formatNumber,
  predictStatX,
  predictStatY,
} from '../../engine';
import type { CalculatorGet, CalculatorSet, CalculatorState, KeyHandler, StatColKey } from './types';
import { appendExprBufferKey, CHAIN_OPERATORS, getDistParamKeys, parseExprInput } from './helpers';

const DIST_TAILS: readonly DistTail[] = ['LEFT', 'CENTER', 'RIGHT'];

function substituteStatTokens(expr: string, sr: StatResult, vars: CalculatorState['variables'], angleUnit: CalculatorState['angleUnit']): string {
  let out = expr;
  // Evaluate ŷ(...) and x̂(...) calls via fitted regression model
  out = out.replace(/ŷ\(([^()]+)\)/g, (_m, inner: string) => {
    if (!sr.regression) throw new Error('Math ERROR');
    const v = evaluateNumeric(inner, vars, angleUnit);
    return `(${predictStatY(sr.regression, v)})`;
  });
  out = out.replace(/x̂\(([^()]+)\)/g, (_m, inner: string) => {
    if (!sr.regression) throw new Error('Math ERROR');
    const v = evaluateNumeric(inner, vars, angleUnit);
    return `(${predictStatX(sr.regression, v)})`;
  });
  const map: Array<[string, number | undefined]> = [
    ['Σx²', sr.sumX2],
    ['Σy²', sr.sumY2],
    ['Σxy', sr.sumXY],
    ['Σx', sr.sumX],
    ['Σy', sr.sumY],
    ['σx', sr.popStdX],
    ['sx', sr.sampleStdX],
    ['σy', sr.popStdY],
    ['sy', sr.sampleStdY],
    ['x̄', sr.meanX],
    ['ȳ', sr.meanY],
    ['Med', sr.median],
    ['Q1', sr.q1],
    ['Q3', sr.q3],
    ['n', sr.n],
    ['regA', sr.regression?.a],
    ['regB', sr.regression?.b],
    ['regC', sr.regression?.c],
    ['regR', sr.regression?.r],
  ];
  for (const [tok, val] of map) {
    if (out.includes(tok)) {
      if (val === undefined || !Number.isFinite(val)) throw new Error('Math ERROR');
      out = out.split(tok).join(`(${val})`);
    }
  }
  return out;
}

export function getStatColumns(subMode: StatSubMode, freqEnabled: boolean): StatColKey[] {
  if (subMode === '1_VAR_GROUPED') return ['x', 'upperBound', 'freq'];
  if (subMode.startsWith('2_VAR')) {
    return freqEnabled ? ['x', 'y', 'freq'] : ['x', 'y'];
  }
  return freqEnabled ? ['x', 'freq'] : ['x'];
}

function commitStatBuffer(
  s: CalculatorState,
  set: CalculatorSet
): { rows: StatRow[]; ok: boolean } {
  if (s.statCellBuffer.trim() === '') return { rows: s.statRows, ok: true };
  try {
    const val = parseExprInput(s.statCellBuffer, s.variables, s.angleUnit);
    if (!Number.isFinite(val)) {
      set({ statusMessage: 'Syntax ERROR' });
      return { rows: s.statRows, ok: false };
    }
    const { row, col } = s.statEditCell;
    const nextRows = s.statRows.map((r) => ({ ...r }));
    while (nextRows.length <= row) {
      const prev = nextRows[nextRows.length - 1];
      const defaultX = prev ? prev.x + 10 : 0;
      nextRows.push({ x: defaultX, upperBound: defaultX + 10, y: 0, freq: 1 });
    }
    const target = { ...nextRows[row] };
    if (col === 'x') target.x = val;
    else if (col === 'upperBound') target.upperBound = val;
    else if (col === 'y') target.y = val;
    else target.freq = val;
    nextRows[row] = target;
    set({ statRows: nextRows, statCellBuffer: '', statusMessage: null });
    return { rows: nextRows, ok: true };
  } catch {
    set({ statusMessage: 'Syntax ERROR' });
    return { rows: s.statRows, ok: false };
  }
}

export function createStatDistActions(set: CalculatorSet, get: CalculatorGet) {
  return {
    setStatSubMode: (subMode: StatSubMode) =>
      set({
        statSubMode: subMode,
        statStage: 'DATA',
        statEditCell: { row: 0, col: 'x' },
        statCellBuffer: '',
        statResult: null,
        statPredictResult: null,
        optnOpen: false,
      }),

    setStatRows: (rows: StatRow[]) =>
      set((s) => ({
        statRows: rows,
        statEditCell: {
          ...s.statEditCell,
          row: Math.min(s.statEditCell.row, rows.length),
        },
      })),

    computeStatNow: () => {
      const s = get();
      const { rows, ok } = commitStatBuffer(s, set);
      if (!ok) return;
      try {
        const res = computeStatistics(rows, s.statSubMode, s.statFreqEnabled);
        set({ statStage: 'RESULT', statResult: res, statPredictResult: null, optnOpen: false, statusMessage: null });
      } catch (err) {
        set({ statusMessage: err instanceof Error ? err.message : 'Data ERROR' });
      }
    },

    predictStatNow: (kind: 'Y_HAT' | 'X_HAT', inputVal: number) => {
      const s = get();
      const reg = s.statResult?.regression;
      if (!reg) {
        set({ statPredictResult: 'No regression model' });
        return;
      }
      try {
        const out = kind === 'Y_HAT' ? predictStatY(reg, inputVal) : predictStatX(reg, inputVal);
        const label = kind === 'Y_HAT' ? `ŷ(${formatNumber(inputVal, 5)}) = ${formatNumber(out, 7)}` : `x̂(${formatNumber(inputVal, 5)}) = ${formatNumber(out, 7)}`;
        set({ statPredictResult: label, variables: { ...s.variables, Ans: out } });
      } catch (err) {
        set({ statPredictResult: err instanceof Error ? err.message : 'Math ERROR' });
      }
    },

    selectDistType: (distType: DistType) => {
      const cfg = getDistParamKeys(distType);
      set({
        distType,
        distStage: 'INPUT',
        distParamKeys: cfg.keys,
        distParams: cfg.defaults,
        distActiveIdx: 0,
        distResult: null,
        distBounds: null,
        distError: null,
      });
    },

    setDistTail: (tail: DistTail) => set({ distTail: tail }),
    setDistParam: (key: string, val: string) => set((s) => ({ distParams: { ...s.distParams, [key]: val } })),

    computeDistNow: () => {
      const s = get();
      try {
        const parsed: Record<string, number> = {};
        for (const k of s.distParamKeys) {
          parsed[k] = parseExprInput(s.distParams[k] ?? '0', s.variables, s.angleUnit, 0);
        }
        if (s.distType === 'INV_NORMAL' || s.distType === 'STUDENT_T_INV') {
          const inv = computeInverseDistributionBounds(s.distType, parsed, s.distTail);
          set({
            distStage: 'RESULT',
            distResult: inv.value,
            distBounds: inv.lower !== undefined ? { lower: inv.lower, upper: inv.upper } : null,
            distError: null,
            variables: { ...s.variables, Ans: inv.value },
          });
        } else {
          const val = computeDistribution(s.distType, parsed, s.distTail);
          set({ distStage: 'RESULT', distResult: val, distBounds: null, distError: null, variables: { ...s.variables, Ans: val } });
        }
      } catch (err) {
        set({ distStage: 'RESULT', distResult: null, distBounds: null, distError: err instanceof Error ? err.message : 'Math ERROR' });
      }
    },
  };
}

export const handleStatDistKey: KeyHandler = (keyId, s, set) => {
  if (s.mode === 'STAT') {
    if (keyId === 'KEY_AC') {
      if (s.statStage === 'DATA' && s.statCellBuffer !== '') {
        set({ statCellBuffer: '' });
        return true;
      }
      if (s.statStage === 'DATA' || s.statStage === 'RESULT') {
        // Authentic 580: AC from DATA/RESULT enters STAT Calc screen PRESERVING all data!
        let nextRes = s.statResult;
        try {
          nextRes = computeStatistics(s.statRows, s.statSubMode, s.statFreqEnabled);
        } catch {
          // Keep existing statResult if empty
        }
        set({ statStage: 'CALC', statResult: nextRes, statCalcExpr: '', statCalcResult: null, statCalcJustEvaluated: false, statusMessage: null });
        return true;
      }
      if (s.statStage === 'CALC') {
        set({ statCalcExpr: '', statCalcResult: null, statCalcJustEvaluated: false, statusMessage: null });
        return true;
      }
      set({ statStage: 'SELECT', statResult: null, statCellBuffer: '' });
      return true;
    }

    if (s.statStage === 'SELECT') {
      const smMap: Partial<Record<KeyId, StatSubMode>> = {
        KEY_1: '1_VAR', KEY_2: '2_VAR_LIN', KEY_3: '2_VAR_QUAD',
        KEY_4: '2_VAR_LOG', KEY_5: '2_VAR_EXP', KEY_6: '1_VAR_GROUPED',
        KEY_7: '2_VAR_ABEXP', KEY_8: '2_VAR_PWR', KEY_9: '2_VAR_INV',
      };
      if (smMap[keyId]) s.setStatSubMode(smMap[keyId]!);
      return true;
    }

    if (s.statStage === 'RESULT') {
      if (keyId === 'KEY_EXE') { set({ statStage: 'DATA' }); return true; }
      return true;
    }

    if (s.statStage === 'CALC') {
      if (keyId === 'KEY_DEL') {
        const statToks = ['Σx²', 'Σy²', 'Σxy', 'Σx', 'Σy', 'σx', 'sx', 'σy', 'sy', 'x̄', 'ȳ', 'Med', 'Q1', 'Q3', 'regA', 'regB', 'regC', 'regR', 'ŷ(', 'x̂(', 'Ans'];
        const found = statToks.find((t) => s.statCalcExpr.endsWith(t));
        set({
          statCalcExpr: found ? s.statCalcExpr.slice(0, -found.length) : s.statCalcExpr.slice(0, -1),
          statCalcJustEvaluated: false,
        });
        return true;
      }
      if (keyId === 'KEY_EXE') {
        if (!s.statCalcExpr.trim()) return true;
        try {
          const sr = s.statResult ?? computeStatistics(s.statRows, s.statSubMode, s.statFreqEnabled);
          const substituted = substituteStatTokens(s.statCalcExpr, sr, s.variables, s.angleUnit);
          const evalRes = evaluateComp(substituted, s.variables, s.angleUnit, s.preferExact, s.numberFormat, s.fractionMode === 'ab/c');
          const nextAns = typeof evalRes.raw === 'number' && Number.isFinite(evalRes.raw) ? evalRes.raw : s.variables.Ans;
          set({
            statResult: sr,
            statCalcResult: evalRes,
            statCalcJustEvaluated: true,
            variables: { ...s.variables, Ans: nextAns },
            statusMessage: evalRes.error ?? null,
          });
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Syntax ERROR';
          set({
            statCalcResult: { raw: NaN, decimal: msg, displayLatex: `\\text{${msg}}`, error: msg },
            statCalcJustEvaluated: true,
            statusMessage: msg,
          });
        }
        return true;
      }
      const base = s.statCalcJustEvaluated
        ? CHAIN_OPERATORS.has(keyId) && !s.shiftActive && !s.alphaActive
          ? 'Ans'
          : ''
        : s.statCalcExpr;
      const nextExpr = appendExprBufferKey(base, keyId, s.shiftActive, s.alphaActive);
      if (nextExpr !== null) {
        set({ statCalcExpr: nextExpr, statCalcJustEvaluated: false, shiftActive: false, alphaActive: false });
      }
      return true;
    }

    // STAT DATA stage: full virtual keypad table entry (X / Upper / Y / Freq) + auto-append bottom slot!
    const cols = getStatColumns(s.statSubMode, s.statFreqEnabled);
    const curCol = cols.includes(s.statEditCell.col) ? s.statEditCell.col : cols[0];
    const colIdx = cols.indexOf(curCol);
    const row = Math.min(s.statEditCell.row, s.statRows.length);

    if (keyId === 'KEY_DEL') {
      if (s.statCellBuffer.length > 0) {
        set({ statCellBuffer: s.statCellBuffer.slice(0, -1) });
      } else if (row < s.statRows.length && s.statRows.length > 1) {
        const nextRows = s.statRows.filter((_, i) => i !== row);
        set({
          statRows: nextRows,
          statEditCell: { row: Math.min(row, nextRows.length - 1), col: curCol },
        });
      }
      return true;
    }

    if (keyId === 'KEY_UP' || keyId === 'KEY_DOWN' || keyId === 'KEY_LEFT' || keyId === 'KEY_RIGHT') {
      const { rows, ok } = commitStatBuffer(s, set);
      if (!ok) return true;
      const maxRow = rows.length; // rows.length is the live "+ New row" slot
      if (keyId === 'KEY_UP') {
        set({ statEditCell: { row: Math.max(0, row - 1), col: curCol } });
      } else if (keyId === 'KEY_DOWN') {
        set({ statEditCell: { row: Math.min(maxRow, row + 1), col: curCol } });
      } else if (keyId === 'KEY_LEFT') {
        set({ statEditCell: { row, col: cols[(colIdx - 1 + cols.length) % cols.length] } });
      } else {
        set({ statEditCell: { row, col: cols[(colIdx + 1) % cols.length] } });
      }
      return true;
    }

    if (keyId === 'KEY_EXE') {
      if (s.statCellBuffer.trim() !== '') {
        const { rows, ok } = commitStatBuffer(s, set);
        if (ok) {
          set({ statEditCell: { row: Math.min(rows.length, row + 1), col: curCol } });
        }
      } else if (row < s.statRows.length) {
        set({ statEditCell: { row: row + 1, col: curCol } });
      } else {
        s.computeStatNow();
      }
      return true;
    }

    const nextBuf = appendExprBufferKey(s.statCellBuffer, keyId, s.shiftActive, s.alphaActive);
    if (nextBuf !== null) {
      set({
        statEditCell: { row, col: curCol },
        statCellBuffer: nextBuf,
        shiftActive: false,
        alphaActive: false,
      });
    }
    return true;
  }

  if (s.mode === 'DIST') {
    const hasTail = s.distType === 'INV_NORMAL' || s.distType === 'STUDENT_T_INV';
    if (keyId === 'KEY_AC') {
      if (s.distStage === 'RESULT') {
        set({ distStage: 'INPUT', distResult: null, distBounds: null, distError: null });
      } else if (s.distStage === 'INPUT' && s.distActiveIdx >= 0 && (s.distParams[s.distParamKeys[s.distActiveIdx]] ?? '') !== '') {
        s.setDistParam(s.distParamKeys[s.distActiveIdx], '');
      } else {
        set({ distStage: 'SELECT', distResult: null, distBounds: null, distError: null });
      }
      return true;
    }
    if (s.distStage === 'SELECT') {
      if (keyId === 'KEY_DOWN') { set({ distPage: ((s.distPage + 1) % 3) as 0 | 1 | 2 }); return true; }
      if (keyId === 'KEY_UP') { set({ distPage: ((s.distPage + 2) % 3) as 0 | 1 | 2 }); return true; }
      const dMap: Partial<Record<KeyId, DistType>> =
        s.distPage === 0
          ? { KEY_1: 'NORMAL_PD', KEY_2: 'NORMAL_CD', KEY_3: 'INV_NORMAL', KEY_4: 'BINOMIAL_PD' }
          : s.distPage === 1
          ? { KEY_1: 'BINOMIAL_CD', KEY_2: 'POISSON_PD', KEY_3: 'POISSON_CD', KEY_4: 'STUDENT_T_CD' }
          : { KEY_1: 'STUDENT_T_INV' };
      if (dMap[keyId]) s.selectDistType(dMap[keyId]!);
      return true;
    }
    if (s.distStage === 'RESULT') {
      if (keyId === 'KEY_EXE') set({ distStage: 'INPUT', distActiveIdx: 0 });
      return true;
    }

    // Tail row (-1) for INV_NORMAL / STUDENT_T_INV: 100% keypad-selectable!
    if (hasTail && s.distActiveIdx === -1) {
      if (keyId === 'KEY_DOWN' || keyId === 'KEY_EXE') {
        set({ distActiveIdx: 0 });
        return true;
      }
      if (keyId === 'KEY_LEFT' || keyId === 'KEY_RIGHT') {
        const curT = DIST_TAILS.indexOf(s.distTail);
        const delta = keyId === 'KEY_RIGHT' ? 1 : -1;
        set({ distTail: DIST_TAILS[(curT + delta + DIST_TAILS.length) % DIST_TAILS.length] });
        return true;
      }
      if (keyId === 'KEY_1') { set({ distTail: 'LEFT', distActiveIdx: 0 }); return true; }
      if (keyId === 'KEY_2') { set({ distTail: 'CENTER', distActiveIdx: 0 }); return true; }
      if (keyId === 'KEY_3') { set({ distTail: 'RIGHT', distActiveIdx: 0 }); return true; }
      return true;
    }

    const paramKey = s.distParamKeys[s.distActiveIdx];
    const cur = s.distParams[paramKey] ?? '';
    const minIdx = hasTail ? -1 : 0;
    if (keyId === 'KEY_UP') { set({ distActiveIdx: Math.max(minIdx, s.distActiveIdx - 1) }); return true; }
    if (keyId === 'KEY_DOWN') { set({ distActiveIdx: Math.min(s.distParamKeys.length - 1, s.distActiveIdx + 1) }); return true; }
    if (keyId === 'KEY_DEL') { s.setDistParam(paramKey, cur.slice(0, -1)); return true; }
    if (keyId === 'KEY_EXE') {
      const nextIdx = s.distActiveIdx + 1;
      if (nextIdx >= s.distParamKeys.length) s.computeDistNow();
      else set({ distActiveIdx: nextIdx });
      return true;
    }
    const nextVal = appendExprBufferKey(cur, keyId, s.shiftActive, s.alphaActive);
    if (nextVal !== null) {
      s.setDistParam(paramKey, nextVal);
      set({ shiftActive: false, alphaActive: false });
    }
    return true;
  }

  return false;
};
