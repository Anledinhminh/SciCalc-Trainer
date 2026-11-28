import type { AngleUnit, VectorData } from '../types/calculator';
import { cleanZero, formatNumberLatex, toExactLatex } from './formatting';

export function vectorAdd(a: VectorData, b: VectorData): VectorData {
  if (a.dim !== b.dim) throw new Error('Dimension ERROR');
  return { dim: a.dim, values: a.values.map((v, i) => cleanZero(v + b.values[i])) };
}

export function vectorSub(a: VectorData, b: VectorData): VectorData {
  if (a.dim !== b.dim) throw new Error('Dimension ERROR');
  return { dim: a.dim, values: a.values.map((v, i) => cleanZero(v - b.values[i])) };
}

export function vectorScale(a: VectorData, k: number): VectorData {
  return { dim: a.dim, values: a.values.map((v) => cleanZero(v * k)) };
}

export function vectorDot(a: VectorData, b: VectorData): number {
  if (a.dim !== b.dim) throw new Error('Dimension ERROR');
  return cleanZero(a.values.reduce((acc, v, i) => acc + v * b.values[i], 0));
}

export function vectorCross(a: VectorData, b: VectorData): VectorData {
  if (a.dim !== 3 || b.dim !== 3) {
    throw new Error('Dimension ERROR: Cross product requires 3D vectors');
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
  if (n < 1e-12) throw new Error('Math ERROR: Zero vector');
  return { dim: a.dim, values: a.values.map((v) => cleanZero(v / n)) };
}

export function vectorAngle(a: VectorData, b: VectorData, unit: AngleUnit = 'DEG'): number {
  if (a.dim !== b.dim) throw new Error('Dimension ERROR');
  const na = vectorNorm(a);
  const nb = vectorNorm(b);
  if (na < 1e-12 || nb < 1e-12) throw new Error('Math ERROR: Zero vector');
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

/**
 * Evaluates real 580-class Vector Calculation Screen expressions:
 * VctA×VctB (Cross product), VctA·VctB (Dot product), Abs(VctA), Angle(VctA,VctB),
 * UnitV(VctA), VctA+VctB, VctA-VctB, k*VctA, VctAns.
 */
export function evaluateVectorExpr(
  rawExpr: string,
  vcts: Record<string, VectorData>,
  angleUnit: AngleUnit = 'DEG',
  preferExact = true
): VectorEvalOutput {
  let expr = rawExpr.trim().replace(/−/g, '-');
  if (!expr) throw new Error('Syntax ERROR');

  const opens = (expr.match(/\(/g) || []).length;
  const closes = (expr.match(/\)/g) || []).length;
  if (opens > closes) expr += ')'.repeat(opens - closes);

  function evalVec(sub: string): VectorData {
    const s = sub.trim();
    if (s.startsWith('(') && s.endsWith(')')) return evalVec(s.slice(1, -1));

    // Binary + / -
    let depth = 0;
    for (let i = s.length - 1; i > 0; i--) {
      if (s[i] === ')') depth++;
      else if (s[i] === '(') depth--;
      else if (depth === 0 && (s[i] === '+' || s[i] === '-')) {
        const prev = s.slice(0, i).trim();
        if (prev && !/[+\-*×(]$/.test(prev)) {
          const left = evalVec(prev);
          const right = evalVec(s.slice(i + 1));
          return s[i] === '+' ? vectorAdd(left, right) : vectorSub(left, right);
        }
      }
    }

    // Binary Cross Product (× or *) or Scalar * Vector
    depth = 0;
    for (let i = s.length - 1; i > 0; i--) {
      if (s[i] === ')') depth++;
      else if (s[i] === '(') depth--;
      else if (depth === 0 && (s[i] === '×' || s[i] === '*')) {
        const leftStr = s.slice(0, i).trim();
        const rightStr = s.slice(i + 1).trim();
        const leftNum = Number(leftStr);
        if (!Number.isNaN(leftNum) && leftStr !== '') {
          return vectorScale(evalVec(rightStr), leftNum);
        }
        return vectorCross(evalVec(leftStr), evalVec(rightStr));
      }
    }

    const unitMatch = s.match(/^UnitV\((.+)\)$/i);
    if (unitMatch) return vectorUnit(evalVec(unitMatch[1]));

    if (vcts[s]) return vcts[s];
    throw new Error('Syntax ERROR');
  }

  // Scalar dot product: VctA·VctB or Dot(VctA,VctB)
  if (expr.includes('·')) {
    const [l, r] = expr.split('·');
    const d = vectorDot(evalVec(l), evalVec(r));
    return { kind: 'scalar', value: d, latex: toExactLatex(d) ?? formatNumberLatex(d) };
  }

  const absMatch = expr.match(/^abs\((.+)\)$/i);
  if (absMatch) {
    const n = vectorNorm(evalVec(absMatch[1]));
    return { kind: 'scalar', value: n, latex: toExactLatex(n) ?? formatNumberLatex(n) };
  }

  const angleMatch = expr.match(/^Angle\(([^,]+),([^)]+)\)$/i);
  if (angleMatch) {
    const ang = vectorAngle(evalVec(angleMatch[1]), evalVec(angleMatch[2]), angleUnit);
    const u = angleUnit === 'DEG' ? '^\\circ' : angleUnit === 'GRAD' ? '^g' : '\\text{ rad}';
    return { kind: 'scalar', value: ang, latex: `${formatNumberLatex(ang, 6)}${u}` };
  }

  const v = evalVec(expr);
  return { kind: 'vector', vector: v, latex: vectorToLatex(v, preferExact) };
}
