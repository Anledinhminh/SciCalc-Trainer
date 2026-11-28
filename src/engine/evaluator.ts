import { create, all } from 'mathjs';
import type { AngleUnit, CalcResult, VariableName } from '../types/calculator';
import {
  numericalDerivative,
  numericalIntegral,
  solveNumerical,
  discreteSummation,
  discreteProduct,
} from './calculus';
import { formatNumber, formatNumberLatex, toExactLatex } from './formatting';

const math = create(all, {
  number: 'number',
  precision: 16,
});

export type VariableScope = Record<VariableName, number>;

export const DEFAULT_VARIABLES: VariableScope = {
  A: 0,
  B: 0,
  C: 0,
  D: 0,
  E: 0,
  F: 0,
  M: 0,
  X: 0,
  Y: 0,
  Ans: 0,
};

function toRadians(val: number, unit: AngleUnit): number {
  if (unit === 'DEG') return (val * Math.PI) / 180;
  if (unit === 'GRAD') return (val * Math.PI) / 200;
  return val;
}

function fromRadians(val: number, unit: AngleUnit): number {
  if (unit === 'DEG') return (val * 180) / Math.PI;
  if (unit === 'GRAD') return (val * 200) / Math.PI;
  return val;
}

function factorialFn(n: number): number {
  if (!Number.isInteger(n) || n < 0 || n > 170) throw new Error('Math ERROR');
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function nPrFn(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new Error('Math ERROR');
  }
  let res = 1;
  for (let i = 0; i < r; i++) res *= n - i;
  return res;
}

function nCrFn(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new Error('Math ERROR');
  }
  const k = Math.min(r, n - r);
  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = (res * (n - k + i)) / i;
  }
  return Math.round(res);
}

function gcdFn(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

function lcmFn(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs(Math.round(a) * Math.round(b)) / gcdFn(a, b);
}

const KNOWN_FUNCS = [
  'logBase', 'nthRoot', 'RanInt', 'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh',
  'sin', 'cos', 'tan', 'sqrt', 'cbrt', 'abs', 'ln', 'log', 'exp',
  'nPr', 'nCr', 'gcd', 'lcm', 'frac', 'int', 'diff', 'sum', 'prod',
  'conj', 'arg', 'ReP', 'ImP', 'Pol', 'Rec', 'Rnd', 'Ran', 'Ans', 'pi',
];

/**
 * Adds implicit multiplication signs cleanly without breaking known identifiers.
 */
export function preprocessExpression(raw: string): string {
  let expr = raw
    .trim()
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/×10\^/g, '*10^');

  // Auto-close missing parentheses if user hit EXE early
  const opens = (expr.match(/\(/g) || []).length;
  const closes = (expr.match(/\)/g) || []).length;
  if (opens > closes) {
    expr += ')'.repeat(opens - closes);
  }

  // Convert postfix factorial: 5! -> fact(5), (2+3)! -> fact((2+3)), Ans! -> fact(Ans)
  for (let pass = 0; pass < 4; pass++) {
    const prev = expr;
    expr = expr.replace(/(\([^()]+\)|\d+(?:\.\d+)?|Ans|[A-FMXY])!/g, 'fact($1)');
    if (expr === prev) break;
  }

  // Convert infix nPr (𝐏 or digit P digit) and nCr (𝐂 or digit C digit)
  for (let pass = 0; pass < 4; pass++) {
    const prev = expr;
    expr = expr.replace(/(\([^()]+\)|\d+(?:\.\d+)?|Ans|[A-FMXY])\s*𝐏\s*(\([^()]+\)|\d+(?:\.\d+)?|Ans|[A-FMXY])/g, 'nPr($1,$2)');
    expr = expr.replace(/(\([^()]+\)|\d+(?:\.\d+)?|Ans|[A-FMXY])\s*𝐂\s*(\([^()]+\)|\d+(?:\.\d+)?|Ans|[A-FMXY])/g, 'nCr($1,$2)');
    expr = expr.replace(/(\d+)\s*P\s*(\d+)/g, 'nPr($1,$2)');
    expr = expr.replace(/(\d+)\s*C\s*(\d+)/g, 'nCr($1,$2)');
    if (expr === prev) break;
  }

  // Insert * between number and variable/paren/function: e.g. 2X -> 2*X, 2(3) -> 2*(3), 2sin(x) -> 2*sin(x)
  expr = expr.replace(/(\d|\))(\s*)(\(|[A-Za-z])/g, (full, left, _sp, right, offset, whole) => {
    // Keep scientific notation like 1e-5 or 2e3 intact
    if (/\d/.test(left) && (right === 'e' || right === 'E')) {
      const nextChar = whole[offset + full.length] || '';
      if (/[+\-0-9]/.test(nextChar)) {
        return full;
      }
    }
    return `${left}*${right}`;
  });

  // Insert * between variable/Ans/pi and '(' or another uppercase single-letter variable: e.g. X(X+1) -> X*(X+1), XY -> X*Y
  // Protect function names first via placeholders
  const placeholders: string[] = [];
  const sortedFuncs = [...KNOWN_FUNCS].sort((a, b) => b.length - a.length);
  const funcPattern = new RegExp(`\\b(${sortedFuncs.join('|')})\\b`, 'g');
  expr = expr.replace(funcPattern, (m) => {
    const idx = placeholders.length;
    placeholders.push(m);
    return `§${idx}§`;
  });

  // Single-letter variable adjacency: e.g., AX -> A*X, X(2) -> X*(2)
  expr = expr.replace(/([A-FMXYe])(?=[A-FMXY(§])/g, '$1*');
  expr = expr.replace(/(§\d+§)(?=[A-FMXY0-9(])/g, (match, token) => {
    const idx = parseInt(token.slice(1, -1), 10);
    const name = placeholders[idx];
    if (name === 'pi' || name === 'Ans') {
      return `${token}*`;
    }
    return match;
  });

  // Restore placeholders
  expr = expr.replace(/§(\d+)§/g, (_, idx) => placeholders[Number(idx)]);

  return expr;
}

/**
 * Extracts and evaluates higher-order calculus operators (int, diff, sum, prod)
 * recursively before final evaluation.
 */
function resolveHigherOrderOps(
  expr: string,
  variables: VariableScope,
  angleUnit: AngleUnit
): string {
  const ops = ['int', 'diff', 'sum', 'prod'] as const;
  let current = expr;

  for (const op of ops) {
    const regex = new RegExp(`\\b${op}\\(`, 'g');
    let match: RegExpExecArray | null;
    while ((match = regex.exec(current)) !== null) {
      const start = match.index;
      const bodyStart = start + op.length + 1;
      let depth = 1;
      let i = bodyStart;
      const args: string[] = [];
      let buf = '';
      while (i < current.length && depth > 0) {
        const ch = current[i];
        if (ch === '(') {
          depth++;
          buf += ch;
        } else if (ch === ')') {
          depth--;
          if (depth === 0) args.push(buf.trim());
          else buf += ch;
        } else if (ch === ',' && depth === 1) {
          args.push(buf.trim());
          buf = '';
        } else {
          buf += ch;
        }
        i++;
      }

      if (depth !== 0) throw new Error('Syntax ERROR');

      let evaluated = 0;
      if (op === 'int') {
        if (args.length !== 3) throw new Error('Syntax ERROR');
        const a = evaluateNumeric(args[1], variables, angleUnit);
        const b = evaluateNumeric(args[2], variables, angleUnit);
        const fn = (xVal: number) =>
          evaluateNumeric(args[0], { ...variables, X: xVal }, angleUnit);
        evaluated = numericalIntegral(fn, a, b);
      } else if (op === 'diff') {
        if (args.length !== 2) throw new Error('Syntax ERROR');
        const x0 = evaluateNumeric(args[1], variables, angleUnit);
        const fn = (xVal: number) =>
          evaluateNumeric(args[0], { ...variables, X: xVal }, angleUnit);
        evaluated = numericalDerivative(fn, x0);
      } else if (op === 'sum') {
        if (args.length !== 3) throw new Error('Syntax ERROR');
        const a = evaluateNumeric(args[1], variables, angleUnit);
        const b = evaluateNumeric(args[2], variables, angleUnit);
        const fn = (xVal: number) =>
          evaluateNumeric(args[0], { ...variables, X: xVal }, angleUnit);
        evaluated = discreteSummation(fn, a, b);
      } else if (op === 'prod') {
        if (args.length !== 3) throw new Error('Syntax ERROR');
        const a = evaluateNumeric(args[1], variables, angleUnit);
        const b = evaluateNumeric(args[2], variables, angleUnit);
        const fn = (xVal: number) =>
          evaluateNumeric(args[0], { ...variables, X: xVal }, angleUnit);
        evaluated = discreteProduct(fn, a, b);
      }

      const replacement = `(${evaluated})`;
      current = current.slice(0, start) + replacement + current.slice(i);
      regex.lastIndex = start + replacement.length;
    }
  }

  return current;
}

function buildScope(variables: VariableScope, angleUnit: AngleUnit): Record<string, unknown> {
  return {
    ...variables,
    x: variables.X,
    y: variables.Y,
    pi: Math.PI,
    e: Math.E,
    sin: (v: number) => Math.sin(toRadians(v, angleUnit)),
    cos: (v: number) => Math.cos(toRadians(v, angleUnit)),
    tan: (v: number) => {
      const r = toRadians(v, angleUnit);
      if (Math.abs(Math.cos(r)) < 1e-14) throw new Error('Math ERROR');
      return Math.tan(r);
    },
    asin: (v: number) => {
      if (v < -1 || v > 1) throw new Error('Math ERROR');
      return fromRadians(Math.asin(v), angleUnit);
    },
    acos: (v: number) => {
      if (v < -1 || v > 1) throw new Error('Math ERROR');
      return fromRadians(Math.acos(v), angleUnit);
    },
    atan: (v: number) => fromRadians(Math.atan(v), angleUnit),
    ln: (v: number) => {
      if (v <= 0) throw new Error('Math ERROR');
      return Math.log(v);
    },
    log: (v: number) => {
      if (v <= 0) throw new Error('Math ERROR');
      return Math.log10(v);
    },
    logBase: (base: number, v: number) => {
      if (base <= 0 || base === 1 || v <= 0) throw new Error('Math ERROR');
      return Math.log(v) / Math.log(base);
    },
    frac: (a: number, b: number) => {
      if (b === 0) throw new Error('Math ERROR');
      return a / b;
    },
    sqrt: (v: number) => {
      if (v < 0) throw new Error('Math ERROR');
      return Math.sqrt(v);
    },
    cbrt: (v: number) => Math.cbrt(v),
    abs: (v: number) => Math.abs(v),
    fact: factorialFn,
    nPr: nPrFn,
    nCr: nCrFn,
    gcd: gcdFn,
    lcm: lcmFn,
    Rnd: (v: number) => Number(v.toPrecision(10)),
    Ran: () => Math.floor(Math.random() * 1000) / 1000,
    RanInt: (a: number, b: number) => {
      const lo = Math.ceil(Math.min(a, b));
      const hi = Math.floor(Math.max(a, b));
      if (lo > hi) throw new Error('Math ERROR');
      return Math.floor(Math.random() * (hi - lo + 1)) + lo;
    },
  };
}

export function evaluateNumeric(
  rawExpr: string,
  variables: VariableScope = DEFAULT_VARIABLES,
  angleUnit: AngleUnit = 'RAD'
): number {
  const pre = preprocessExpression(rawExpr);
  const resolved = resolveHigherOrderOps(pre, variables, angleUnit);
  const scope = buildScope(variables, angleUnit);
  const val = math.evaluate(resolved, scope);
  if (typeof val !== 'number' || Number.isNaN(val)) {
    throw new Error('Math ERROR');
  }
  if (!Number.isFinite(val)) {
    throw new Error('Math ERROR');
  }
  return val;
}

export function evaluateComp(
  rawExpr: string,
  variables: VariableScope = DEFAULT_VARIABLES,
  angleUnit: AngleUnit = 'RAD',
  preferExact = true
): CalcResult {
  try {
    // Handle Pol(x, y) and Rec(r, theta) directly just like real 580 (stores X, Y!)
    const trimmed = rawExpr.trim();
    const polMatch = trimmed.match(/^Pol\(([^,]+),([^)]+)\)?$/);
    if (polMatch) {
      const x = evaluateNumeric(polMatch[1], variables, angleUnit);
      const y = evaluateNumeric(polMatch[2], variables, angleUnit);
      const { r, theta } = convertPol(x, y, angleUnit);
      const unitSym = angleUnit === 'DEG' ? '^\\circ' : angleUnit === 'GRAD' ? '^g' : '\\text{ rad}';
      return {
        raw: r,
        decimal: `r=${formatNumber(r)}, θ=${formatNumber(theta)}`,
        displayLatex: `\\begin{aligned} r &= ${formatNumberLatex(r)} \\\\ \\theta &= ${formatNumberLatex(theta)}${unitSym} \\end{aligned}`,
        extraVars: { X: r, Y: theta },
      };
    }
    const recMatch = trimmed.match(/^Rec\(([^,]+),([^)]+)\)?$/);
    if (recMatch) {
      const r = evaluateNumeric(recMatch[1], variables, angleUnit);
      const th = evaluateNumeric(recMatch[2], variables, angleUnit);
      const { x, y } = convertRec(r, th, angleUnit);
      return {
        raw: x,
        decimal: `x=${formatNumber(x)}, y=${formatNumber(y)}`,
        displayLatex: `\\begin{aligned} x &= ${formatNumberLatex(x)} \\\\ y &= ${formatNumberLatex(y)} \\end{aligned}`,
        extraVars: { X: x, Y: y },
      };
    }

    const val = evaluateNumeric(rawExpr, variables, angleUnit);
    const decimal = formatNumber(val);
    const exactLatex = toExactLatex(val) ?? undefined;
    const displayLatex = preferExact && exactLatex ? exactLatex : formatNumberLatex(val);
    return {
      raw: val,
      decimal,
      exactLatex,
      displayLatex,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Syntax ERROR';
    return {
      raw: NaN,
      decimal: msg,
      displayLatex: `\\text{${msg}}`,
      error: msg,
    };
  }
}

export function solveExpressionForX(
  equationExpr: string,
  x0: number,
  variables: VariableScope = DEFAULT_VARIABLES,
  angleUnit: AngleUnit = 'RAD'
): CalcResult {
  try {
    const parts = equationExpr.split('=');
    const lhs = parts[0]?.trim();
    const rhs = parts.length > 1 ? parts.slice(1).join('=').trim() : '0';
    if (!lhs) throw new Error('Syntax ERROR');

    const fn = (xVal: number) => {
      const scope = { ...variables, X: xVal };
      return (
        evaluateNumeric(lhs, scope, angleUnit) -
        evaluateNumeric(rhs, scope, angleUnit)
      );
    };

    const { root, residual } = solveNumerical(fn, x0);
    const decimal = formatNumber(root);
    const exactLatex = toExactLatex(root) ?? undefined;
    const cleanedRes = Math.abs(residual) < 1e-10 ? 0 : residual;
    const resStr = formatNumber(cleanedRes, 4);

    return {
      raw: root,
      decimal,
      exactLatex,
      displayLatex: `\\begin{aligned} x &= ${formatNumberLatex(root)} \\\\ \\text{L}-\\text{R} &= ${resStr} \\end{aligned}`,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Can't Solve";
    return {
      raw: NaN,
      decimal: msg,
      displayLatex: `\\text{${msg}}`,
      error: msg,
    };
  }
}

export function convertPol(x: number, y: number, angleUnit: AngleUnit): { r: number; theta: number } {
  const r = Math.hypot(x, y);
  const theta = fromRadians(Math.atan2(y, x), angleUnit);
  return { r, theta };
}

export function convertRec(r: number, theta: number, angleUnit: AngleUnit): { x: number; y: number } {
  const rad = toRadians(theta, angleUnit);
  return { x: r * Math.cos(rad), y: r * Math.sin(rad) };
}
