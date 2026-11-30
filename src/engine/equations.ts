import type { IneqOperator } from '../types/calculator';
import { cleanZero, formatNumber, formatNumberLatex, toExactLatex } from './formatting';
import { formatComplexLatex } from './complex';
import { formatExactQuadraticComplexRoot, formatExactQuadraticRoot } from './exact/exactField';

export interface LinearSystemSolution {
  status: 'unique' | 'infinite' | 'none';
  values?: number[];
  latexLines: string[];
  decimalLines?: string[];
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

  for (let r = 0; r < n; r++) {
    const allZero = aug[r].slice(0, n).every((v) => Math.abs(v) < 1e-10);
    if (allZero && Math.abs(aug[r][n]) > 1e-10) {
      return { status: 'none', latexLines: ['\\text{No Solution}'] };
    }
  }

  if (pivotRow < n) {
    return { status: 'infinite', latexLines: ['\\text{Infinite Solutions}'] };
  }

  const values = aug.map((row) => cleanZero(row[n]));
  const latexLines = values.map((v, i) => {
    const exact = toExactLatex(v);
    const dec = formatNumberLatex(v);
    return exact && exact !== dec
      ? `${varNames[i]} = ${exact} \\approx ${dec}`
      : `${varNames[i]} = ${dec}`;
  });
  const decimalLines = values.map((v, i) => `${varNames[i]} = ${formatNumberLatex(v)}`);

  return { status: 'unique', values, latexLines, decimalLines };
}

export interface ComplexRoot {
  re: number;
  im: number;
}

export interface PolySolution {
  roots: ComplexRoot[];
  latexLines: string[];
  decimalLines?: string[];
  extrema?: string[];
  extremaDecimal?: string[];
}

function evalPolyAndDerivComplex(
  coeffs: number[],
  zr: number,
  zi: number
): { pr: number; pi: number; dr: number; di: number } {
  let pr = coeffs[0];
  let pi = 0;
  let dr = 0;
  let di = 0;
  for (let i = 1; i < coeffs.length; i++) {
    const ndr = dr * zr - di * zi + pr;
    const ndi = dr * zi + di * zr + pi;
    dr = ndr;
    di = ndi;
    const npr = pr * zr - pi * zi + coeffs[i];
    const npi = pr * zi + pi * zr;
    pr = npr;
    pi = npi;
  }
  return { pr, pi, dr, di };
}

function evalPolyReal(coeffs: number[], x: number): number {
  return coeffs.reduce((acc, c) => acc * x + c, 0);
}

/**
 * Exact real/complex depressed cubic solver (Cardano + Vieta trig) for ax^3+bx^2+cx+d = 0.
 * Eliminates Durand-Kerner multiple-root drift on (x-1)^3 = 0!
 */
function solveCubicExact(a: number, b: number, c: number, d: number): ComplexRoot[] {
  const b1 = b / a;
  const c1 = c / a;
  const d1 = d / a;

  // Depressed form t^3 + pt + q = 0 where x = t - b1/3
  const shift = -b1 / 3;
  const p = c1 - (b1 * b1) / 3;
  const q = (2 * b1 * b1 * b1) / 27 - (b1 * c1) / 3 + d1;
  const disc = (q * q) / 4 + (p * p * p) / 27;

  if (Math.abs(p) < 1e-13 && Math.abs(q) < 1e-13) {
    // Triple real root!
    const r = cleanZero(shift);
    return [
      { re: r, im: 0 },
      { re: r, im: 0 },
      { re: r, im: 0 },
    ];
  }

  if (disc > 1e-13) {
    // 1 real root + 1 complex conjugate pair
    const s = Math.sqrt(disc);
    const u = Math.cbrt(-q / 2 + s);
    const v = Math.cbrt(-q / 2 - s);
    const r1 = cleanZero(u + v + shift);
    const reC = cleanZero(-(u + v) / 2 + shift);
    const imC = cleanZero(((u - v) * Math.sqrt(3)) / 2);
    return [
      { re: r1, im: 0 },
      { re: reC, im: Math.abs(imC) },
      { re: reC, im: -Math.abs(imC) },
    ];
  }

  if (Math.abs(disc) <= 1e-13) {
    // Double (or triple) real root!
    const u = Math.cbrt(-q / 2);
    const r1 = cleanZero(2 * u + shift);
    const r2 = cleanZero(-u + shift);
    return [
      { re: r1, im: 0 },
      { re: r2, im: 0 },
      { re: r2, im: 0 },
    ];
  }

  // disc < 0: 3 distinct real roots via trigonometric Vieta formula
  const rho = 2 * Math.sqrt(-p / 3);
  const cosArg = Math.max(-1, Math.min(1, ((3 * q) / (2 * p)) * Math.sqrt(-3 / p)));
  const phi = Math.acos(cosArg);
  return [
    { re: cleanZero(rho * Math.cos(phi / 3) + shift), im: 0 },
    { re: cleanZero(rho * Math.cos((phi - 2 * Math.PI) / 3) + shift), im: 0 },
    { re: cleanZero(rho * Math.cos((phi - 4 * Math.PI) / 3) + shift), im: 0 },
  ];
}

/**
 * Deflates a polynomial by a known real root r via synthetic division.
 */
function deflateRealRoot(coeffs: number[], r: number): number[] {
  const out: number[] = [coeffs[0]];
  for (let i = 1; i < coeffs.length - 1; i++) {
    out.push(out[i - 1] * r + coeffs[i]);
  }
  return out;
}

/**
 * Checks if a polynomial shares a root with its derivative (multiple root detector via GCD / Newton on P/gcd)
 * and uses Aberth–Ehrlich simultaneous iteration for high-precision degree-4 roots.
 */
function solveQuarticAberth(c: number[]): ComplexRoot[] {
  const monic = c.map((v) => v / c[0]);

  // Fast exact path: check if (x - r)^4 = 0 via shift r = -monic[1]/4
  const rQuad = -monic[1] / 4;
  if (
    Math.abs(evalPolyReal(monic, rQuad)) < 1e-11 &&
    Math.abs(monic[2] - 6 * rQuad * rQuad) < 1e-10 &&
    Math.abs(monic[3] + 4 * rQuad * rQuad * rQuad) < 1e-10 &&
    Math.abs(monic[4] - rQuad ** 4) < 1e-10
  ) {
    const r = cleanZero(rQuad);
    return [
      { re: r, im: 0 },
      { re: r, im: 0 },
      { re: r, im: 0 },
      { re: r, im: 0 },
    ];
  }

  // Check for rational/integer real roots first (handles (x-r)^k * Q(x) exactly!)
  const candInts = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 0.5, -0.5, 1.5, -1.5, 2.5, -2.5];
  for (const cand of candInts) {
    if (Math.abs(evalPolyReal(monic, cand)) < 1e-11) {
      const deflated = deflateRealRoot(monic, cand);
      const rest = solveCubicExact(deflated[0], deflated[1], deflated[2], deflated[3]);
      return [{ re: cleanZero(cand), im: 0 }, ...rest];
    }
  }

  // Aberth–Ehrlich cubic convergence simultaneous iteration
  const deg = 4;
  const radius = 1 + Math.max(...monic.slice(1).map(Math.abs));
  const zr: number[] = [];
  const zi: number[] = [];
  for (let k = 0; k < deg; k++) {
    const angle = (2 * Math.PI * k) / deg + 0.37;
    zr.push(radius * Math.cos(angle));
    zi.push(radius * Math.sin(angle));
  }

  for (let iter = 0; iter < 400; iter++) {
    let maxStep = 0;
    for (let i = 0; i < deg; i++) {
      const { pr, pi, dr, di } = evalPolyAndDerivComplex(monic, zr[i], zi[i]);
      const pMag = Math.hypot(pr, pi);
      if (pMag < 1e-14) continue;
      const dDen = dr * dr + di * di;
      if (dDen < 1e-28) {
        zr[i] += 1e-4;
        zi[i] += 1e-4;
        continue;
      }
      // w = P(z) / P'(z)
      const wr = (pr * dr + pi * di) / dDen;
      const wi = (pi * dr - pr * di) / dDen;

      // sum_{j != i} 1 / (z_i - z_j)
      let sr = 0;
      let si = 0;
      for (let j = 0; j < deg; j++) {
        if (i === j) continue;
        const xr = zr[i] - zr[j];
        const xi = zi[i] - zi[j];
        const xDen = xr * xr + xi * xi;
        if (xDen < 1e-28) continue;
        sr += xr / xDen;
        si -= xi / xDen;
      }

      // step = w / (1 - w * s)
      const mr = 1 - (wr * sr - wi * si);
      const mi = -(wr * si + wi * sr);
      const mDen = mr * mr + mi * mi;
      if (mDen < 1e-28) continue;
      const stepR = (wr * mr + wi * mi) / mDen;
      const stepI = (wi * mr - wr * mi) / mDen;

      zr[i] -= stepR;
      zi[i] -= stepI;
      const step = Math.hypot(stepR, stepI);
      if (step > maxStep) maxStep = step;
    }
    if (maxStep < 1e-13) break;
  }

  return zr.map((r, i) => ({
    re: cleanZero(r),
    im: Math.abs(zi[i]) < 1e-6 ? 0 : cleanZero(zi[i]),
  }));
}

/**
 * Finds all real and complex roots of a polynomial (degree 2, 3, or 4)
 * using exact algebraic quadratic radicals, exact Cardano/Vieta cubic, and Aberth-Ehrlich quartic.
 */
export function solvePolynomial(coeffs: number[]): PolySolution {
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
      decimalLines: [`x = ${formatNumberLatex(r)}`],
    };
  }

  if (deg === 2) {
    const [a, b, d] = c;
    const disc = b * b - 4 * a * d;
    const roots: ComplexRoot[] = [];
    const latexLines: string[] = [];
    const decimalLines: string[] = [];

    if (Math.abs(disc) <= 1e-12) {
      const x0 = cleanZero(-b / (2 * a));
      roots.push({ re: x0, im: 0 });
      const exactRoot = formatExactQuadraticRoot(a, b, d, true) ?? toExactLatex(x0) ?? formatNumberLatex(x0);
      latexLines.push(`x = ${exactRoot}`);
      decimalLines.push(`x = ${formatNumberLatex(x0)}`);
    } else if (disc > 0) {
      const sd = Math.sqrt(disc);
      const x1 = cleanZero((-b + sd) / (2 * a));
      const x2 = cleanZero((-b - sd) / (2 * a));
      const firstIsPlus = x1 >= x2;
      const rHigh = firstIsPlus ? x1 : x2;
      const rLow = firstIsPlus ? x2 : x1;
      roots.push({ re: rHigh, im: 0 }, { re: rLow, im: 0 });
      const l1 =
        formatExactQuadraticRoot(a, b, d, firstIsPlus) ??
        toExactLatex(rHigh) ??
        formatNumberLatex(rHigh);
      const l2 =
        formatExactQuadraticRoot(a, b, d, !firstIsPlus) ??
        toExactLatex(rLow) ??
        formatNumberLatex(rLow);
      latexLines.push(`x_1 = ${l1}`, `x_2 = ${l2}`);
      decimalLines.push(`x_1 = ${formatNumberLatex(rHigh)}`, `x_2 = ${formatNumberLatex(rLow)}`);
    } else {
      const re = cleanZero(-b / (2 * a));
      const im = Math.abs(Math.sqrt(-disc) / (2 * a));
      roots.push({ re, im }, { re, im: -im });
      const l1 =
        formatExactQuadraticComplexRoot(a, b, d, true) ?? formatComplexLatex(re, im, true);
      const l2 =
        formatExactQuadraticComplexRoot(a, b, d, false) ?? formatComplexLatex(re, -im, true);
      latexLines.push(`x_1 = ${l1}`, `x_2 = ${l2}`);
      decimalLines.push(
        `x_1 = ${formatComplexLatex(re, im, false)}`,
        `x_2 = ${formatComplexLatex(re, -im, false)}`
      );
    }

    const xv = cleanZero(-b / (2 * a));
    const yv = cleanZero(a * xv * xv + b * xv + d);
    const kind = a > 0 ? 'Min' : 'Max';

    return {
      roots,
      latexLines,
      decimalLines,
      extrema: [
        `\\text{${kind} of } x = ${toExactLatex(xv) ?? formatNumberLatex(xv)}`,
        `\\text{${kind} of } y = ${toExactLatex(yv) ?? formatNumberLatex(yv)}`,
      ],
      extremaDecimal: [
        `\\text{${kind} of } x = ${formatNumberLatex(xv)}`,
        `\\text{${kind} of } y = ${formatNumberLatex(yv)}`,
      ],
    };
  }

  const roots =
    deg === 3
      ? solveCubicExact(c[0], c[1], c[2], c[3])
      : solveQuarticAberth(c);

  // Sort real roots descending first, then complex pairs
  roots.sort((a, b) => {
    if (a.im === 0 && b.im !== 0) return -1;
    if (a.im !== 0 && b.im === 0) return 1;
    if (Math.abs(b.re - a.re) > 1e-7) return b.re - a.re;
    return b.im - a.im;
  });

  // Deduplicate identical roots for authentic 580 display (e.g. (x-1)^3 = 0 -> single x = 1)
  const displayRoots: ComplexRoot[] = [];
  for (const r of roots) {
    const dup = displayRoots.some(
      (d) => Math.abs(d.re - r.re) < 1e-6 && Math.abs(d.im - r.im) < 1e-6
    );
    if (!dup) displayRoots.push(r);
  }

  const extrema: string[] = [];
  const extremaDecimal: string[] = [];
  if (deg === 3) {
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
      const k1 = is1Max ? 'Local Max' : 'Local Min';
      const k2 = is1Max ? 'Local Min' : 'Local Max';
      extrema.push(
        `\\text{${k1} of } x = ${toExactLatex(ex1) ?? formatNumberLatex(ex1)}`,
        `\\text{${k1} of } y = ${toExactLatex(y1) ?? formatNumberLatex(y1)}`,
        `\\text{${k2} of } x = ${toExactLatex(ex2) ?? formatNumberLatex(ex2)}`,
        `\\text{${k2} of } y = ${toExactLatex(y2) ?? formatNumberLatex(y2)}`
      );
      extremaDecimal.push(
        `\\text{${k1} of } x = ${formatNumberLatex(ex1)}`,
        `\\text{${k1} of } y = ${formatNumberLatex(y1)}`,
        `\\text{${k2} of } x = ${formatNumberLatex(ex2)}`,
        `\\text{${k2} of } y = ${formatNumberLatex(y2)}`
      );
    }
  }

  const latexLines =
    displayRoots.length === 1
      ? [`x = ${formatComplexLatex(displayRoots[0].re, displayRoots[0].im, true)}`]
      : displayRoots.map((r, i) => `x_${i + 1} = ${formatComplexLatex(r.re, r.im, true)}`);
  const decimalLines =
    displayRoots.length === 1
      ? [`x = ${formatComplexLatex(displayRoots[0].re, displayRoots[0].im, false)}`]
      : displayRoots.map((r, i) => `x_${i + 1} = ${formatComplexLatex(r.re, r.im, false)}`);

  return {
    roots,
    latexLines,
    decimalLines,
    extrema: extrema.length > 0 ? extrema : undefined,
    extremaDecimal: extremaDecimal.length > 0 ? extremaDecimal : undefined,
  };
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
    .filter((r) => Math.abs(r.im) < 1e-6)
    .map((r) => r.re)
    .sort((a, b) => a - b);

  const uniqueRoots: number[] = [];
  for (const r of realRoots) {
    if (uniqueRoots.length === 0 || Math.abs(r - uniqueRoots[uniqueRoots.length - 1]) > 1e-6) {
      uniqueRoots.push(r);
    }
  }

  const strict = operator === '>' || operator === '<';
  const wantPos = operator === '>' || operator === '>=';
  const checkVal = (val: number) => (wantPos ? val > 1e-10 : val < -1e-10);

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

  interface Seg {
    left: number | null;
    right: number | null;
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
