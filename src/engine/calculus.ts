// Clean-room high-precision numerical calculus & root-finding algorithms:
// - Ridders' adaptive Richardson extrapolation for numerical differentiation (d/dx)
// - Global adaptive Gauss-Kronrod (G7-K15) quadrature with Tanh-Sinh singularity fallback (∫)
// - Domain-safe Hybrid Brent-Dekker + Damped Newton-Raphson + Secant root-finder (SOLVE)

import { CalcError } from './parser/errors';

function safeEval(fn: (x: number) => number, x: number): number | null {
  if (!Number.isFinite(x)) return null;
  try {
    const v = fn(x);
    return Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

/**
 * Ridders' adaptive Richardson extrapolation for numerical differentiation.
 * Automatically picks optimal step size h relative to |x0| and extrapolates O(h^2k) error away.
 */
export function numericalDerivative(fn: (x: number) => number, x0: number): number {
  const N = 8;
  const CON = 1.4;
  const CON2 = CON * CON;
  const SAFE = 2.0;

  let hh = Math.max(1e-3, Math.abs(x0) * 1e-3);
  const a: number[][] = Array.from({ length: N }, () => new Array<number>(N).fill(0));

  const tryCentral = (step: number): number | null => {
    const fp = safeEval(fn, x0 + step);
    const fm = safeEval(fn, x0 - step);
    if (fp === null || fm === null) return null;
    return (fp - fm) / (2 * step);
  };

  let first = tryCentral(hh);
  // Shrink step if initial step steps outside domain (e.g. near boundary of ln(x) or sqrt(x))
  let shrinkTries = 0;
  while (first === null && shrinkTries < 8) {
    hh *= 0.1;
    first = tryCentral(hh);
    shrinkTries++;
  }

  if (first === null) {
    // One-sided fallback if x0 is right on a domain boundary
    const hOne = Math.max(1e-6, Math.abs(x0) * 1e-6);
    const f0 = safeEval(fn, x0);
    const fp = safeEval(fn, x0 + hOne);
    const fm = safeEval(fn, x0 - hOne);
    if (f0 !== null && fp !== null) return (fp - f0) / hOne;
    if (f0 !== null && fm !== null) return (f0 - fm) / hOne;
    throw new CalcError('MATH', 'Math ERROR');
  }

  a[0][0] = first;
  let best = first;
  let bestErr = Number.POSITIVE_INFINITY;

  for (let i = 1; i < N; i++) {
    hh /= CON;
    const d = tryCentral(hh);
    if (d === null) break;
    a[0][i] = d;
    let fac = CON2;
    for (let j = 1; j <= i; j++) {
      a[j][i] = (a[j - 1][i] * fac - a[j - 1][i - 1]) / (fac - 1);
      fac *= CON2;
      const errt = Math.max(
        Math.abs(a[j][i] - a[j - 1][i]),
        Math.abs(a[j][i] - a[j - 1][i - 1])
      );
      if (errt <= bestErr) {
        bestErr = errt;
        best = a[j][i];
      }
    }
    if (Math.abs(a[i][i] - a[i - 1][i - 1]) >= SAFE * bestErr) {
      break;
    }
  }

  if (!Number.isFinite(best)) throw new CalcError('MATH', 'Math ERROR');
  return Math.abs(best) < 1e-13 ? 0 : best;
}

// Standard 15-point Gauss-Kronrod (G7-K15) positive & zero abscissae and weights on [-1, 1]
/* eslint-disable no-loss-of-precision */
const GK15_X = [
  0.0,
  0.20778495500789847,
  0.40584515137739717,
  0.58608723546769113,
  0.74153118559939444,
  0.86486442335976907,
  0.94910791234275852,
  0.99145537112081264,
];

const GK15_WK = [
  0.20948214108472783,
  0.20443294007529889,
  0.19035057806478541,
  0.16900472663926790,
  0.14065325971552592,
  0.10479001032225018,
  0.06309209262997855,
  0.02293532201052922,
];

// G7 weights align with even indices (0, 2, 4, 6) of GK15_X
const GK15_WG = [
  0.41795918367346939,
  0.38183005050511894,
  0.27970539148927667,
  0.12948496616886969,
];
/* eslint-enable no-loss-of-precision */

interface SubInterval {
  l: number;
  r: number;
  val: number;
  err: number;
}

function evalGK15(fn: (x: number) => number, l: number, r: number): SubInterval {
  const mid = 0.5 * (l + r);
  const half = 0.5 * (r - l);
  const fCenter = fn(mid);
  if (!Number.isFinite(fCenter)) throw new CalcError('MATH', 'Math ERROR');

  let resG = GK15_WG[0] * fCenter;
  let resK = GK15_WK[0] * fCenter;

  for (let i = 1; i < GK15_X.length; i++) {
    const dx = half * GK15_X[i];
    const fSum = fn(mid - dx) + fn(mid + dx);
    if (!Number.isFinite(fSum)) throw new CalcError('MATH', 'Math ERROR');
    resK += GK15_WK[i] * fSum;
    if (i % 2 === 0) {
      resG += GK15_WG[i / 2] * fSum;
    }
  }

  const valK = resK * half;
  const valG = resG * half;
  const err = Math.abs(valK - valG);
  return { l, r, val: valK, err };
}

/**
 * Tanh-Sinh (Double Exponential) quadrature fallback for weak endpoint singularities
 * such as ∫_0^1 1/sqrt(x) dx = 2 or ∫_0^1 ln(x) dx = -1.
 */
function tanhSinhIntegrate(fn: (x: number) => number, a: number, b: number, tol: number): number | null {
  const mid = 0.5 * (a + b);
  const half = 0.5 * (b - a);
  const HALF_PI = 0.5 * Math.PI;
  let prev = NaN;

  for (let level = 1; level <= 7; level++) {
    const h = 1 / Math.pow(2, level);
    let sum = 0;

    // t = 0
    const f0 = safeEval(fn, mid);
    if (f0 === null) return null;
    sum += HALF_PI * f0;

    for (let k = 1; k <= 400; k++) {
      const t = k * h;
      const sh = Math.sinh(t);
      const ch = Math.cosh(t);
      const arg = HALF_PI * sh;
      if (arg > 20) break;
      const chArg = Math.cosh(arg);
      const weight = (HALF_PI * ch) / (chArg * chArg);
      if (weight < 1e-16) break;

      // Compute 1 - tanh(arg) accurately as 2 / (exp(2*arg) + 1) to avoid catastrophic cancellation near endpoints!
      const oneMinusTanh = 2 / (Math.exp(2 * arg) + 1);
      const xRight = b - half * oneMinusTanh;
      const xLeft = a + half * oneMinusTanh;

      const fl = safeEval(fn, xLeft);
      const fr = safeEval(fn, xRight);
      if (fl === null || fr === null) break;
      const term = weight * (fl + fr);
      if (!Number.isFinite(term)) break;
      sum += term;
      if (Math.abs(term) < 1e-15 * Math.abs(sum)) break;
    }

    const est = half * h * sum;
    if (Number.isFinite(est) && Number.isFinite(prev)) {
      if (Math.abs(est - prev) <= Math.max(tol, 1e-9 * Math.abs(est))) {
        return est;
      }
    }
    prev = est;
  }

  return Number.isFinite(prev) ? prev : null;
}

/**
 * Global adaptive 15-point Gauss-Kronrod (G7-K15) definite integral (QUADPACK QAGS style).
 * Subdivides the interval with the largest error estimate first, and falls back to Tanh-Sinh
 * for weak endpoint singularities (1/sqrt(x), ln(x)).
 */
export function numericalIntegral(
  fn: (x: number) => number,
  a: number,
  b: number,
  tol = 1e-10,
  maxSubdivisions = 256
): number {
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    throw new CalcError('MATH', 'Math ERROR');
  }
  if (a === b) return 0;
  const sign = a > b ? -1 : 1;
  const low = Math.min(a, b);
  const high = Math.max(a, b);

  // Split initial interval into 2 halves to prevent symmetry aliasing on odd/periodic integrands
  const initialMid = 0.5 * (low + high);
  const intervals: SubInterval[] = [];
  let totalVal = 0;
  let totalErr = 0;

  try {
    const s1 = evalGK15(fn, low, initialMid);
    const s2 = evalGK15(fn, initialMid, high);
    intervals.push(s1, s2);
    totalVal = s1.val + s2.val;
    totalErr = s1.err + s2.err;
  } catch {
    // Immediate singularity hit on initial nodes -> try Tanh-Sinh
    const ts = tanhSinhIntegrate(fn, low, high, tol);
    if (ts !== null) return sign * ts;
    throw new CalcError('MATH', 'Math ERROR');
  }

  for (let iter = 0; iter < maxSubdivisions; iter++) {
    const targetTol = Math.max(tol, tol * Math.abs(totalVal));
    if (totalErr <= targetTol) {
      return sign * (Math.abs(totalVal) < 1e-14 ? 0 : totalVal);
    }

    // Pick interval with largest error
    let worstIdx = 0;
    for (let i = 1; i < intervals.length; i++) {
      if (intervals[i].err > intervals[worstIdx].err) {
        worstIdx = i;
      }
    }

    const worst = intervals[worstIdx];
    const m = 0.5 * (worst.l + worst.r);
    // Stop splitting if interval width reaches machine resolution
    if (m === worst.l || m === worst.r || worst.r - worst.l < 1e-13 * Math.max(1, Math.abs(m))) {
      break;
    }

    try {
      const left = evalGK15(fn, worst.l, m);
      const right = evalGK15(fn, m, worst.r);
      totalVal += left.val + right.val - worst.val;
      totalErr += left.err + right.err - worst.err;
      intervals[worstIdx] = left;
      intervals.push(right);
    } catch {
      const ts = tanhSinhIntegrate(fn, low, high, tol);
      if (ts !== null) return sign * ts;
      throw new CalcError('MATH', 'Math ERROR');
    }
  }

  // If GK15 still has significant residual error (e.g. endpoint singularity like 1/sqrt(x)), refine via Tanh-Sinh
  const finalTol = Math.max(tol * 10, 1e-7 * Math.abs(totalVal));
  if (totalErr > finalTol) {
    const ts = tanhSinhIntegrate(fn, low, high, tol);
    if (ts !== null && Number.isFinite(ts)) {
      return sign * (Math.abs(ts) < 1e-14 ? 0 : ts);
    }
  }

  if (!Number.isFinite(totalVal)) throw new CalcError('MATH', 'Math ERROR');
  return sign * (Math.abs(totalVal) < 1e-14 ? 0 : totalVal);
}

export interface SolveResult {
  root: number;
  residual: number;
  iterations: number;
}

/**
 * Brent–Dekker root-finder on a guaranteed sign-change bracket [a, b].
 * Combines inverse quadratic interpolation, secant, and bisection for guaranteed superlinear convergence.
 */
function brentMethod(
  fn: (x: number) => number,
  a0: number,
  b0: number,
  fa0: number,
  fb0: number,
  tol: number,
  maxIter = 100
): SolveResult | null {
  let a = a0;
  let b = b0;
  let fa = fa0;
  let fb = fb0;

  if (Math.abs(fa) < Math.abs(fb)) {
    [a, b] = [b, a];
    [fa, fb] = [fb, fa];
  }

  let c = a;
  let fc = fa;
  let d = b - a;
  let e = d;

  for (let iter = 1; iter <= maxIter; iter++) {
    if (Math.abs(fb) < tol) {
      return { root: b, residual: fb, iterations: iter };
    }
    if ((fb > 0 && fc > 0) || (fb < 0 && fc < 0)) {
      c = a;
      fc = fa;
      d = b - a;
      e = d;
    }
    if (Math.abs(fc) < Math.abs(fb)) {
      a = b;
      b = c;
      c = a;
      fa = fb;
      fb = fc;
      fc = fa;
    }

    const tol1 = 2 * Number.EPSILON * Math.abs(b) + 0.5 * tol;
    const xm = 0.5 * (c - b);
    if (Math.abs(xm) <= tol1 || fb === 0) {
      return { root: b, residual: fb, iterations: iter };
    }

    if (Math.abs(e) >= tol1 && Math.abs(fa) > Math.abs(fb)) {
      const s = fb / fa;
      let p: number;
      let q: number;
      if (a === c) {
        p = 2 * xm * s;
        q = 1 - s;
      } else {
        q = fa / fc;
        const r = fb / fc;
        p = s * (2 * xm * q * (q - r) - (b - a) * (r - 1));
        q = (q - 1) * (r - 1) * (s - 1);
      }
      if (p > 0) q = -q;
      p = Math.abs(p);
      const min1 = 3 * xm * q - Math.abs(tol1 * q);
      const min2 = Math.abs(e * q);
      if (2 * p < Math.min(min1, min2)) {
        e = d;
        d = p / q;
      } else {
        d = xm;
        e = d;
      }
    } else {
      d = xm;
      e = d;
    }

    a = b;
    fa = fb;
    b += Math.abs(d) > tol1 ? d : xm >= 0 ? tol1 : -tol1;
    const nextFb = safeEval(fn, b);
    if (nextFb === null) {
      // Fallback to midpoint if interpolation landed outside domain
      b = 0.5 * (a + c);
      const midF = safeEval(fn, b);
      if (midF === null) return null;
      fb = midF;
    } else {
      fb = nextFb;
    }
  }

  return Math.abs(fb) < 1e-6 ? { root: b, residual: fb, iterations: maxIter } : null;
}

/**
 * Robust domain-safe root-finder for SOLVE (f(x) = 0):
 * 1. Domain-guarded Damped Newton-Raphson (also handles even-multiplicity roots like (x-2)^2 = 0)
 * 2. Exponential multi-scale bracket search around x0 + Brent-Dekker method
 * 3. Secant / minimum-|f| polish for tangent roots
 */
export function solveNumerical(
  fn: (x: number) => number,
  x0 = 1,
  tol = 1e-11,
  maxIter = 120
): SolveResult {
  const startX = Number.isFinite(x0) ? x0 : 1;

  // Attempt 1: Domain-guarded Damped Newton-Raphson starting at startX (and nearby valid points if startX is outside domain)
  const starts = [startX, startX + 0.5, startX - 0.5, startX + 1, 1, 0.5, 2, -1];
  for (const initX of starts) {
    let x = initX;
    let fx = safeEval(fn, x);
    if (fx === null) continue;

    for (let iter = 1; iter <= maxIter; iter++) {
      if (Math.abs(fx) < tol) {
        return { root: x, residual: fx, iterations: iter };
      }

      let dfx: number | null = null;
      try {
        dfx = numericalDerivative(fn, x);
      } catch {
        dfx = null;
      }

      if (dfx === null || !Number.isFinite(dfx) || Math.abs(dfx) < 1e-14) {
        // Check if we're already at an even-multiplicity root (f(x) ≈ 0 and f'(x) ≈ 0)
        if (Math.abs(fx) < 1e-8) {
          return { root: x, residual: fx, iterations: iter };
        }
        const nudged = safeEval(fn, x + 0.137);
        if (nudged !== null) {
          x += 0.137;
          fx = nudged;
          continue;
        }
        break;
      }

      let step = fx / dfx;
      const maxStep = Math.max(50, Math.abs(x) * 10);
      if (Math.abs(step) > maxStep) {
        step = Math.sign(step) * maxStep;
      }

      let nextX = x - step;
      let nextFx = safeEval(fn, nextX);
      let damp = 0;
      while ((nextFx === null || Math.abs(nextFx) > Math.abs(fx) * 8) && damp < 14) {
        step *= 0.5;
        nextX = x - step;
        nextFx = safeEval(fn, nextX);
        damp++;
      }

      if (nextFx === null) break;

      x = nextX;
      fx = nextFx;
      if (Math.abs(step) < tol && Math.abs(fx) < 1e-7) {
        return { root: x, residual: fx, iterations: iter };
      }
    }

    // Only retry alternate starts if the primary startX failed to even evaluate
    if (initX === startX && safeEval(fn, startX) !== null) {
      break;
    }
  }

  // Attempt 2: Domain-safe exponential bracket search around startX + Brent-Dekker
  const offsets = [
    0, 0.05, -0.05, 0.2, -0.2, 0.5, -0.5, 1, -1, 2, -2, 4, -4, 8, -8,
    16, -16, 32, -32, 64, -64, 150, -150, 500, -500, 2000, -2000,
  ];
  const samplePoints = new Set<number>();
  for (const off of offsets) samplePoints.add(startX + off);
  for (const base of [0, 0.01, 0.1, 0.5, 1, 2, 5, 10, -1, -2, -5, -10]) samplePoints.add(base);

  const validSamples: Array<{ x: number; y: number }> = [];
  for (const px of Array.from(samplePoints).sort((a, b) => a - b)) {
    const py = safeEval(fn, px);
    if (py !== null) {
      if (Math.abs(py) < tol) return { root: px, residual: py, iterations: 1 };
      validSamples.push({ x: px, y: py });
    }
  }

  // Sort bracket candidates closest to startX first
  const brackets: Array<{ a: number; b: number; fa: number; fb: number; dist: number }> = [];
  for (let i = 0; i < validSamples.length - 1; i++) {
    const p1 = validSamples[i];
    const p2 = validSamples[i + 1];
    if (p1.y * p2.y <= 0) {
      const mid = 0.5 * (p1.x + p2.x);
      brackets.push({
        a: p1.x,
        b: p2.x,
        fa: p1.y,
        fb: p2.y,
        dist: Math.abs(mid - startX),
      });
    }
  }
  brackets.sort((u, v) => u.dist - v.dist);

  for (const br of brackets) {
    const res = brentMethod(fn, br.a, br.b, br.fa, br.fb, tol);
    if (res && Math.abs(res.residual) < 1e-6) {
      return res;
    }
  }

  // Attempt 3: Golden-section minimization of |f(x)| around best valid sample (catches tangent roots like (x-2)^2 = 0)
  if (validSamples.length >= 3) {
    validSamples.sort((u, v) => Math.abs(u.y) - Math.abs(v.y));
    const best = validSamples[0];
    let lo = best.x - 1;
    let hi = best.x + 1;
    const phi = (Math.sqrt(5) - 1) / 2;
    for (let iter = 0; iter < 80; iter++) {
      const x1 = hi - phi * (hi - lo);
      const x2 = lo + phi * (hi - lo);
      const f1 = safeEval(fn, x1);
      const f2 = safeEval(fn, x2);
      if (f1 === null && f2 === null) break;
      if (f2 === null || (f1 !== null && Math.abs(f1) < Math.abs(f2))) {
        hi = x2;
      } else {
        lo = x1;
      }
      if (hi - lo < 1e-11) break;
    }
    const mid = 0.5 * (lo + hi);
    const fMid = safeEval(fn, mid);
    if (fMid !== null && Math.abs(fMid) < 1e-8) {
      return { root: mid, residual: fMid, iterations: 80 };
    }
  }

  throw new CalcError('CANT_SOLVE', "Can't Solve");
}

export function discreteSummation(
  fn: (x: number) => number,
  start: number,
  end: number
): number {
  const s = Math.round(start);
  const e = Math.round(end);
  if (e < s) return 0;
  if (e - s > 100000) throw new CalcError('MATH', 'Math ERROR');
  let total = 0;
  for (let k = s; k <= e; k++) {
    const v = fn(k);
    if (!Number.isFinite(v)) throw new CalcError('MATH', 'Math ERROR');
    total += v;
  }
  return total;
}

export function discreteProduct(
  fn: (x: number) => number,
  start: number,
  end: number
): number {
  const s = Math.round(start);
  const e = Math.round(end);
  if (e < s) return 1;
  if (e - s > 10000) throw new CalcError('MATH', 'Math ERROR');
  let prod = 1;
  for (let k = s; k <= e; k++) {
    const v = fn(k);
    if (!Number.isFinite(v)) throw new CalcError('MATH', 'Math ERROR');
    prod *= v;
  }
  return prod;
}

function computePrimeFactors(n: number): Array<{ p: number; exp: number }> | null {
  if (!Number.isFinite(n)) return null;
  const rounded = Math.round(n);
  if (Math.abs(n - rounded) > 1e-9 || rounded < 2 || rounded > 1e12) {
    return null;
  }
  let rem = rounded;
  const factors: Array<{ p: number; exp: number }> = [];
  for (let d = 2; d * d <= rem; d += d === 2 ? 1 : 2) {
    if (rem % d === 0) {
      let exp = 0;
      while (rem % d === 0) {
        rem = Math.floor(rem / d);
        exp++;
      }
      factors.push({ p: d, exp });
    }
  }
  if (rem > 1) factors.push({ p: rem, exp: 1 });
  return factors;
}

export function primeFactorize(n: number): string {
  const factors = computePrimeFactors(n);
  if (!factors) return String(n);
  return factors.map((f) => (f.exp === 1 ? `${f.p}` : `${f.p}^${f.exp}`)).join(' × ');
}

export function primeFactorizeLatex(n: number): string | null {
  const factors = computePrimeFactors(n);
  if (!factors) return null;
  return factors
    .map((f) => (f.exp === 1 ? `${f.p}` : `${f.p}^{${f.exp}}`))
    .join(' \\times ');
}
