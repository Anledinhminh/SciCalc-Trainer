import {
  analyzeTableRows,
  deleteAtCursor,
  evaluateTableRow,
  generateTable,
  insertAtCursor,
  moveCursorDown,
  moveCursorLeft,
  moveCursorRight,
  moveCursorUp,
} from '../../engine';
import type { CalculatorGet, CalculatorSet, CalculatorState, KeyHandler } from './types';
import { keyToExpressionToken, parseExprInput } from './helpers';

export function createTableActions(set: CalculatorSet, get: CalculatorGet) {
  return {
    setTableFields: (fields: Partial<{ fx: string; gx: string; start: string; end: string; step: string }>) =>
      set((s) => ({
        tableFx: fields.fx ?? s.tableFx,
        tableGx: fields.gx ?? s.tableGx,
        tableStart: fields.start ?? s.tableStart,
        tableEnd: fields.end ?? s.tableEnd,
        tableStep: fields.step ?? s.tableStep,
      })),

    runTableNow: () => {
      const s = get();
      try {
        const startVal = parseExprInput(s.tableStart, s.variables, s.angleUnit, 0);
        const endVal = parseExprInput(s.tableEnd, s.variables, s.angleUnit, 5);
        const stepVal = parseExprInput(s.tableStep, s.variables, s.angleUnit, 1);
        const analysis = generateTable(
          s.tableFx,
          startVal,
          endVal,
          stepVal,
          s.tableGx,
          s.variables,
          s.angleUnit
        );
        set({
          tableStage: 'VIEW',
          tableRows: analysis.rows,
          tableMinRow: analysis.minRow,
          tableMaxRow: analysis.maxRow,
          tableSignChanges: analysis.signChanges,
          tableSelectedIdx: 0,
          tableEditXBuffer: '',
          statusMessage: analysis.truncated ? 'Insufficient MEM (max 60 rows)' : null,
        });
      } catch (err) {
        set({ statusMessage: err instanceof Error ? err.message : 'Range ERROR' });
      }
    },

    updateTableRowX: (idx: number, rawX: string) => {
      const s = get();
      if (idx < 0 || idx >= s.tableRows.length) return;
      try {
        const newX = parseExprInput(rawX, s.variables, s.angleUnit);
        const updatedRow = evaluateTableRow(s.tableFx, s.tableGx, newX, s.variables, s.angleUnit);
        const nextRows = s.tableRows.map((r, i) => (i === idx ? updatedRow : r));
        const analysis = analyzeTableRows(nextRows);
        set({
          tableRows: analysis.rows,
          tableMinRow: analysis.minRow,
          tableMaxRow: analysis.maxRow,
          tableSignChanges: analysis.signChanges,
          tableEditXBuffer: '',
          statusMessage: null,
        });
      } catch (err) {
        set({ statusMessage: err instanceof Error ? err.message : 'Syntax ERROR', tableEditXBuffer: '' });
      }
    },
  };
}

export const handleTableKey: KeyHandler = (keyId, s, set, get) => {
  if (s.mode !== 'TABLE') return false;

  if (keyId === 'KEY_AC') {
    set({ tableStage: 'FX', tableFx: '', tableGx: '', tableCursorPos: 0, tableRows: [], tableEditXBuffer: '', statusMessage: null });
    return true;
  }
  if (s.tableStage === 'VIEW') {
    if (keyId === 'KEY_DOWN') {
      set({ tableSelectedIdx: Math.min(s.tableRows.length - 1, s.tableSelectedIdx + 1), tableEditXBuffer: '' });
      return true;
    }
    if (keyId === 'KEY_UP') {
      set({ tableSelectedIdx: Math.max(0, s.tableSelectedIdx - 1), tableEditXBuffer: '' });
      return true;
    }
    if (keyId === 'KEY_DEL' && s.tableEditXBuffer) {
      set({ tableEditXBuffer: s.tableEditXBuffer.slice(0, -1) });
      return true;
    }
    if (keyId === 'KEY_EXE') {
      if (s.tableEditXBuffer.trim()) {
        s.updateTableRowX(s.tableSelectedIdx, s.tableEditXBuffer);
      } else {
        set({ tableStage: 'FX', tableCursorPos: s.tableFx.length });
      }
      return true;
    }
    const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
    if (tok) {
      set({ tableEditXBuffer: s.tableEditXBuffer + tok, shiftActive: false, alphaActive: false });
    }
    return true;
  }
  if (s.tableStage === 'FX' || s.tableStage === 'GX') {
    const keyField = s.tableStage === 'FX' ? 'tableFx' : 'tableGx';
    const curExpr = s[keyField];
    const curPos = Math.min(s.tableCursorPos, curExpr.length);
    if (keyId === 'KEY_EXE') {
      if (s.tableStage === 'FX') set({ tableStage: 'GX', tableCursorPos: s.tableGx.length });
      else set({ tableStage: 'START', tableStart: '' });
      return true;
    }
    if (keyId === 'KEY_DEL') {
      const ed = deleteAtCursor(curExpr, curPos);
      set({ [keyField]: ed.expression, tableCursorPos: ed.cursorPos } as Partial<CalculatorState>);
      return true;
    }
    if (keyId === 'KEY_LEFT') {
      const ed = moveCursorLeft(curExpr, curPos);
      set({ tableCursorPos: ed.cursorPos });
      return true;
    }
    if (keyId === 'KEY_RIGHT') {
      const ed = moveCursorRight(curExpr, curPos);
      set({ [keyField]: ed.expression, tableCursorPos: ed.cursorPos } as Partial<CalculatorState>);
      return true;
    }
    if (keyId === 'KEY_UP') {
      const ed = moveCursorUp(curExpr, curPos);
      if (ed) set({ [keyField]: ed.expression, tableCursorPos: ed.cursorPos } as Partial<CalculatorState>);
      return true;
    }
    if (keyId === 'KEY_DOWN') {
      const ed = moveCursorDown(curExpr, curPos);
      if (ed) set({ [keyField]: ed.expression, tableCursorPos: ed.cursorPos } as Partial<CalculatorState>);
      return true;
    }
    const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
    if (tok) {
      const ed = insertAtCursor(curExpr, curPos, tok, s.overwriteMode);
      set({ [keyField]: ed.expression, tableCursorPos: ed.cursorPos, shiftActive: false, alphaActive: false } as Partial<CalculatorState>);
    }
    return true;
  }
  // START / END / STEP: accepts full expressions like pi, 2*pi, pi/6, 1/3!
  const fieldKey = s.tableStage === 'START' ? 'tableStart' : s.tableStage === 'END' ? 'tableEnd' : 'tableStep';
  const curVal = s[fieldKey];
  if (keyId === 'KEY_DEL') { set({ [fieldKey]: curVal.slice(0, -1) } as Partial<CalculatorState>); return true; }
  if (keyId === 'KEY_EXE') {
    if (s.tableStage === 'START') set({ tableStart: curVal || '0', tableStage: 'END', tableEnd: '' });
    else if (s.tableStage === 'END') set({ tableEnd: curVal || '5', tableStage: 'STEP', tableStep: '' });
    else { set({ tableStep: curVal || '1' }); get().runTableNow(); }
    return true;
  }
  const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
  if (tok) set({ [fieldKey]: curVal + tok, shiftActive: false, alphaActive: false } as Partial<CalculatorState>);
  return true;
};
