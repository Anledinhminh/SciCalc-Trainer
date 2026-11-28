import type { MatrixData } from '../types/calculator';
import { cleanZero, formatNumberLatex, toExactLatex } from './formatting';

export function createMatrix(rows: number, cols: number, fill = 0): MatrixData {
  return {
    rows,
    cols,
    values: Array.from({ length: rows }, () => Array.from({ length: cols }, () => fill)),
  };
}

export function matrixIdentity(n: number): MatrixData {
  const values = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
  );
  return { rows: n, cols: n, values };
}

export function matrixAdd(a: MatrixData, b: MatrixData): MatrixData {
  if (a.rows !== b.rows || a.cols !== b.cols) throw new Error('Dimension ERROR');
  return {
    rows: a.rows,
    cols: a.cols,
    values: a.values.map((row, i) => row.map((val, j) => cleanZero(val + b.values[i][j]))),
  };
}

export function matrixSub(a: MatrixData, b: MatrixData): MatrixData {
  if (a.rows !== b.rows || a.cols !== b.cols) throw new Error('Dimension ERROR');
  return {
    rows: a.rows,
    cols: a.cols,
    values: a.values.map((row, i) => row.map((val, j) => cleanZero(val - b.values[i][j]))),
  };
}

export function matrixMul(a: MatrixData, b: MatrixData): MatrixData {
  if (a.cols !== b.rows) throw new Error('Dimension ERROR');
  const values = Array.from({ length: a.rows }, (_, i) =>
    Array.from({ length: b.cols }, (_, j) => {
      let sum = 0;
      for (let k = 0; k < a.cols; k++) {
        sum += a.values[i][k] * b.values[k][j];
      }
      return cleanZero(sum);
    })
  );
  return { rows: a.rows, cols: b.cols, values };
}

export function matrixScale(a: MatrixData, k: number): MatrixData {
  return {
    rows: a.rows,
    cols: a.cols,
    values: a.values.map((row) => row.map((val) => cleanZero(val * k))),
  };
}

export function matrixTranspose(a: MatrixData): MatrixData {
  const values = Array.from({ length: a.cols }, (_, j) =>
    Array.from({ length: a.rows }, (_, i) => a.values[i][j])
  );
  return { rows: a.cols, cols: a.rows, values };
}

export function matrixDet(a: MatrixData): number {
  if (a.rows !== a.cols) throw new Error('Dimension ERROR: Square matrix required');
  const n = a.rows;
  const m = a.values.map((r) => [...r]);
  let det = 1;

  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(m[row][col]) > Math.abs(m[pivot][col])) {
        pivot = row;
      }
    }
    if (Math.abs(m[pivot][col]) < 1e-12) return 0;
    if (pivot !== col) {
      [m[col], m[pivot]] = [m[pivot], m[col]];
      det = -det;
    }
    const pv = m[col][col];
    det *= pv;
    for (let row = col + 1; row < n; row++) {
      const factor = m[row][col] / pv;
      for (let k = col; k < n; k++) {
        m[row][k] -= factor * m[col][k];
      }
    }
  }
  return cleanZero(det);
}

export function matrixInverse(a: MatrixData): MatrixData {
  if (a.rows !== a.cols) throw new Error('Dimension ERROR: Square matrix required');
  const n = a.rows;
  const aug = a.values.map((r, i) => [
    ...r,
    ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  ]);

  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(aug[row][col]) > Math.abs(aug[pivot][col])) {
        pivot = row;
      }
    }
    if (Math.abs(aug[pivot][col]) < 1e-12) {
      throw new Error('Math ERROR: Singular matrix (det = 0)');
    }
    if (pivot !== col) {
      [aug[col], aug[pivot]] = [aug[pivot], aug[col]];
    }
    const pv = aug[col][col];
    for (let j = 0; j < 2 * n; j++) aug[col][j] /= pv;
    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = aug[row][col];
      for (let j = 0; j < 2 * n; j++) {
        aug[row][j] -= factor * aug[col][j];
      }
    }
  }

  return {
    rows: n,
    cols: n,
    values: aug.map((row) => row.slice(n).map((v) => cleanZero(v))),
  };
}

export function matrixRank(a: MatrixData): number {
  const m = a.values.map((r) => [...r]);
  const rows = a.rows;
  const cols = a.cols;
  let rank = 0;

  for (let col = 0; col < cols && rank < rows; col++) {
    let pivot = rank;
    for (let r = rank + 1; r < rows; r++) {
      if (Math.abs(m[r][col]) > Math.abs(m[pivot][col])) pivot = r;
    }
    if (Math.abs(m[pivot][col]) < 1e-10) continue;
    [m[rank], m[pivot]] = [m[pivot], m[rank]];
    const pv = m[rank][col];
    for (let r = rank + 1; r < rows; r++) {
      const factor = m[r][col] / pv;
      for (let c = col; c < cols; c++) {
        m[r][c] -= factor * m[rank][c];
      }
    }
    rank++;
  }

  return rank;
}

export function matrixPower(a: MatrixData, exp: number): MatrixData {
  if (a.rows !== a.cols) throw new Error('Dimension ERROR');
  if (!Number.isInteger(exp) || exp < -1) throw new Error('Math ERROR');
  if (exp === -1) return matrixInverse(a);
  if (exp === 0) return matrixIdentity(a.rows);
  let res = matrixIdentity(a.rows);
  let base = a;
  let p = exp;
  while (p > 0) {
    if (p % 2 === 1) res = matrixMul(res, base);
    base = matrixMul(base, base);
    p = Math.floor(p / 2);
  }
  return res;
}

export function matrixToLatex(a: MatrixData, preferExact = true): string {
  const rowsLatex = a.values
    .map((row) =>
      row
        .map((v) => (preferExact ? (toExactLatex(v) ?? formatNumberLatex(v, 6)) : formatNumberLatex(v, 6)))
        .join(' & ')
    )
    .join(' \\\\ ');
  return `\\begin{pmatrix} ${rowsLatex} \\end{pmatrix}`;
}

export type MatrixEvalOutput =
  | { kind: 'scalar'; value: number; latex: string }
  | { kind: 'matrix'; matrix: MatrixData; latex: string };

/**
 * Evaluates real 580-class Matrix Calculation Screen expressions:
 * Det(MatA), Trn(MatA), Rank(MatA), Identity(3), MatA^-1, MatA^2, MatA×MatB, MatA+MatB, MatA-MatB, k*MatA, MatAns.
 */
export function evaluateMatrixExpr(
  rawExpr: string,
  mats: Record<string, MatrixData>,
  preferExact = true
): MatrixEvalOutput {
  let expr = rawExpr.trim().replace(/×/g, '*').replace(/−/g, '-');
  if (!expr) throw new Error('Syntax ERROR');

  // Auto-close missing parentheses
  const opens = (expr.match(/\(/g) || []).length;
  const closes = (expr.match(/\)/g) || []).length;
  if (opens > closes) expr += ')'.repeat(opens - closes);

  // Helper to resolve a single matrix sub-expression
  function evalMat(sub: string): MatrixData {
    const s = sub.trim();
    if (s.startsWith('(') && s.endsWith(')')) {
      let depth = 0;
      let wrapsAll = true;
      for (let i = 0; i < s.length - 1; i++) {
        if (s[i] === '(') depth++;
        else if (s[i] === ')') depth--;
        if (depth === 0) {
          wrapsAll = false;
          break;
        }
      }
      if (wrapsAll) return evalMat(s.slice(1, -1));
    }

    // Binary + / - at top level
    let depth = 0;
    for (let i = s.length - 1; i > 0; i--) {
      if (s[i] === ')') depth++;
      else if (s[i] === '(') depth--;
      else if (depth === 0 && (s[i] === '+' || s[i] === '-')) {
        const prev = s.slice(0, i).trim();
        if (prev && !/[+\-*^(]$/.test(prev)) {
          const left = evalMat(prev);
          const right = evalMat(s.slice(i + 1));
          return s[i] === '+' ? matrixAdd(left, right) : matrixSub(left, right);
        }
      }
    }

    // Binary * at top level
    depth = 0;
    for (let i = s.length - 1; i > 0; i--) {
      if (s[i] === ')') depth++;
      else if (s[i] === '(') depth--;
      else if (depth === 0 && s[i] === '*') {
        const leftStr = s.slice(0, i).trim();
        const rightStr = s.slice(i + 1).trim();
        const leftNum = Number(leftStr);
        if (!Number.isNaN(leftNum) && leftStr !== '') {
          return matrixScale(evalMat(rightStr), leftNum);
        }
        return matrixMul(evalMat(leftStr), evalMat(rightStr));
      }
    }

    // Functions returning matrix: Trn(...), Identity(n)
    const trnMatch = s.match(/^Trn\((.+)\)$/i);
    if (trnMatch) return matrixTranspose(evalMat(trnMatch[1]));

    const idMatch = s.match(/^Identity\((\d+)\)$/i);
    if (idMatch) {
      const n = parseInt(idMatch[1], 10);
      if (n < 1 || n > 4) throw new Error('Dimension ERROR');
      return matrixIdentity(n);
    }

    // Power / Inverse: MatA^(-1), MatA^-1, MatA^2, MatA^3
    const powMatch = s.match(/^(.+?)\^\(?(-?\d+)\)?$/);
    if (powMatch) {
      return matrixPower(evalMat(powMatch[1]), parseInt(powMatch[2], 10));
    }

    // Direct matrix reference
    if (mats[s]) return mats[s];

    throw new Error('Syntax ERROR');
  }

  // Scalar-returning matrix functions: Det(...), Rank(...)
  const detMatch = expr.match(/^Det\((.+)\)$/i);
  if (detMatch) {
    const d = matrixDet(evalMat(detMatch[1]));
    return {
      kind: 'scalar',
      value: d,
      latex: toExactLatex(d) ?? formatNumberLatex(d),
    };
  }

  const rankMatch = expr.match(/^Rank\((.+)\)$/i);
  if (rankMatch) {
    const r = matrixRank(evalMat(rankMatch[1]));
    return { kind: 'scalar', value: r, latex: String(r) };
  }

  const m = evalMat(expr);
  return { kind: 'matrix', matrix: m, latex: matrixToLatex(m, preferExact) };
}
