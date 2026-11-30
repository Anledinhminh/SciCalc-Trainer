import { create } from 'zustand';
import { evaluateBaseN, formatBaseN, formatNumber, formatNumberLatex, insertAtCursor, primeFactorize, primeFactorizeLatex } from '../engine';
import {
  MENU_MODE_ORDER,
  type CalculatorState,
  type DistStage,
  type EqnStage,
  type IneqStage,
  type MatrixStage,
  type RatioStage,
  type SheetFillModal,
  type StatStage,
  type TableStage,
  type VectorStage,
} from './handlers/types';
import { createInitialCalculatorSlice } from './handlers/initialState';
import {
  clearPersistedCalculatorState,
  extractPersistedSlice,
  loadPersistedCalculatorState,
  savePersistedCalculatorState,
  type PersistedCalcSlice,
} from './calculatorPersistence';
import { handleOverlaysKey } from './handlers/overlaysHandler';
import { handleBaseNKey, handleCompKey } from './handlers/compHandler';
import { createTableActions, handleTableKey } from './handlers/tableHandler';
import { createEqnIneqActions, handleEqnIneqKey } from './handlers/eqnIneqHandler';
import { createMatrixVectorActions, handleMatrixVectorKey } from './handlers/matrixVectorHandler';
import { createStatDistActions, handleStatDistKey } from './handlers/statDistHandler';
import { createSheetRatioVerifyActions, handleSheetRatioVerifyKey } from './handlers/sheetRatioVerifyHandler';

export {
  MENU_MODE_ORDER,
  type CalculatorState,
  type DistStage,
  type EqnKind,
  type EqnStage,
  type IneqStage,
  type MatrixStage,
  type OptnTab,
  type PromptMode,
  type RatioStage,
  type ResultDisplayMode,
  type SheetFillModal,
  type StatColKey,
  type StatStage,
  type TableStage,
  type VectorStage,
  type VerifyField,
} from './handlers/types';
export { createInitialCalculatorSlice } from './handlers/initialState';

export const useCalculatorStore = create<CalculatorState>((set, get) => ({
  ...createInitialCalculatorSlice(),
  ...loadPersistedCalculatorState(),

  resetAll: () => {
    clearPersistedCalculatorState();
    set((s) => ({ ...createInitialCalculatorSlice(), soundEnabled: s.soundEnabled }));
  },

  setMenuOpen: (open) =>
    set((s) => ({
      menuOpen: open,
      menuCursor: Math.max(0, MENU_MODE_ORDER.indexOf(s.mode)),
      optnOpen: false,
      setupOpen: false,
    })),

  setSetupOpen: (open) =>
    set({ setupOpen: open, setupPage: 0, setupSub: 'NONE', menuOpen: false, optnOpen: false, clrOpen: false, clrPendingChoice: 0, rclOpen: false }),
  setClrOpen: (open) => set({ clrOpen: open, clrPendingChoice: 0, menuOpen: false, setupOpen: false, optnOpen: false, rclOpen: false }),
  setRclOpen: (open) => set({ rclOpen: open, menuOpen: false, setupOpen: false, optnOpen: false, clrOpen: false, clrPendingChoice: 0 }),

  setOptnOpen: (open, tab) =>
    set((s) => ({
      optnOpen: open,
      optnTab: tab ?? s.optnTab,
      optnPage: 0,
      optnSub: 'NONE',
      menuOpen: false,
      setupOpen: false,
    })),

  setOptnTab: (tab) => set({ optnTab: tab }),
  setAngleUnit: (unit) => set({ angleUnit: unit, setupOpen: false }),
  toggleAngleUnit: () =>
    set((s) => ({ angleUnit: s.angleUnit === 'RAD' ? 'DEG' : s.angleUnit === 'DEG' ? 'GRAD' : 'RAD' })),
  setNumberFormat: (fmt) =>
    set((s) => ({ numberFormat: { ...s.numberFormat, ...fmt } })),
  setFractionMode: (fm) => set({ fractionMode: fm }),
  toggleStatFreq: () => set((s) => ({ statFreqEnabled: !s.statFreqEnabled })),
  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),

  setMode: (mode) =>
    set({
      mode,
      isPoweredOff: false,
      menuOpen: false,
      setupOpen: false,
      clrOpen: false,
      rclOpen: false,
      optnOpen: false,
      optnPage: 0,
      shiftActive: false,
      alphaActive: false,
      stoPending: false,
      errorScreen: null,
      promptMode: 'NONE',
      promptKind: 'NONE',
      promptInput: '',
      lastCalcRepeat: false,
      lastSolveRepeat: false,
      statusMessage: null,
      justEvaluated: false,
      ...(mode === 'TABLE' ? { tableStage: 'FX' as TableStage, tableCursorPos: 0, tableEditXBuffer: '' } : {}),
      ...(mode === 'EQN' ? { eqnStage: 'TYPE' as EqnStage, eqnResultIdx: 0 } : {}),
      ...(mode === 'INEQ' ? { ineqStage: 'DEGREE' as IneqStage } : {}),
      ...(mode === 'MATRIX' ? { matrixStage: 'DEFINE' as MatrixStage } : {}),
      ...(mode === 'VECTOR' ? { vectorStage: 'DEFINE' as VectorStage } : {}),
      ...(mode === 'STAT' ? { statStage: 'SELECT' as StatStage, statEditCell: { row: 0, col: 'x' as const }, statCellBuffer: '', statPredictResult: null } : {}),
      ...(mode === 'DIST' ? { distStage: 'SELECT' as DistStage, distPage: 0 as 0 | 1 | 2 } : {}),
      ...(mode === 'RATIO' ? { ratioStage: 'SELECT' as RatioStage, ratioActiveIdx: 0 } : {}),
      ...(mode === 'SPREADSHEET' ? { sheetFillModal: 'NONE' as SheetFillModal, sheetEditBuffer: '', sheetIsEditing: false } : {}),
      ...(mode === 'VERIFY' ? { verifyActiveField: 'LEFT' as const } : {}),
    }),

  insertSnippet: (snippet) =>
    set((s) => {
      if (s.mode === 'TABLE' && (s.tableStage === 'FX' || s.tableStage === 'GX')) {
        const curExpr = s.tableStage === 'FX' ? s.tableFx : s.tableGx;
        const pos = Math.min(s.tableCursorPos, curExpr.length);
        const ed = insertAtCursor(curExpr, pos, snippet, s.overwriteMode);
        return s.tableStage === 'FX'
          ? { tableFx: ed.expression, tableCursorPos: ed.cursorPos, optnOpen: false }
          : { tableGx: ed.expression, tableCursorPos: ed.cursorPos, optnOpen: false };
      }
      if (s.mode === 'BASE_N') {
        const isBinOp = /^\s*(AND|OR|XOR|XNOR)\s*$/.test(snippet);
        const base = s.baseNJustEvaluated ? (isBinOp ? 'Ans' : '') : s.baseNExpr;
        return { baseNExpr: base + snippet, baseNJustEvaluated: false, optnOpen: false };
      }
      if (s.mode === 'MATRIX') {
        const base = s.matrixJustEvaluated ? '' : s.matrixExpr;
        const pos = s.matrixJustEvaluated ? 0 : Math.min(s.matrixCursorPos, base.length);
        const nextExpr = base.slice(0, pos) + snippet + base.slice(pos);
        return {
          matrixStage: 'CALC',
          matrixExpr: nextExpr,
          matrixCursorPos: pos + snippet.length,
          matrixJustEvaluated: false,
          optnOpen: false,
        };
      }
      if (s.mode === 'VECTOR') {
        const isDot = snippet === '·';
        const base = s.vectorJustEvaluated ? (isDot ? 'VctAns' : '') : s.vectorExpr;
        const pos = s.vectorJustEvaluated ? base.length : Math.min(s.vectorCursorPos, base.length);
        const nextExpr = base.slice(0, pos) + snippet + base.slice(pos);
        return {
          vectorStage: 'CALC',
          vectorExpr: nextExpr,
          vectorCursorPos: pos + snippet.length,
          vectorJustEvaluated: false,
          optnOpen: false,
        };
      }
      if (s.mode === 'STAT') {
        if (s.statStage === 'CALC') {
          const base = s.statCalcJustEvaluated ? '' : s.statCalcExpr;
          return { statCalcExpr: base + snippet, statCalcJustEvaluated: false, optnOpen: false };
        }
        if (s.statStage === 'DATA') {
          return { statCellBuffer: s.statCellBuffer + snippet, optnOpen: false };
        }
      }
      if (s.mode === 'SPREADSHEET') {
        if (s.sheetFillModal !== 'NONE') {
          return s.sheetFillActiveField === 'RANGE'
            ? { sheetFillRange: s.sheetFillRange + snippet, optnOpen: false }
            : { sheetFillExpr: s.sheetFillExpr + snippet, optnOpen: false };
        }
        return { sheetEditBuffer: s.sheetEditBuffer + snippet, sheetIsEditing: true, optnOpen: false };
      }
      if (s.mode === 'VERIFY') {
        const target =
          s.verifyActiveField === 'OP2' || s.verifyActiveField === 'THIRD'
            ? 'verifyThird'
            : s.verifyActiveField === 'OP' || s.verifyActiveField === 'RIGHT'
            ? 'verifyRight'
            : 'verifyLeft';
        return { [target]: s[target] + snippet, verifyVerdict: null, optnOpen: false } as Partial<CalculatorState>;
      }
      const baseExpr = s.justEvaluated ? '' : s.expression;
      const basePos = s.justEvaluated ? 0 : Math.min(s.cursorPos, baseExpr.length);
      const ed = insertAtCursor(baseExpr, basePos, snippet, s.overwriteMode);
      return {
        expression: ed.expression,
        cursorPos: ed.cursorPos,
        justEvaluated: false,
        errorScreen: null,
        optnOpen: false,
      };
    }),

  setBaseN: (base) =>
    set((s) => {
      if (!s.baseNJustEvaluated && s.baseNExpr.trim()) {
        const evalRes = evaluateBaseN(s.baseNExpr, s.baseN, s.baseNResult.value32);
        if (!evalRes.error) {
          return { baseN: base, baseNExpr: '', baseNResult: evalRes, baseNJustEvaluated: true };
        }
      }
      return {
        baseN: base,
        baseNExpr: '',
        baseNResult: formatBaseN(s.baseNResult.value32),
        baseNJustEvaluated: true,
      };
    }),

  runPrimeFactorize: () => {
    const s = get();
    const num = typeof s.result?.raw === 'number' ? s.result.raw : s.variables.Ans;
    if (s.resultDisplayMode === 'FACT' && s.result && typeof s.result.raw === 'number') {
      const restored = s.result.exactLatex ?? formatNumberLatex(s.result.raw, 10, s.numberFormat);
      set({
        result: { ...s.result, decimal: formatNumber(s.result.raw, 10, s.numberFormat), displayLatex: restored },
        resultDisplayMode: s.preferExact ? 'EXACT' : 'DECIMAL',
        optnOpen: false,
        shiftActive: false,
        statusMessage: null,
      });
      return;
    }
    const factLatex = primeFactorizeLatex(num);
    if (!factLatex) {
      set({ optnOpen: false, shiftActive: false });
      return;
    }
    const factStr = primeFactorize(num);
    set({
      result: {
        ...(s.result ?? { raw: num, decimal: formatNumber(num, 10, s.numberFormat) }),
        raw: num,
        decimal: factStr,
        displayLatex: factLatex,
      },
      resultDisplayMode: 'FACT',
      dmsDisplay: false,
      mixedFracDisplay: false,
      optnOpen: false,
      shiftActive: false,
      statusMessage: 'FACT',
    });
  },

  ...createTableActions(set, get),
  ...createEqnIneqActions(set, get),
  ...createMatrixVectorActions(set, get),
  ...createStatDistActions(set, get),
  ...createSheetRatioVerifyActions(set, get),

  pressKey: (keyId) => {
    const s = get();
    if (handleOverlaysKey(keyId, s, set, get)) return;
    if (handleTableKey(keyId, s, set, get)) return;
    if (handleEqnIneqKey(keyId, s, set, get)) return;
    if (handleMatrixVectorKey(keyId, s, set, get)) return;
    if (handleStatDistKey(keyId, s, set, get)) return;
    if (handleBaseNKey(keyId, s, set, get)) return;
    if (handleSheetRatioVerifyKey(keyId, s, set, get)) return;
    handleCompKey(keyId, s, set, get);
  },
}));

// Battery-backed CMOS memory persistence: sync durable setup, registers, tables & history
if (typeof window !== 'undefined') {
  let prevPersisted: PersistedCalcSlice = extractPersistedSlice(useCalculatorStore.getState());
  const PERSISTED_KEYS = Object.keys(prevPersisted) as Array<keyof PersistedCalcSlice>;
  let suppressNextSave = false;

  const originalResetAll = useCalculatorStore.getState().resetAll;
  useCalculatorStore.setState({
    resetAll: () => {
      suppressNextSave = true;
      originalResetAll();
      prevPersisted = extractPersistedSlice(useCalculatorStore.getState());
      suppressNextSave = false;
    },
  });

  useCalculatorStore.subscribe((state) => {
    if (suppressNextSave) return;
    const next = extractPersistedSlice(state);
    const changed = PERSISTED_KEYS.some((k) => next[k] !== prevPersisted[k]);
    if (changed) {
      prevPersisted = next;
      savePersistedCalculatorState(state);
    }
  });
}
