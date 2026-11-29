import { create } from 'zustand';
import { formatBaseN, insertAtCursor, primeFactorize } from '../engine';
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

  resetAll: () => set((s) => ({ ...createInitialCalculatorSlice(), soundEnabled: s.soundEnabled })),

  setMenuOpen: (open) =>
    set((s) => ({
      menuOpen: open,
      menuCursor: Math.max(0, MENU_MODE_ORDER.indexOf(s.mode)),
      optnOpen: false,
      setupOpen: false,
    })),

  setSetupOpen: (open) =>
    set({ setupOpen: open, setupPage: 0, setupSub: 'NONE', menuOpen: false, optnOpen: false, clrOpen: false, rclOpen: false }),
  setClrOpen: (open) => set({ clrOpen: open, menuOpen: false, setupOpen: false, optnOpen: false, rclOpen: false }),
  setRclOpen: (open) => set({ rclOpen: open, menuOpen: false, setupOpen: false, optnOpen: false, clrOpen: false }),

  setOptnOpen: (open, tab) =>
    set((s) => ({
      optnOpen: open,
      optnTab: tab ?? s.optnTab,
      optnPage: 0,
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
      if (s.mode === 'BASE_N') return { baseNExpr: s.baseNExpr + snippet, optnOpen: false };
      if (s.mode === 'MATRIX') return { matrixStage: 'CALC', matrixExpr: s.matrixExpr + snippet, optnOpen: false };
      if (s.mode === 'VECTOR') return { vectorStage: 'CALC', vectorExpr: s.vectorExpr + snippet, optnOpen: false };
      if (s.mode === 'STAT' && s.statStage === 'DATA') {
        return { statCellBuffer: s.statCellBuffer + snippet, optnOpen: false };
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

  setBaseN: (base) => set((s) => ({ baseN: base, baseNExpr: '', baseNResult: formatBaseN(s.baseNResult.value32) })),

  runPrimeFactorize: () => {
    const s = get();
    const num = typeof s.result?.raw === 'number' ? s.result.raw : s.variables.Ans;
    const fact = primeFactorize(num);
    set({
      result: { raw: num, decimal: fact, displayLatex: fact.replace(/×/g, '\\times ') },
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
