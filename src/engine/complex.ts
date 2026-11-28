import { create, all, type Complex } from 'mathjs';
import type { AngleUnit, CalcResult } from '../types/calculator';
import type { VariableScope } from './evaluator';
import { cleanZero, formatNumber, formatNumberLatex, toExactLatex } from './formatting';

const math = create(all, { number: 'number' });

function degToRad(deg: number, unit: AngleUnit): number {
  if (unit === 'DEG') return (deg * Math.PI) / 180;
  if (unit === 'GRAD') return (deg * Math.PI) / 200;
  return deg;
}

function radToUnit(rad: number, unit: AngleUnit): number {
  if (unit === 'DEG') return (rad * 180) / Math.PI;
  if (unit === 'GRAD') return (rad * 200) / Math.PI;
  return rad;
}

function preprocessComplex(raw: string, angleUnit: AngleUnit): string {
  let expr = raw
    .trim()
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi');

  // Auto-close missing parens
  const opens = (expr.match(/\(/g) || []).length;
  const closes = (expr.match(/\)/g) || []).length;
  if (opens > closes) expr += ')'.repeat(opens - closes);

  // Convert polar r∠theta -> (r * exp(i * rad(theta)))
  expr = expr.replace(
    /(\d+(?:\.\d+)?|\([^)]+\))\s*∠\s*(-?\d+(?:\.\d+)?|\([^)]+\))/g,
    (_m, r, th) => `polar(${r}, ${th})`
  );

  // Implicit multiplication: 2i -> 2*i, 2(1+i) -> 2*(1+i), (1+i)(2-i) -> (1+i)*(2-i)
  expr = expr.replace(/(\d|\))(?=\(|[iA-FXY]|pi\b)/g, '$1*');
  expr = expr.replace(/\bi(?=\()/g, 'i*');

  return expr;
}

export function formatComplexLatex(reRaw: number, imRaw: number, preferExact = true): string {
  const re = cleanZero(reRaw);
  const im = cleanZero(imRaw);

  const fmt = (v: number) => (preferExact ? (toExactLatex(v) ?? formatNumberLatex(v)) : formatNumberLatex(v));

  if (im === 0) return fmt(re);
  const absIm = Math.abs(im);
  const imMag = Math.abs(absIm - 1) < 1e-12 ? 'i' : `${fmt(absIm)}i`;

  if (re === 0) {
    return im < 0 ? `-${imMag}` : imMag;
  }
  const sign = im < 0 ? ' - ' : ' + ';
  return `${fmt(re)}${sign}${imMag}`;
}

export function formatComplexDecimal(reRaw: number, imRaw: number): string {
  const re = cleanZero(reRaw);
  const im = cleanZero(imRaw);
  if (im === 0) return formatNumber(re);
  const absIm = Math.abs(im);
  const imMag = Math.abs(absIm - 1) < 1e-12 ? 'i' : `${formatNumber(absIm)}i`;
  if (re === 0) return im < 0 ? `-${imMag}` : imMag;
  return `${formatNumber(re)}${im < 0 ? ' - ' : ' + '}${imMag}`;
}

export function evaluateComplex(
  rawExpr: string,
  variables: VariableScope,
  angleUnit: AngleUnit = 'RAD',
  preferExact = true
): CalcResult {
  try {
    const pre = preprocessComplex(rawExpr, angleUnit);
    const scope: Record<string, unknown> = {
      ...variables,
      i: math.complex(0, 1),
      pi: Math.PI,
      e: Math.E,
      frac: (a: Complex | number, b: Complex | number) => math.divide(a, b),
      abs: (z: Complex | number) => Number(math.abs(z)),
      Abs: (z: Complex | number) => Number(math.abs(z)),
      conj: (z: Complex | number) => math.conj(z),
      Conjg: (z: Complex | number) => math.conj(z),
      arg: (z: Complex | number) => {
        const c = math.complex(z);
        return radToUnit(Math.atan2(c.im, c.re), angleUnit);
      },
      Arg: (z: Complex | number) => {
        const c = math.complex(z);
        return radToUnit(Math.atan2(c.im, c.re), angleUnit);
      },
      ReP: (z: Complex | number) => math.complex(z).re,
      ImP: (z: Complex | number) => math.complex(z).im,
      polar: (r: number, theta: number) => {
        const rad = degToRad(theta, angleUnit);
        return math.complex(r * Math.cos(rad), r * Math.sin(rad));
      },
    };

    const res = math.evaluate(pre, scope);
    let re = 0;
    let im = 0;
    if (typeof res === 'number') {
      re = res;
      im = 0;
    } else if (res && typeof res === 'object' && 're' in res && 'im' in res) {
      re = Number((res as Complex).re);
      im = Number((res as Complex).im);
    } else {
      throw new Error('Math ERROR');
    }

    if (!Number.isFinite(re) || !Number.isFinite(im)) {
      throw new Error('Math ERROR');
    }

    const r = Math.hypot(re, im);
    const theta = radToUnit(Math.atan2(im, re), angleUnit);
    const unitSymbol = angleUnit === 'DEG' ? '^\\circ' : angleUnit === 'GRAD' ? '^g' : '\\text{ rad}';

    return {
      raw: im === 0 ? re : formatComplexDecimal(re, im),
      decimal: formatComplexDecimal(re, im),
      exactLatex: formatComplexLatex(re, im, true),
      displayLatex: formatComplexLatex(re, im, preferExact),
      isComplex: true,
      complexPolar: `${formatNumberLatex(r)} \\angle ${formatNumberLatex(theta)}${unitSymbol}`,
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
