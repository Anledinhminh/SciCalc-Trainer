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
