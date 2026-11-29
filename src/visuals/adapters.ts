import jStat from 'jstat';
import type { CalculatorState } from '../store/calculatorStore';
import {
  evaluateNumeric,
  solvePolynomial,
  solveLinearSystem,
  matrixDet,
  matrixRank,
  vectorAngle,
  formatNumber,
} from '../engine';
import type { Locale } from '../types/problem';

export interface SceneMetric {
  label: string;
  value: string;
  tone?: 'default' | 'accent' | 'success' | 'warn';
}

export interface CurvePoint {
  x: number;
  y: number;
}

export interface CurveSeries {
  id: string;
  label: string;
  segments: CurvePoint[][];
  color: string;
  dashed?: boolean;
  strokeWidth?: number;
}

export interface ShadedArea {
  polygons: CurvePoint[][];
  color: string;
  opacity?: number;
}

export interface PlotMarker {
  x: number;
  y: number;
  label: string;
  color: string;
  kind?: 'dot' | 'ring' | 'cross';
}

export interface ResidualSegment {
  x: number;
  y1: number;
  y2: number;
}

export interface SignChartInterval {
  from: number | null; // null = -inf
  to: number | null; // null = +inf
  sign: '+' | '-';
  satisfied: boolean;
}

export interface SignChartData {
  roots: number[];
  inclusive: boolean;
  intervals: SignChartInterval[];
}

export interface CurveScene {
  kind: 'curve';
  title: string;
  subtitle?: string;
  xRange: [number, number];
  yRange: [number, number];
  xLabel?: string;
  yLabel?: string;
  series: CurveSeries[];
  shadedAreas?: ShadedArea[];
  markers?: PlotMarker[];
  verticalLines?: Array<{ x: number; label?: string; color: string; dashed?: boolean }>;
  residuals?: ResidualSegment[];
  signChart?: SignChartData;
  metrics: SceneMetric[];
}

export interface BarItem {
  x0: number;
  x1: number;
  label: string;
  height: number;
  highlighted?: boolean;
  color?: string;
}

export interface BoxPlotData {
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  mean?: number;
  std?: number;
}

export interface BarsScene {
  kind: 'bars';
  title: string;
  subtitle?: string;
  bars: BarItem[];
  xRange: [number, number];
  yMax: number;
  xLabel?: string;
  yLabel?: string;
  boxPlot?: BoxPlotData;
  metrics: SceneMetric[];
}

export interface ArgandVector {
  re: number;
  im: number;
  label: string;
  color: string;
}

export interface ArgandScene {
  kind: 'argand';
  title: string;
  subtitle?: string;
  vectors: ArgandVector[];
  maxRadius: number;
  angleDeg?: number;
  metrics: SceneMetric[];
}

export interface VectorSceneItem {
  name: string;
  values: number[];
  color: string;
  highlight?: boolean;
}

export interface VectorsScene {
  kind: 'vectors';
  title: string;
  subtitle?: string;
  dim: 2 | 3;
  vectors: VectorSceneItem[];
  maxAbs: number;
  metrics: SceneMetric[];
}

export interface Transform2DScene {
  kind: 'transform2d';
  title: string;
  subtitle?: string;
  e1: [number, number];
  e2: [number, number];
  det: number;
  maxAbs: number;
  metrics: SceneMetric[];
}

export interface HeatmapScene {
  kind: 'heatmap';
  title: string;
  subtitle?: string;
  rows: number;
  cols: number;
  values: number[][];
  maxAbs: number;
  metrics: SceneMetric[];
}

export interface BitStripScene {
  kind: 'bitstrip';
  title: string;
  subtitle?: string;
  signedVal: number;
  bits: number[]; // length 32, MSB first
  hex: string;
  oct: string;
  baseN: string;
  metrics: SceneMetric[];
}

export interface BalanceScene {
  kind: 'balance';
  title: string;
  subtitle?: string;
  leftLabel: string;
  leftValue: number;
  rightLabel: string;
  rightValue: number;
  badge: string;
  badgeTone: 'accent' | 'success' | 'warn';
  metrics: SceneMetric[];
}

export interface EmptyScene {
  kind: 'empty';
  title: string;
  hint: string;
}

export type VisualScene =
  | CurveScene
  | BarsScene
  | ArgandScene
  | VectorsScene
  | Transform2DScene
  | HeatmapScene
  | BitStripScene
  | BalanceScene
  | EmptyScene;

// ============================================================================
// Pure Math & Parsing Helpers (100% generic, zero per-problem hardcoding)
// ============================================================================

function splitTopLevelArgs(inside: string): string[] {
  const args: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < inside.length; i++) {
    const ch = inside[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (ch === ',' && depth === 0) {
      args.push(inside.slice(start, i).trim());
      start = i + 1;
    }
  }
  const tail = inside.slice(start).trim();
  if (tail) args.push(tail);
  return args;
}

function extractCallArgs(expr: string, fnName: string): string[] | null {
  const idx = expr.indexOf(`${fnName}(`);
  if (idx === -1) return null;
  const openIdx = idx + fnName.length;
  let depth = 0;
  let closeIdx = -1;
  for (let i = openIdx; i < expr.length; i++) {
    if (expr[i] === '(') depth++;
    else if (expr[i] === ')') {
      depth--;
      if (depth === 0) {
        closeIdx = i;
        break;
      }
    }
  }
  const inside = closeIdx > openIdx ? expr.slice(openIdx + 1, closeIdx) : expr.slice(openIdx + 1);
  return splitTopLevelArgs(inside);
}

function robustYBounds(vals: number[], extraVals: number[] = []): [number, number] {
  const finite = vals.filter((v) => Number.isFinite(v));
  const extras = extraVals.filter((v) => Number.isFinite(v));
  const combined = [...finite, ...extras];
  if (combined.length === 0) return [-5, 5];

  const sorted = [...finite].sort((a, b) => a - b);
  let lo: number;
  let hi: number;
  if (sorted.length >= 12) {
    const p05 = sorted[Math.floor(sorted.length * 0.05)];
    const p95 = sorted[Math.floor(sorted.length * 0.95)];
    const iqr = Math.max(1e-6, p95 - p05);
    const rawMin = sorted[0];
    const rawMax = sorted[sorted.length - 1];
    lo = rawMin < p05 - 3 * iqr ? p05 - 1.5 * iqr : rawMin;
    hi = rawMax > p95 + 3 * iqr ? p95 + 1.5 * iqr : rawMax;
  } else {
    lo = Math.min(...combined);
    hi = Math.max(...combined);
  }

  for (const e of extras) {
    if (Math.abs(e) < Math.max(100, (hi - lo) * 8)) {
      if (e < lo) lo = e;
      if (e > hi) hi = e;
    }
  }

  if (Math.abs(hi - lo) < 1e-6) {
    const pad = Math.max(1, Math.abs(lo) * 0.25);
    return [lo - pad, hi + pad];
  }
  const pad = (hi - lo) * 0.14;
  return [lo - pad, hi + pad];
}

function sampleCurve(
  fn: (x: number) => number | null,
  xMin: number,
  xMax: number,
  steps = 150
): { segments: CurvePoint[][]; rawYs: number[] } {
  const rawPts: Array<CurvePoint | null> = [];
  const rawYs: number[] = [];
  const span = xMax - xMin;
  if (!Number.isFinite(span) || span <= 0) return { segments: [], rawYs: [] };

  for (let i = 0; i <= steps; i++) {
    const x = xMin + (span * i) / steps;
    let y: number | null = null;
    try {
      const val = fn(x);
      if (val !== null && Number.isFinite(val) && Math.abs(val) < 1e9) {
        y = val;
        rawYs.push(val);
      }
    } catch {
      y = null;
    }
    rawPts.push(y === null ? null : { x, y });
  }

  const [yLo, yHi] = robustYBounds(rawYs);
  const ySpan = Math.max(1e-6, yHi - yLo);
  const jumpThreshold = ySpan * 0.72;
  const clipLo = yLo - ySpan * 0.5;
  const clipHi = yHi + ySpan * 0.5;

  const segments: CurvePoint[][] = [];
  let current: CurvePoint[] = [];

  for (const pt of rawPts) {
    if (!pt || pt.y < clipLo || pt.y > clipHi) {
      if (current.length >= 2) segments.push(current);
      current = [];
      continue;
    }
    if (current.length > 0) {
      const prev = current[current.length - 1];
      if (Math.abs(pt.y - prev.y) > jumpThreshold) {
        if (current.length >= 2) segments.push(current);
        current = [pt];
        continue;
      }
    }
    current.push(pt);
  }
  if (current.length >= 2) segments.push(current);

  return { segments, rawYs };
}

function buildAreaPolygons(
  fn: (x: number) => number | null,
  a: number,
  b: number,
  steps = 90
): { pos: CurvePoint[][]; neg: CurvePoint[][] } {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi <= lo) return { pos: [], neg: [] };

  const pos: CurvePoint[][] = [];
  const neg: CurvePoint[][] = [];
  let cur: CurvePoint[] = [];
  let curSign: 1 | -1 | 0 = 0;

  const flush = () => {
    if (cur.length >= 2 && curSign !== 0) {
      const firstX = cur[0].x;
      const lastX = cur[cur.length - 1].x;
      const poly = [{ x: firstX, y: 0 }, ...cur, { x: lastX, y: 0 }];
      if (curSign > 0) pos.push(poly);
      else neg.push(poly);
    }
    cur = [];
    curSign = 0;
  };

  for (let i = 0; i <= steps; i++) {
    const x = lo + ((hi - lo) * i) / steps;
    let y: number | null = null;
    try {
      const v = fn(x);
      if (v !== null && Number.isFinite(v) && Math.abs(v) < 1e7) y = v;
    } catch {
      y = null;
    }
    if (y === null) {
      flush();
      continue;
    }
    const sign: 1 | -1 = y >= 0 ? 1 : -1;
    if (curSign !== 0 && sign !== curSign) {
      // Interpolate zero crossing cleanly
      const prev = cur[cur.length - 1];
      const t = Math.abs(prev.y) / (Math.abs(prev.y) + Math.abs(y));
      const xZero = prev.x + t * (x - prev.x);
      cur.push({ x: xZero, y: 0 });
      flush();
      cur = [{ x: xZero, y: 0 }, { x, y }];
      curSign = sign;
    } else {
      curSign = sign;
      cur.push({ x, y });
    }
  }
  flush();
  return { pos, neg };
}

function evalPolyReal(coeffs: number[], x: number): number {
  let acc = 0;
  for (const c of coeffs) acc = acc * x + c;
  return acc;
}

function parseComplexFromDecimal(str: string): { re: number; im: number } | null {
  const s = str.replace(/\s+/g, '');
  if (!s || /ERROR/i.test(s)) return null;
  if (!s.includes('i')) {
    const num = Number(s);
    return Number.isFinite(num) ? { re: num, im: 0 } : null;
  }
  const mFull = s.match(/^([+-]?\d*(?:\.\d+)?(?:e[+-]?\d+)?)([+-]\d*(?:\.\d+)?(?:e[+-]?\d+)?)i$/i);
  if (mFull) {
    const re = Number(mFull[1]);
    const imRaw = mFull[2];
    const im = imRaw === '+' ? 1 : imRaw === '-' ? -1 : Number(imRaw);
    if (Number.isFinite(re) && Number.isFinite(im)) return { re, im };
  }
  const mPure = s.match(/^([+-]?\d*(?:\.\d+)?(?:e[+-]?\d+)?)i$/i);
  if (mPure) {
    const imRaw = mPure[1];
    const im = imRaw === '' || imRaw === '+' ? 1 : imRaw === '-' ? -1 : Number(imRaw);
    if (Number.isFinite(im)) return { re: 0, im };
  }
  return null;
}

// ============================================================================
// Mode-Specific Pure Adapters (Zero Per-Problem Hardcoding)
// ============================================================================

function buildCompScene(state: CalculatorState, locale: Locale): VisualScene {
  const expr = state.expression.trim();
  const isVi = locale === 'vi';

  // 1. Definite integral: int(body, a, b)
  const intArgs = extractCallArgs(expr, 'int');
  if (intArgs && intArgs.length >= 3) {
    try {
      const body = intArgs[0];
      const a = evaluateNumeric(intArgs[1], state.variables, state.angleUnit);
      const b = evaluateNumeric(intArgs[2], state.variables, state.angleUnit);
      const lo = Math.min(a, b);
      const hi = Math.max(a, b);
      const span = Math.max(0.5, hi - lo);
      const xMin = lo - span * 0.25;
      const xMax = hi + span * 0.25;
      const fn = (x: number) => evaluateNumeric(body, { ...state.variables, X: x }, state.angleUnit);
      const { segments, rawYs } = sampleCurve(fn, xMin, xMax, 150);
      const areas = buildAreaPolygons(fn, a, b, 90);
      const [yLo, yHi] = robustYBounds(rawYs, [0]);
      const valStr = state.result && !state.result.error ? state.result.decimal : '—';
      return {
        kind: 'curve',
        title: isVi ? 'Tích phân xác định — Diện tích hình thang cong' : 'Definite Integral — Signed Area Under Curve',
        subtitle: `∫[${formatNumber(a, 4)} → ${formatNumber(b, 4)}] f(x) dx`,
        xRange: [xMin, xMax],
        yRange: [yLo, yHi],
        xLabel: 'x',
        yLabel: 'f(x)',
        series: [{ id: 'fx', label: 'f(x)', segments, color: '#e85d2a', strokeWidth: 2.2 }],
        shadedAreas: [
          ...(areas.pos.length > 0 ? [{ polygons: areas.pos, color: '#e85d2a', opacity: 0.26 }] : []),
          ...(areas.neg.length > 0 ? [{ polygons: areas.neg, color: '#3b82f6', opacity: 0.26 }] : []),
        ],
        verticalLines: [
          { x: a, label: `a=${formatNumber(a, 3)}`, color: '#9ca3af', dashed: true },
          { x: b, label: `b=${formatNumber(b, 3)}`, color: '#9ca3af', dashed: true },
        ],
        metrics: [
          { label: isVi ? 'Cận [a, b]' : 'Bounds [a, b]', value: `[${formatNumber(a, 4)}, ${formatNumber(b, 4)}]` },
          { label: isVi ? 'Giá trị ∫' : 'Integral', value: valStr, tone: 'accent' },
        ],
      };
    } catch {
      // fall through
    }
  }

  // 2. Derivative: diff(body, x0)
  const diffArgs = extractCallArgs(expr, 'diff');
  if (diffArgs && diffArgs.length >= 2) {
    try {
      const body = diffArgs[0];
      const x0 = evaluateNumeric(diffArgs[1], state.variables, state.angleUnit);
      const fn = (x: number) => evaluateNumeric(body, { ...state.variables, X: x }, state.angleUnit);
      const y0 = fn(x0);
      const slope =
        typeof state.result?.raw === 'number' && Number.isFinite(state.result.raw)
          ? state.result.raw
          : (fn(x0 + 1e-4) - fn(x0 - 1e-4)) / 2e-4;
      const radius = Math.max(2, Math.abs(x0) * 0.6 + 1.5);
      const xMin = x0 - radius;
      const xMax = x0 + radius;
      const { segments, rawYs } = sampleCurve(fn, xMin, xMax, 140);
      const tangentSeg: CurvePoint[] = [
        { x: x0 - radius * 0.55, y: y0 + slope * (-radius * 0.55) },
        { x: x0 + radius * 0.55, y: y0 + slope * (radius * 0.55) },
      ];
      const [yLo, yHi] = robustYBounds(rawYs, [y0, 0]);
      return {
        kind: 'curve',
        title: isVi ? 'Đạo hàm tại điểm & Đường tiếp tuyến' : 'Point Derivative & Tangent Line',
        subtitle: `x₀ = ${formatNumber(x0, 4)} · k = f'(x₀) = ${formatNumber(slope, 5)}`,
        xRange: [xMin, xMax],
        yRange: [yLo, yHi],
        xLabel: 'x',
        yLabel: 'y',
        series: [
          { id: 'fx', label: 'f(x)', segments, color: '#e85d2a', strokeWidth: 2.2 },
          { id: 'tan', label: isVi ? 'Tiếp tuyến' : 'Tangent', segments: [tangentSeg], color: '#22c55e', dashed: true, strokeWidth: 1.8 },
        ],
        markers: [{ x: x0, y: y0, label: `(${formatNumber(x0, 3)}, ${formatNumber(y0, 3)})`, color: '#22c55e', kind: 'dot' }],
        metrics: [
          { label: 'x₀', value: formatNumber(x0, 5) },
          { label: 'f(x₀)', value: formatNumber(y0, 5) },
          { label: "f'(x₀)", value: formatNumber(slope, 6), tone: 'success' },
        ],
      };
    } catch {
      // fall through
    }
  }

  // 3. Pol(x, y) / Rec(r, theta)
  const polArgs = extractCallArgs(expr, 'Pol');
  const recArgs = extractCallArgs(expr, 'Rec');
  if (polArgs && polArgs.length >= 2) {
    try {
      const x = evaluateNumeric(polArgs[0], state.variables, state.angleUnit);
      const y = evaluateNumeric(polArgs[1], state.variables, state.angleUnit);
      const r = Math.hypot(x, y);
      const angDeg = (Math.atan2(y, x) * 180) / Math.PI;
      return {
        kind: 'argand',
        title: isVi ? 'Chuyển tọa độ Descartes → Cực (Pol)' : 'Cartesian → Polar Vector (Pol)',
        subtitle: `(${formatNumber(x, 4)}, ${formatNumber(y, 4)}) → r∠θ`,
        vectors: [{ re: x, im: y, label: `r=${formatNumber(r, 4)}`, color: '#e85d2a' }],
        maxRadius: Math.max(1, r * 1.2),
        angleDeg: angDeg,
        metrics: [
          { label: 'r = X', value: formatNumber(r, 5), tone: 'accent' },
          { label: `θ (${state.angleUnit}) = Y`, value: formatNumber(state.variables.Y, 4), tone: 'success' },
        ],
      };
    } catch {
      // fall through
    }
  }
  if (recArgs && recArgs.length >= 2 && state.result?.extraVars) {
    const x = state.result.extraVars.X ?? 0;
    const y = state.result.extraVars.Y ?? 0;
    const r = Math.hypot(x, y);
    const angDeg = (Math.atan2(y, x) * 180) / Math.PI;
    return {
      kind: 'argand',
      title: isVi ? 'Chuyển tọa độ Cực → Descartes (Rec)' : 'Polar → Cartesian Vector (Rec)',
      vectors: [{ re: x, im: y, label: `(${formatNumber(x, 3)}, ${formatNumber(y, 3)})`, color: '#22c55e' }],
      maxRadius: Math.max(1, r * 1.2),
      angleDeg: angDeg,
      metrics: [
        { label: 'x = X', value: formatNumber(x, 5), tone: 'accent' },
        { label: 'y = Y', value: formatNumber(y, 5), tone: 'success' },
      ],
    };
  }

  // 4. SOLVE equation (lhs = rhs) or expression containing X (including implicit 2X, 3X^2, 4X)
  if (expr && /(?<![A-Za-z])X(?![A-Za-z])/.test(expr)) {
    try {
      const hasEq = expr.includes('=');
      const [lhs, rhs] = hasEq ? expr.split('=') : [expr, '0'];
      const center =
        hasEq && typeof state.result?.raw === 'number' && Number.isFinite(state.result.raw)
          ? state.result.raw
          : Number.isFinite(state.variables.X)
          ? state.variables.X
          : 0;
      const radius = Math.max(3, Math.abs(center) * 0.8 + 2);
      const xMin = center - radius;
      const xMax = center + radius;
      const fn = (x: number) =>
        hasEq
          ? evaluateNumeric(lhs, { ...state.variables, X: x }, state.angleUnit) -
            evaluateNumeric(rhs || '0', { ...state.variables, X: x }, state.angleUnit)
          : evaluateNumeric(expr, { ...state.variables, X: x }, state.angleUnit);
      const { segments, rawYs } = sampleCurve(fn, xMin, xMax, 140);
      if (segments.length > 0) {
        let yAtCenter: number | null = null;
        try {
          const probeY = fn(center);
          if (Number.isFinite(probeY)) yAtCenter = probeY;
        } catch {
          yAtCenter = null;
        }
        const [yLo, yHi] = robustYBounds(rawYs, yAtCenter !== null ? [0, yAtCenter] : [0]);
        return {
          kind: 'curve',
          title: hasEq
            ? isVi
              ? 'Đồ thị giao nghiệm SOLVE (L − R = 0)'
              : 'SOLVE Root Intersection (L − R = 0)'
            : isVi
            ? 'Đồ thị hàm số f(X) quanh điểm thăm dò CALC'
            : 'Function Curve f(X) Around CALC Probe',
          xRange: [xMin, xMax],
          yRange: [yLo, yHi],
          xLabel: 'X',
          yLabel: hasEq ? 'L − R' : 'f(X)',
          series: [{ id: 'fx', label: hasEq ? 'L(x)−R(x)' : 'f(x)', segments, color: '#e85d2a', strokeWidth: 2.2 }],
          markers:
            yAtCenter !== null
              ? [
                  {
                    x: center,
                    y: hasEq ? 0 : yAtCenter,
                    label: hasEq ? `x≈${formatNumber(center, 4)}` : `(${formatNumber(center, 3)}, ${formatNumber(yAtCenter, 3)})`,
                    color: '#22c55e',
                    kind: 'dot',
                  },
                ]
              : [],
          metrics: [
            { label: 'X', value: formatNumber(center, 6), tone: 'accent' },
            ...(state.result && !state.result.error
              ? [{ label: hasEq ? (isVi ? 'Nghiệm' : 'Root') : 'f(X)', value: state.result.decimal, tone: 'success' as const }]
              : []),
          ],
        };
      }
    } catch {
      // fall through
    }
  }

  // 5. Fallback: recent numeric history bars if available
  const numHist = state.history
    .map((h) => ({ label: h.input.slice(0, 12), val: Number(h.decimal) }))
    .filter((h) => Number.isFinite(h.val))
    .slice(0, 8)
    .reverse();

  if (numHist.length >= 2) {
    const maxAbs = Math.max(1e-6, ...numHist.map((h) => Math.abs(h.val)));
    return {
      kind: 'bars',
      title: isVi ? 'Lịch sử giá trị tính toán gần nhất' : 'Recent Calculation Values',
      bars: numHist.map((h, i) => ({
        x0: i + 0.15,
        x1: i + 0.85,
        label: `#${i + 1}`,
        height: Math.abs(h.val),
        highlighted: i === numHist.length - 1,
      })),
      xRange: [0, numHist.length],
      yMax: maxAbs * 1.18,
      xLabel: isVi ? 'Lần bấm' : 'Step',
      yLabel: '|Ans|',
      metrics: [
        { label: 'Ans', value: formatNumber(state.variables.Ans, 6), tone: 'accent' },
        { label: isVi ? 'Số phép tính' : 'Entries', value: String(numHist.length) },
      ],
    };
  }

  return {
    kind: 'empty',
    title: isVi ? 'Chế độ COMP — Sẵn sàng trực quan hóa' : 'COMP Mode — Ready to Visualize',
    hint: isVi
      ? 'Bấm ∫ tích phân, d/dx đạo hàm, SOLVE, CALC hàm theo X hoặc Pol/Rec — đồ thị & diện tích sẽ hiện tự động.'
      : 'Enter an integral ∫, derivative d/dx, SOLVE, CALC with X, or Pol/Rec to visualize automatically.',
  };
}

function buildTableScene(state: CalculatorState, locale: Locale): VisualScene {
  const isVi = locale === 'vi';
  if (state.tableRows.length === 0) {
    return {
      kind: 'empty',
      title: isVi ? 'Chế độ TABLE — Chưa có bảng giá trị' : 'TABLE Mode — No Table Generated Yet',
      hint: isVi
        ? 'Nhập f(x), Start, End, Step rồi bấm = để vẽ đồ thị, đánh dấu MAX/MIN và điểm đổi dấu nghiệm.'
        : 'Enter f(x), Start, End, Step and press = to plot curves, MAX/MIN, and sign-change roots.',
    };
  }

  const start = state.tableRows[0].x;
  const end = state.tableRows[state.tableRows.length - 1].x;
  const xMin = Math.min(start, end);
  const xMax = Math.max(start, end) + (start === end ? 1 : 0);

  const fSample = state.tableFx.trim()
    ? sampleCurve(
        (x) => evaluateNumeric(state.tableFx, { ...state.variables, X: x }, state.angleUnit),
        xMin,
        xMax,
        150
      )
    : { segments: [], rawYs: [] };

  const gSample = state.tableGx.trim()
    ? sampleCurve(
        (x) => evaluateNumeric(state.tableGx, { ...state.variables, X: x }, state.angleUnit),
        xMin,
        xMax,
        150
      )
    : { segments: [], rawYs: [] };

  const rowYs = state.tableRows.flatMap((r) => [r.fx, r.gx].filter((v): v is number => typeof v === 'number' && Number.isFinite(v)));
  const [yLo, yHi] = robustYBounds([...fSample.rawYs, ...gSample.rawYs, ...rowYs], [0]);

  const series: CurveSeries[] = [];
  if (fSample.segments.length > 0) {
    series.push({ id: 'fx', label: 'f(x)', segments: fSample.segments, color: '#e85d2a', strokeWidth: 2.2 });
  }
  if (gSample.segments.length > 0) {
    series.push({ id: 'gx', label: 'g(x)', segments: gSample.segments, color: '#3b82f6', dashed: true, strokeWidth: 1.9 });
  }

  const markers: PlotMarker[] = [];
  for (const r of state.tableRows) {
    if (r.fx !== null && Number.isFinite(r.fx)) {
      markers.push({ x: r.x, y: r.fx, label: '', color: '#e85d2a', kind: 'ring' });
    }
  }
  if (state.tableMaxRow && state.tableMaxRow.fx !== null) {
    markers.push({
      x: state.tableMaxRow.x,
      y: state.tableMaxRow.fx,
      label: `MAX ${formatNumber(state.tableMaxRow.fx, 3)}`,
      color: '#ef4444',
      kind: 'dot',
    });
  }
  if (state.tableMinRow && state.tableMinRow.fx !== null) {
    markers.push({
      x: state.tableMinRow.x,
      y: state.tableMinRow.fx,
      label: `MIN ${formatNumber(state.tableMinRow.fx, 3)}`,
      color: '#22c55e',
      kind: 'dot',
    });
  }
  for (const sc of state.tableSignChanges) {
    markers.push({
      x: 0.5 * (sc.x1 + sc.x2),
      y: 0,
      label: isVi ? 'Đổi dấu' : 'Root',
      color: '#f59e0b',
      kind: 'cross',
    });
  }

  const sel = state.tableRows[state.tableSelectedIdx];
  return {
    kind: 'curve',
    title: isVi ? 'Đồ thị bảng giá trị TABLE (MAX / MIN / Nghiệm)' : 'TABLE Function Plot (MAX / MIN / Roots)',
    subtitle: `[${formatNumber(xMin, 3)} → ${formatNumber(xMax, 3)}] · ${state.tableRows.length} ${isVi ? 'điểm' : 'rows'}`,
    xRange: [xMin, xMax],
    yRange: [yLo, yHi],
    xLabel: 'x',
    yLabel: state.tableGx.trim() ? 'f(x), g(x)' : 'f(x)',
    series,
    markers,
    verticalLines:
      sel && Number.isFinite(sel.x)
        ? [{ x: sel.x, label: `x=${formatNumber(sel.x, 2)}`, color: '#9ca3af', dashed: true }]
        : [],
    metrics: [
      ...(state.tableMaxRow && state.tableMaxRow.fx !== null
        ? [{ label: 'MAX f(x)', value: `${formatNumber(state.tableMaxRow.fx, 4)} @ ${formatNumber(state.tableMaxRow.x, 3)}`, tone: 'accent' as const }]
        : []),
      ...(state.tableMinRow && state.tableMinRow.fx !== null
        ? [{ label: 'MIN f(x)', value: `${formatNumber(state.tableMinRow.fx, 4)} @ ${formatNumber(state.tableMinRow.x, 3)}`, tone: 'success' as const }]
        : []),
      { label: isVi ? 'Lần đổi dấu' : 'Sign changes', value: String(state.tableSignChanges.length), tone: state.tableSignChanges.length > 0 ? 'warn' : 'default' },
    ],
  };
}

function buildEqnScene(state: CalculatorState, locale: Locale): VisualScene {
  const isVi = locale === 'vi';
  if (state.eqnStage !== 'RESULT' && state.eqnResults.length === 0) {
    return {
      kind: 'empty',
      title: isVi ? 'Chế độ EQN — Nhập hệ số để vẽ đồ thị' : 'EQN Mode — Enter Coefficients to Plot',
      hint: isVi
        ? 'Hoàn tất nhập hệ số và bấm = để trực quan hóa đường thẳng giao nhau (Hệ PT) hoặc đồ thị đa thức & cực trị.'
        : 'Finish entering coefficients and press = to visualize intersecting lines or polynomial curves & extrema.',
    };
  }

  const nums = state.eqnCoeffs.map((c) => Number(c) || 0);

  if (state.eqnSubMode.startsWith('POLY_')) {
    const deg = Number(state.eqnSubMode.split('_')[1]);
    const coeffs = nums.slice(0, deg + 1);
    const sol = solvePolynomial(coeffs);
    const realRoots = sol.roots.filter((r) => Math.abs(r.im) < 1e-6).map((r) => r.re);

    // Derivative roots for critical points (extrema)
    const derivCoeffs = coeffs.slice(0, -1).map((c, idx) => c * (deg - idx));
    const critPts =
      derivCoeffs.length >= 2
        ? solvePolynomial(derivCoeffs)
            .roots.filter((r) => Math.abs(r.im) < 1e-6)
            .map((r) => r.re)
        : [];

    const anchors = [...realRoots, ...critPts];
    const minA = anchors.length > 0 ? Math.min(...anchors) : -3;
    const maxA = anchors.length > 0 ? Math.max(...anchors) : 3;
    const span = Math.max(3, (maxA - minA) * 1.4);
    const mid = 0.5 * (minA + maxA);
    const xMin = mid - span * 0.7;
    const xMax = mid + span * 0.7;

    const fn = (x: number) => evalPolyReal(coeffs, x);
    const { segments, rawYs } = sampleCurve(fn, xMin, xMax, 160);
    const critYs = critPts.map((x) => fn(x));
    const [yLo, yHi] = robustYBounds(rawYs, [0, ...critYs]);

    const markers: PlotMarker[] = [
      ...realRoots.map((r, i) => ({
        x: r,
        y: 0,
        label: `x${i + 1}=${formatNumber(r, 3)}`,
        color: '#22c55e',
        kind: 'dot' as const,
      })),
      ...critPts.map((cx) => ({
        x: cx,
        y: fn(cx),
        label: `(${formatNumber(cx, 2)}, ${formatNumber(fn(cx), 2)})`,
        color: '#f59e0b',
        kind: 'ring' as const,
      })),
    ];

    return {
      kind: 'curve',
      title: isVi ? `Đồ thị đa thức bậc ${deg} — Nghiệm & Cực trị` : `Degree-${deg} Polynomial — Roots & Extrema`,
      xRange: [xMin, xMax],
      yRange: [yLo, yHi],
      xLabel: 'x',
      yLabel: 'P(x)',
      series: [{ id: 'poly', label: 'P(x)', segments, color: '#e85d2a', strokeWidth: 2.3 }],
      markers,
      metrics: [
        { label: isVi ? 'Nghiệm thực' : 'Real roots', value: String(realRoots.length), tone: 'success' },
        { label: isVi ? 'Nghiệm phức' : 'Complex roots', value: String(sol.roots.length - realRoots.length) },
        { label: isVi ? 'Điểm dừng' : 'Critical pts', value: String(critPts.length), tone: 'warn' },
      ],
    };
  }

  // Linear system SIMUL_2 / SIMUL_3 / SIMUL_4
  const n = Number(state.eqnSubMode.split('_')[1]);
  const mat: number[][] = [];
  const rhs: number[] = [];
  for (let r = 0; r < n; r++) {
    const row: number[] = [];
    for (let c = 0; c < n; c++) row.push(nums[r * (n + 1) + c] ?? 0);
    mat.push(row);
    rhs.push(nums[r * (n + 1) + n] ?? 0);
  }
  const sys = solveLinearSystem(mat, rhs);

  if (n === 2) {
    const cx = sys.values?.[0] ?? 0;
    const cy = sys.values?.[1] ?? 0;
    const radius = Math.max(4, Math.max(Math.abs(cx), Math.abs(cy)) * 1.4 + 2);
    const xMin = cx - radius;
    const xMax = cx + radius;
    const yMin = cy - radius;
    const yMax = cy + radius;

    const makeLine = (a: number, b: number, c: number): CurvePoint[][] => {
      if (Math.abs(b) > 1e-9) {
        return [
          [
            { x: xMin, y: (c - a * xMin) / b },
            { x: xMax, y: (c - a * xMax) / b },
          ],
        ];
      }
      if (Math.abs(a) > 1e-9) {
        const xv = c / a;
        return [
          [
            { x: xv, y: yMin },
            { x: xv, y: yMax },
          ],
        ];
      }
      return [];
    };

    return {
      kind: 'curve',
      title: isVi ? 'Giao điểm 2 đường thẳng (Hệ 2 ẩn)' : '2-Line Intersection (2×2 Linear System)',
      xRange: [xMin, xMax],
      yRange: [yMin, yMax],
      xLabel: 'x',
      yLabel: 'y',
      series: [
        { id: 'l1', label: 'L₁', segments: makeLine(mat[0][0], mat[0][1], rhs[0]), color: '#e85d2a', strokeWidth: 2.2 },
        { id: 'l2', label: 'L₂', segments: makeLine(mat[1][0], mat[1][1], rhs[1]), color: '#3b82f6', strokeWidth: 2.2 },
      ],
      markers:
        sys.status === 'unique' && sys.values
          ? [{ x: sys.values[0], y: sys.values[1], label: `(${formatNumber(sys.values[0], 3)}, ${formatNumber(sys.values[1], 3)})`, color: '#22c55e', kind: 'dot' }]
          : [],
      metrics: [
        {
          label: isVi ? 'Trạng thái' : 'Status',
          value: sys.status === 'unique' ? (isVi ? 'Nghiệm duy nhất' : 'Unique') : sys.status === 'infinite' ? (isVi ? 'Trùng nhau' : 'Coincident') : isVi ? 'Song song' : 'Parallel',
          tone: sys.status === 'unique' ? 'success' : 'warn',
        },
        ...(sys.values
          ? [
              { label: 'x', value: formatNumber(sys.values[0], 4), tone: 'accent' as const },
              { label: 'y', value: formatNumber(sys.values[1], 4), tone: 'accent' as const },
            ]
          : []),
      ],
    };
  }

  // 3 or 4 unknowns -> solution bar comparison
  const varNames = ['x', 'y', 'z', 't'];
  const vals = sys.values ?? [];
  const maxAbs = Math.max(1, ...vals.map((v) => Math.abs(v)));
  return {
    kind: 'bars',
    title: isVi ? `Biểu đồ nghiệm Hệ ${n} ẩn tuyến tính` : `${n}-Unknown Linear System Solution`,
    bars: vals.map((v, i) => ({
      x0: i + 0.18,
      x1: i + 0.82,
      label: `${varNames[i]}=${formatNumber(v, 3)}`,
      height: Math.abs(v),
      highlighted: true,
      color: v >= 0 ? '#e85d2a' : '#3b82f6',
    })),
    xRange: [0, Math.max(1, vals.length)],
    yMax: maxAbs * 1.25,
    xLabel: isVi ? 'Ẩn số' : 'Unknowns',
    yLabel: '|val|',
    metrics: vals.map((v, i) => ({ label: varNames[i], value: formatNumber(v, 4), tone: 'accent' })),
  };
}

function buildIneqScene(state: CalculatorState, locale: Locale): VisualScene {
  const isVi = locale === 'vi';
  if (state.ineqStage !== 'RESULT' && !state.ineqResultText) {
    return {
      kind: 'empty',
      title: isVi ? 'Chế độ INEQ — Chưa giải bất phương trình' : 'INEQ Mode — Solve Inequality First',
      hint: isVi
        ? 'Nhập hệ số và bấm = để xem đồ thị đa thức kèm trục số xét dấu miền nghiệm.'
        : 'Enter coefficients and press = to see the polynomial curve & synchronized sign chart.',
    };
  }

  const deg = state.ineqDegree;
  const coeffs = state.ineqCoeffs.slice(0, deg + 1).map((c) => Number(c) || 0);
  const sol = solvePolynomial(coeffs);
  const realRoots = Array.from(
    new Set(
      sol.roots
        .filter((r) => Math.abs(r.im) < 1e-6)
        .map((r) => Number(r.re.toFixed(6)))
    )
  ).sort((a, b) => a - b);

  const inclusive = state.ineqOp === '>=' || state.ineqOp === '<=';
  const wantPos = state.ineqOp === '>' || state.ineqOp === '>=';

  const boundaries: Array<number | null> = [null, ...realRoots, null];
  const intervals: SignChartInterval[] = [];
  for (let i = 0; i < boundaries.length - 1; i++) {
    const lo = boundaries[i];
    const hi = boundaries[i + 1];
    const probe =
      lo === null && hi === null
        ? 0
        : lo === null
        ? (hi as number) - 1
        : hi === null
        ? lo + 1
        : 0.5 * (lo + hi);
    const val = evalPolyReal(coeffs, probe);
    const sign: '+' | '-' = val >= 0 ? '+' : '-';
    const satisfied = wantPos ? val > 0 : val < 0;
    intervals.push({ from: lo, to: hi, sign, satisfied });
  }

  const minR = realRoots.length > 0 ? realRoots[0] : -3;
  const maxR = realRoots.length > 0 ? realRoots[realRoots.length - 1] : 3;
  const span = Math.max(4, (maxR - minR) * 1.5);
  const mid = 0.5 * (minR + maxR);
  const xMin = mid - span * 0.7;
  const xMax = mid + span * 0.7;

  const fn = (x: number) => evalPolyReal(coeffs, x);
  const { segments, rawYs } = sampleCurve(fn, xMin, xMax, 150);
  const areas = buildAreaPolygons(fn, xMin, xMax, 100);
  const [yLo, yHi] = robustYBounds(rawYs, [0]);

  return {
    kind: 'curve',
    title: isVi ? `Miền nghiệm BPT P(x) ${state.ineqOp} 0 & Trục xét dấu` : `Inequality P(x) ${state.ineqOp} 0 & Sign Chart`,
    xRange: [xMin, xMax],
    yRange: [yLo, yHi],
    xLabel: 'x',
    yLabel: 'P(x)',
    series: [{ id: 'ineq', label: 'P(x)', segments, color: '#e85d2a', strokeWidth: 2.2 }],
    shadedAreas: [
      {
        polygons: wantPos ? areas.pos : areas.neg,
        color: '#22c55e',
        opacity: 0.25,
      },
    ],
    markers: realRoots.map((r) => ({
      x: r,
      y: 0,
      label: formatNumber(r, 3),
      color: '#22c55e',
      kind: inclusive ? 'dot' : 'ring',
    })),
    signChart: { roots: realRoots, inclusive, intervals },
    metrics: [
      { label: isVi ? 'Dấu BPT' : 'Operator', value: `P(x) ${state.ineqOp} 0` },
      { label: isVi ? 'Số nghiệm biên' : 'Boundary roots', value: String(realRoots.length), tone: 'success' },
    ],
  };
}

function buildDistScene(state: CalculatorState, locale: Locale): VisualScene {
  const isVi = locale === 'vi';
  const p = Object.fromEntries(
    Object.entries(state.distParams).map(([k, v]) => [k, Number(v)])
  );

  // Continuous Normal / Student-t
  if (
    state.distType === 'NORMAL_PD' ||
    state.distType === 'NORMAL_CD' ||
    state.distType === 'INV_NORMAL' ||
    state.distType === 'STUDENT_T_CD' ||
    state.distType === 'STUDENT_T_INV'
  ) {
    const isT = state.distType === 'STUDENT_T_CD' || state.distType === 'STUDENT_T_INV';
    const mu = isT ? 0 : Number.isFinite(p.mu) ? p.mu : 0;
    const sigma = isT ? 1 : Number.isFinite(p.sigma) && p.sigma > 0 ? p.sigma : 1;
    const df = Number.isFinite(p.df) && p.df > 0 ? p.df : 10;

    const xMin = mu - 4 * sigma;
    const xMax = mu + 4 * sigma;
    const pdfFn = (x: number) => (isT ? jStat.studentt.pdf(x, df) : jStat.normal.pdf(x, mu, sigma));

    const { segments, rawYs } = sampleCurve(pdfFn, xMin, xMax, 160);
    const yMax = Math.max(0.1, ...rawYs) * 1.18;

    let shadeLo = xMin;
    let shadeHi = xMin;
    let hasShade = false;
    const markers: PlotMarker[] = [];
    const verticalLines: Array<{ x: number; label?: string; color: string; dashed?: boolean }> = [
      { x: mu, label: isT ? '0' : `μ=${formatNumber(mu, 3)}`, color: '#9ca3af', dashed: true },
    ];

    if (state.distType === 'NORMAL_PD') {
      const xv = Number.isFinite(p.x) ? p.x : mu;
      const yv = pdfFn(xv);
      markers.push({ x: xv, y: yv, label: `f(${formatNumber(xv, 2)})=${formatNumber(yv, 4)}`, color: '#e85d2a', kind: 'dot' });
      verticalLines.push({ x: xv, label: `x=${formatNumber(xv, 2)}`, color: '#e85d2a', dashed: false });
    } else if (state.distType === 'NORMAL_CD' || state.distType === 'STUDENT_T_CD') {
      const lo = Number.isFinite(p.lower) ? Math.max(xMin, p.lower) : xMin;
      const hi = Number.isFinite(p.upper) ? Math.min(xMax, p.upper) : xMax;
      if (hi > lo) {
        shadeLo = lo;
        shadeHi = hi;
        hasShade = true;
      }
    } else if (state.distType === 'INV_NORMAL' || state.distType === 'STUDENT_T_INV') {
      const crit = state.distResult;
      if (crit !== null && Number.isFinite(crit)) {
        shadeLo = xMin;
        shadeHi = Math.min(xMax, Math.max(xMin, crit));
        hasShade = true;
        verticalLines.push({ x: crit, label: `x*=${formatNumber(crit, 3)}`, color: '#22c55e', dashed: false });
      }
    }

    const areaPolys = hasShade ? buildAreaPolygons(pdfFn, shadeLo, shadeHi, 90).pos : [];

    return {
      kind: 'curve',
      title: isT
        ? isVi
          ? `Phân phối Student-t (df = ${formatNumber(df, 2)})`
          : `Student-t Distribution (df = ${formatNumber(df, 2)})`
        : isVi
        ? `Đường cong chuẩn Gauss N(${formatNumber(mu, 3)}, ${formatNumber(sigma, 3)}²)`
        : `Normal Bell Curve N(${formatNumber(mu, 3)}, ${formatNumber(sigma, 3)}²)`,
      xRange: [xMin, xMax],
      yRange: [0, yMax],
      xLabel: isT ? 't' : 'X',
      yLabel: 'f(x)',
      series: [{ id: 'pdf', label: 'PDF', segments, color: '#e85d2a', strokeWidth: 2.3 }],
      shadedAreas: areaPolys.length > 0 ? [{ polygons: areaPolys, color: '#e85d2a', opacity: 0.32 }] : [],
      markers,
      verticalLines,
      metrics: [
        { label: isVi ? 'Loại' : 'Type', value: state.distType.replace(/_/g, ' ') },
        ...(state.distResult !== null
          ? [{ label: isVi ? 'Kết quả' : 'Result', value: formatNumber(state.distResult, 6), tone: 'accent' as const }]
          : []),
      ],
    };
  }

  // Discrete Binomial or Poisson PMF bars
  const isBinom = state.distType === 'BINOMIAL_PD' || state.distType === 'BINOMIAL_CD';
  const isCd = state.distType === 'BINOMIAL_CD' || state.distType === 'POISSON_CD';
  const kTarget = Number.isFinite(p.k) ? Math.round(p.k) : 0;
  const n = Math.min(40, Math.max(1, Number.isFinite(p.n) ? Math.round(p.n) : 10));
  const prob = Number.isFinite(p.p) && p.p >= 0 && p.p <= 1 ? p.p : 0.5;
  const lam = Number.isFinite(p.lambda) && p.lambda > 0 ? p.lambda : 3;

  const maxK = isBinom ? n : Math.min(30, Math.max(10, Math.ceil(lam + 4 * Math.sqrt(lam))));
  const bars: BarItem[] = [];
  let yMax = 0.05;
  for (let k = 0; k <= maxK; k++) {
    const h = isBinom ? jStat.binomial.pdf(k, n, prob) : jStat.poisson.pdf(k, lam);
    if (!Number.isFinite(h)) continue;
    if (h > yMax) yMax = h;
    bars.push({
      x0: k - 0.36,
      x1: k + 0.36,
      label: String(k),
      height: h,
      highlighted: isCd ? k <= kTarget : k === kTarget,
    });
  }

  return {
    kind: 'bars',
    title: isBinom
      ? isVi
        ? `Phân phối Nhị thức B(${n}, ${formatNumber(prob, 3)}) — ${isCd ? `P(X ≤ ${kTarget})` : `P(X = ${kTarget})`}`
        : `Binomial PMF B(${n}, ${formatNumber(prob, 3)}) — ${isCd ? `P(X ≤ ${kTarget})` : `P(X = ${kTarget})`}`
      : isVi
      ? `Phân phối Poisson P(λ = ${formatNumber(lam, 3)}) — ${isCd ? `P(X ≤ ${kTarget})` : `P(X = ${kTarget})`}`
      : `Poisson PMF P(λ = ${formatNumber(lam, 3)}) — ${isCd ? `P(X ≤ ${kTarget})` : `P(X = ${kTarget})`}`,
    bars,
    xRange: [-0.6, maxK + 0.6],
    yMax: yMax * 1.18,
    xLabel: 'k',
    yLabel: 'P(X=k)',
    metrics: [
      { label: isCd ? `P(X ≤ ${kTarget})` : `P(X = ${kTarget})`, value: state.distResult !== null ? formatNumber(state.distResult, 6) : '—', tone: 'accent' },
      { label: isVi ? 'Kỳ vọng E(X)' : 'Mean E(X)', value: formatNumber(isBinom ? n * prob : lam, 4), tone: 'success' },
    ],
  };
}

function buildStatScene(state: CalculatorState, locale: Locale): VisualScene {
  const isVi = locale === 'vi';
  const rows = state.statRows.filter((r) => Number.isFinite(r.x));
  if (rows.length === 0) {
    return {
      kind: 'empty',
      title: isVi ? 'Chế độ STAT — Chưa có dữ liệu bảng' : 'STAT Mode — No Data Entered',
      hint: isVi
        ? 'Nhập bảng số liệu (1 biến, ghép nhóm [a;b) hoặc hồi quy 2 biến) rồi bấm OPTN → 2.'
        : 'Enter 1-Var, grouped [a;b), or 2-Var regression data and press OPTN → 2.',
    };
  }

  const res = state.statResult;

  if (state.statSubMode === '1_VAR_GROUPED') {
    const bars: BarItem[] = rows.map((r) => {
      const lo = r.x;
      const hi = r.upperBound !== undefined && r.upperBound > lo ? r.upperBound : lo + 1;
      return {
        x0: lo,
        x1: hi,
        label: `[${formatNumber(lo, 2)};${formatNumber(hi, 2)})`,
        height: Math.max(0, r.freq ?? 1),
        highlighted: true,
      };
    });
    const xMin = Math.min(...bars.map((b) => b.x0));
    const xMax = Math.max(...bars.map((b) => b.x1));
    const yMax = Math.max(1, ...bars.map((b) => b.height)) * 1.2;

    return {
      kind: 'bars',
      title: isVi ? 'Biểu đồ Histogram ghép nhóm [a; b) & Tứ phân vị' : 'Grouped Histogram [a; b) & Quartiles',
      bars,
      xRange: [xMin, xMax],
      yMax,
      xLabel: 'x',
      yLabel: isVi ? 'Tần số' : 'Freq',
      boxPlot: res
        ? { min: res.minX, q1: res.q1, median: res.median, q3: res.q3, max: res.maxX, mean: res.meanX, std: res.popStdX }
        : undefined,
      metrics: res
        ? [
            { label: 'x̄', value: formatNumber(res.meanX, 4), tone: 'accent' },
            { label: 'Q₁ / Me / Q₃', value: `${formatNumber(res.q1, 3)} / ${formatNumber(res.median, 3)} / ${formatNumber(res.q3, 3)}`, tone: 'success' },
            { label: 's_x', value: formatNumber(res.sampleStdX, 4) },
          ]
        : [],
    };
  }

  if (state.statSubMode === '1_VAR') {
    const xs = rows.map((r) => r.x);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const halfW = rows.length > 1 ? Math.max(0.15, (maxX - minX) / (rows.length * 3)) : 0.4;
    const bars: BarItem[] = rows.map((r) => ({
      x0: r.x - halfW,
      x1: r.x + halfW,
      label: formatNumber(r.x, 2),
      height: Math.max(0, r.freq ?? 1),
      highlighted: true,
    }));
    const yMax = Math.max(1, ...bars.map((b) => b.height)) * 1.2;

    return {
      kind: 'bars',
      title: isVi ? 'Phân bố dữ liệu 1 biến & Box Plot' : '1-Variable Distribution & Box Plot',
      bars,
      xRange: [minX - halfW * 2, maxX + halfW * 2],
      yMax,
      xLabel: 'X',
      yLabel: 'Freq',
      boxPlot: res
        ? { min: res.minX, q1: res.q1, median: res.median, q3: res.q3, max: res.maxX, mean: res.meanX, std: res.popStdX }
        : undefined,
      metrics: res
        ? [
            { label: 'n', value: String(res.n) },
            { label: 'x̄', value: formatNumber(res.meanX, 4), tone: 'accent' },
            { label: 'σ_x / s_x', value: `${formatNumber(res.popStdX, 4)} / ${formatNumber(res.sampleStdX, 4)}`, tone: 'success' },
          ]
        : [],
    };
  }

  // 2-Variable Scatter + Regression Curve
  const pairs = rows.filter((r) => r.y !== undefined && Number.isFinite(r.y)) as Array<{ x: number; y: number }>;
  if (pairs.length === 0) {
    return {
      kind: 'empty',
      title: isVi ? 'Hồi quy 2 biến — Nhập cặp (X, Y)' : '2-Var Regression — Enter (X, Y) Pairs',
      hint: isVi ? 'Nhập ít nhất 2 cặp (x, y) và bấm OPTN → 2 để vẽ Scatter Plot & đường hồi quy.' : 'Enter at least 2 (x, y) pairs and press OPTN → 2.',
    };
  }

  const xs = pairs.map((p) => p.x);
  const ys = pairs.map((p) => p.y);
  const xMinRaw = Math.min(...xs);
  const xMaxRaw = Math.max(...xs);
  const xPad = Math.max(0.5, (xMaxRaw - xMinRaw) * 0.15);
  const xMin = xMinRaw - xPad;
  const xMax = xMaxRaw + xPad;

  const reg = res?.regression;
  const regFn = (x: number): number | null => {
    if (!reg) return null;
    if (state.statSubMode === '2_VAR_LIN') return reg.a + reg.b * x;
    if (state.statSubMode === '2_VAR_QUAD') return reg.a + reg.b * x + (reg.c ?? 0) * x * x;
    if (state.statSubMode === '2_VAR_LOG') return x > 0 ? reg.a + reg.b * Math.log(x) : null;
    if (state.statSubMode === '2_VAR_EXP') return reg.a * Math.exp(reg.b * x);
    return null;
  };

  const sampled = reg ? sampleCurve(regFn, xMin, xMax, 120) : { segments: [], rawYs: [] };
  const [yLo, yHi] = robustYBounds([...ys, ...sampled.rawYs]);

  const residuals: ResidualSegment[] = reg
    ? pairs
        .map((p) => {
          const yHat = regFn(p.x);
          return yHat !== null && Number.isFinite(yHat) ? { x: p.x, y1: p.y, y2: yHat } : null;
        })
        .filter((v): v is ResidualSegment => v !== null)
    : [];

  return {
    kind: 'curve',
    title: isVi ? 'Scatter Plot & Đường hồi quy OLS' : 'Scatter Plot & Fitted Regression Curve',
    subtitle: reg?.formula,
    xRange: [xMin, xMax],
    yRange: [yLo, yHi],
    xLabel: 'X',
    yLabel: 'Y',
    series: sampled.segments.length > 0 ? [{ id: 'reg', label: reg?.formula ?? 'Fit', segments: sampled.segments, color: '#e85d2a', strokeWidth: 2.2 }] : [],
    markers: pairs.map((p) => ({ x: p.x, y: p.y, label: `(${formatNumber(p.x, 2)}, ${formatNumber(p.y, 2)})`, color: '#3b82f6', kind: 'dot' })),
    residuals,
    metrics: reg
      ? [
          { label: 'a / b', value: `${formatNumber(reg.a, 4)} / ${formatNumber(reg.b, 4)}`, tone: 'accent' },
          ...(reg.r !== undefined ? [{ label: 'r / R²', value: `${formatNumber(reg.r, 4)} / ${formatNumber(reg.r * reg.r, 4)}`, tone: 'success' as const }] : []),
        ]
      : [],
  };
}

function buildCmplxScene(state: CalculatorState, locale: Locale): VisualScene {
  const isVi = locale === 'vi';
  const parsed = state.result && !state.result.error ? parseComplexFromDecimal(state.result.decimal) : null;
  if (!parsed) {
    return {
      kind: 'empty',
      title: isVi ? 'Mặt phẳng phức Argand (Re – Im)' : 'Complex Argand Plane (Re – Im)',
      hint: isVi
        ? 'Nhập biểu thức số phức (ví dụ 3+4i hoặc 2∠30) rồi bấm = để vẽ véc-tơ pha & mô-đun.'
        : 'Evaluate any complex expression (e.g. 3+4i) to plot its Argand vector, modulus, and phase.',
    };
  }
  const r = Math.hypot(parsed.re, parsed.im);
  const angDeg = (Math.atan2(parsed.im, parsed.re) * 180) / Math.PI;
  return {
    kind: 'argand',
    title: isVi ? 'Mặt phẳng phức Argand (z = a + bi ↔ r∠θ)' : 'Argand Complex Plane (z = a + bi ↔ r∠θ)',
    vectors: [
      { re: parsed.re, im: parsed.im, label: `z = ${state.result?.decimal ?? ''}`, color: '#e85d2a' },
      ...(Math.abs(parsed.im) > 1e-9
        ? [{ re: parsed.re, im: -parsed.im, label: 'z*', color: '#64748b' }]
        : []),
    ],
    maxRadius: Math.max(1, r * 1.25),
    angleDeg: angDeg,
    metrics: [
      { label: '|z| = r', value: formatNumber(r, 5), tone: 'accent' },
      { label: 'Arg(z)', value: `${formatNumber(angDeg, 2)}° (${formatNumber((angDeg * Math.PI) / 180, 3)} rad)`, tone: 'success' },
    ],
  };
}

function buildVectorScene(state: CalculatorState, locale: Locale): VisualScene {
  const isVi = locale === 'vi';
  const colors: Record<string, string> = {
    VctA: '#e85d2a',
    VctB: '#3b82f6',
    VctC: '#22c55e',
    VctD: '#a855f7',
    VctAns: '#f59e0b',
  };

  const activeDim = state.vectors[state.activeVector]?.dim ?? 3;
  const items: VectorSceneItem[] = [];
  (['VctA', 'VctB', 'VctC', 'VctD'] as const).forEach((name) => {
    const v = state.vectors[name];
    if (v && v.dim === activeDim && v.values.some((x) => Math.abs(x) > 1e-12)) {
      items.push({ name, values: v.values, color: colors[name], highlight: name === state.activeVector });
    }
  });
  if (state.vctAns && state.vctAns.dim === activeDim && state.vctAns.values.some((x) => Math.abs(x) > 1e-12)) {
    items.push({ name: 'VctAns', values: state.vctAns.values, color: colors.VctAns, highlight: true });
  }

  if (items.length === 0) {
    return {
      kind: 'empty',
      title: isVi ? `Không gian Véc-tơ ${activeDim}D` : `${activeDim}D Vector Space`,
      hint: isVi
        ? 'Nhập tọa độ VctA / VctB rồi bấm AC để trực quan hóa véc-tơ, góc và tích có hướng.'
        : 'Enter coordinates for VctA / VctB to visualize 2D/3D vectors and angles.',
    };
  }

  const maxAbs = Math.max(1, ...items.flatMap((v) => v.values.map((x) => Math.abs(x))));
  const metrics: SceneMetric[] = items.slice(0, 3).map((v) => ({
    label: `|${v.name}|`,
    value: formatNumber(Math.hypot(...v.values), 4),
    tone: v.name === 'VctAns' ? 'warn' : 'default',
  }));

  if (items.length >= 2) {
    try {
      const ang = vectorAngle(
        { dim: activeDim, values: items[0].values },
        { dim: activeDim, values: items[1].values },
        'DEG'
      );
      if (Number.isFinite(ang)) {
        metrics.push({ label: `∠(A,B)`, value: `${formatNumber(ang, 2)}°`, tone: 'success' });
      }
    } catch {
      // ignore zero vector angle
    }
  }

  return {
    kind: 'vectors',
    title: isVi
      ? activeDim === 3
        ? 'Không gian Oxyz 3D (Xoay trục đo tương tác)'
        : 'Mặt phẳng Véc-tơ 2D (Oxy)'
      : activeDim === 3
      ? '3D Vector Space Oxyz (Interactive Isometric)'
      : '2D Vector Plane (Oxy)',
    dim: activeDim,
    vectors: items,
    maxAbs,
    metrics,
  };
}

function buildMatrixScene(state: CalculatorState, locale: Locale): VisualScene {
  const isVi = locale === 'vi';
  const mat =
    state.matrixStage === 'CALC' && state.matAns.rows > 0 && state.matrixResultLabel
      ? state.matAns
      : state.matrices[state.activeMatrix];
  const label =
    state.matrixStage === 'CALC' && state.matrixResultLabel ? state.matrixResultLabel : state.activeMatrix;

  if (!mat || mat.rows === 0 || mat.cols === 0) {
    return {
      kind: 'empty',
      title: isVi ? 'Chế độ MATRIX' : 'MATRIX Mode',
      hint: isVi ? 'Tạo ma trận để xem biến hình tuyến tính 2×2 hoặc Heatmap & Det/Rank.' : 'Define a matrix to view 2×2 linear transform or Heatmap & Det/Rank.',
    };
  }

  const isSquare = mat.rows === mat.cols;
  let det: number | null = null;
  let trace: number | null = null;
  let rank: number | null = null;
  try {
    if (isSquare) {
      det = matrixDet(mat);
      trace = mat.values.reduce((acc, row, i) => acc + (row[i] ?? 0), 0);
    }
    rank = matrixRank(mat);
  } catch {
    // ignore
  }

  // 2x2 Linear Transformation Visualizer!
  if (mat.rows === 2 && mat.cols === 2) {
    const e1: [number, number] = [mat.values[0][0], mat.values[1][0]];
    const e2: [number, number] = [mat.values[0][1], mat.values[1][1]];
    const sum: [number, number] = [e1[0] + e2[0], e1[1] + e2[1]];
    const maxAbs = Math.max(1.5, ...[e1[0], e1[1], e2[0], e2[1], sum[0], sum[1]].map((v) => Math.abs(v)));
    const d = det ?? 0;

    return {
      kind: 'transform2d',
      title: isVi ? `Phép biến hình tuyến tính 2×2 (${label})` : `2×2 Linear Transformation (${label})`,
      subtitle: isVi ? 'Hình vuông đơn vị [0,1]² → Hình bình hành cột A' : 'Unit square [0,1]² → Column parallelogram',
      e1,
      e2,
      det: d,
      maxAbs,
      metrics: [
        { label: 'Det(A)', value: formatNumber(d, 4), tone: Math.abs(d) < 1e-9 ? 'warn' : d < 0 ? 'accent' : 'success' },
        { label: isVi ? 'Diện tích' : 'Area |det|', value: formatNumber(Math.abs(d), 4) },
        ...(trace !== null ? [{ label: 'tr(A)', value: formatNumber(trace, 4) }] : []),
        ...(rank !== null ? [{ label: 'Rank', value: String(rank) }] : []),
      ],
    };
  }

  const maxAbs = Math.max(1e-6, ...mat.values.flat().map((v) => Math.abs(v)));
  return {
    kind: 'heatmap',
    title: isVi ? `Bản đồ nhiệt Ma trận ${mat.rows}×${mat.cols} (${label})` : `${mat.rows}×${mat.cols} Matrix Heatmap (${label})`,
    rows: mat.rows,
    cols: mat.cols,
    values: mat.values,
    maxAbs,
    metrics: [
      ...(det !== null ? [{ label: 'Det', value: formatNumber(det, 4), tone: 'accent' as const }] : []),
      ...(trace !== null ? [{ label: 'tr(A)', value: formatNumber(trace, 4) }] : []),
      ...(rank !== null ? [{ label: 'Rank', value: String(rank), tone: 'success' as const }] : []),
    ],
  };
}

function buildBaseNScene(state: CalculatorState, locale: Locale): VisualScene {
  const isVi = locale === 'vi';
  const raw = state.baseNResult.value32 | 0;
  const unsigned = raw >>> 0;
  const bits = Array.from({ length: 32 }, (_, idx) => (unsigned >>> (31 - idx)) & 1);
  return {
    kind: 'bitstrip',
    title: isVi ? 'Thanh ghi nhị phân 32-bit (Bù 2 / Signed)' : '32-Bit Signed Two\'s Complement Register',
    subtitle: `${state.baseN}: ${state.baseNExpr || state.baseNResult.dec}`,
    signedVal: raw,
    bits,
    hex: state.baseNResult.hex,
    oct: state.baseNResult.oct,
    baseN: state.baseN,
    metrics: [
      { label: 'DEC', value: state.baseNResult.dec, tone: raw < 0 ? 'warn' : 'accent' },
      { label: 'HEX', value: `0x${state.baseNResult.hex}` },
      { label: 'OCT', value: state.baseNResult.oct },
    ],
  };
}

function buildSpreadsheetScene(state: CalculatorState, locale: Locale): VisualScene {
  const isVi = locale === 'vi';
  const aVals: Array<{ row: number; val: number }> = [];
  const bVals: Array<{ row: number; val: number }> = [];

  for (let r = 1; r <= 45; r++) {
    const a = state.sheetEvaluated[`A${r}`];
    const b = state.sheetEvaluated[`B${r}`];
    if (typeof a === 'number' && Number.isFinite(a)) aVals.push({ row: r, val: a });
    if (typeof b === 'number' && Number.isFinite(b)) bVals.push({ row: r, val: b });
  }

  // Pair (A, B) plot if both columns populated (e.g. Euler ODE y'(x, y))
  if (aVals.length >= 2 && bVals.length >= 2) {
    const pts: CurvePoint[] = [];
    for (const a of aVals) {
      const matchB = bVals.find((b) => b.row === a.row);
      if (matchB) pts.push({ x: a.val, y: matchB.val });
    }
    if (pts.length >= 2) {
      const xs = pts.map((p) => p.x);
      const ys = pts.map((p) => p.y);
      const xMin = Math.min(...xs);
      const xMax = Math.max(...xs) + (Math.min(...xs) === Math.max(...xs) ? 1 : 0);
      const [yLo, yHi] = robustYBounds(ys);
      return {
        kind: 'curve',
        title: isVi ? 'Biểu đồ chuỗi Bảng tính (Cột A → Cột B)' : 'Spreadsheet Series Plot (Col A → Col B)',
        xRange: [xMin, xMax],
        yRange: [yLo, yHi],
        xLabel: 'A',
        yLabel: 'B',
        series: [{ id: 'ab', label: 'B(A)', segments: [pts], color: '#e85d2a', strokeWidth: 2.2 }],
        markers: pts.map((p) => ({ x: p.x, y: p.y, label: '', color: '#e85d2a', kind: 'dot' })),
        metrics: [
          { label: isVi ? 'Số điểm' : 'Points', value: String(pts.length) },
          { label: isVi ? 'Giá trị cuối' : 'Last B', value: formatNumber(pts[pts.length - 1].y, 5), tone: 'accent' },
        ],
      };
    }
  }

  // Single column sequence A1..An (recurrence relations)
  if (aVals.length >= 2) {
    const pts = aVals.map((a) => ({ x: a.row, y: a.val }));
    const [yLo, yHi] = robustYBounds(pts.map((p) => p.y));
    return {
      kind: 'curve',
      title: isVi ? 'Diễn biến dãy truy hồi (Cột A)' : 'Recurrence Sequence Plot (Column A)',
      xRange: [pts[0].x, pts[pts.length - 1].x],
      yRange: [yLo, yHi],
      xLabel: 'n',
      yLabel: 'A_n',
      series: [{ id: 'a', label: 'A_n', segments: [pts], color: '#e85d2a', strokeWidth: 2.2 }],
      markers: pts.map((p) => ({ x: p.x, y: p.y, label: '', color: '#22c55e', kind: 'dot' })),
      metrics: [
        { label: isVi ? 'Số hạng' : 'Terms', value: String(pts.length) },
        { label: `A${pts[pts.length - 1].x}`, value: formatNumber(pts[pts.length - 1].y, 5), tone: 'accent' },
      ],
    };
  }

  return {
    kind: 'empty',
    title: isVi ? 'Bảng tính SPREADSHEET' : 'SPREADSHEET Plotter',
    hint: isVi
      ? 'Nhập ít nhất 2 dòng số/công thức ở cột A (hoặc cặp A–B cho Euler) để vẽ đồ thị dãy.'
      : 'Enter at least 2 numeric rows in column A (or A–B pairs for Euler ODE) to plot.',
  };
}

function buildRatioOrVerifyScene(state: CalculatorState, locale: Locale): VisualScene {
  const isVi = locale === 'vi';
  if (state.mode === 'RATIO') {
    const a = Number(state.ratioA);
    const b = Number(state.ratioB);
    const cd = Number(state.ratioCOrD);
    if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(cd) || b === 0) {
      return {
        kind: 'empty',
        title: isVi ? 'Tỉ lệ thức RATIO' : 'RATIO Proportion',
        hint: isVi ? 'Nhập A, B và C/D rồi bấm = để so sánh tỉ lệ.' : 'Enter A, B and C/D then press = to compare proportions.',
      };
    }
    const xVal = state.ratioUnknown === 'C' ? (a * cd) / b : (b * cd) / a;
    return {
      kind: 'balance',
      title: isVi ? 'Cân bằng Tỉ lệ thức (A : B = C : D)' : 'Proportion Balance (A : B = C : D)',
      leftLabel: `A / B = ${formatNumber(a, 3)} / ${formatNumber(b, 3)}`,
      leftValue: a / b,
      rightLabel: state.ratioUnknown === 'C' ? `X / D = ${formatNumber(xVal, 3)} / ${formatNumber(cd, 3)}` : `C / X = ${formatNumber(cd, 3)} / ${formatNumber(xVal, 3)}`,
      rightValue: state.ratioUnknown === 'C' ? xVal / cd : cd / xVal,
      badge: `X = ${formatNumber(xVal, 5)}`,
      badgeTone: 'accent',
      metrics: [
        { label: 'X', value: formatNumber(xVal, 5), tone: 'accent' },
        { label: isVi ? 'Tỉ số' : 'Ratio', value: formatNumber(a / b, 5), tone: 'success' },
      ],
    };
  }

  // VERIFY
  if (state.verifyVerdict === null) {
    return {
      kind: 'empty',
      title: isVi ? 'Kiểm chứng VERIFY' : 'VERIFY Mode',
      hint: isVi ? 'Nhập 2 vế và bấm = để kiểm chứng TRUE / FALSE.' : 'Enter both sides and press = to verify TRUE / FALSE.',
    };
  }
  let lVal = 0;
  let rVal = 0;
  try {
    lVal = evaluateNumeric(state.verifyLeft, state.variables, state.angleUnit);
    rVal = evaluateNumeric(state.verifyRight, state.variables, state.angleUnit);
  } catch {
    // ignore
  }
  return {
    kind: 'balance',
    title: isVi ? `So sánh hai vế (${state.verifyOp})` : `Expression Verification (${state.verifyOp})`,
    leftLabel: state.verifyLeft || 'LHS',
    leftValue: lVal,
    rightLabel: state.verifyRight || 'RHS',
    rightValue: rVal,
    badge: state.verifyVerdict ? 'TRUE' : 'FALSE',
    badgeTone: state.verifyVerdict ? 'success' : 'warn',
    metrics: [
      { label: 'LHS', value: formatNumber(lVal, 5) },
      { label: 'RHS', value: formatNumber(rVal, 5) },
      { label: isVi ? 'Kết luận' : 'Verdict', value: state.verifyVerdict ? 'TRUE' : 'FALSE', tone: state.verifyVerdict ? 'success' : 'warn' },
    ],
  };
}

/**
 * Pure entry point: derives the complete live VisualScene directly from CalculatorState.
 * Zero per-problem hardcoding — works automatically for all 13 modes, 26 problems,
 * infinite procedural problems, recorded recipes, and Sandbox mode.
 */
export function buildVisualScene(state: CalculatorState, locale: Locale = 'vi'): VisualScene {
  switch (state.mode) {
    case 'COMP':
      return buildCompScene(state, locale);
    case 'TABLE':
      return buildTableScene(state, locale);
    case 'EQN':
      return buildEqnScene(state, locale);
    case 'INEQ':
      return buildIneqScene(state, locale);
    case 'DIST':
      return buildDistScene(state, locale);
    case 'STAT':
      return buildStatScene(state, locale);
    case 'CMPLX':
      return buildCmplxScene(state, locale);
    case 'VECTOR':
      return buildVectorScene(state, locale);
    case 'MATRIX':
      return buildMatrixScene(state, locale);
    case 'BASE_N':
      return buildBaseNScene(state, locale);
    case 'SPREADSHEET':
      return buildSpreadsheetScene(state, locale);
    case 'RATIO':
    case 'VERIFY':
      return buildRatioOrVerifyScene(state, locale);
  }
}
