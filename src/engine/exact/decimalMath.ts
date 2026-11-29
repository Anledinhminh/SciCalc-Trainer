// Clean-room 24-digit internal / 15-digit mantissa decimal arithmetic engine (MIT, decimal.js)
import Decimal from 'decimal.js';
import type { AngleUnit } from '../../types/calculator';
import { CalcError } from '../parser/errors';

export const CalcDecimal = Decimal.clone({
  precision: 24,
  rounding: Decimal.ROUND_HALF_UP,
  toExpNeg: -120,
  toExpPos: 120,
  minE: -1000,
  maxE: 1000,
});

export type DVal = Decimal;

export const D_ZERO = new CalcDecimal(0);
export const D_ONE = new CalcDecimal(1);
export const D_TWO = new CalcDecimal(2);
export const D_PI = CalcDecimal.acos(-1);
export const D_E = CalcDecimal.exp(1);
export const D_MAX_LIMIT = new CalcDecimal('1e100');
export const D_UNDERFLOW = new CalcDecimal('1e-100');

export function toD(v: number | string | DVal): DVal {
  if (v instanceof Decimal) {
    return new CalcDecimal(v);
  }
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) throw new CalcError('MATH', 'Math ERROR');
    return new CalcDecimal(v);
  }
  const d = new CalcDecimal(v);
  if (!d.isFinite()) throw new CalcError('MATH', 'Math ERROR');
  return d;
}

/**
 * Enforces authentic 580-class overflow limit: |x| < 1e100.
 * Tiny sub-1e-100 values underflow cleanly to 0.
 */
export function checkRangeD(d: DVal, enforce100Limit = true): DVal {
  if (d.isNaN() || !d.isFinite()) {
    throw new CalcError('MATH', 'Math ERROR');
  }
  const abs = d.abs();
  if (enforce100Limit && abs.gte(D_MAX_LIMIT)) {
    throw new CalcError('MATH', 'Math ERROR');
  }
  if (!abs.isZero() && abs.lt(D_UNDERFLOW)) {
    return D_ZERO;
  }
  return d;
}

/**
 * Rounds a 24-digit internal Decimal to authentic 15-digit mantissa before converting to JS number.
 * Eliminates IEEE-754 drift such as 0.1+0.2-0.3 = 5.55e-17 or sin(180°) = 1.22e-16.
 */
export function finalizeDecimalToNumber(d: DVal, enforce100Limit = true): number {
  const checked = checkRangeD(d, enforce100Limit);
  if (checked.isZero()) return 0;
  // Clean near-zero residuals from transcendental cancellation
  if (checked.abs().lt('1e-18')) return 0;
  const rounded15 = checked.toSignificantDigits(15);
  const num = rounded15.toNumber();
  if (!Number.isFinite(num)) throw new CalcError('MATH', 'Math ERROR');
  return Object.is(num, -0) ? 0 : num;
}

function reduceDegrees(deg: DVal): DVal {
  let rem = deg.mod(360);
  if (rem.isNeg()) rem = rem.plus(360);
  return rem;
}

function reduceGrads(grad: DVal): DVal {
  let rem = grad.mod(400);
  if (rem.isNeg()) rem = rem.plus(400);
  return rem;
}

export function toRadiansD(val: DVal, unit: AngleUnit): DVal {
  if (unit === 'DEG') return val.times(D_PI).div(180);
  if (unit === 'GRAD') return val.times(D_PI).div(200);
  return val;
}

export function fromRadiansD(val: DVal, unit: AngleUnit): DVal {
  if (unit === 'DEG') return val.times(180).div(D_PI);
  if (unit === 'GRAD') return val.times(200).div(D_PI);
  return val;
}

export function sinD(val: DVal, unit: AngleUnit): DVal {
  if (unit === 'DEG') {
    const r = reduceDegrees(val);
    if (r.eq(0) || r.eq(180)) return D_ZERO;
    if (r.eq(90)) return D_ONE;
    if (r.eq(270)) return D_ONE.neg();
    if (r.eq(30) || r.eq(150)) return new CalcDecimal('0.5');
    if (r.eq(210) || r.eq(330)) return new CalcDecimal('-0.5');
    return checkRangeD(CalcDecimal.sin(r.times(D_PI).div(180)));
  }
  if (unit === 'GRAD') {
    const r = reduceGrads(val);
    if (r.eq(0) || r.eq(200)) return D_ZERO;
    if (r.eq(100)) return D_ONE;
    if (r.eq(300)) return D_ONE.neg();
    return checkRangeD(CalcDecimal.sin(r.times(D_PI).div(200)));
  }
  // RAD: detect exact multiples of pi/2 within 1e-18
  const k = val.div(D_PI.div(2));
  const kRound = k.round();
  if (k.minus(kRound).abs().lt('1e-18')) {
    const m = ((kRound.toNumber() % 4) + 4) % 4;
    if (m === 0 || m === 2) return D_ZERO;
    if (m === 1) return D_ONE;
    return D_ONE.neg();
  }
  return checkRangeD(CalcDecimal.sin(val));
}

export function cosD(val: DVal, unit: AngleUnit): DVal {
  if (unit === 'DEG') {
    const r = reduceDegrees(val);
    if (r.eq(90) || r.eq(270)) return D_ZERO;
    if (r.eq(0)) return D_ONE;
    if (r.eq(180)) return D_ONE.neg();
    if (r.eq(60) || r.eq(300)) return new CalcDecimal('0.5');
    if (r.eq(120) || r.eq(240)) return new CalcDecimal('-0.5');
    return checkRangeD(CalcDecimal.cos(r.times(D_PI).div(180)));
  }
  if (unit === 'GRAD') {
    const r = reduceGrads(val);
    if (r.eq(100) || r.eq(300)) return D_ZERO;
    if (r.eq(0)) return D_ONE;
    if (r.eq(200)) return D_ONE.neg();
    return checkRangeD(CalcDecimal.cos(r.times(D_PI).div(200)));
  }
  const k = val.div(D_PI.div(2));
  const kRound = k.round();
  if (k.minus(kRound).abs().lt('1e-18')) {
    const m = ((kRound.toNumber() % 4) + 4) % 4;
    if (m === 1 || m === 3) return D_ZERO;
    if (m === 0) return D_ONE;
    return D_ONE.neg();
  }
  return checkRangeD(CalcDecimal.cos(val));
}

export function tanD(val: DVal, unit: AngleUnit): DVal {
  if (unit === 'DEG') {
    const r = reduceDegrees(val);
    if (r.eq(90) || r.eq(270)) throw new CalcError('MATH', 'Math ERROR');
    if (r.eq(0) || r.eq(180)) return D_ZERO;
    if (r.eq(45) || r.eq(225)) return D_ONE;
    if (r.eq(135) || r.eq(315)) return D_ONE.neg();
    return checkRangeD(CalcDecimal.tan(r.times(D_PI).div(180)));
  }
  if (unit === 'GRAD') {
    const r = reduceGrads(val);
    if (r.eq(100) || r.eq(300)) throw new CalcError('MATH', 'Math ERROR');
    if (r.eq(0) || r.eq(200)) return D_ZERO;
    if (r.eq(50) || r.eq(250)) return D_ONE;
    if (r.eq(150) || r.eq(350)) return D_ONE.neg();
    return checkRangeD(CalcDecimal.tan(r.times(D_PI).div(200)));
  }
  const c = cosD(val, 'RAD');
  if (c.abs().lt('1e-17')) throw new CalcError('MATH', 'Math ERROR');
  return checkRangeD(sinD(val, 'RAD').div(c));
}

export function asinD(val: DVal, unit: AngleUnit): DVal {
  if (val.lt(-1) || val.gt(1)) throw new CalcError('MATH', 'Math ERROR');
  return checkRangeD(fromRadiansD(CalcDecimal.asin(val), unit));
}

export function acosD(val: DVal, unit: AngleUnit): DVal {
  if (val.lt(-1) || val.gt(1)) throw new CalcError('MATH', 'Math ERROR');
  return checkRangeD(fromRadiansD(CalcDecimal.acos(val), unit));
}

export function atanD(val: DVal, unit: AngleUnit): DVal {
  return checkRangeD(fromRadiansD(CalcDecimal.atan(val), unit));
}

/**
 * Power supporting negative base with odd-denominator rational exponent:
 * e.g. (-8)^(1/3) = -2, (-32)^(2/5) = 4.
 */
export function powD(base: DVal, exp: DVal): DVal {
  if (base.isZero()) {
    if (exp.isZero() || exp.isNeg()) throw new CalcError('MATH', 'Math ERROR');
    return D_ZERO;
  }
  if (base.isPos() || exp.isInteger()) {
    return checkRangeD(base.pow(exp));
  }
  // Negative base with fractional exponent: detect p/q with odd q
  const expNum = exp.toNumber();
  for (let q = 3; q <= 99; q += 2) {
    const pFloat = expNum * q;
    const pRound = Math.round(pFloat);
    if (Math.abs(pFloat - pRound) < 1e-11) {
      const mag = base.abs().pow(exp);
      const res = Math.abs(pRound) % 2 === 1 ? mag.neg() : mag;
      return checkRangeD(res);
    }
  }
  throw new CalcError('MATH', 'Math ERROR');
}

export function nthRootD(nVal: DVal, xVal: DVal): DVal {
  if (nVal.isZero()) throw new CalcError('MATH', 'Math ERROR');
  if (xVal.isNeg()) {
    if (nVal.isInteger() && !nVal.mod(2).isZero()) {
      return checkRangeD(xVal.abs().pow(D_ONE.div(nVal)).neg());
    }
    throw new CalcError('MATH', 'Math ERROR');
  }
  return checkRangeD(xVal.pow(D_ONE.div(nVal)));
}

export function factorialD(nVal: DVal): DVal {
  if (!nVal.isInteger() || nVal.isNeg() || nVal.gt(69)) {
    throw new CalcError('MATH', 'Math ERROR');
  }
  const n = nVal.toNumber();
  let res = D_ONE;
  for (let i = 2; i <= n; i++) {
    res = res.times(i);
  }
  return checkRangeD(res);
}

export function nPrD(nVal: DVal, rVal: DVal): DVal {
  if (!nVal.isInteger() || !rVal.isInteger() || nVal.isNeg() || rVal.isNeg() || rVal.gt(nVal)) {
    throw new CalcError('MATH', 'Math ERROR');
  }
  const n = nVal.toNumber();
  const r = rVal.toNumber();
  let res = D_ONE;
  for (let i = 0; i < r; i++) {
    res = res.times(n - i);
    if (res.gte(D_MAX_LIMIT)) throw new CalcError('MATH', 'Math ERROR');
  }
  return checkRangeD(res);
}

export function nCrD(nVal: DVal, rVal: DVal): DVal {
  if (!nVal.isInteger() || !rVal.isInteger() || nVal.isNeg() || rVal.isNeg() || rVal.gt(nVal)) {
    throw new CalcError('MATH', 'Math ERROR');
  }
  const n = nVal.toNumber();
  const r = rVal.toNumber();
  const k = Math.min(r, n - r);
  let res = D_ONE;
  for (let i = 1; i <= k; i++) {
    res = res.times(n - k + i).div(i);
    if (res.gte(D_MAX_LIMIT)) throw new CalcError('MATH', 'Math ERROR');
  }
  return checkRangeD(res.round());
}

export function gcdD(aVal: DVal, bVal: DVal): DVal {
  if (!aVal.isInteger() || !bVal.isInteger()) throw new CalcError('MATH', 'Math ERROR');
  let x = aVal.abs().round();
  let y = bVal.abs().round();
  while (!y.isZero()) {
    const t = y;
    y = x.mod(y);
    x = t;
  }
  return x;
}

export function lcmD(aVal: DVal, bVal: DVal): DVal {
  if (!aVal.isInteger() || !bVal.isInteger()) throw new CalcError('MATH', 'Math ERROR');
  if (aVal.isZero() || bVal.isZero()) return D_ZERO;
  const g = gcdD(aVal, bVal);
  return checkRangeD(aVal.abs().div(g).times(bVal.abs()));
}
