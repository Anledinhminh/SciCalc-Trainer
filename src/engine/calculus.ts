// Numerical calculus & root-finding algorithms (clean-room TypeScript)

/**
 * 5-point central difference stencil for high-precision numerical differentiation.
 */
export function numericalDerivative(fn: (x: number) => number, x0: number): number {
  const h = Math.max(1e-5, Math.abs(x0) * 1e-5);
  const f1 = fn(x0 - 2 * h);
  const f2 = fn(x0 - h);
  const f3 = fn(x0 + h);
  const f4 = fn(x0 + 2 * h);

  if ([f1, f2, f3, f4].some((v) => !Number.isFinite(v))) {
    // Fallback to 2-point central difference
    const h2 = Math.max(1e-6, Math.abs(x0) * 1e-6);
    const val = (fn(x0 + h2) - fn(x0 - h2)) / (2 * h2);
    if (!Number.isFinite(val)) throw new Error('Math ERROR: Derivative undefined at point');
    return val;
  }

  return (f1 - 8 * f2 + 8 * f3 - f4) / (12 * h);
}

// 15-point Gauss-Legendre abscissae and weights on [-1, 1]
/* eslint-disable no-loss-of-precision */
const GL15_X = [
  0.0,
  -0.20119409399743452, 0.20119409399743452,
  -0.39415134707756337, 0.39415134707756337,
  -0.57097217260853885, 0.57097217260853885,
  -0.72441773136017005, 0.72441773136017005,
  -0.84820658341042722, 0.84820658341042722,
  -0.93727339240070590, 0.93727339240070590,
  -0.98799251802048543, 0.98799251802048543,
];

const GL15_W = [
  0.20257824192556127,
  0.19843148532711158, 0.19843148532711158,
  0.18616100001556221, 0.18616100001556221,
  0.16626920581699393, 0.16626920581699393,
  0.13957067792615431, 0.13957067792615431,
  0.10715922046717194, 0.10715922046717194,
  0.07036604748810812, 0.07036604748810812,
  0.03075324199611727, 0.03075324199611727,
];
/* eslint-enable no-loss-of-precision */

function gl15(fn: (x: number) => number, a: number, b: number): number {
  const mid = 0.5 * (a + b);
  const half = 0.5 * (b - a);
  let sum = 0;
  for (let i = 0; i < GL15_X.length; i++) {
    sum += GL15_W[i] * fn(mid + half * GL15_X[i]);
  }
  return half * sum;
}

/**
 * Adaptive 15-point Gauss-Legendre definite integral.
 */
export function numericalIntegral(
  fn: (x: number) => number,
  a: number,
  b: number,
  tol = 1e-10,
  maxDepth = 10
): number {
  if (a === b) return 0;
  const sign = a > b ? -1 : 1;
  const low = Math.min(a, b);
  const high = Math.max(a, b);

  function adaptive(l: number, r: number, whole: number, eps: number, depth: number): number {
    const m = 0.5 * (l + r);
    const left = gl15(fn, l, m);
    const right = gl15(fn, m, r);
    const combined = left + right;
    if (!Number.isFinite(combined)) {
      throw new Error('Math ERROR: Integral diverges or undefined');
    }
    if (depth <= 0 || Math.abs(combined - whole) <= 15 * eps) {
      return combined;
    }
    return (
      adaptive(l, m, left, eps / 2, depth - 1) +
      adaptive(m, r, right, eps / 2, depth - 1)
    );
  }

  const initial = gl15(fn, low, high);
  const value = adaptive(low, high, initial, tol, maxDepth);
  if (!Number.isFinite(value)) throw new Error('Math ERROR: Integral failed');
  return sign * value;
}

export interface SolveResult {
  root: number;
  residual: number;
  iterations: number;
}

/**
 * Robust root-finder for SOLVE (f(x) = 0):
 * Damped Newton-Raphson with automatic Secant / Brent-style bracketing fallback.
 */
export function solveNumerical(
  fn: (x: number) => number,
  x0 = 1,
  tol = 1e-11,
  maxIter = 120
): SolveResult {
  let x = Number.isFinite(x0) ? x0 : 1;

  // Attempt 1: Damped Newton-Raphson
  for (let iter = 1; iter <= maxIter; iter++) {
    const fx = fn(x);
    if (!Number.isFinite(fx)) break;
    if (Math.abs(fx) < tol) {
      return { root: x, residual: fx, iterations: iter };
    }

    let dfx: number;
    try {
      dfx = numericalDerivative(fn, x);
    } catch {
      break;
    }

    if (!Number.isFinite(dfx) || Math.abs(dfx) < 1e-14) {
      x += 0.137; // nudge away from stationary point
      continue;
    }

    let step = fx / dfx;
    // Damping to prevent wild overshoot
    if (Math.abs(step) > 100) {
      step = Math.sign(step) * 100;
    }

    let nextX = x - step;
    let nextFx = fn(nextX);
    let damp = 0;
    while ((!Number.isFinite(nextFx) || Math.abs(nextFx) > Math.abs(fx) * 10) && damp < 8) {
      step *= 0.5;
      nextX = x - step;
      nextFx = fn(nextX);
      damp++;
    }

    x = nextX;
    if (Math.abs(step) < tol && Number.isFinite(nextFx) && Math.abs(nextFx) < 1e-7) {
      return { root: x, residual: nextFx, iterations: iter };
    }
  }

  // Attempt 2: Bracket search around x0 + bisection/secant
  const probes = [
    x0, x0 + 0.5, x0 - 0.5, x0 + 1, x0 - 1, x0 + 2, x0 - 2,
    x0 + 5, x0 - 5, x0 + 10, x0 - 10, 0, 0.1, 1, 2, 5, -1, -2, -5, 10, -10,
  ];
  for (let i = 0; i < probes.length - 1; i++) {
    const a0 = probes[i];
    const b0 = probes[i + 1];
    const fa = fn(a0);
    const fb = fn(b0);
    if (Number.isFinite(fa) && Number.isFinite(fb) && fa * fb <= 0) {
      let a = a0;
      let b = b0;
      let fA = fa;
      for (let iter = 1; iter <= 100; iter++) {
        const m = 0.5 * (a + b);
        const fM = fn(m);
        if (Math.abs(fM) < tol || Math.abs(b - a) < tol) {
          return { root: m, residual: fM, iterations: iter };
        }
        if (fA * fM <= 0) {
          b = m;
        } else {
          a = m;
          fA = fM;
        }
      }
      const mid = 0.5 * (a + b);
      return { root: mid, residual: fn(mid), iterations: 100 };
    }
  }

  throw new Error("Can't Solve");
}

export function discreteSummation(
  fn: (x: number) => number,
  start: number,
  end: number
): number {
  const s = Math.round(start);
  const e = Math.round(end);
  if (e < s) return 0;
  if (e - s > 100000) throw new Error('Math ERROR: Summation range too large');
  let total = 0;
  for (let k = s; k <= e; k++) {
    const v = fn(k);
    if (!Number.isFinite(v)) throw new Error('Math ERROR');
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
  if (e - s > 10000) throw new Error('Math ERROR: Product range too large');
  let prod = 1;
  for (let k = s; k <= e; k++) {
    const v = fn(k);
    if (!Number.isFinite(v)) throw new Error('Math ERROR');
    prod *= v;
  }
  return prod;
}

export function primeFactorize(n: number): string {
  const num = Math.round(n);
  if (!Number.isFinite(num) || num < 2 || num > 1e12) {
    return String(num);
  }
  let rem = num;
  const factors: Array<{ p: number; exp: number }> = [];
  for (let d = 2; d * d <= rem; d++) {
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
  return factors.map((f) => (f.exp === 1 ? `${f.p}` : `${f.p}^${f.exp}`)).join(' × ');
}
