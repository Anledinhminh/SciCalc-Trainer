import type { AngleUnit, TableRow } from '../types/calculator';
import { evaluateNumeric, DEFAULT_VARIABLES, type VariableScope } from './evaluator';
import { cleanZero } from './formatting';
import { CalcError } from './parser/errors';

export interface TableAnalysis {
  rows: TableRow[];
  minRow: TableRow | null;
  maxRow: TableRow | null;
  signChanges: Array<{ x1: number; x2: number }>;
  truncated?: boolean;
}

export function evaluateTableRow(
  fxExpr: string,
  gxExpr: string,
  x: number,
  variables: VariableScope = DEFAULT_VARIABLES,
  angleUnit: AngleUnit = 'RAD'
): TableRow {
  let fx: number | null = null;
  try {
    fx = cleanZero(evaluateNumeric(fxExpr, { ...variables, X: x }, angleUnit));
  } catch {
    fx = null;
  }

  let gx: number | null | undefined = undefined;
  if (gxExpr.trim()) {
    try {
      gx = cleanZero(evaluateNumeric(gxExpr, { ...variables, X: x }, angleUnit));
    } catch {
      gx = null;
    }
  }

  return gxExpr.trim() ? { x, fx, gx } : { x, fx };
}

export function analyzeTableRows(rows: TableRow[]): TableAnalysis {
  let minRow: TableRow | null = null;
  let maxRow: TableRow | null = null;
  const signChanges: Array<{ x1: number; x2: number }> = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (row.fx !== null) {
      if (!minRow || (minRow.fx !== null && row.fx < minRow.fx)) minRow = row;
      if (!maxRow || (maxRow.fx !== null && row.fx > maxRow.fx)) maxRow = row;
    }
    if (i > 0) {
      const prev = rows[i - 1];
      if (prev.fx !== null && row.fx !== null && prev.fx * row.fx < 0) {
        signChanges.push({ x1: prev.x, x2: row.x });
      }
    }
  }

  return { rows, minRow, maxRow, signChanges };
}

export function generateTable(
  fxExpr: string,
  start: number,
  end: number,
  step: number,
  gxExpr = '',
  variables: VariableScope = DEFAULT_VARIABLES,
  angleUnit: AngleUnit = 'RAD',
  maxRows = 60
): TableAnalysis {
  if (!Number.isFinite(start) || !Number.isFinite(end) || !Number.isFinite(step) || step <= 0) {
    throw new CalcError('RANGE', 'Range ERROR');
  }

  const rawCount = Math.floor((end - start) / step + 1e-9) + 1;
  if (rawCount <= 0) throw new CalcError('RANGE', 'Range ERROR');

  const truncated = rawCount > maxRows;
  const count = Math.min(maxRows, rawCount);
  const rows: TableRow[] = [];

  for (let i = 0; i < count; i++) {
    const x = cleanZero(Number((start + i * step).toPrecision(12)));
    rows.push(evaluateTableRow(fxExpr, gxExpr, x, variables, angleUnit));
  }

  const analysis = analyzeTableRows(rows);
  return { ...analysis, truncated };
}
