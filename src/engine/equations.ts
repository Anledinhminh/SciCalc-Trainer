import type { IneqOperator } from '../types/calculator';
import { cleanZero, formatNumber, formatNumberLatex, toExactLatex } from './formatting';
import { formatComplexLatex } from './complex';

export interface LinearSystemSolution {
  status: 'unique' | 'infinite' | 'none';
  values?: number[];
  latexLines: string[];
}

/**
 * Solves A * x = b for n = 2, 3, or 4 unknowns via Gaussian elimination with partial pivoting.
 */
export function solveLinearSystem(matrix: number[][], rhs: number[]): LinearSystemSolution {
  const n = matrix.length;
  const aug = matrix.map((row, i) => [...row, rhs[i]]);
  const varNames = ['x', 'y', 'z', 't'];

  let pivotRow = 0;
  for (let col = 0; col < n && pivotRow < n; col++) {
    let maxRow = pivotRow;
    for (let r = pivotRow + 1; r < n; r++) {
      if (Math.abs(aug[r][col]) > Math.abs(aug[maxRow][col])) maxRow = r;
    }
    if (Math.abs(aug[maxRow][col]) < 1e-12) continue;
    [aug[pivotRow], aug[maxRow]] = [aug[maxRow], aug[pivotRow]];

    const pv = aug[pivotRow][col];
    for (let c = col; c <= n; c++) aug[pivotRow][c] /= pv;

    for (let r = 0; r < n; r++) {
      if (r === pivotRow) continue;
      const factor = aug[r][col];
      for (let c = col; c <= n; c++) aug[r][c] -= factor * aug[pivotRow][c];
    }
    pivotRow++;
  }

  // Check for inconsistency (0 = nonzero)
  for (let r = 0; r < n; r++) {
    const allZero = aug[r].slice(0, n).every((v) => Math.abs(v) < 1e-10);
    if (allZero && Math.abs(aug[r][n]) > 1e-10) {
      return { status: 'none', latexLines: ['\\text{No Solution (Vô nghiệm)}'] };
    }
  }

  if (pivotRow < n) {
    return { status: 'infinite', latexLines: ['\\text{Infinite Solutions (Vô số nghiệm)}'] };
  }

  const values = aug.map((row) => cleanZero(row[n]));
  const latexLines = values.map((v, i) => {
    const exact = toExactLatex(v);
    const dec = formatNumberLatex(v);
    return exact && exact !== dec
      ? `${varNames[i]} = ${exact} \\approx ${dec}`
      : `${varNames[i]} = ${dec}`;
  });

  return { status: 'unique', values, latexLines };
}

export interface ComplexRoot {
  re: number;
  im: number;
}

export interface PolySolution {
  roots: ComplexRoot[];
  latexLines: string[];
  extrema?: string[];
}

function evalPolyComplex(
  coeffs: number[],
  zr: number,
  zi: number
): [number, number] {
  let pr = coeffs[0];
  let pi = 0;
  for (let i = 1; i < coeffs.length; i++) {
    const nr = pr * zr - pi * zi + coeffs[i];
    const ni = pr * zi + pi * zr;
    pr = nr;
    pi = ni;
  }
  return [pr, pi];
}

/**
 * Finds all real and complex roots of a polynomial (degree 2, 3, or 4)
 * using exact quadratic formula or Durand-Kerner high-precision iteration.
 */
export function solvePolynomial(coeffs: number[]): PolySolution {
  // Strip leading zeros
  let start = 0;
  while (start < coeffs.length - 1 && Math.abs(coeffs[start]) < 1e-12) start++;
  const c = coeffs.slice(start);
  const deg = c.length - 1;

  if (deg <= 0) {
    return { roots: [], latexLines: ['\\text{Invalid Equation}'] };
  }

  if (deg === 1) {
    const r = cleanZero(-c[1] / c[0]);
    const exact = toExactLatex(r) ?? formatNumberLatex(r);
    return {
      roots: [{ re: r, im: 0 }],
      latexLines: [`x = ${exact}`],
    };
  }

  if (deg === 2) {
    const [a, b, d] = c;
    const disc = b * b - 4 * a * d;
    const roots: ComplexRoot[] = [];
    if (disc >= -1e-12) {
      const sd = Math.sqrt(Math.max(0, disc));
      const x1 = cleanZero((-b + sd) / (2 * a));
      const x2 = cleanZero((-b - sd) / (2 * a));
      roots.push({ re: x1, im: 0 }, { re: x2, im: 0 });
    } else {
      const re = cleanZero(-b / (2 * a));
      const im = Math.sqrt(-disc) / (2 * a);
      roots.push({ re, im }, { re, im: -im });
    }

    const xv = cleanZero(-b / (2 * a));
    const yv = cleanZero(a * xv * xv + b * xv + d);
    const kind = a > 0 ? '\\text{Min}' : '\\text{Max}';

    return {
      roots,
      latexLines: roots.map((r, i) => `x_${i + 1} = ${formatComplexLatex(r.re, r.im, true)}`),
      extrema: [`${kind}: \\left(${toExactLatex(xv) ?? formatNumberLatex(xv)};\\; ${toExactLatex(yv) ?? formatNumberLatex(yv)}\\right)`],
    };
  }

  // Degree 3 or 4: Monic normalization + Durand-Kerner
  const lead = c[0];
  const monic = c.map((v) => v / lead);

  // Cauchy root bound for initial radius
  const radius = 1 + Math.max(...monic.slice(1).map(Math.abs));
  const zr: number[] = [];
  const zi: number[] = [];
  for (let k = 0; k < deg; k++) {
    const angle = (2 * Math.PI * k) / deg + 0.37;
    zr.push(radius * Math.cos(angle));
    zi.push(radius * Math.sin(angle));
  }

  for (let iter = 0; iter < 500; iter++) {
    let maxStep = 0;
    for (let i = 0; i < deg; i++) {
      const [pr, pi] = evalPolyComplex(monic, zr[i], zi[i]);
      let dr = 1;
      let di = 0;
      for (let j = 0; j < deg; j++) {
        if (i === j) continue;
        const xr = zr[i] - zr[j];
        const xi = zi[i] - zi[j];
        const nr = dr * xr - di * xi;
        const ni = dr * xi + di * xr;
        dr = nr;
        di = ni;
      }
      const denom = dr * dr + di * di;
      if (denom < 1e-28) continue;
      const sr = (pr * dr + pi * di) / denom;
      const si = (pi * dr - pr * di) / denom;
      zr[i] -= sr;
      zi[i] -= si;
      const step = Math.hypot(sr, si);
      if (step > maxStep) maxStep = step;
    }
    if (maxStep < 1e-13) break;
  }

  const roots: ComplexRoot[] = zr.map((r, i) => {
    const im = Math.abs(zi[i]) < 1e-7 ? 0 : cleanZero(zi[i]);
    return { re: cleanZero(r), im };
  });

  // Sort real roots descending first, then complex pairs
  roots.sort((a, b) => {
    if (a.im === 0 && b.im !== 0) return -1;
    if (a.im !== 0 && b.im === 0) return 1;
    if (Math.abs(b.re - a.re) > 1e-7) return b.re - a.re;
    return b.im - a.im;
  });

  const extrema: string[] = [];
  if (deg === 3) {
    // f'(x) = 3ax^2 + 2bx + c = 0
    const [a, b, d, e] = c;
    const disc = 4 * b * b - 12 * a * d;
    if (disc > 1e-10) {
      const sd = Math.sqrt(disc);
      const ex1 = cleanZero((-2 * b - sd) / (6 * a));
      const ex2 = cleanZero((-2 * b + sd) / (6 * a));
      const evalC = (x: number) => cleanZero(((a * x + b) * x + d) * x + e);
      const y1 = evalC(ex1);
      const y2 = evalC(ex2);
      const is1Max = 6 * a * ex1 + 2 * b < 0;
      extrema.push(
        `\\text{${is1Max ? 'Local Max' : 'Local Min'}}: (${toExactLatex(ex1) ?? formatNumberLatex(ex1)};\\; ${toExactLatex(y1) ?? formatNumberLatex(y1)})`,
        `\\text{${is1Max ? 'Local Min' : 'Local Max'}}: (${toExactLatex(ex2) ?? formatNumberLatex(ex2)};\\; ${toExactLatex(y2) ?? formatNumberLatex(y2)})`
      );
    }
  }

  return {
    roots,
    latexLines: roots.map((r, i) => `x_${i + 1} = ${formatComplexLatex(r.re, r.im, true)}`),
    extrema: extrema.length > 0 ? extrema : undefined,
  };
}

function evalPolyReal(coeffs: number[], x: number): number {
  return coeffs.reduce((acc, c) => acc * x + c, 0);
}

/**
 * Solves polynomial inequalities P(x) > 0, < 0, >= 0, <= 0 for degree 2, 3, or 4.
 */
export function solvePolynomialInequality(
  coeffs: number[],
  operator: IneqOperator
): { text: string; latex: string } {
  const { roots } = solvePolynomial(coeffs);
  const realRoots = roots
    .filter((r) => Math.abs(r.im) < 1e-7)
    .map((r) => r.re)
    .sort((a, b) => a - b);

  // Deduplicate close roots
  const uniqueRoots: number[] = [];
  for (const r of realRoots) {
    if (uniqueRoots.length === 0 || Math.abs(r - uniqueRoots[uniqueRoots.length - 1]) > 1e-6) {
      uniqueRoots.push(r);
    }
  }

  const strict = operator === '>' || operator === '<';
  const wantPos = operator === '>' || operator === '>=';

  const checkVal = (val: number) => (wantPos ? val > 1e-10 : val < -1e-10);

  // Test points for each open interval (-inf, r0), (r0, r1), ..., (rn-1, +inf)
  const testPoints: number[] = [];
  if (uniqueRoots.length === 0) {
    testPoints.push(0);
  } else {
    testPoints.push(uniqueRoots[0] - 1);
    for (let i = 0; i < uniqueRoots.length - 1; i++) {
      testPoints.push(0.5 * (uniqueRoots[i] + uniqueRoots[i + 1]));
    }
    testPoints.push(uniqueRoots[uniqueRoots.length - 1] + 1);
  }

  const intervalValid = testPoints.map((pt) => checkVal(evalPolyReal(coeffs, pt)));

  if (uniqueRoots.length === 0) {
    return intervalValid[0]
      ? { text: 'All Real Numbers (ℝ)', latex: 'x \\in \\mathbb{R}' }
      : { text: 'No Solution (∅)', latex: 'x \\in \\varnothing' };
  }

  // Build merged intervals & isolated points (for >= or <=)
  interface Seg {
    left: number | null; // null = -inf
    right: number | null; // null = +inf
    leftClosed: boolean;
    rightClosed: boolean;
  }

  const segs: Seg[] = [];
  for (let i = 0; i < intervalValid.length; i++) {
    if (!intervalValid[i]) continue;
    const left = i === 0 ? null : uniqueRoots[i - 1];
    const right = i === uniqueRoots.length ? null : uniqueRoots[i];
    segs.push({
      left,
      right,
      leftClosed: left !== null && !strict,
      rightClosed: right !== null && !strict,
    });
  }

  // Merge adjacent segments if non-strict (e.g. (-inf, r] U [r, +inf) -> (-inf, +inf))
  const merged: Seg[] = [];
  for (const s of segs) {
    const prev = merged[merged.length - 1];
    if (
      prev &&
      prev.right !== null &&
      s.left !== null &&
      Math.abs(prev.right - s.left) < 1e-6 &&
      !strict
    ) {
      prev.right = s.right;
      prev.rightClosed = s.rightClosed;
    } else {
      merged.push({ ...s });
    }
  }

  // Check isolated roots for non-strict inequalities
  const isolated: number[] = [];
  if (!strict) {
    for (const r of uniqueRoots) {
      const covered = merged.some(
        (s) =>
          (s.left === null || r >= s.left - 1e-6) &&
          (s.right === null || r <= s.right + 1e-6)
      );
      if (!covered) isolated.push(r);
    }
  }

  if (merged.length === 1 && merged[0].left === null && merged[0].right === null) {
    return { text: 'All Real Numbers (ℝ)', latex: 'x \\in \\mathbb{R}' };
  }

  if (merged.length === 0 && isolated.length === 0) {
    return { text: 'No Solution (∅)', latex: 'x \\in \\varnothing' };
  }

  const fmtL = (v: number) => toExactLatex(v) ?? formatNumberLatex(v);
  const fmtT = (v: number) => formatNumber(v);

  const latexParts = merged.map((s) => {
    const lb = s.left === null ? '(' : s.leftClosed ? '[' : '(';
    const rb = s.right === null ? ')' : s.rightClosed ? ']' : ')';
    const lStr = s.left === null ? '-\\infty' : fmtL(s.left);
    const rStr = s.right === null ? '+\\infty' : fmtL(s.right);
    return `${lb}${lStr};\\; ${rStr}${rb}`;
  });
  if (isolated.length > 0) {
    latexParts.push(`\\{${isolated.map(fmtL).join(';\\; ')}\\}`);
  }

  const textParts = merged.map((s) => {
    const lb = s.left === null ? '(' : s.leftClosed ? '[' : '(';
    const rb = s.right === null ? ')' : s.rightClosed ? ']' : ')';
    const lStr = s.left === null ? '-∞' : fmtT(s.left);
    const rStr = s.right === null ? '+∞' : fmtT(s.right);
    return `${lb}${lStr}; ${rStr}${rb}`;
  });
  if (isolated.length > 0) {
    textParts.push(`{${isolated.map(fmtT).join('; ')}}`);
  }

  return {
    text: textParts.join(' ∪ '),
    latex: `x \\in ${latexParts.join(' \\cup ')}`,
  };
}
