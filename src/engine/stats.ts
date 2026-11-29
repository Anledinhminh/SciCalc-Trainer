import type { StatResult, StatRow, StatSubMode } from '../types/calculator';
import { cleanZero } from './formatting';
import { solveLinearSystem } from './equations';
import { CalcError } from './parser/errors';

function medianOfSorted(arr: number[]): number {
  const len = arr.length;
  if (len === 0) return NaN;
  const mid = Math.floor(len / 2);
  return len % 2 === 1 ? arr[mid] : 0.5 * (arr[mid - 1] + arr[mid]);
}

/**
 * Authentic 580-class / ClassWiz Tukey Hinges (Moore & McCabe):
 * Splits sorted data at the median into lower half and upper half (excluding median if odd N),
 * then takes Q1 = Med(lower), Q3 = Med(upper).
 * Example: [1, 2, 3, 4] -> Q1 = 1.5, Med = 2.5, Q3 = 3.5!
 */
function tukeyQuartiles(sorted: number[]): { q1: number; median: number; q3: number } {
  const n = sorted.length;
  if (n === 0) return { q1: NaN, median: NaN, q3: NaN };
  if (n === 1) return { q1: sorted[0], median: sorted[0], q3: sorted[0] };
  const median = medianOfSorted(sorted);
  const mid = Math.floor(n / 2);
  const lower = sorted.slice(0, mid);
  const upper = n % 2 === 0 ? sorted.slice(mid) : sorted.slice(mid + 1);
  return {
    q1: medianOfSorted(lower),
    median,
    q3: medianOfSorted(upper),
  };
}

function groupedQuantile(
  classes: Array<{ low: number; high: number; freq: number }>,
  p: number,
  totalN: number
): number {
  const target = p * totalN;
  let cumPrev = 0;
  for (const cls of classes) {
    const cumCurr = cumPrev + cls.freq;
    if (cumCurr >= target && cls.freq > 0) {
      return cls.low + ((target - cumPrev) / cls.freq) * (cls.high - cls.low);
    }
    cumPrev = cumCurr;
  }
  return classes[classes.length - 1]?.high ?? NaN;
}

export function computeStatistics(
  rows: StatRow[],
  subMode: StatSubMode,
  useFreq = true
): StatResult {
  const valid = rows.filter((r) => Number.isFinite(r.x));
  if (valid.length === 0) throw new CalcError('DATA', 'Data ERROR');

  if (subMode === '1_VAR_GROUPED') {
    const classes = valid.map((r) => ({
      low: r.x,
      high: r.upperBound !== undefined && r.upperBound > r.x ? r.upperBound : r.x + 1,
      freq: Math.max(0, r.freq ?? 1),
    }));
    const n = classes.reduce((acc, c) => acc + c.freq, 0);
    if (n <= 0) throw new CalcError('DATA', 'Data ERROR');

    let sumX = 0;
    let sumX2 = 0;
    for (const c of classes) {
      const mid = 0.5 * (c.low + c.high);
      sumX += mid * c.freq;
      sumX2 += mid * mid * c.freq;
    }
    const meanX = sumX / n;
    const popVarX = Math.max(0, sumX2 / n - meanX * meanX);
    const sampleVarX = n > 1 ? (popVarX * n) / (n - 1) : 0;

    return {
      n,
      meanX: cleanZero(meanX),
      sumX: cleanZero(sumX),
      sumX2: cleanZero(sumX2),
      popVarX: cleanZero(popVarX),
      popStdX: cleanZero(Math.sqrt(popVarX)),
      sampleVarX: cleanZero(sampleVarX),
      sampleStdX: cleanZero(Math.sqrt(sampleVarX)),
      minX: classes[0].low,
      q1: cleanZero(groupedQuantile(classes, 0.25, n)),
      median: cleanZero(groupedQuantile(classes, 0.5, n)),
      q3: cleanZero(groupedQuantile(classes, 0.75, n)),
      maxX: classes[classes.length - 1].high,
    };
  }

  // 1-var weighted (when useFreq=true) or unweighted
  const expanded: number[] = [];
  let n = 0;
  let sumX = 0;
  let sumX2 = 0;
  for (const r of valid) {
    const f = useFreq ? Math.max(0, Math.round(r.freq ?? 1)) : 1;
    if (f === 0) continue;
    n += f;
    sumX += r.x * f;
    sumX2 += r.x * r.x * f;
    for (let k = 0; k < Math.min(f, 5000); k++) expanded.push(r.x);
  }
  if (n <= 0) throw new CalcError('DATA', 'Data ERROR');
  expanded.sort((a, b) => a - b);
  const meanX = sumX / n;
  const popVarX = Math.max(0, sumX2 / n - meanX * meanX);
  const sampleVarX = n > 1 ? (popVarX * n) / (n - 1) : 0;
  const { q1, median, q3 } = tukeyQuartiles(expanded);

  const baseResult: StatResult = {
    n,
    meanX: cleanZero(meanX),
    sumX: cleanZero(sumX),
    sumX2: cleanZero(sumX2),
    popVarX: cleanZero(popVarX),
    popStdX: cleanZero(Math.sqrt(popVarX)),
    sampleVarX: cleanZero(sampleVarX),
    sampleStdX: cleanZero(Math.sqrt(sampleVarX)),
    minX: expanded[0],
    q1: cleanZero(q1),
    median: cleanZero(median),
    q3: cleanZero(q3),
    maxX: expanded[expanded.length - 1],
  };

  if (subMode === '1_VAR') return baseResult;

  // 2-Variable stats & regressions (respecting Freq when useFreq is ON!)
  const pairs = valid
    .filter((r) => r.y !== undefined && Number.isFinite(r.y))
    .map((r) => ({
      x: r.x,
      y: r.y as number,
      f: useFreq ? Math.max(0, r.freq ?? 1) : 1,
    }))
    .filter((p) => p.f > 0);

  const totalW = pairs.reduce((acc, p) => acc + p.f, 0);
  if (totalW < 2) throw new CalcError('DATA', 'Data ERROR');

  // Raw 2-var summary statistics (Σy, Σy², Σxy, ȳ, σy, sy)
  let rawSumY = 0;
  let rawSumY2 = 0;
  let rawSumXY = 0;
  for (const p of pairs) {
    rawSumY += p.y * p.f;
    rawSumY2 += p.y * p.y * p.f;
    rawSumXY += p.x * p.y * p.f;
  }
  const meanY = rawSumY / totalW;
  const popVarY = Math.max(0, rawSumY2 / totalW - meanY * meanY);
  const sampleVarY = totalW > 1 ? (popVarY * totalW) / (totalW - 1) : 0;

  baseResult.sumY = cleanZero(rawSumY);
  baseResult.sumY2 = cleanZero(rawSumY2);
  baseResult.sumXY = cleanZero(rawSumXY);
  baseResult.meanY = cleanZero(meanY);
  baseResult.popStdY = cleanZero(Math.sqrt(popVarY));
  baseResult.sampleStdY = cleanZero(Math.sqrt(sampleVarY));

  if (subMode === '2_VAR_QUAD') {
    if (pairs.length < 3) throw new CalcError('DATA', 'Data ERROR');
    let sx = 0, sx2 = 0, sx3 = 0, sx4 = 0, sy = 0, sxy = 0, sx2y = 0;
    for (const { x, y, f } of pairs) {
      const x2 = x * x;
      sx += x * f;
      sx2 += x2 * f;
      sx3 += x2 * x * f;
      sx4 += x2 * x2 * f;
      sy += y * f;
      sxy += x * y * f;
      sx2y += x2 * y * f;
    }
    const sol = solveLinearSystem(
      [
        [totalW, sx, sx2],
        [sx, sx2, sx3],
        [sx2, sx3, sx4],
      ],
      [sy, sxy, sx2y]
    );
    if (sol.status !== 'unique' || !sol.values) throw new CalcError('MATH', 'Math ERROR');
    const [a, b, c] = sol.values;
    baseResult.regression = {
      subMode,
      formula: 'y = a + bx + cx²',
      a: cleanZero(a),
      b: cleanZero(b),
      c: cleanZero(c),
    };
    return baseResult;
  }

  // Linearized 2-variable models: LIN, LOG, EXP (a·e^bx), ABEXP (a·b^x), PWR (a·x^b), INV (a + b/x)
  const transformed = pairs.map((p) => {
    let tx = p.x;
    let ty = p.y;
    if (subMode === '2_VAR_LOG' || subMode === '2_VAR_PWR') {
      if (p.x <= 0) throw new CalcError('MATH', 'Math ERROR');
      tx = Math.log(p.x);
    } else if (subMode === '2_VAR_INV') {
      if (p.x === 0) throw new CalcError('MATH', 'Math ERROR');
      tx = 1 / p.x;
    }
    if (subMode === '2_VAR_EXP' || subMode === '2_VAR_ABEXP' || subMode === '2_VAR_PWR') {
      if (p.y <= 0) throw new CalcError('MATH', 'Math ERROR');
      ty = Math.log(p.y);
    }
    return { tx, ty, f: p.f };
  });

  let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
  for (const { tx, ty, f } of transformed) {
    sx += tx * f;
    sy += ty * f;
    sxx += tx * tx * f;
    syy += ty * ty * f;
    sxy += tx * ty * f;
  }

  const denom = totalW * sxx - sx * sx;
  if (Math.abs(denom) < 1e-12) throw new CalcError('MATH', 'Math ERROR');
  const bRaw = (totalW * sxy - sx * sy) / denom;
  const aRaw = (sy - bRaw * sx) / totalW;
  const rDen = Math.sqrt(Math.max(0, (totalW * sxx - sx * sx) * (totalW * syy - sy * sy)));
  const r = rDen > 1e-12 ? (totalW * sxy - sx * sy) / rDen : 0;

  let a = aRaw;
  let b = bRaw;
  let formula = 'y = a + bx';
  if (subMode === '2_VAR_EXP') {
    a = Math.exp(aRaw);
    formula = 'y = a·e^(bx)';
  } else if (subMode === '2_VAR_ABEXP') {
    a = Math.exp(aRaw);
    b = Math.exp(bRaw);
    formula = 'y = a·b^x';
  } else if (subMode === '2_VAR_PWR') {
    a = Math.exp(aRaw);
    formula = 'y = a·x^b';
  } else if (subMode === '2_VAR_LOG') {
    formula = 'y = a + b·ln(x)';
  } else if (subMode === '2_VAR_INV') {
    formula = 'y = a + b/x';
  }

  baseResult.regression = {
    subMode,
    formula,
    a: cleanZero(a),
    b: cleanZero(b),
    r: cleanZero(r),
    r2: cleanZero(r * r),
  };

  return baseResult;
}

/**
 * Predicts ŷ(x) from a fitted regression model (580-class OPTN -> Regression -> ŷ).
 */
export function predictStatY(
  reg: NonNullable<StatResult['regression']>,
  x: number
): number {
  const { subMode, a, b, c = 0 } = reg;
  switch (subMode) {
    case '2_VAR_LIN':
      return cleanZero(a + b * x);
    case '2_VAR_QUAD':
      return cleanZero(a + b * x + c * x * x);
    case '2_VAR_LOG':
      if (x <= 0) throw new CalcError('MATH', 'Math ERROR');
      return cleanZero(a + b * Math.log(x));
    case '2_VAR_EXP':
      return cleanZero(a * Math.exp(b * x));
    case '2_VAR_ABEXP':
      return cleanZero(a * Math.pow(b, x));
    case '2_VAR_PWR':
      if (x <= 0) throw new CalcError('MATH', 'Math ERROR');
      return cleanZero(a * Math.pow(x, b));
    case '2_VAR_INV':
      if (x === 0) throw new CalcError('MATH', 'Math ERROR');
      return cleanZero(a + b / x);
    default:
      throw new CalcError('MATH', 'Math ERROR');
  }
}

/**
 * Predicts x̂(y) from a fitted regression model (580-class OPTN -> Regression -> x̂).
 */
export function predictStatX(
  reg: NonNullable<StatResult['regression']>,
  y: number
): number {
  const { subMode, a, b } = reg;
  if (Math.abs(b) < 1e-14) throw new CalcError('MATH', 'Math ERROR');
  switch (subMode) {
    case '2_VAR_LIN':
      return cleanZero((y - a) / b);
    case '2_VAR_LOG':
      return cleanZero(Math.exp((y - a) / b));
    case '2_VAR_EXP':
      if (y / a <= 0) throw new CalcError('MATH', 'Math ERROR');
      return cleanZero(Math.log(y / a) / b);
    case '2_VAR_ABEXP':
      if (y / a <= 0 || b <= 0 || b === 1) throw new CalcError('MATH', 'Math ERROR');
      return cleanZero(Math.log(y / a) / Math.log(b));
    case '2_VAR_PWR':
      if (y / a <= 0) throw new CalcError('MATH', 'Math ERROR');
      return cleanZero(Math.pow(y / a, 1 / b));
    case '2_VAR_INV':
      if (y === a) throw new CalcError('MATH', 'Math ERROR');
      return cleanZero(b / (y - a));
    default:
      throw new CalcError('MATH', 'Math ERROR');
  }
}
