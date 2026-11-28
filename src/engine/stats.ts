import type { StatResult, StatRow, StatSubMode } from '../types/calculator';
import { cleanZero } from './formatting';
import { solveLinearSystem } from './equations';

function quantileSorted(sorted: number[], p: number): number {
  if (sorted.length === 0) return NaN;
  const pos = (sorted.length - 1) * p;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) {
    return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }
  return sorted[base];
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

export function computeStatistics(rows: StatRow[], subMode: StatSubMode): StatResult {
  const valid = rows.filter((r) => Number.isFinite(r.x));
  if (valid.length === 0) throw new Error('Data ERROR: No valid rows');

  if (subMode === '1_VAR_GROUPED') {
    const classes = valid.map((r) => ({
      low: r.x,
      high: r.upperBound !== undefined && r.upperBound > r.x ? r.upperBound : r.x + 1,
      freq: Math.max(0, r.freq ?? 1),
    }));
    const n = classes.reduce((acc, c) => acc + c.freq, 0);
    if (n <= 0) throw new Error('Data ERROR');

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

  // 1-var weighted or unweighted
  const expanded: number[] = [];
  let n = 0;
  let sumX = 0;
  let sumX2 = 0;
  for (const r of valid) {
    const f = Math.max(1, Math.round(r.freq ?? 1));
    n += f;
    sumX += r.x * f;
    sumX2 += r.x * r.x * f;
    for (let k = 0; k < Math.min(f, 5000); k++) expanded.push(r.x);
  }
  expanded.sort((a, b) => a - b);
  const meanX = sumX / n;
  const popVarX = Math.max(0, sumX2 / n - meanX * meanX);
  const sampleVarX = n > 1 ? (popVarX * n) / (n - 1) : 0;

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
    q1: cleanZero(quantileSorted(expanded, 0.25)),
    median: cleanZero(quantileSorted(expanded, 0.5)),
    q3: cleanZero(quantileSorted(expanded, 0.75)),
    maxX: expanded[expanded.length - 1],
  };

  if (subMode === '1_VAR') return baseResult;

  // 2-Variable regressions
  const pairs = valid.filter((r) => r.y !== undefined && Number.isFinite(r.y)) as Array<{
    x: number;
    y: number;
  }>;
  if (pairs.length < 2) throw new Error('Data ERROR: Need at least 2 (x, y) pairs');

  if (subMode === '2_VAR_LIN' || subMode === '2_VAR_EXP' || subMode === '2_VAR_LOG') {
    const xs = pairs.map((p) => (subMode === '2_VAR_LOG' ? Math.log(p.x) : p.x));
    const ys = pairs.map((p) => (subMode === '2_VAR_EXP' ? Math.log(p.y) : p.y));
    if (xs.some((v) => !Number.isFinite(v)) || ys.some((v) => !Number.isFinite(v))) {
      throw new Error('Math ERROR: Domain error for log/exp regression');
    }

    const m = xs.length;
    const sx = xs.reduce((a, b) => a + b, 0);
    const sy = ys.reduce((a, b) => a + b, 0);
    const sxx = xs.reduce((a, b) => a + b * b, 0);
    const syy = ys.reduce((a, b) => a + b * b, 0);
    const sxy = xs.reduce((a, x, i) => a + x * ys[i], 0);

    const denom = m * sxx - sx * sx;
    if (Math.abs(denom) < 1e-12) throw new Error('Math ERROR');
    const b = (m * sxy - sx * sy) / denom;
    const aRaw = (sy - b * sx) / m;
    const rDen = Math.sqrt((m * sxx - sx * sx) * (m * syy - sy * sy));
    const r = rDen > 1e-12 ? (m * sxy - sx * sy) / rDen : 0;

    const a = subMode === '2_VAR_EXP' ? Math.exp(aRaw) : aRaw;
    const formula =
      subMode === '2_VAR_LIN'
        ? 'y = a + bx'
        : subMode === '2_VAR_EXP'
        ? 'y = a·e^(bx)'
        : 'y = a + b·ln(x)';

    baseResult.regression = {
      formula,
      a: cleanZero(a),
      b: cleanZero(b),
      r: cleanZero(r),
      r2: cleanZero(r * r),
    };
  } else if (subMode === '2_VAR_QUAD') {
    if (pairs.length < 3) throw new Error('Data ERROR: Need at least 3 points');
    const m = pairs.length;
    let sx = 0, sx2 = 0, sx3 = 0, sx4 = 0, sy = 0, sxy = 0, sx2y = 0;
    for (const { x, y } of pairs) {
      const x2 = x * x;
      sx += x;
      sx2 += x2;
      sx3 += x2 * x;
      sx4 += x2 * x2;
      sy += y;
      sxy += x * y;
      sx2y += x2 * y;
    }
    const sol = solveLinearSystem(
      [
        [m, sx, sx2],
        [sx, sx2, sx3],
        [sx2, sx3, sx4],
      ],
      [sy, sxy, sx2y]
    );
    if (sol.status !== 'unique' || !sol.values) throw new Error('Math ERROR');
    const [a, b, c] = sol.values;
    baseResult.regression = {
      formula: 'y = a + bx + cx²',
      a: cleanZero(a),
      b: cleanZero(b),
      c: cleanZero(c),
    };
  }

  return baseResult;
}
