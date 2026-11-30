import type { AngleUnit, MatrixData } from '../types/calculator';
import { cleanZero, formatNumberLatex, toExactLatex } from './formatting';
import { CalcError } from './parser/errors';
import { evaluateNumeric, DEFAULT_VARIABLES, type VariableScope } from './evaluator';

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
  if (a.rows !== b.rows || a.cols !== b.cols) throw new CalcError('DIMENSION', 'Dimension ERROR');
  return {
    rows: a.rows,
    cols: a.cols,
    values: a.values.map((row, i) => row.map((val, j) => cleanZero(val + b.values[i][j]))),
  };
}

export function matrixSub(a: MatrixData, b: MatrixData): MatrixData {
  if (a.rows !== b.rows || a.cols !== b.cols) throw new CalcError('DIMENSION', 'Dimension ERROR');
  return {
    rows: a.rows,
    cols: a.cols,
    values: a.values.map((row, i) => row.map((val, j) => cleanZero(val - b.values[i][j]))),
  };
}

export function matrixMul(a: MatrixData, b: MatrixData): MatrixData {
  if (a.cols !== b.rows) throw new CalcError('DIMENSION', 'Dimension ERROR');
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

export function matrixAbs(a: MatrixData): MatrixData {
  return {
    rows: a.rows,
    cols: a.cols,
    values: a.values.map((row) => row.map((val) => cleanZero(Math.abs(val)))),
  };
}

export function matrixTranspose(a: MatrixData): MatrixData {
  const values = Array.from({ length: a.cols }, (_, j) =>
    Array.from({ length: a.rows }, (_, i) => a.values[i][j])
  );
  return { rows: a.cols, cols: a.rows, values };
}

export function matrixDet(a: MatrixData): number {
  if (a.rows !== a.cols) throw new CalcError('DIMENSION', 'Dimension ERROR');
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
  if (a.rows !== a.cols) throw new CalcError('DIMENSION', 'Dimension ERROR');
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
      throw new CalcError('MATH', 'Math ERROR');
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

/**
 * Gauss-Jordan Reduced Row Echelon Form (Rref) — essential for Linear Algebra!
 */
export function matrixRref(a: MatrixData): MatrixData {
  const m = a.values.map((r) => [...r]);
  const rows = a.rows;
  const cols = a.cols;
  let lead = 0;

  for (let col = 0; col < cols && lead < rows; col++) {
    let pivot = lead;
    for (let r = lead + 1; r < rows; r++) {
      if (Math.abs(m[r][col]) > Math.abs(m[pivot][col])) pivot = r;
    }
    if (Math.abs(m[pivot][col]) < 1e-11) continue;
    [m[lead], m[pivot]] = [m[pivot], m[lead]];
    const pv = m[lead][col];
    for (let c = 0; c < cols; c++) m[lead][c] /= pv;
    for (let r = 0; r < rows; r++) {
      if (r === lead) continue;
      const factor = m[r][col];
      for (let c = 0; c < cols; c++) {
        m[r][c] -= factor * m[lead][c];
      }
    }
    lead++;
  }

  return {
    rows,
    cols,
    values: m.map((row) => row.map((v) => cleanZero(v))),
  };
}

export function matrixRank(a: MatrixData): number {
  const rref = matrixRref(a);
  let rank = 0;
  for (const row of rref.values) {
    if (row.some((v) => Math.abs(v) > 1e-10)) rank++;
  }
  return rank;
}

export function matrixPower(a: MatrixData, exp: number): MatrixData {
  if (a.rows !== a.cols) throw new CalcError('DIMENSION', 'Dimension ERROR');
  if (!Number.isInteger(exp)) throw new CalcError('MATH', 'Math ERROR');
  if (exp === 0) return matrixIdentity(a.rows);
  let base = exp < 0 ? matrixInverse(a) : a;
  let p = Math.abs(exp);
  let res = matrixIdentity(a.rows);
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

type MatVal =
  | { kind: 'scalar'; value: number }
  | { kind: 'matrix'; matrix: MatrixData };

/**
 * Evaluates full mixed scalar & matrix expressions:
 * Det(MatA)+Det(MatB), 2*Det(MatA), (1/2)*MatA, MatA*2, MatA/2, MatA^-2, MatA^3,
 * Rref(MatA), Trn(MatA), Rank(MatA), Identity(3), Abs(MatA), MatA×MatB+MatC, MatAns.
 */
export function evaluateMatrixExpr(
  rawExpr: string,
  mats: Record<string, MatrixData>,
  preferExact = true,
  variables: VariableScope = DEFAULT_VARIABLES,
  angleUnit: AngleUnit = 'RAD'
): MatrixEvalOutput {
  let expr = rawExpr.trim().replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  if (!expr) throw new CalcError('SYNTAX', 'Syntax ERROR');

  // Support implicit matrix multiplication: MatAMatB, MatA(MatB), (MatA)MatB, (MatA)(MatB), 2(MatA)
  expr = expr
    .replace(/\b(Mat(?:A|B|C|D|Ans))\s*(?=(Mat(?:A|B|C|D|Ans)|\(|Det\(|Trn\(|Rank\(|Rref\(|Identity\(|Abs\(|abs\())/g, '$1*')
    .replace(/\)\s*(?=(Mat(?:A|B|C|D|Ans)|\(|Det\(|Trn\(|Rank\(|Rref\(|Identity\(|Abs\(|abs\())/g, ')*')
    .replace(/(\d)\s*(?=\()/g, '$1*');

  const opens = (expr.match(/\(/g) || []).length;
  const closes = (expr.match(/\)/g) || []).length;
  if (opens > closes) expr += ')'.repeat(opens - closes);

  function stripOuterParens(s: string): string {
    let cur = s.trim();
    while (cur.startsWith('(') && cur.endsWith(')')) {
      let depth = 0;
      let wrapsAll = true;
      for (let i = 0; i < cur.length - 1; i++) {
        if (cur[i] === '(') depth++;
        else if (cur[i] === ')') depth--;
        if (depth === 0) {
          wrapsAll = false;
          break;
        }
      }
      if (!wrapsAll) break;
      cur = cur.slice(1, -1).trim();
    }
    return cur;
  }

  function evalMixed(sub: string): MatVal {
    const s = stripOuterParens(sub);
    if (!s) throw new CalcError('SYNTAX', 'Syntax ERROR');

    // 1. Top-level + / -
    let depth = 0;
    for (let i = s.length - 1; i > 0; i--) {
      if (s[i] === ')') depth++;
      else if (s[i] === '(') depth--;
      else if (depth === 0 && (s[i] === '+' || s[i] === '-')) {
        const prev = s.slice(0, i).trim();
        if (prev && !/[+\-*/^(]$/.test(prev)) {
          const l = evalMixed(prev);
          const r = evalMixed(s.slice(i + 1));
          if (l.kind === 'scalar' && r.kind === 'scalar') {
            return { kind: 'scalar', value: cleanZero(s[i] === '+' ? l.value + r.value : l.value - r.value) };
          }
          if (l.kind === 'matrix' && r.kind === 'matrix') {
            return { kind: 'matrix', matrix: s[i] === '+' ? matrixAdd(l.matrix, r.matrix) : matrixSub(l.matrix, r.matrix) };
          }
          throw new CalcError('DIMENSION', 'Dimension ERROR');
        }
      }
    }

    // 2. Top-level * / /
    depth = 0;
    for (let i = s.length - 1; i > 0; i--) {
      if (s[i] === ')') depth++;
      else if (s[i] === '(') depth--;
      else if (depth === 0 && (s[i] === '*' || s[i] === '/')) {
        const l = evalMixed(s.slice(0, i));
        const r = evalMixed(s.slice(i + 1));
        if (s[i] === '*') {
          if (l.kind === 'scalar' && r.kind === 'scalar') return { kind: 'scalar', value: cleanZero(l.value * r.value) };
          if (l.kind === 'scalar' && r.kind === 'matrix') return { kind: 'matrix', matrix: matrixScale(r.matrix, l.value) };
          if (l.kind === 'matrix' && r.kind === 'scalar') return { kind: 'matrix', matrix: matrixScale(l.matrix, r.value) };
          if (l.kind === 'matrix' && r.kind === 'matrix') return { kind: 'matrix', matrix: matrixMul(l.matrix, r.matrix) };
          throw new CalcError('DIMENSION', 'Dimension ERROR');
        }
        // Division
        if (r.kind !== 'scalar') throw new CalcError('SYNTAX', 'Syntax ERROR');
        if (r.value === 0) throw new CalcError('MATH', 'Math ERROR');
        if (l.kind === 'scalar') return { kind: 'scalar', value: cleanZero(l.value / r.value) };
        return { kind: 'matrix', matrix: matrixScale(l.matrix, 1 / r.value) };
      }
    }

    // 3. Leading unary minus: -MatA
    if (s.startsWith('-')) {
      const inner = evalMixed(s.slice(1));
      if (inner.kind === 'scalar') return { kind: 'scalar', value: cleanZero(-inner.value) };
      return { kind: 'matrix', matrix: matrixScale(inner.matrix, -1) };
    }

    // 4. Implicit scalar*Mat (e.g. 2MatA)
    const impMatch = s.match(/^(\d+(?:\.\d+)?)(Mat(?:A|B|C|D|Ans).*)$/);
    if (impMatch) {
      const k = parseFloat(impMatch[1]);
      const m = evalMixed(impMatch[2]);
      if (m.kind === 'matrix') return { kind: 'matrix', matrix: matrixScale(m.matrix, k) };
      return { kind: 'scalar', value: cleanZero(k * m.value) };
    }

    // 5. Matrix functions
    const callMatch = s.match(/^([A-Za-z]+)\((.+)\)$/);
    if (callMatch) {
      const fn = callMatch[1].toLowerCase();
      const arg = callMatch[2];
      if (fn === 'det') {
        const inner = evalMixed(arg);
        if (inner.kind !== 'matrix') throw new CalcError('DIMENSION', 'Dimension ERROR');
        return { kind: 'scalar', value: matrixDet(inner.matrix) };
      }
      if (fn === 'rank') {
        const inner = evalMixed(arg);
        if (inner.kind !== 'matrix') throw new CalcError('DIMENSION', 'Dimension ERROR');
        return { kind: 'scalar', value: matrixRank(inner.matrix) };
      }
      if (fn === 'trn') {
        const inner = evalMixed(arg);
        if (inner.kind !== 'matrix') throw new CalcError('DIMENSION', 'Dimension ERROR');
        return { kind: 'matrix', matrix: matrixTranspose(inner.matrix) };
      }
      if (fn === 'rref') {
        const inner = evalMixed(arg);
        if (inner.kind !== 'matrix') throw new CalcError('DIMENSION', 'Dimension ERROR');
        return { kind: 'matrix', matrix: matrixRref(inner.matrix) };
      }
      if (fn === 'abs') {
        const inner = evalMixed(arg);
        if (inner.kind === 'matrix') return { kind: 'matrix', matrix: matrixAbs(inner.matrix) };
        return { kind: 'scalar', value: Math.abs(inner.value) };
      }
      if (fn === 'identity') {
        const n = Math.round(evaluateNumeric(arg, variables, angleUnit));
        if (n < 1 || n > 4) throw new CalcError('DIMENSION', 'Dimension ERROR');
        return { kind: 'matrix', matrix: matrixIdentity(n) };
      }
    }

    // 6. Power / Inverse: MatA^(-1), MatA^-2, MatA^3, (MatA+MatB)^2
    depth = 0;
    for (let i = s.length - 1; i > 0; i--) {
      if (s[i] === ')') depth++;
      else if (s[i] === '(') depth--;
      else if (depth === 0 && s[i] === '^') {
        const base = evalMixed(s.slice(0, i));
        const expVal = evaluateNumeric(s.slice(i + 1), variables, angleUnit);
        if (base.kind === 'matrix') {
          return { kind: 'matrix', matrix: matrixPower(base.matrix, expVal) };
        }
        return { kind: 'scalar', value: cleanZero(Math.pow(base.value, expVal)) };
      }
    }

    // 7. Direct matrix reference
    if (mats[s]) return { kind: 'matrix', matrix: mats[s] };

    // 8. Fallback: general scalar expression (e.g. 1/2, sqrt(2), sin(30), A)
    return { kind: 'scalar', value: cleanZero(evaluateNumeric(s, variables, angleUnit)) };
  }

  const out = evalMixed(expr);
  if (out.kind === 'scalar') {
    return {
      kind: 'scalar',
      value: out.value,
      latex: preferExact ? (toExactLatex(out.value) ?? formatNumberLatex(out.value)) : formatNumberLatex(out.value),
    };
  }
  return { kind: 'matrix', matrix: out.matrix, latex: matrixToLatex(out.matrix, preferExact) };
}
