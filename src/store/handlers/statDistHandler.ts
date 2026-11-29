import type { KeyId } from '../../types/keyIds';
import type { DistTail, DistType, StatRow, StatSubMode } from '../../types/calculator';
import {
  computeDistribution,
  computeInverseDistributionBounds,
  computeStatistics,
  formatNumber,
  predictStatX,
  predictStatY,
} from '../../engine';
import type { CalculatorGet, CalculatorSet, CalculatorState, KeyHandler, StatColKey } from './types';
import { getDistParamKeys, keyToExpressionToken, parseExprInput } from './helpers';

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
      if (s.statStage === 'RESULT') set({ statStage: 'DATA' });
      else set({ statStage: 'SELECT', statResult: null, statCellBuffer: '' });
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

    const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
    if (tok) {
      set({
        statEditCell: { row, col: curCol },
        statCellBuffer: s.statCellBuffer + tok,
        shiftActive: false,
        alphaActive: false,
      });
    }
    return true;
  }

  if (s.mode === 'DIST') {
    if (keyId === 'KEY_AC') { set({ distStage: 'SELECT', distResult: null, distBounds: null, distError: null }); return true; }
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
    const paramKey = s.distParamKeys[s.distActiveIdx];
    const cur = s.distParams[paramKey] ?? '';
    if (keyId === 'KEY_UP') { set({ distActiveIdx: Math.max(0, s.distActiveIdx - 1) }); return true; }
    if (keyId === 'KEY_DOWN') { set({ distActiveIdx: Math.min(s.distParamKeys.length - 1, s.distActiveIdx + 1) }); return true; }
    if (keyId === 'KEY_DEL') { s.setDistParam(paramKey, cur.slice(0, -1)); return true; }
    if (keyId === 'KEY_EXE') {
      const nextIdx = s.distActiveIdx + 1;
      if (nextIdx >= s.distParamKeys.length) s.computeDistNow();
      else set({ distActiveIdx: nextIdx });
      return true;
    }
    if (keyId === 'KEY_EXP') { s.setDistParam(paramKey, cur + 'e'); return true; }
    const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
    if (tok) {
      s.setDistParam(paramKey, cur + tok);
      set({ shiftActive: false, alphaActive: false });
    }
    return true;
  }

  return false;
};
