import type { AngleUnit } from '../types/calculator';
import { evaluateNumeric, DEFAULT_VARIABLES, type VariableScope } from './evaluator';
import { cleanZero } from './formatting';
import { CalcError } from './parser/errors';

export const SHEET_COLS = ['A', 'B', 'C', 'D', 'E'] as const;
export const SHEET_ROWS = 45;

export type CellMap = Record<string, string>; // key e.g. "A1" -> raw input or "=$A$1*B1+1"
export type EvaluatedCellMap = Record<string, number | string>;

export function parseCellRef(ref: string): { colIdx: number; row: number } | null {
  const m = ref.trim().toUpperCase().match(/^\$?([A-E])\$?(\d+)$/);
  if (!m) return null;
  const colIdx = SHEET_COLS.indexOf(m[1] as (typeof SHEET_COLS)[number]);
  const row = parseInt(m[2], 10);
  if (colIdx < 0 || row < 1 || row > SHEET_ROWS) return null;
  return { colIdx, row };
}

export function expandRange(startRef: string, endRef: string): string[] {
  const p1 = parseCellRef(startRef);
  const p2 = parseCellRef(endRef);
  if (!p1 || !p2) return [];
  const refs: string[] = [];
  for (let c = Math.min(p1.colIdx, p2.colIdx); c <= Math.max(p1.colIdx, p2.colIdx); c++) {
    for (let r = Math.min(p1.row, p2.row); r <= Math.max(p1.row, p2.row); r++) {
      refs.push(`${SHEET_COLS[c]}${r}`);
    }
  }
  return refs;
}

export function evaluateSpreadsheet(
  cells: CellMap,
  angleUnit: AngleUnit = 'RAD',
  variables: VariableScope = DEFAULT_VARIABLES
): EvaluatedCellMap {
  const cache: EvaluatedCellMap = {};
  const visiting = new Set<string>();

  function evalCell(ref: string): number {
    if (ref in cache) {
      const v = cache[ref];
      if (typeof v === 'number') return v;
      throw new Error(String(v));
    }
    const raw = (cells[ref] ?? '').trim();
    if (!raw) return 0;

    if (visiting.has(ref)) {
      cache[ref] = 'Circular ERROR';
      throw new CalcError('CIRCULAR', 'Circular ERROR');
    }
    visiting.add(ref);

    try {
      if (!raw.startsWith('=')) {
        const val = evaluateNumeric(raw, variables, angleUnit);
        const cleaned = cleanZero(val);
        cache[ref] = cleaned;
        return cleaned;
      }

      let formula = raw.slice(1).trim().toUpperCase();

      // Aggregate range functions: SUM, MEAN, MIN, MAX (with optional $ absolute markers)
      formula = formula.replace(
        /\b(SUM|MEAN|MIN|MAX)\((\$?[A-E]\$?\d+):(\$?[A-E]\$?\d+)\)/g,
        (_m, fn: string, s: string, e: string) => {
          const refs = expandRange(s, e);
          // Skip empty cells for MEAN, MIN, MAX (authentic 580 behavior!)
          const nonEmptyRefs = refs.filter((r) => (cells[r] ?? '').trim() !== '');
          if (nonEmptyRefs.length === 0) return '0';
          const vals = nonEmptyRefs.map((r) => evalCell(r));
          if (fn === 'SUM') return String(vals.reduce((a, b) => a + b, 0));
          if (fn === 'MEAN') return String(vals.reduce((a, b) => a + b, 0) / vals.length);
          if (fn === 'MIN') return String(Math.min(...vals));
          return String(Math.max(...vals));
        }
      );

      // Replace single cell references including $A$1, $A1, A$1, A1
      formula = formula.replace(
        /(?<![A-Z0-9_])(\$?)([A-E])(\$?)([1-9]|[1-3]\d|4[0-5])\b/g,
        (_m, _d1, col: string, _d2, rowStr: string) => {
          const val = evalCell(`${col}${rowStr}`);
          return `(${val})`;
        }
      );

      // Lowercase known math functions for evaluator
      formula = formula
        .replace(/\bSQRT\b/g, 'sqrt')
        .replace(/\bCBRT\b/g, 'cbrt')
        .replace(/\bLN\b/g, 'ln')
        .replace(/\bLOG\b/g, 'log')
        .replace(/\bSIN\b/g, 'sin')
        .replace(/\bCOS\b/g, 'cos')
        .replace(/\bTAN\b/g, 'tan')
        .replace(/\bABS\b/g, 'abs')
        .replace(/\bPI\b/g, 'pi');

      const result = cleanZero(evaluateNumeric(formula, variables, angleUnit));
      cache[ref] = result;
      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Syntax ERROR';
      cache[ref] = msg;
      throw err;
    } finally {
      visiting.delete(ref);
    }
  }

  for (const key of Object.keys(cells)) {
    if (cells[key]?.trim()) {
      try {
        evalCell(key);
      } catch {
        // Error already stored in cache[key]
      }
    }
  }

  return cache;
}

/**
 * Shifts relative cell references while preserving absolute `$` anchors ($A$1, $A1, A$1).
 */
export function shiftFormulaReferences(
  baseFormula: string,
  deltaCol: number,
  deltaRow: number
): string {
  return baseFormula.replace(
    /(?<![A-Za-z0-9_])(\$?)([A-Ea-e])(\$?)(\d+)\b/g,
    (_m, colLock: string, colChar: string, rowLock: string, rowNumStr: string) => {
      const origCol = SHEET_COLS.indexOf(colChar.toUpperCase() as (typeof SHEET_COLS)[number]);
      const origRow = parseInt(rowNumStr, 10);
      if (origCol < 0) return _m;
      const nextColIdx = colLock ? origCol : origCol + deltaCol;
      const nextRow = rowLock ? origRow : origRow + deltaRow;
      if (nextColIdx < 0 || nextColIdx >= SHEET_COLS.length || nextRow < 1 || nextRow > SHEET_ROWS) {
        throw new CalcError('RANGE', 'Range ERROR');
      }
      return `${colLock}${SHEET_COLS[nextColIdx]}${rowLock}${nextRow}`;
    }
  );
}

/**
 * Auto-fills a formula across any rectangular range (e.g. "A2:A10" or "B1:D5"),
 * honoring $A$1, $A1, A$1 absolute cell anchors!
 */
export function fillFormulaRange(
  cells: CellMap,
  rangeStr: string,
  baseFormula: string
): CellMap {
  const parts = rangeStr.trim().toUpperCase().split(':');
  const start = parseCellRef(parts[0] ?? '');
  const end = parseCellRef(parts[1] ?? parts[0] ?? '');
  if (!start || !end) throw new CalcError('RANGE', 'Range ERROR');

  const next = { ...cells };
  const cLo = Math.min(start.colIdx, end.colIdx);
  const cHi = Math.max(start.colIdx, end.colIdx);
  const rLo = Math.min(start.row, end.row);
  const rHi = Math.max(start.row, end.row);

  for (let c = cLo; c <= cHi; c++) {
    for (let r = rLo; r <= rHi; r++) {
      const shifted = shiftFormulaReferences(baseFormula, c - cLo, r - rLo);
      next[`${SHEET_COLS[c]}${r}`] = shifted;
    }
  }
  return next;
}

/**
 * Auto-fills a constant value/expression across any rectangular range (OPTN -> Fill Value).
 */
export function fillValueRange(
  cells: CellMap,
  rangeStr: string,
  rawVal: string,
  angleUnit: AngleUnit = 'RAD',
  variables: VariableScope = DEFAULT_VARIABLES
): CellMap {
  const parts = rangeStr.trim().toUpperCase().split(':');
  const start = parseCellRef(parts[0] ?? '');
  const end = parseCellRef(parts[1] ?? parts[0] ?? '');
  if (!start || !end) throw new CalcError('RANGE', 'Range ERROR');

  const evaluated = cleanZero(evaluateNumeric(rawVal, variables, angleUnit));
  const next = { ...cells };
  for (const ref of expandRange(parts[0], parts[1] ?? parts[0])) {
    next[ref] = String(evaluated);
  }
  return next;
}

/**
 * Auto-fills a formula down a column by shifting relative row numbers (preserving $ anchors).
 */
export function fillFormulaDown(
  cells: CellMap,
  col: (typeof SHEET_COLS)[number],
  startRow: number,
  endRow: number,
  baseFormula: string
): CellMap {
  return fillFormulaRange(cells, `${col}${startRow}:${col}${endRow}`, baseFormula);
}
