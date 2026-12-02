import {
  SHEET_COLS,
  SHEET_ROWS,
  deleteAtCursor,
  evaluateSpreadsheet,
  evaluateVerify,
  fillFormulaDown,
  fillFormulaRange,
  fillValueRange,
  formatNumberLatex,
  insertFractionSmart,
  solveRatio,
} from '../../engine';
import type { CalculatorGet, CalculatorSet, CalculatorState, KeyHandler, SheetFillModal, VerifyField } from './types';
import { appendExprBufferKey, keyToExpressionToken, parseExprInput } from './helpers';

const VERIFY_OPS: ReadonlyArray<'=' | '!=' | '>' | '<' | '>=' | '<='> = ['=', '!=', '>', '<', '>=', '<='];

export function createSheetRatioVerifyActions(set: CalculatorSet, get: CalculatorGet) {
  return {
    setSheetCell: (ref: string, val: string) =>
      set((s) => {
        const next = { ...s.sheetCells, [ref]: val };
        return {
          sheetCells: next,
          sheetEvaluated: s.sheetAutoCalc ? evaluateSpreadsheet(next, s.angleUnit, s.variables) : s.sheetEvaluated,
          sheetEditBuffer: ref === s.sheetSelectedCell && s.sheetIsEditing ? val : s.sheetEditBuffer,
        };
      }),

    recalculateSheetNow: () =>
      set((s) => ({
        sheetEvaluated: evaluateSpreadsheet(s.sheetCells, s.angleUnit, s.variables),
        optnOpen: false,
        statusMessage: 'Recalculated',
      })),

    fillSheetFormula: (col: 'A' | 'B' | 'C' | 'D' | 'E', startRow: number, endRow: number, formula: string) =>
      set((s) => {
        const next = fillFormulaDown(s.sheetCells, col, startRow, endRow, formula);
        return { sheetCells: next, sheetEvaluated: evaluateSpreadsheet(next, s.angleUnit, s.variables) };
      }),

    fillSheetFormulaRangeNow: (rangeStr: string, formula: string) =>
      set((s) => {
        try {
          const next = fillFormulaRange(s.sheetCells, rangeStr, formula);
          return {
            sheetCells: next,
            sheetEvaluated: evaluateSpreadsheet(next, s.angleUnit, s.variables),
            sheetFillModal: 'NONE',
            sheetFillExpr: '',
            sheetFillRange: '',
            optnOpen: false,
            statusMessage: `Fill ${rangeStr.toUpperCase()}`,
          };
        } catch (err) {
          return { statusMessage: err instanceof Error ? err.message : 'Range ERROR' };
        }
      }),

    fillSheetValueRangeNow: (rangeStr: string, valExpr: string) =>
      set((s) => {
        try {
          const next = fillValueRange(s.sheetCells, rangeStr, valExpr, s.angleUnit, s.variables);
          return {
            sheetCells: next,
            sheetEvaluated: evaluateSpreadsheet(next, s.angleUnit, s.variables),
            sheetFillModal: 'NONE',
            sheetFillExpr: '',
            sheetFillRange: '',
            optnOpen: false,
            statusMessage: `Fill Val ${rangeStr.toUpperCase()}`,
          };
        } catch (err) {
          return { statusMessage: err instanceof Error ? err.message : 'Range ERROR' };
        }
      }),

    setSheetFillModal: (modal: SheetFillModal) =>
      set({ sheetFillModal: modal, sheetFillActiveField: 'EXPR', optnOpen: false }),

    setSheetSelectedCell: (ref: string) =>
      set((s) => {
        if (s.sheetIsEditing) {
          const next = { ...s.sheetCells, [s.sheetSelectedCell]: s.sheetEditBuffer };
          return {
            sheetCells: next,
            sheetEvaluated: evaluateSpreadsheet(next, s.angleUnit, s.variables),
            sheetSelectedCell: ref,
            sheetEditBuffer: '',
            sheetIsEditing: false,
          };
        }
        return { sheetSelectedCell: ref };
      }),

    insertSheetToken: (token: string) =>
      set((s) => {
        if (s.sheetFillModal !== 'NONE') {
          return s.sheetFillActiveField === 'RANGE'
            ? { sheetFillRange: s.sheetFillRange + token, optnOpen: false, shiftActive: false, alphaActive: false }
            : { sheetFillExpr: s.sheetFillExpr + token, optnOpen: false, shiftActive: false, alphaActive: false };
        }
        return {
          sheetEditBuffer: s.sheetEditBuffer + token,
          sheetIsEditing: true,
          optnOpen: false,
          shiftActive: false,
          alphaActive: false,
        };
      }),

    setRatioFields: (fields: Partial<{ unknown: 'C' | 'X'; a: string; b: string; cOrD: string }>) =>
      set((s) => ({
        ratioUnknown: fields.unknown ?? s.ratioUnknown,
        ratioA: fields.a ?? s.ratioA,
        ratioB: fields.b ?? s.ratioB,
        ratioCOrD: fields.cOrD ?? s.ratioCOrD,
      })),

    solveRatioNow: () => {
      const s = get();
      try {
        const aVal = parseExprInput(s.ratioA, s.variables, s.angleUnit, 0);
        const bVal = parseExprInput(s.ratioB, s.variables, s.angleUnit, 0);
        const cdVal = parseExprInput(s.ratioCOrD, s.variables, s.angleUnit, 0);
        const res = solveRatio(s.ratioUnknown, aVal, bVal, cdVal);
        set({
          ratioStage: 'RESULT',
          ratioResultLatex: `X = ${res.exactLatex}`,
          ratioResultDecimalLatex: `X = ${formatNumberLatex(res.value, 10, s.numberFormat)}`,
          ratioDecimalMode: false,
          variables: { ...s.variables, Ans: res.value },
        });
      } catch (err) {
        set({
          ratioStage: 'RESULT',
          ratioResultLatex: `\\text{${err instanceof Error ? err.message : 'Math ERROR'}}`,
          ratioResultDecimalLatex: '',
          ratioDecimalMode: false,
        });
      }
    },

    setVerifyFields: (
      fields: Partial<{
        left: string;
        op: '=' | '!=' | '>' | '<' | '>=' | '<=';
        right: string;
        op2: '' | '=' | '!=' | '>' | '<' | '>=' | '<=';
        third: string;
      }>
    ) =>
      set((s) => ({
        verifyLeft: fields.left ?? s.verifyLeft,
        verifyOp: fields.op ?? s.verifyOp,
        verifyRight: fields.right ?? s.verifyRight,
        verifyOp2: fields.op2 !== undefined ? fields.op2 : s.verifyOp2,
        verifyThird: fields.third !== undefined ? fields.third : s.verifyThird,
      })),

    runVerifyNow: () => {
      const s = get();
      try {
        const res = evaluateVerify(
          s.verifyLeft,
          s.verifyOp,
          s.verifyRight,
          s.variables,
          s.angleUnit,
          s.verifyOp2 || undefined,
          s.verifyThird || undefined
        );
        const detail =
          s.verifyOp2 && s.verifyThird.trim()
            ? `${res.leftVal} ${s.verifyOp2} ${res.rightVal}`
            : `${res.leftVal} ${s.verifyOp} ${res.rightVal}`;
        set({ verifyVerdict: res.verdict, verifyDetail: detail });
      } catch (err) {
        set({ verifyVerdict: null, verifyDetail: err instanceof Error ? err.message : 'Syntax ERROR' });
      }
    },
  };
}

export const handleSheetRatioVerifyKey: KeyHandler = (keyId, s, set) => {
  if (s.mode === 'SPREADSHEET') {
    // Fill Formula / Fill Value modal: 100% virtual keypad editable!
    if (s.sheetFillModal !== 'NONE') {
      if (keyId === 'KEY_AC') { set({ sheetFillModal: 'NONE' }); return true; }
      if (keyId === 'KEY_UP' || keyId === 'KEY_DOWN') {
        set({ sheetFillActiveField: s.sheetFillActiveField === 'EXPR' ? 'RANGE' : 'EXPR' });
        return true;
      }
      if (keyId === 'KEY_EXE') {
        if (s.sheetFillModal === 'FORMULA') s.fillSheetFormulaRangeNow(s.sheetFillRange, s.sheetFillExpr);
        else s.fillSheetValueRangeNow(s.sheetFillRange, s.sheetFillExpr);
        return true;
      }
      const fieldKey = s.sheetFillActiveField === 'RANGE' ? 'sheetFillRange' : 'sheetFillExpr';
      const curVal = s[fieldKey];
      if (keyId === 'KEY_DEL') {
        set({ [fieldKey]: curVal.slice(0, -1) } as Partial<CalculatorState>);
        return true;
      }
      if (keyId === 'KEY_CALC' && s.alphaActive) {
        set({ [fieldKey]: curVal + '=', alphaActive: false } as Partial<CalculatorState>);
        return true;
      }
      if (s.sheetFillActiveField === 'RANGE' && ((s.shiftActive && keyId === 'KEY_RPAREN') || keyId === 'KEY_COMMA')) {
        set({ sheetFillRange: curVal + ':', shiftActive: false });
        return true;
      }
      const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
      if (tok) {
        set({ [fieldKey]: curVal + tok, shiftActive: false, alphaActive: false } as Partial<CalculatorState>);
      }
      return true;
    }

    const m = s.sheetSelectedCell.match(/^([A-E])(\d+)$/);
    const colIdx = m ? SHEET_COLS.indexOf(m[1] as (typeof SHEET_COLS)[number]) : 0;
    const rowNum = m ? parseInt(m[2], 10) : 1;

    const commitSheetEdit = () => {
      if (!s.sheetIsEditing) return;
      const nextCells = { ...s.sheetCells, [s.sheetSelectedCell]: s.sheetEditBuffer };
      const nextEval = s.sheetAutoCalc ? evaluateSpreadsheet(nextCells, s.angleUnit, s.variables) : s.sheetEvaluated;
      const cellVal = nextEval[s.sheetSelectedCell];
      set({
        sheetCells: nextCells,
        sheetEvaluated: nextEval,
        variables: typeof cellVal === 'number' && Number.isFinite(cellVal) ? { ...s.variables, Ans: cellVal } : s.variables,
        sheetEditBuffer: '',
        sheetIsEditing: false,
      });
    };

    if (keyId === 'KEY_RIGHT') {
      commitSheetEdit();
      set({ sheetSelectedCell: `${SHEET_COLS[Math.min(SHEET_COLS.length - 1, colIdx + 1)]}${rowNum}` });
      return true;
    }
    if (keyId === 'KEY_LEFT') {
      commitSheetEdit();
      set({ sheetSelectedCell: `${SHEET_COLS[Math.max(0, colIdx - 1)]}${rowNum}` });
      return true;
    }
    if (keyId === 'KEY_DOWN') {
      commitSheetEdit();
      set({ sheetSelectedCell: `${SHEET_COLS[colIdx]}${Math.min(SHEET_ROWS, rowNum + 1)}` });
      return true;
    }
    if (keyId === 'KEY_UP') {
      commitSheetEdit();
      set({ sheetSelectedCell: `${SHEET_COLS[colIdx]}${Math.max(1, rowNum - 1)}` });
      return true;
    }

    if (keyId === 'KEY_AC') {
      if (s.sheetIsEditing) set({ sheetEditBuffer: '', sheetIsEditing: false });
      return true;
    }

    if (keyId === 'KEY_DEL') {
      if (s.sheetIsEditing) {
        const nextBuf = s.sheetEditBuffer.slice(0, -1);
        set({ sheetEditBuffer: nextBuf, sheetIsEditing: nextBuf.length > 0 });
      } else {
        s.setSheetCell(s.sheetSelectedCell, '');
      }
      return true;
    }

    if (keyId === 'KEY_EXE') {
      commitSheetEdit();
      set({ sheetSelectedCell: `${SHEET_COLS[colIdx]}${Math.min(SHEET_ROWS, rowNum + 1)}` });
      return true;
    }

    if (keyId === 'KEY_CALC' && s.alphaActive) {
      set({ sheetEditBuffer: s.sheetEditBuffer + '=', sheetIsEditing: true, alphaActive: false });
      return true;
    }

    const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
    if (tok) {
      set({
        sheetEditBuffer: s.sheetEditBuffer + tok,
        sheetIsEditing: true,
        shiftActive: false,
        alphaActive: false,
      });
    }
    return true;
  }

  if (s.mode === 'RATIO') {
    if (keyId === 'KEY_AC') {
      if (s.ratioStage === 'RESULT') set({ ratioStage: 'INPUT', ratioActiveIdx: 0, ratioDecimalMode: false });
      else set({ ratioStage: 'SELECT', ratioResultLatex: '', ratioResultDecimalLatex: '' });
      return true;
    }
    if (s.ratioStage === 'SELECT') {
      if (keyId === 'KEY_1') set({ ratioUnknown: 'C', ratioStage: 'INPUT', ratioActiveIdx: 0, ratioA: '', ratioB: '', ratioCOrD: '', ratioResultLatex: '' });
      else if (keyId === 'KEY_2') set({ ratioUnknown: 'X', ratioStage: 'INPUT', ratioActiveIdx: 0, ratioA: '', ratioB: '', ratioCOrD: '', ratioResultLatex: '' });
      return true;
    }
    if (s.ratioStage === 'RESULT') {
      if (keyId === 'KEY_EXE') set({ ratioStage: 'INPUT', ratioActiveIdx: 0 });
      return true;
    }
    const fieldKey = s.ratioActiveIdx === 0 ? 'ratioA' : s.ratioActiveIdx === 1 ? 'ratioB' : 'ratioCOrD';
    const curVal = s[fieldKey];
    if (keyId === 'KEY_DEL') { set({ [fieldKey]: curVal.slice(0, -1) } as Partial<CalculatorState>); return true; }
    if (keyId === 'KEY_LEFT') { set({ ratioActiveIdx: Math.max(0, s.ratioActiveIdx - 1) }); return true; }
    if (keyId === 'KEY_RIGHT') { set({ ratioActiveIdx: Math.min(2, s.ratioActiveIdx + 1) }); return true; }
    if (keyId === 'KEY_EXE') {
      if (s.ratioActiveIdx < 2) set({ ratioActiveIdx: s.ratioActiveIdx + 1 });
      else s.solveRatioNow();
      return true;
    }
    const nextVal = appendExprBufferKey(curVal, keyId, s.shiftActive, s.alphaActive);
    if (nextVal !== null) set({ [fieldKey]: nextVal, shiftActive: false, alphaActive: false } as Partial<CalculatorState>);
    return true;
  }

  if (s.mode === 'VERIFY') {
    if (keyId === 'KEY_EXE') { s.runVerifyNow(); return true; }
    if (keyId === 'KEY_AC') {
      set({
        verifyLeft: '',
        verifyRight: '',
        verifyOp2: '',
        verifyThird: '',
        verifyActiveField: 'LEFT',
        verifyVerdict: null,
        verifyDetail: '',
      });
      return true;
    }

    const fieldOrder: VerifyField[] = s.verifyOp2
      ? ['LEFT', 'OP', 'RIGHT', 'OP2', 'THIRD']
      : ['LEFT', 'OP', 'RIGHT'];
    const curIdx = Math.max(0, fieldOrder.indexOf(s.verifyActiveField));

    if (keyId === 'KEY_LEFT') {
      set({ verifyActiveField: fieldOrder[(curIdx - 1 + fieldOrder.length) % fieldOrder.length] });
      return true;
    }
    if (keyId === 'KEY_RIGHT') {
      set({ verifyActiveField: fieldOrder[(curIdx + 1) % fieldOrder.length] });
      return true;
    }

    if ((keyId === 'KEY_UP' || keyId === 'KEY_DOWN') && (s.verifyActiveField === 'OP' || s.verifyActiveField === 'OP2')) {
      const currentOp = s.verifyActiveField === 'OP' ? s.verifyOp : (s.verifyOp2 || '<');
      const idx = Math.max(0, VERIFY_OPS.indexOf(currentOp));
      const delta = keyId === 'KEY_DOWN' ? 1 : -1;
      const nextOp = VERIFY_OPS[(idx + delta + VERIFY_OPS.length) % VERIFY_OPS.length];
      if (s.verifyActiveField === 'OP') set({ verifyOp: nextOp, verifyVerdict: null });
      else set({ verifyOp2: nextOp, verifyVerdict: null });
      return true;
    }

    if (keyId === 'KEY_DEL') {
      if (s.verifyActiveField === 'OP2') {
        set({ verifyOp2: '', verifyThird: '', verifyActiveField: 'RIGHT', verifyVerdict: null });
        return true;
      }
      if (s.verifyActiveField === 'OP') return true;
      const targetKey =
        s.verifyActiveField === 'LEFT' ? 'verifyLeft' : s.verifyActiveField === 'RIGHT' ? 'verifyRight' : 'verifyThird';
      const curExpr = s[targetKey];
      const ed = deleteAtCursor(curExpr, curExpr.length);
      set({ [targetKey]: ed.expression, verifyVerdict: null } as Partial<CalculatorState>);
      return true;
    }

    // Typing an expression token when standing on OP / OP2 auto-advances to the next expression slot
    const resolvedField: 'LEFT' | 'RIGHT' | 'THIRD' =
      s.verifyActiveField === 'OP'
        ? 'RIGHT'
        : s.verifyActiveField === 'OP2'
        ? 'THIRD'
        : s.verifyActiveField;
    const targetKey =
      resolvedField === 'LEFT' ? 'verifyLeft' : resolvedField === 'RIGHT' ? 'verifyRight' : 'verifyThird';

    if (keyId === 'KEY_FRAC' && !s.shiftActive && !s.alphaActive) {
      const curExpr = s[targetKey];
      const ed = insertFractionSmart(curExpr, curExpr.length);
      const nextExpr = ed.expression.endsWith(',)') ? ed.expression.slice(0, -1) : ed.expression;
      set({
        [targetKey]: nextExpr,
        verifyActiveField: resolvedField,
        verifyVerdict: null,
      } as Partial<CalculatorState>);
      return true;
    }

    const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
    if (tok) {
      set({
        [targetKey]: s[targetKey] + tok,
        verifyActiveField: resolvedField,
        verifyVerdict: null,
        shiftActive: false,
        alphaActive: false,
      } as Partial<CalculatorState>);
    }
    return true;
  }

  return false;
};
