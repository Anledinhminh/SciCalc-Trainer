import { evaluateNumeric, DEFAULT_VARIABLES } from './evaluator';
import { cleanZero } from './formatting';

export const SHEET_COLS = ['A', 'B', 'C', 'D', 'E'] as const;
export const SHEET_ROWS = 45;

export type CellMap = Record<string, string>; // key e.g. "A1" -> raw input or "=A1*2+1"
export type EvaluatedCellMap = Record<string, number | string>;

function expandRange(startRef: string, endRef: string): string[] {
  const m1 = startRef.match(/^([A-E])(\d+)$/);
  const m2 = endRef.match(/^([A-E])(\d+)$/);
  if (!m1 || !m2) return [];
  const c1 = SHEET_COLS.indexOf(m1[1] as (typeof SHEET_COLS)[number]);
  const c2 = SHEET_COLS.indexOf(m2[1] as (typeof SHEET_COLS)[number]);
  const r1 = parseInt(m1[2], 10);
  const r2 = parseInt(m2[2], 10);
  const refs: string[] = [];
  for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) {
    for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) {
      refs.push(`${SHEET_COLS[c]}${r}`);
    }
  }
  return refs;
}

export function evaluateSpreadsheet(cells: CellMap): EvaluatedCellMap {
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
      cache[ref] = 'Circular REF';
      throw new Error('Circular REF');
    }
    visiting.add(ref);

    try {
      if (!raw.startsWith('=')) {
        const val = evaluateNumeric(raw, DEFAULT_VARIABLES, 'RAD');
        const cleaned = cleanZero(val);
        cache[ref] = cleaned;
        return cleaned;
      }

      let formula = raw.slice(1).trim().toUpperCase();

      // Aggregate range functions: SUM(A1:A10), MEAN(A1:A10), MIN(A1:A10), MAX(A1:A10)
      formula = formula.replace(
        /\b(SUM|MEAN|MIN|MAX)\(([A-E]\d+):([A-E]\d+)\)/g,
        (_m, fn: string, s: string, e: string) => {
          const refs = expandRange(s, e);
          const vals = refs.map((r) => evalCell(r));
          if (vals.length === 0) return '0';
          if (fn === 'SUM') return String(vals.reduce((a, b) => a + b, 0));
          if (fn === 'MEAN') return String(vals.reduce((a, b) => a + b, 0) / vals.length);
          if (fn === 'MIN') return String(Math.min(...vals));
          return String(Math.max(...vals));
        }
      );

      // Replace single cell references e.g. A1, B12
      formula = formula.replace(/\b([A-E])([1-9]|[1-3]\d|4[0-5])\b/g, (cellRef) => {
        const val = evalCell(cellRef);
        return `(${val})`;
      });

      // Lowercase known math functions for evaluator
      formula = formula
        .replace(/\bSQRT\b/g, 'sqrt')
        .replace(/\bLN\b/g, 'ln')
        .replace(/\bLOG\b/g, 'log')
        .replace(/\bSIN\b/g, 'sin')
        .replace(/\bCOS\b/g, 'cos')
        .replace(/\bTAN\b/g, 'tan')
        .replace(/\bABS\b/g, 'abs')
        .replace(/\bPI\b/g, 'pi');

      const result = cleanZero(evaluateNumeric(formula, DEFAULT_VARIABLES, 'RAD'));
      cache[ref] = result;
      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ERROR';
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
 * Auto-fills a formula down a column by shifting row numbers automatically.
 * Example: fillFormulaDown(cells, 'A', 2, 10, '=2*A1+1') fills A2='=2*A1+1', A3='=2*A2+1', ...
 */
export function fillFormulaDown(
  cells: CellMap,
  col: (typeof SHEET_COLS)[number],
  startRow: number,
  endRow: number,
  baseFormula: string
): CellMap {
  const next = { ...cells };
  for (let r = startRow; r <= endRow; r++) {
    const delta = r - startRow;
    const shifted = baseFormula.replace(
      /\b([A-E])(\d+)\b/g,
      (_m, c: string, rowNum: string) => `${c}${parseInt(rowNum, 10) + delta}`
    );
    next[`${col}${r}`] = shifted;
  }
  return next;
}
