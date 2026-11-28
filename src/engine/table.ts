import type { AngleUnit, TableRow } from '../types/calculator';
import { evaluateNumeric, DEFAULT_VARIABLES, type VariableScope } from './evaluator';
import { cleanZero } from './formatting';

export interface TableAnalysis {
  rows: TableRow[];
  minRow: TableRow | null;
  maxRow: TableRow | null;
  signChanges: Array<{ x1: number; x2: number }>;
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
    throw new Error('Range ERROR');
  }

  const rows: TableRow[] = [];
  const count = Math.min(maxRows, Math.floor((end - start) / step + 1e-9) + 1);
  if (count <= 0) throw new Error('Range ERROR');

  let minRow: TableRow | null = null;
  let maxRow: TableRow | null = null;
  const signChanges: Array<{ x1: number; x2: number }> = [];

  for (let i = 0; i < count; i++) {
    const x = cleanZero(Number((start + i * step).toPrecision(12)));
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

    const row: TableRow = gxExpr.trim() ? { x, fx, gx } : { x, fx };
    rows.push(row);

    if (fx !== null) {
      if (!minRow || (minRow.fx !== null && fx < minRow.fx)) minRow = row;
      if (!maxRow || (maxRow.fx !== null && fx > maxRow.fx)) maxRow = row;
    }

    if (i > 0) {
      const prev = rows[i - 1];
      if (prev.fx !== null && fx !== null) {
        if (prev.fx * fx < 0) {
          signChanges.push({ x1: prev.x, x2: x });
        }
      }
    }
  }

  return { rows, minRow, maxRow, signChanges };
}
