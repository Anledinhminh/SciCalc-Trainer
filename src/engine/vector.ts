import type { AngleUnit, VectorData } from '../types/calculator';
import { cleanZero, formatNumberLatex, toExactLatex } from './formatting';
import { CalcError } from './parser/errors';
import { evaluateNumeric, DEFAULT_VARIABLES, type VariableScope } from './evaluator';

export function vectorAdd(a: VectorData, b: VectorData): VectorData {
  if (a.dim !== b.dim) throw new CalcError('DIMENSION', 'Dimension ERROR');
  return { dim: a.dim, values: a.values.map((v, i) => cleanZero(v + b.values[i])) };
}

export function vectorSub(a: VectorData, b: VectorData): VectorData {
  if (a.dim !== b.dim) throw new CalcError('DIMENSION', 'Dimension ERROR');
  return { dim: a.dim, values: a.values.map((v, i) => cleanZero(v - b.values[i])) };
}

export function vectorScale(a: VectorData, k: number): VectorData {
  return { dim: a.dim, values: a.values.map((v) => cleanZero(v * k)) };
}

export function vectorDot(a: VectorData, b: VectorData): number {
  if (a.dim !== b.dim) throw new CalcError('DIMENSION', 'Dimension ERROR');
  return cleanZero(a.values.reduce((acc, v, i) => acc + v * b.values[i], 0));
}

export function vectorCross(a: VectorData, b: VectorData): VectorData {
  if (a.dim !== 3 || b.dim !== 3) {
    throw new CalcError('DIMENSION', 'Dimension ERROR');
  }
  const [ax, ay, az] = a.values;
  const [bx, by, bz] = b.values;
  return {
    dim: 3,
    values: [
      cleanZero(ay * bz - az * by),
      cleanZero(az * bx - ax * bz),
      cleanZero(ax * by - ay * bx),
    ],
  };
}

export function vectorNorm(a: VectorData): number {
  return Math.sqrt(a.values.reduce((acc, v) => acc + v * v, 0));
}

export function vectorUnit(a: VectorData): VectorData {
  const n = vectorNorm(a);
  if (n < 1e-12) throw new CalcError('MATH', 'Math ERROR');
  return { dim: a.dim, values: a.values.map((v) => cleanZero(v / n)) };
}

/**
 * Projection of vector `a` onto vector `b`: proj_b(a) = ((a · b) / |b|^2) * b.
 */
export function vectorProj(a: VectorData, b: VectorData): VectorData {
  if (a.dim !== b.dim) throw new CalcError('DIMENSION', 'Dimension ERROR');
  const denom = vectorDot(b, b);
  if (denom < 1e-12) throw new CalcError('MATH', 'Math ERROR');
  return vectorScale(b, vectorDot(a, b) / denom);
}

export function vectorAngle(a: VectorData, b: VectorData, unit: AngleUnit = 'DEG'): number {
  if (a.dim !== b.dim) throw new CalcError('DIMENSION', 'Dimension ERROR');
  const na = vectorNorm(a);
  const nb = vectorNorm(b);
  if (na < 1e-12 || nb < 1e-12) throw new CalcError('MATH', 'Math ERROR');
  const cosTheta = Math.max(-1, Math.min(1, vectorDot(a, b) / (na * nb)));
  const rad = Math.acos(cosTheta);
  if (unit === 'DEG') return (rad * 180) / Math.PI;
  if (unit === 'GRAD') return (rad * 200) / Math.PI;
  return rad;
}

export function vectorToLatex(v: VectorData, preferExact = true): string {
  const parts = v.values.map((x) =>
    preferExact ? (toExactLatex(x) ?? formatNumberLatex(x, 6)) : formatNumberLatex(x, 6)
  );
  return `\\left(${parts.join(';\\; ')}\\right)`;
}

export type VectorEvalOutput =
  | { kind: 'scalar'; value: number; latex: string }
  | { kind: 'vector'; vector: VectorData; latex: string };

type VecVal =
  | { kind: 'scalar'; value: number; isAngle?: boolean }
  | { kind: 'vector'; vector: VectorData };

function splitTopLevelArgs(argStr: string): string[] {
  const args: string[] = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < argStr.length; i++) {
    const ch = argStr[i];
    if (ch === '(') {
      depth++;
      cur += ch;
    } else if (ch === ')') {
      depth--;
      cur += ch;
    } else if (ch === ',' && depth === 0) {
      args.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim() !== '') args.push(cur.trim());
  return args;
}

/**
 * Evaluates full mixed scalar & vector expressions:
 * VctA×VctB, VctA·VctB, (VctA+VctB)+(VctC+VctD), (VctA·VctB)*VctC,
 * abs(VctA×VctB)/abs(VctA), Angle(VctA,VctB), UnitV(VctA), Proj(VctA,VctB), Dot(VctA,VctB).
 */
export function evaluateVectorExpr(
  rawExpr: string,
  vcts: Record<string, VectorData>,
  angleUnit: AngleUnit = 'DEG',
  preferExact = true,
  variables: VariableScope = DEFAULT_VARIABLES
): VectorEvalOutput {
  let expr = rawExpr.trim().replace(/−/g, '-').replace(/÷/g, '/');
  if (!expr) throw new CalcError('SYNTAX', 'Syntax ERROR');

  const opens = (expr.match(/\(/g) || []).length;
  const closes = (expr.match(/\)/g) || []).length;
  if (opens > closes) expr += ')'.repeat(opens - closes);

  function stripOuterParens(s: string): string {
    let cur = s.trim();
    while (cur.startsWith('(') && cur.endsWith(')')) {
      let depth = 0;
      let wrapsAll = true;
      for (let i = 0; i < cur.length - 1; i++) {
        if (cur[i] === '(') depth++;
        else if (cur[i] === ')') depth--;
        if (depth === 0) {
          wrapsAll = false;
          break;
        }
      }
      if (!wrapsAll) break;
      cur = cur.slice(1, -1).trim();
    }
    return cur;
  }

  function evalMixed(sub: string): VecVal {
    const s = stripOuterParens(sub);
    if (!s) throw new CalcError('SYNTAX', 'Syntax ERROR');

    // 1. Top-level + / -
    let depth = 0;
    for (let i = s.length - 1; i > 0; i--) {
      if (s[i] === ')') depth++;
      else if (s[i] === '(') depth--;
      else if (depth === 0 && (s[i] === '+' || s[i] === '-')) {
        const prev = s.slice(0, i).trim();
        if (prev && !/[+\-*×·/^(]$/.test(prev)) {
          const l = evalMixed(prev);
          const r = evalMixed(s.slice(i + 1));
          if (l.kind === 'scalar' && r.kind === 'scalar') {
            return { kind: 'scalar', value: cleanZero(s[i] === '+' ? l.value + r.value : l.value - r.value) };
          }
          if (l.kind === 'vector' && r.kind === 'vector') {
            return { kind: 'vector', vector: s[i] === '+' ? vectorAdd(l.vector, r.vector) : vectorSub(l.vector, r.vector) };
          }
          throw new CalcError('DIMENSION', 'Dimension ERROR');
        }
      }
    }

    // 2. Top-level · (dot), × / * (cross or scalar mult), / (division by scalar)
    depth = 0;
    for (let i = s.length - 1; i > 0; i--) {
      if (s[i] === ')') depth++;
      else if (s[i] === '(') depth--;
      else if (depth === 0 && (s[i] === '·' || s[i] === '×' || s[i] === '*' || s[i] === '/')) {
        const op = s[i];
        const l = evalMixed(s.slice(0, i));
        const r = evalMixed(s.slice(i + 1));
        if (op === '·') {
          if (l.kind !== 'vector' || r.kind !== 'vector') throw new CalcError('DIMENSION', 'Dimension ERROR');
          return { kind: 'scalar', value: vectorDot(l.vector, r.vector) };
        }
        if (op === '/') {
          if (r.kind !== 'scalar') throw new CalcError('SYNTAX', 'Syntax ERROR');
          if (r.value === 0) throw new CalcError('MATH', 'Math ERROR');
          if (l.kind === 'scalar') return { kind: 'scalar', value: cleanZero(l.value / r.value) };
          return { kind: 'vector', vector: vectorScale(l.vector, 1 / r.value) };
        }
        // × or *
        if (l.kind === 'scalar' && r.kind === 'scalar') return { kind: 'scalar', value: cleanZero(l.value * r.value) };
        if (l.kind === 'scalar' && r.kind === 'vector') return { kind: 'vector', vector: vectorScale(r.vector, l.value) };
        if (l.kind === 'vector' && r.kind === 'scalar') return { kind: 'vector', vector: vectorScale(l.vector, r.value) };
        if (l.kind === 'vector' && r.kind === 'vector') return { kind: 'vector', vector: vectorCross(l.vector, r.vector) };
        throw new CalcError('DIMENSION', 'Dimension ERROR');
      }
    }

    // 3. Leading unary minus
    if (s.startsWith('-')) {
      const inner = evalMixed(s.slice(1));
      if (inner.kind === 'scalar') return { kind: 'scalar', value: cleanZero(-inner.value) };
      return { kind: 'vector', vector: vectorScale(inner.vector, -1) };
    }

    // 4. Implicit scalar * vector (e.g. 2VctA)
    const impMatch = s.match(/^(\d+(?:\.\d+)?)(Vct(?:A|B|C|D|Ans).*)$/);
    if (impMatch) {
      const k = parseFloat(impMatch[1]);
      const v = evalMixed(impMatch[2]);
      if (v.kind === 'vector') return { kind: 'vector', vector: vectorScale(v.vector, k) };
      return { kind: 'scalar', value: cleanZero(k * v.value) };
    }

    // 5. Functions: abs(...), UnitV(...), Angle(a,b), Dot(a,b), Proj(a,b)
    const callMatch = s.match(/^([A-Za-z]+)\((.+)\)$/);
    if (callMatch) {
      const fn = callMatch[1].toLowerCase();
      const args = splitTopLevelArgs(callMatch[2]);
      if (fn === 'abs' && args.length === 1) {
        const inner = evalMixed(args[0]);
        return { kind: 'scalar', value: inner.kind === 'vector' ? vectorNorm(inner.vector) : Math.abs(inner.value) };
      }
      if (fn === 'unitv' && args.length === 1) {
        const inner = evalMixed(args[0]);
        if (inner.kind !== 'vector') throw new CalcError('DIMENSION', 'Dimension ERROR');
        return { kind: 'vector', vector: vectorUnit(inner.vector) };
      }
      if (fn === 'angle' && args.length === 2) {
        const a = evalMixed(args[0]);
        const b = evalMixed(args[1]);
        if (a.kind !== 'vector' || b.kind !== 'vector') throw new CalcError('DIMENSION', 'Dimension ERROR');
        return { kind: 'scalar', value: vectorAngle(a.vector, b.vector, angleUnit), isAngle: true };
      }
      if (fn === 'dot' && args.length === 2) {
        const a = evalMixed(args[0]);
        const b = evalMixed(args[1]);
        if (a.kind !== 'vector' || b.kind !== 'vector') throw new CalcError('DIMENSION', 'Dimension ERROR');
        return { kind: 'scalar', value: vectorDot(a.vector, b.vector) };
      }
      if (fn === 'proj' && args.length === 2) {
        const a = evalMixed(args[0]);
        const b = evalMixed(args[1]);
        if (a.kind !== 'vector' || b.kind !== 'vector') throw new CalcError('DIMENSION', 'Dimension ERROR');
        return { kind: 'vector', vector: vectorProj(a.vector, b.vector) };
      }
    }

    // 6. Power on scalar (e.g. abs(VctB)^2)
    depth = 0;
    for (let i = s.length - 1; i > 0; i--) {
      if (s[i] === ')') depth++;
      else if (s[i] === '(') depth--;
      else if (depth === 0 && s[i] === '^') {
        const base = evalMixed(s.slice(0, i));
        const exp = evalMixed(s.slice(i + 1));
        if (base.kind === 'scalar' && exp.kind === 'scalar') {
          return { kind: 'scalar', value: cleanZero(Math.pow(base.value, exp.value)) };
        }
        throw new CalcError('SYNTAX', 'Syntax ERROR');
      }
    }

    if (vcts[s]) return { kind: 'vector', vector: vcts[s] };

    return { kind: 'scalar', value: cleanZero(evaluateNumeric(s, variables, angleUnit)) };
  }

  const out = evalMixed(expr);
  if (out.kind === 'scalar') {
    if (out.isAngle) {
      const u = angleUnit === 'DEG' ? '^\\circ' : angleUnit === 'GRAD' ? '^g' : '\\text{ rad}';
      return { kind: 'scalar', value: out.value, latex: `${formatNumberLatex(out.value, 6)}${u}` };
    }
    return {
      kind: 'scalar',
      value: out.value,
      latex: preferExact ? (toExactLatex(out.value) ?? formatNumberLatex(out.value)) : formatNumberLatex(out.value),
    };
  }
  return { kind: 'vector', vector: out.vector, latex: vectorToLatex(out.vector, preferExact) };
}
