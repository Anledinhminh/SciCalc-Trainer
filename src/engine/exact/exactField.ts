// Clean-room Exact Algebraic Radical Field Q(√d1, √d2, ...) & π-multiple symbolic engine
// Produces exact 580-class Natural Textbook LaTeX with ZERO floating-point false positives:
// - Rational arithmetic over BigInt (exact reduced fractions)
// - Square-free radical extraction: √12 -> 2√3, √50 -> 5√2
// - Denominator rationalization: 1/(√2+1) -> √2-1, 1/(√3-√2) -> √3+√2
// - Exact trig table for all multiples of 15° (π/12 rad): sin(15°) = (√6-√2)/4, tan(15°) = 2-√3
// - Exact quadratic root formatting: (-b ± √Δ)/(2a)

import type { AngleUnit } from '../../types/calculator';
import type { ExprNode } from '../parser/precedenceParser';
import type { VariableScope } from '../evaluator';

export interface BigRat {
  n: bigint; // numerator (signed)
  d: bigint; // denominator (> 0)
}

function absBig(a: bigint): bigint {
  return a < 0n ? -a : a;
}

function gcdBig(a: bigint, b: bigint): bigint {
  let x = absBig(a);
  let y = absBig(b);
  while (y !== 0n) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x === 0n ? 1n : x;
}

function lcmBig(a: bigint, b: bigint): bigint {
  if (a === 0n || b === 0n) return 0n;
  return (absBig(a) / gcdBig(a, b)) * absBig(b);
}

export function rat(n: bigint, d: bigint = 1n): BigRat {
  if (d === 0n) throw new Error('Math ERROR');
  if (n === 0n) return { n: 0n, d: 1n };
  const sign = d < 0n ? -1n : 1n;
  const g = gcdBig(n, d);
  return { n: (sign * n) / g, d: absBig(d) / g };
}

export function ratAdd(a: BigRat, b: BigRat): BigRat {
  return rat(a.n * b.d + b.n * a.d, a.d * b.d);
}
export function ratSub(a: BigRat, b: BigRat): BigRat {
  return rat(a.n * b.d - b.n * a.d, a.d * b.d);
}
export function ratMul(a: BigRat, b: BigRat): BigRat {
  return rat(a.n * b.n, a.d * b.d);
}
export function ratDiv(a: BigRat, b: BigRat): BigRat {
  if (b.n === 0n) throw new Error('Math ERROR');
  return rat(a.n * b.d, a.d * b.n);
}
export function ratNeg(a: BigRat): BigRat {
  return { n: -a.n, d: a.d };
}

/**
 * Extracts square factors from a positive integer n: n = sq^2 * free.
 * Returns null if n > 10^9 to keep exact simplification instantaneous.
 */
export function factorSquareFree(n: bigint): { sq: bigint; free: bigint } | null {
  if (n < 0n || n > 1_000_000_000n) return null;
  if (n === 0n) return { sq: 0n, free: 1n };
  let rem = Number(n);
  let sq = 1;
  let d = 2;
  while (d * d <= rem) {
    while (rem % (d * d) === 0) {
      sq *= d;
      rem = Math.floor(rem / (d * d));
    }
    d += d === 2 ? 1 : 2;
  }
  return { sq: BigInt(sq), free: BigInt(rem) };
}

/**
 * Exact algebraic number: sum of rational multiples of square-free radicals,
 * optionally scaled by pi^piPow (piPow ∈ {0, 1}).
 * Kept compact (max 4 terms, denominators <= 10^8) to match 580-class display limits.
 */
export interface ExactNum {
  terms: Map<bigint, BigRat>; // radicand (square-free >= 1) -> rational coefficient
  piPow: 0 | 1;
}

const MAX_EXACT_TERMS = 4;
const MAX_EXACT_MAG = 100_000_000n;

function normalizeExact(terms: Map<bigint, BigRat>, piPow: 0 | 1 = 0): ExactNum | null {
  const clean = new Map<bigint, BigRat>();
  for (const [rad, c] of terms.entries()) {
    if (c.n === 0n) continue;
    if (absBig(c.n) > MAX_EXACT_MAG || c.d > MAX_EXACT_MAG || rad > 100_000n) return null;
    const prev = clean.get(rad);
    const next = prev ? ratAdd(prev, c) : c;
    if (next.n === 0n) clean.delete(rad);
    else clean.set(rad, next);
  }
  if (clean.size > MAX_EXACT_TERMS) return null;
  if (clean.size === 0) return { terms: new Map(), piPow: 0 };
  return { terms: clean, piPow };
}

function exactZero(): ExactNum {
  return { terms: new Map(), piPow: 0 };
}

function exactFromRat(r: BigRat, piPow: 0 | 1 = 0): ExactNum | null {
  if (r.n === 0n) return exactZero();
  return normalizeExact(new Map([[1n, r]]), piPow);
}

function exactFromInt(n: number | bigint, piPow: 0 | 1 = 0): ExactNum | null {
  return exactFromRat(rat(BigInt(n)), piPow);
}

function exactFromDecimalString(s: string): ExactNum | null {
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(s)) return null;
  const dot = s.indexOf('.');
  if (dot === -1) {
    if (s.length > 9) return null;
    return exactFromInt(BigInt(s));
  }
  const fracLen = s.length - dot - 1;
  if (fracLen > 6 || s.length > 10) return null;
  const intStr = s.slice(0, dot) + s.slice(dot + 1);
  return exactFromRat(rat(BigInt(intStr), 10n ** BigInt(fracLen)));
}

function exactAdd(a: ExactNum, b: ExactNum): ExactNum | null {
  if (a.terms.size === 0) return b;
  if (b.terms.size === 0) return a;
  if (a.piPow !== b.piPow) return null;
  const out = new Map(a.terms);
  for (const [rad, c] of b.terms.entries()) {
    const prev = out.get(rad);
    out.set(rad, prev ? ratAdd(prev, c) : c);
  }
  return normalizeExact(out, a.piPow);
}

function exactNeg(a: ExactNum): ExactNum {
  const out = new Map<bigint, BigRat>();
  for (const [rad, c] of a.terms.entries()) out.set(rad, ratNeg(c));
  return { terms: out, piPow: a.piPow };
}

function exactSub(a: ExactNum, b: ExactNum): ExactNum | null {
  return exactAdd(a, exactNeg(b));
}

function exactMul(a: ExactNum, b: ExactNum): ExactNum | null {
  if (a.terms.size === 0 || b.terms.size === 0) return exactZero();
  const piPow = a.piPow + b.piPow;
  if (piPow > 1) return null;
  const out = new Map<bigint, BigRat>();
  for (const [r1, c1] of a.terms.entries()) {
    for (const [r2, c2] of b.terms.entries()) {
      const prodRad = r1 * r2;
      const sf = factorSquareFree(prodRad);
      if (!sf) return null;
      const coeff = ratMul(ratMul(c1, c2), rat(sf.sq));
      const prev = out.get(sf.free);
      out.set(sf.free, prev ? ratAdd(prev, coeff) : coeff);
    }
  }
  return normalizeExact(out, piPow as 0 | 1);
}

/**
 * Computes exact reciprocal 1/b for up to 2-term radical denominators (rationalizing via conjugate!).
 * Example: 1/(√2 + 1) -> √2 - 1; 1/(√6 + √2) -> (√6 - √2)/4.
 */
function exactInv(b: ExactNum): ExactNum | null {
  if (b.terms.size === 0) throw new Error('Math ERROR');
  if (b.piPow !== 0) return null;
  const entries = Array.from(b.terms.entries());

  if (entries.length === 1) {
    const [rad, c] = entries[0];
    // 1 / (c * √rad) = √rad / (c * rad)
    const newCoeff = ratDiv(rat(1n), ratMul(c, rat(rad)));
    return normalizeExact(new Map([[rad, newCoeff]]), 0);
  }

  if (entries.length === 2) {
    const [r1, c1] = entries[0];
    const [r2, c2] = entries[1];
    // (c1√r1 + c2√r2)(c1√r1 - c2√r2) = c1^2*r1 - c2^2*r2
    const denom = ratSub(ratMul(ratMul(c1, c1), rat(r1)), ratMul(ratMul(c2, c2), rat(r2)));
    if (denom.n === 0n) return null;
    const conj = new Map<bigint, BigRat>([
      [r1, ratDiv(c1, denom)],
      [r2, ratDiv(ratNeg(c2), denom)],
    ]);
    return normalizeExact(conj, 0);
  }

  return null;
}

function exactDiv(a: ExactNum, b: ExactNum): ExactNum | null {
  if (b.terms.size === 0) throw new Error('Math ERROR');
  if (a.terms.size === 0) return exactZero();
  // Cancel common pi if both are pi multiples: (a*pi)/(b*pi) = a/b
  if (a.piPow === 1 && b.piPow === 1) {
    return exactDiv({ terms: a.terms, piPow: 0 }, { terms: b.terms, piPow: 0 });
  }
  if (b.piPow !== 0) return null;
  const invB = exactInv(b);
  if (!invB) return null;
  return exactMul(a, invB);
}

function exactSqrt(a: ExactNum): ExactNum | null {
  if (a.piPow !== 0) return null;
  if (a.terms.size === 0) return exactZero();
  if (a.terms.size !== 1 || !a.terms.has(1n)) return null;
  const r = a.terms.get(1n)!;
  if (r.n < 0n) throw new Error('Math ERROR');
  // sqrt(n/d) = sqrt(n*d) / d
  const sf = factorSquareFree(r.n * r.d);
  if (!sf) return null;
  return normalizeExact(new Map([[sf.free, rat(sf.sq, r.d)]]), 0);
}

function exactPow(base: ExactNum, exp: ExactNum): ExactNum | null {
  if (exp.piPow !== 0 || exp.terms.size > 1) return null;
  if (exp.terms.size === 0) return exactFromInt(1);
  if (!exp.terms.has(1n)) return null;
  const er = exp.terms.get(1n)!;

  // Half-integer exponent (e.g. x^(1/2) or x^(-1/2))
  if (er.d === 2n && absBig(er.n) <= 5n) {
    const sq = exactSqrt(base);
    if (!sq) return null;
    const p = exactPow(sq, exactFromInt(absBig(er.n))!);
    if (!p) return null;
    return er.n < 0n ? exactInv(p) : p;
  }

  if (er.d !== 1n) return null;
  const eInt = Number(er.n);
  if (Math.abs(eInt) > 12) return null;
  if (eInt === 0) return exactFromInt(1);

  let cur: ExactNum | null = base;
  if (eInt < 0) {
    cur = exactInv(base);
    if (!cur) return null;
  }
  let res: ExactNum | null = exactFromInt(1);
  let p = Math.abs(eInt);
  while (p > 0 && res && cur) {
    if (p % 2 === 1) res = exactMul(res, cur);
    p = Math.floor(p / 2);
    if (p > 0 && cur) cur = exactMul(cur, cur);
  }
  return res;
}

/**
 * Exact sin(k * 15°) for integer k ∈ [0, 23] (covers all 24 multiples of 15° / π/12!).
 */
function exactSin15Step(kMod24: number): ExactNum {
  const k = ((kMod24 % 24) + 24) % 24;
  // Reflect to [0, 6]
  const neg = k >= 12;
  const r = k >= 12 ? k - 12 : k;
  const q = r > 6 ? 12 - r : r;
  let val: ExactNum;
  switch (q) {
    case 0:
      val = exactZero();
      break;
    case 1: // sin(15°) = (√6 - √2)/4
      val = { terms: new Map([[6n, rat(1n, 4n)], [2n, rat(-1n, 4n)]]), piPow: 0 };
      break;
    case 2: // sin(30°) = 1/2
      val = { terms: new Map([[1n, rat(1n, 2n)]]), piPow: 0 };
      break;
    case 3: // sin(45°) = √2/2
      val = { terms: new Map([[2n, rat(1n, 2n)]]), piPow: 0 };
      break;
    case 4: // sin(60°) = √3/2
      val = { terms: new Map([[3n, rat(1n, 2n)]]), piPow: 0 };
      break;
    case 5: // sin(75°) = (√6 + √2)/4
      val = { terms: new Map([[6n, rat(1n, 4n)], [2n, rat(1n, 4n)]]), piPow: 0 };
      break;
    default: // sin(90°) = 1
      val = { terms: new Map([[1n, rat(1n, 1n)]]), piPow: 0 };
      break;
  }
  return neg ? exactNeg(val) : val;
}

function angleToStep15(arg: ExactNum, unit: AngleUnit): number | null {
  if (arg.terms.size === 0) return 0;
  if (arg.terms.size !== 1 || !arg.terms.has(1n)) return null;
  const r = arg.terms.get(1n)!;

  if (unit === 'DEG') {
    if (arg.piPow !== 0) return null;
    // Must be integer multiple of 15°: (r.n / r.d) / 15 = r.n / (15 * r.d) is integer
    const stepRat = ratDiv(r, rat(15n));
    if (stepRat.d !== 1n) return null;
    return Number(((stepRat.n % 24n) + 24n) % 24n);
  }
  if (unit === 'RAD') {
    if (arg.piPow !== 1) return null;
    // Must be integer multiple of π/12: r * 12 is integer
    const stepRat = ratMul(r, rat(12n));
    if (stepRat.d !== 1n) return null;
    return Number(((stepRat.n % 24n) + 24n) % 24n);
  }
  // GRAD: multiple of 50/3 grad (15° = 50/3 grad)
  if (arg.piPow !== 0) return null;
  const stepRat = ratMul(r, rat(3n, 50n));
  if (stepRat.d !== 1n) return null;
  return Number(((stepRat.n % 24n) + 24n) % 24n);
}

/**
 * Formats an ExactNum cleanly into 580-class Natural Textbook LaTeX:
 * e.g. \frac{\sqrt{6}-\sqrt{2}}{4}, 1+\sqrt{2}, 2-\sqrt{3}, \frac{3\pi}{4}, -\frac{5}{6}.
 */
export function exactNumToLatex(val: ExactNum): string | null {
  if (val.terms.size === 0) return '0';

  // Sort terms authentically like 580-class:
  // - If all terms share sign or rational is positive, keep rational first then radicands descending (e.g. 2 - √3, √6 - √2)
  // - If rational is negative and a radical is positive, put positive radical first (e.g. √2 - 1 instead of -1 + √2!)
  const hasPosRad = Array.from(val.terms.entries()).some(([r, c]) => r !== 1n && c.n > 0n);
  const ratTerm = val.terms.get(1n);
  const rationalIsNeg = ratTerm !== undefined && ratTerm.n < 0n;

  const entries = Array.from(val.terms.entries()).sort(([r1, c1], [r2, c2]) => {
    if (rationalIsNeg && hasPosRad) {
      // Positive terms first, then negative terms; within same sign, larger radicands first then rational
      if (c1.n > 0n && c2.n < 0n) return -1;
      if (c1.n < 0n && c2.n > 0n) return 1;
      if (r1 === 1n) return 1;
      if (r2 === 1n) return -1;
      return r2 > r1 ? 1 : -1;
    }
    if (r1 === 1n) return -1;
    if (r2 === 1n) return 1;
    return r2 > r1 ? 1 : -1;
  });

  // Compute common denominator across all terms
  let commonDen = 1n;
  for (const [, c] of entries) {
    commonDen = lcmBig(commonDen, c.d);
  }
  if (commonDen > 10000n) return null;

  // Build numerator terms
  const scaled = entries.map(([rad, c]) => ({
    rad,
    num: c.n * (commonDen / c.d),
  }));

  // Pull overall leading negative sign outside fraction when single term or all negative
  const allNeg = scaled.every((t) => t.num < 0n);
  const overallSign = allNeg ? '-' : '';
  const work = allNeg ? scaled.map((t) => ({ rad: t.rad, num: -t.num })) : scaled;

  const piSuffix = val.piPow === 1 ? '\\pi' : '';

  const formatSingleTerm = (rad: bigint, mag: bigint, isFirst: boolean, isNeg: boolean): string => {
    const signStr = isFirst ? (isNeg ? '-' : '') : isNeg ? ' - ' : ' + ';
    if (rad === 1n) {
      if (piSuffix) {
        return `${signStr}${mag === 1n ? '' : mag.toString()}${piSuffix}`;
      }
      return `${signStr}${mag.toString()}`;
    }
    const radStr = `\\sqrt{${rad.toString()}}`;
    const coeffStr = mag === 1n ? '' : mag.toString();
    return `${signStr}${coeffStr}${radStr}${piSuffix}`;
  };

  const body = work
    .map((t, idx) => formatSingleTerm(t.rad, absBig(t.num), idx === 0, t.num < 0n))
    .join('');

  if (commonDen === 1n) {
    return `${overallSign}${body}`;
  }
  return `${overallSign}\\frac{${body}}{${commonDen.toString()}}`;
}

/**
 * Formats an exact real quadratic root (-b ± √disc) / (2a) when a, b, c are simple rationals.
 * Returns null if coefficients aren't simple rationals or if disc < 0.
 */
export function formatExactQuadraticRoot(
  aNum: number,
  bNum: number,
  cNum: number,
  signPlus: boolean
): string | null {
  const toSimpleRat = (x: number): BigRat | null => {
    if (!Number.isFinite(x)) return null;
    if (Number.isInteger(x) && Math.abs(x) <= 100000) return rat(BigInt(x));
    for (let d = 2; d <= 100; d++) {
      const n = Math.round(x * d);
      if (Math.abs(n / d - x) < 1e-11) return rat(BigInt(n), BigInt(d));
    }
    return null;
  };

  const a = toSimpleRat(aNum);
  const b = toSimpleRat(bNum);
  const c = toSimpleRat(cNum);
  if (!a || !b || !c || a.n === 0n) return null;

  const disc = ratSub(ratMul(b, b), ratMul(rat(4n), ratMul(a, c)));
  if (disc.n < 0n) return null;

  const twoA = ratMul(rat(2n), a);
  const negBOver2A = ratDiv(ratNeg(b), twoA);

  if (disc.n === 0n) {
    const ex = exactFromRat(negBOver2A);
    return ex ? exactNumToLatex(ex) : null;
  }

  // √(disc.n / disc.d) = √(disc.n * disc.d) / disc.d
  const sf = factorSquareFree(disc.n * disc.d);
  if (!sf) return null;

  const radCoeff = ratDiv(rat(sf.sq, disc.d), rat(absBig(twoA.n), twoA.d));
  const signedRadCoeff = signPlus ? radCoeff : ratNeg(radCoeff);

  const terms = new Map<bigint, BigRat>();
  if (negBOver2A.n !== 0n) terms.set(1n, negBOver2A);
  const existing = terms.get(sf.free);
  terms.set(sf.free, existing ? ratAdd(existing, signedRadCoeff) : signedRadCoeff);

  const exact = normalizeExact(terms, 0);
  return exact ? exactNumToLatex(exact) : null;
}

/**
 * Formats an exact complex quadratic root (-b / 2a) ± (√(-disc) / |2a|) i.
 */
export function formatExactQuadraticComplexRoot(
  aNum: number,
  bNum: number,
  cNum: number,
  signPlus: boolean
): string | null {
  const toSimpleRat = (x: number): BigRat | null => {
    if (!Number.isFinite(x)) return null;
    if (Number.isInteger(x) && Math.abs(x) <= 100000) return rat(BigInt(x));
    for (let d = 2; d <= 100; d++) {
      const n = Math.round(x * d);
      if (Math.abs(n / d - x) < 1e-11) return rat(BigInt(n), BigInt(d));
    }
    return null;
  };

  const a = toSimpleRat(aNum);
  const b = toSimpleRat(bNum);
  const c = toSimpleRat(cNum);
  if (!a || !b || !c || a.n === 0n) return null;

  const disc = ratSub(ratMul(b, b), ratMul(rat(4n), ratMul(a, c)));
  if (disc.n >= 0n) return null;

  const twoA = ratMul(rat(2n), a);
  const reRat = ratDiv(ratNeg(b), twoA);
  const posDisc = ratNeg(disc);
  const sf = factorSquareFree(posDisc.n * posDisc.d);
  if (!sf) return null;

  const imCoeff = ratDiv(rat(sf.sq, posDisc.d), rat(absBig(twoA.n), twoA.d));
  const imExact = normalizeExact(new Map([[sf.free, imCoeff]]), 0);
  if (!imExact) return null;
  const imMagLatex = exactNumToLatex(imExact);
  if (!imMagLatex) return null;
  const imPart = imMagLatex === '1' ? 'i' : `${imMagLatex}i`;

  if (reRat.n === 0n) {
    return signPlus ? imPart : `-${imPart}`;
  }
  const reExact = exactFromRat(reRat);
  const reLatex = reExact ? exactNumToLatex(reExact) : null;
  if (!reLatex) return null;
  return `${reLatex}${signPlus ? ' + ' : ' - '}${imPart}`;
}

/**
 * Attempts symbolic exact evaluation of an ExprNode AST in Q(√d1, √d2) ∪ Q·π.
 * Returns null gracefully whenever transcendental / non-exact operations appear.
 */
export function tryEvaluateAstExact(
  node: ExprNode,
  variables: VariableScope,
  angleUnit: AngleUnit
): string | null {
  function evalExact(n: ExprNode): ExactNum | null {
    switch (n.kind) {
      case 'number':
        return exactFromDecimalString(n.value);

      case 'var': {
        if (n.name === 'pi') return exactFromInt(1, 1);
        if (n.name === 'e') return null;
        const key = n.name === 'x' ? 'X' : n.name === 'y' ? 'Y' : n.name;
        const val = variables[key as keyof VariableScope];
        if (typeof val !== 'number' || !Number.isFinite(val)) return null;
        if (Number.isInteger(val) && Math.abs(val) < 100000) return exactFromInt(val);
        return null;
      }

      case 'unary': {
        const v = evalExact(n.operand);
        if (!v) return null;
        return n.op === '-' ? exactNeg(v) : v;
      }

      case 'postfix': {
        const v = evalExact(n.operand);
        if (!v) return null;
        if (n.op === 'sqr') return exactMul(v, v);
        if (n.op === 'cube') {
          const v2 = exactMul(v, v);
          return v2 ? exactMul(v2, v) : null;
        }
        if (n.op === '%') return exactDiv(v, exactFromInt(100)!);
        if (n.op === '!') {
          if (v.piPow !== 0 || v.terms.size > 1) return null;
          if (v.terms.size === 0) return exactFromInt(1);
          const r = v.terms.get(1n);
          if (!r || r.d !== 1n || r.n < 0n || r.n > 12n) return null;
          let acc = 1n;
          for (let k = 2n; k <= r.n; k++) acc *= k;
          return exactFromInt(acc);
        }
        return null;
      }

      case 'dms': {
        const d = evalExact(n.deg);
        if (!d) return null;
        const m = n.min ? evalExact(n.min) : exactZero();
        const s = n.sec ? evalExact(n.sec) : exactZero();
        if (!m || !s) return null;
        const mPart = exactDiv(m, exactFromInt(60)!);
        const sPart = exactDiv(s, exactFromInt(3600)!);
        if (!mPart || !sPart) return null;
        const dm = exactAdd(d, mPart);
        return dm ? exactAdd(dm, sPart) : null;
      }

      case 'sciExp':
        return null;

      case 'binary': {
        const l = evalExact(n.left);
        const r = evalExact(n.right);
        if (!l || !r) return null;
        switch (n.op) {
          case '+':
            return exactAdd(l, r);
          case '-':
            return exactSub(l, r);
          case '*':
          case 'impMul':
            return exactMul(l, r);
          case '/':
            return exactDiv(l, r);
          case '^':
            return exactPow(l, r);
          default:
            return null;
        }
      }

      case 'call': {
        if (n.name === 'frac' && n.args.length === 2) {
          const num = evalExact(n.args[0]);
          const den = evalExact(n.args[1]);
          return num && den ? exactDiv(num, den) : null;
        }
        if (n.name === 'sqrt' && n.args.length === 1) {
          const inner = evalExact(n.args[0]);
          return inner ? exactSqrt(inner) : null;
        }
        if ((n.name === 'sin' || n.name === 'cos' || n.name === 'tan') && n.args.length === 1) {
          const arg = evalExact(n.args[0]);
          if (!arg) return null;
          const step = angleToStep15(arg, angleUnit);
          if (step === null) return null;
          if (n.name === 'sin') return exactSin15Step(step);
          if (n.name === 'cos') return exactSin15Step(step + 6);
          // tan = sin / cos
          const s = exactSin15Step(step);
          const c = exactSin15Step(step + 6);
          if (c.terms.size === 0) throw new Error('Math ERROR');
          return exactDiv(s, c);
        }
        if ((n.name === 'asin' || n.name === 'Asin' || n.name === 'acos' || n.name === 'Acos' || n.name === 'atan' || n.name === 'Atan') && n.args.length === 1) {
          const arg = evalExact(n.args[0]);
          if (!arg || arg.piPow !== 0) return null;
          const degToExact = (deg: number): ExactNum | null => {
            if (angleUnit === 'DEG') return exactFromInt(deg);
            if (angleUnit === 'GRAD') return exactFromRat(rat(BigInt(deg * 10), 9n));
            return exactFromRat(rat(BigInt(deg), 180n), 1);
          };
          const eqExact = (a: ExactNum, b: ExactNum): boolean => {
            if (a.terms.size !== b.terms.size) return false;
            for (const [r, c] of a.terms.entries()) {
              const bc = b.terms.get(r);
              if (!bc || bc.n !== c.n || bc.d !== c.d) return false;
            }
            return true;
          };
          const lower = n.name.toLowerCase();
          if (lower === 'asin') {
            for (let k = -6; k <= 6; k++) {
              if (eqExact(arg, exactSin15Step(k))) return degToExact(k * 15);
            }
          } else if (lower === 'acos') {
            for (let k = 0; k <= 12; k++) {
              if (eqExact(arg, exactSin15Step(k + 6))) return degToExact(k * 15);
            }
          } else if (lower === 'atan') {
            for (let k = -5; k <= 5; k++) {
              const s = exactSin15Step(k);
              const c = exactSin15Step(k + 6);
              const t = c.terms.size > 0 ? exactDiv(s, c) : null;
              if (t && eqExact(arg, t)) return degToExact(k * 15);
            }
          }
          return null;
        }
        if (n.name === 'abs' || n.name === 'Abs') {
          const inner = evalExact(n.args[0]);
          if (!inner || inner.terms.size !== 1) return null;
          const [[rad, c]] = Array.from(inner.terms.entries());
          return normalizeExact(new Map([[rad, rat(absBig(c.n), c.d)]]), inner.piPow);
        }
        return null;
      }
    }
  }

  try {
    const res = evalExact(node);
    if (!res) return null;
    return exactNumToLatex(res);
  } catch {
    return null;
  }
}
