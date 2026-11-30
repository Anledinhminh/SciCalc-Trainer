// Clean-room Complex Number Engine (zero mathjs dependency!)
// Powered by our 10-level 580-class Precedence Parser:
// - Polar r∠θ parsed as a native Level-7 operator (supports sqrt(2)∠45, pi∠30, A∠B, etc.)
// - Full DEG/RAD/GRAD angle handling for polar, arg, sin, cos, tan
// - Complex memory variables (A–F, X, Y, M, Ans can hold ComplexValue!)

import type { AngleUnit, CalcResult, ComplexValue, NumberFormatConfig, VariableName } from '../types/calculator';
import type { VariableScope } from './evaluator';
import { cleanZero, formatNumber, formatNumberLatex, toExactLatex } from './formatting';
import { CalcError, toCalcError } from './parser/errors';
import { parseExpression, type ExprNode } from './parser/precedenceParser';
import { nCrD, nPrD, toD } from './exact/decimalMath';

export type ComplexVariableScope = Partial<Record<VariableName, ComplexValue>>;

function degToRad(val: number, unit: AngleUnit): number {
  if (unit === 'DEG') return (val * Math.PI) / 180;
  if (unit === 'GRAD') return (val * Math.PI) / 200;
  return val;
}

function radToUnit(rad: number, unit: AngleUnit): number {
  if (unit === 'DEG') return (rad * 180) / Math.PI;
  if (unit === 'GRAD') return (rad * 200) / Math.PI;
  return rad;
}

function c(re: number, im = 0): ComplexValue {
  if (!Number.isFinite(re) || !Number.isFinite(im)) {
    throw new CalcError('MATH', 'Math ERROR');
  }
  return {
    re: Math.abs(re) < 1e-14 ? 0 : re,
    im: Math.abs(im) < 1e-14 ? 0 : im,
  };
}

function cAdd(a: ComplexValue, b: ComplexValue): ComplexValue {
  return c(a.re + b.re, a.im + b.im);
}
function cSub(a: ComplexValue, b: ComplexValue): ComplexValue {
  return c(a.re - b.re, a.im - b.im);
}
function cMul(a: ComplexValue, b: ComplexValue): ComplexValue {
  return c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
}
function cDiv(a: ComplexValue, b: ComplexValue): ComplexValue {
  const denom = b.re * b.re + b.im * b.im;
  if (denom === 0) throw new CalcError('MATH', 'Math ERROR');
  return c((a.re * b.re + a.im * b.im) / denom, (a.im * b.re - a.re * b.im) / denom);
}
function cAbs(z: ComplexValue): number {
  return Math.hypot(z.re, z.im);
}
function cArgRad(z: ComplexValue): number {
  return Math.atan2(z.im, z.re);
}
function cExp(z: ComplexValue): ComplexValue {
  const er = Math.exp(z.re);
  return c(er * Math.cos(z.im), er * Math.sin(z.im));
}
function cLn(z: ComplexValue): ComplexValue {
  const r = cAbs(z);
  if (r === 0) throw new CalcError('MATH', 'Math ERROR');
  return c(Math.log(r), cArgRad(z));
}
function cSqrt(z: ComplexValue): ComplexValue {
  const r = cAbs(z);
  const re = Math.sqrt(0.5 * (r + z.re));
  const imMag = Math.sqrt(0.5 * (r - z.re));
  return c(re, z.im < 0 ? -imMag : imMag);
}
function cPow(base: ComplexValue, exp: ComplexValue): ComplexValue {
  // Fast & exact integer power path (avoids polar drift for (1+i)^10!)
  if (exp.im === 0 && Number.isInteger(exp.re) && Math.abs(exp.re) <= 1000) {
    const n = exp.re;
    if (n === 0) return c(1, 0);
    let b = n < 0 ? cDiv(c(1, 0), base) : base;
    let p = Math.abs(n);
    let res = c(1, 0);
    while (p > 0) {
      if (p % 2 === 1) res = cMul(res, b);
      p = Math.floor(p / 2);
      if (p > 0) b = cMul(b, b);
    }
    return res;
  }
  if (base.re === 0 && base.im === 0) {
    if (exp.re > 0) return c(0, 0);
    throw new CalcError('MATH', 'Math ERROR');
  }
  return cExp(cMul(exp, cLn(base)));
}
function cSin(z: ComplexValue): ComplexValue {
  return c(Math.sin(z.re) * Math.cosh(z.im), Math.cos(z.re) * Math.sinh(z.im));
}
function cCos(z: ComplexValue): ComplexValue {
  return c(Math.cos(z.re) * Math.cosh(z.im), -Math.sin(z.re) * Math.sinh(z.im));
}

function evalComplexAst(
  node: ExprNode,
  variables: VariableScope,
  complexVars: ComplexVariableScope,
  angleUnit: AngleUnit
): ComplexValue {
  switch (node.kind) {
    case 'number':
      return c(parseFloat(node.value), 0);

    case 'var': {
      if (node.name === 'i') return c(0, 1);
      if (node.name === 'pi') return c(Math.PI, 0);
      if (node.name === 'e') return c(Math.E, 0);
      const key = (node.name === 'x' ? 'X' : node.name === 'y' ? 'Y' : node.name) as VariableName;
      if (complexVars[key]) return complexVars[key]!;
      if (key in variables) return c(variables[key], 0);
      throw new CalcError('SYNTAX', 'Syntax ERROR', node.pos, node.end - node.pos);
    }

    case 'unary': {
      const v = evalComplexAst(node.operand, variables, complexVars, angleUnit);
      return node.op === '-' ? c(-v.re, -v.im) : v;
    }

    case 'postfix': {
      const v = evalComplexAst(node.operand, variables, complexVars, angleUnit);
      if (node.op === 'sqr') return cMul(v, v);
      if (node.op === 'cube') return cMul(cMul(v, v), v);
      if (node.op === '%') return c(v.re / 100, v.im / 100);
      if (node.op === '!') {
        if (v.im !== 0 || !Number.isInteger(v.re) || v.re < 0 || v.re > 69) {
          throw new CalcError('MATH', 'Math ERROR', node.pos);
        }
        let acc = 1;
        for (let k = 2; k <= v.re; k++) acc *= k;
        return c(acc, 0);
      }
      throw new CalcError('SYNTAX', 'Syntax ERROR');
    }

    case 'dms': {
      const d = evalComplexAst(node.deg, variables, complexVars, angleUnit);
      const m = node.min ? evalComplexAst(node.min, variables, complexVars, angleUnit) : c(0);
      const s = node.sec ? evalComplexAst(node.sec, variables, complexVars, angleUnit) : c(0);
      if (d.im !== 0 || m.im !== 0 || s.im !== 0) throw new CalcError('MATH', 'Math ERROR', node.pos);
      const sign = d.re < 0 ? -1 : 1;
      return c(sign * (Math.abs(d.re) + Math.abs(m.re) / 60 + Math.abs(s.re) / 3600), 0);
    }

    case 'sciExp': {
      const m = evalComplexAst(node.mantissa, variables, complexVars, angleUnit);
      const e = evalComplexAst(node.exponent, variables, complexVars, angleUnit);
      return cMul(m, cPow(c(10, 0), e));
    }

    case 'binary': {
      const l = evalComplexAst(node.left, variables, complexVars, angleUnit);
      const r = evalComplexAst(node.right, variables, complexVars, angleUnit);
      switch (node.op) {
        case '+':
          return cAdd(l, r);
        case '-':
          return cSub(l, r);
        case '*':
        case 'impMul':
          return cMul(l, r);
        case '/':
          return cDiv(l, r);
        case '^':
          return cPow(l, r);
        case 'polar': {
          if (l.im !== 0 || r.im !== 0) throw new CalcError('MATH', 'Math ERROR', node.pos);
          const rad = degToRad(r.re, angleUnit);
          return c(l.re * Math.cos(rad), l.re * Math.sin(rad));
        }
        case 'nPr':
          if (l.im !== 0 || r.im !== 0) throw new CalcError('MATH', 'Math ERROR', node.pos);
          return c(nPrD(toD(l.re), toD(r.re)).toNumber(), 0);
        case 'nCr':
          if (l.im !== 0 || r.im !== 0) throw new CalcError('MATH', 'Math ERROR', node.pos);
          return c(nCrD(toD(l.re), toD(r.re)).toNumber(), 0);
      }
      throw new CalcError('SYNTAX', 'Syntax ERROR');
    }

    case 'call': {
      const ev = (idx: number) => evalComplexAst(node.args[idx], variables, complexVars, angleUnit);
      switch (node.name) {
        case 'frac':
          if (node.args.length !== 2) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          return cDiv(ev(0), ev(1));
        case 'abs':
        case 'Abs':
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          return c(cAbs(ev(0)), 0);
        case 'conj':
        case 'Conjg': {
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          const z = ev(0);
          return c(z.re, -z.im);
        }
        case 'arg':
        case 'Arg': {
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          const z = ev(0);
          if (z.re === 0 && z.im === 0) throw new CalcError('MATH', 'Math ERROR', node.pos);
          return c(radToUnit(cArgRad(z), angleUnit), 0);
        }
        case 'ReP':
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          return c(ev(0).re, 0);
        case 'ImP':
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          return c(ev(0).im, 0);
        case 'sqrt':
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          return cSqrt(ev(0));
        case 'cbrt':
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          return cPow(ev(0), c(1 / 3, 0));
        case 'exp':
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          return cExp(ev(0));
        case 'ln':
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          return cLn(ev(0));
        case 'log':
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          return cDiv(cLn(ev(0)), c(Math.LN10, 0));
        case 'sin': {
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          const z = ev(0);
          return z.im === 0 ? c(Math.sin(degToRad(z.re, angleUnit)), 0) : cSin(z);
        }
        case 'cos': {
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          const z = ev(0);
          return z.im === 0 ? c(Math.cos(degToRad(z.re, angleUnit)), 0) : cCos(z);
        }
        case 'tan': {
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          const z = ev(0);
          if (z.im === 0) {
            const rad = degToRad(z.re, angleUnit);
            if (Math.abs(Math.cos(rad)) < 1e-14) throw new CalcError('MATH', 'Math ERROR', node.pos);
            return c(Math.tan(rad), 0);
          }
          return cDiv(cSin(z), cCos(z));
        }
        case 'asin':
        case 'Asin': {
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          const z = ev(0);
          if (z.im !== 0 || z.re < -1 || z.re > 1) throw new CalcError('MATH', 'Math ERROR', node.pos);
          return c(radToUnit(Math.asin(z.re), angleUnit), 0);
        }
        case 'acos':
        case 'Acos': {
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          const z = ev(0);
          if (z.im !== 0 || z.re < -1 || z.re > 1) throw new CalcError('MATH', 'Math ERROR', node.pos);
          return c(radToUnit(Math.acos(z.re), angleUnit), 0);
        }
        case 'atan':
        case 'Atan': {
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          const z = ev(0);
          if (z.im !== 0) throw new CalcError('MATH', 'Math ERROR', node.pos);
          return c(radToUnit(Math.atan(z.re), angleUnit), 0);
        }
        case 'sinh': {
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          const z = ev(0);
          return c(Math.sinh(z.re) * Math.cos(z.im), Math.cosh(z.re) * Math.sin(z.im));
        }
        case 'cosh': {
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          const z = ev(0);
          return c(Math.cosh(z.re) * Math.cos(z.im), Math.sinh(z.re) * Math.sin(z.im));
        }
        case 'tanh': {
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          const z = ev(0);
          const sh = c(Math.sinh(z.re) * Math.cos(z.im), Math.cosh(z.re) * Math.sin(z.im));
          const ch = c(Math.cosh(z.re) * Math.cos(z.im), Math.sinh(z.re) * Math.sin(z.im));
          return cDiv(sh, ch);
        }
        case 'asinh': {
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          const z = ev(0);
          if (z.im !== 0) throw new CalcError('MATH', 'Math ERROR', node.pos);
          return c(Math.asinh(z.re), 0);
        }
        case 'acosh': {
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          const z = ev(0);
          if (z.im !== 0 || z.re < 1) throw new CalcError('MATH', 'Math ERROR', node.pos);
          return c(Math.acosh(z.re), 0);
        }
        case 'atanh': {
          if (node.args.length !== 1) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          const z = ev(0);
          if (z.im !== 0 || Math.abs(z.re) >= 1) throw new CalcError('MATH', 'Math ERROR', node.pos);
          return c(Math.atanh(z.re), 0);
        }
        case 'logBase': {
          if (node.args.length !== 2) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          return cDiv(cLn(ev(1)), cLn(ev(0)));
        }
        case 'nthRoot': {
          if (node.args.length !== 2) throw new CalcError('ARGUMENT', 'Argument ERROR', node.pos);
          return cPow(ev(1), cDiv(c(1, 0), ev(0)));
        }
        default:
          throw new CalcError('SYNTAX', 'Syntax ERROR');
      }
    }
  }
}

export function formatComplexLatex(
  reRaw: number,
  imRaw: number,
  preferExact = true,
  numFormat?: NumberFormatConfig
): string {
  const re = cleanZero(reRaw);
  const im = cleanZero(imRaw);

  const fmt = (v: number) =>
    preferExact ? (toExactLatex(v) ?? formatNumberLatex(v, 10, numFormat)) : formatNumberLatex(v, 10, numFormat);

  if (im === 0) return fmt(re);
  const absIm = Math.abs(im);
  const imMag = Math.abs(absIm - 1) < 1e-12 ? 'i' : `${fmt(absIm)}i`;

  if (re === 0) {
    return im < 0 ? `-${imMag}` : imMag;
  }
  const sign = im < 0 ? ' - ' : ' + ';
  return `${fmt(re)}${sign}${imMag}`;
}

export function formatComplexDecimal(
  reRaw: number,
  imRaw: number,
  numFormat?: NumberFormatConfig
): string {
  const re = cleanZero(reRaw);
  const im = cleanZero(imRaw);
  if (im === 0) return formatNumber(re, 10, numFormat);
  const absIm = Math.abs(im);
  const imMag = Math.abs(absIm - 1) < 1e-12 ? 'i' : `${formatNumber(absIm, 10, numFormat)}i`;
  if (re === 0) return im < 0 ? `-${imMag}` : imMag;
  return `${formatNumber(re, 10, numFormat)}${im < 0 ? ' - ' : ' + '}${imMag}`;
}

export function evaluateComplex(
  rawExpr: string,
  variables: VariableScope,
  angleUnit: AngleUnit = 'RAD',
  preferExact = true,
  complexVars: ComplexVariableScope = {},
  numFormat?: NumberFormatConfig
): CalcResult {
  try {
    let exprToEval = rawExpr.trim();
    let forcedDisplay: 'POLAR' | 'RECT' | null = null;
    if (exprToEval.endsWith('▶r∠θ')) {
      forcedDisplay = 'POLAR';
      exprToEval = exprToEval.slice(0, -'▶r∠θ'.length).trim();
    } else if (exprToEval.endsWith('▶a+bi')) {
      forcedDisplay = 'RECT';
      exprToEval = exprToEval.slice(0, -'▶a+bi'.length).trim();
    }

    const ast = parseExpression(exprToEval);
    const z = evalComplexAst(ast, variables, complexVars, angleUnit);
    const re = cleanZero(z.re);
    const im = cleanZero(z.im);

    if (!Number.isFinite(re) || !Number.isFinite(im) || Math.hypot(re, im) >= 1e100) {
      throw new CalcError('MATH', 'Math ERROR');
    }

    const r = Math.hypot(re, im);
    const theta = cleanZero(radToUnit(Math.atan2(im, re), angleUnit));
    const unitSymbol = angleUnit === 'DEG' ? '^\\circ' : angleUnit === 'GRAD' ? '^g' : '\\text{ rad}';
    const rLatex = preferExact ? (toExactLatex(r) ?? formatNumberLatex(r, 10, numFormat)) : formatNumberLatex(r, 10, numFormat);
    const thLatex = preferExact ? (toExactLatex(theta) ?? formatNumberLatex(theta, 10, numFormat)) : formatNumberLatex(theta, 10, numFormat);
    const polarLatex = `${rLatex} \\angle ${thLatex}${unitSymbol}`;
    const rectLatex = formatComplexLatex(re, im, preferExact, numFormat);

    return {
      raw: im === 0 ? re : formatComplexDecimal(re, im, numFormat),
      decimal: formatComplexDecimal(re, im, numFormat),
      exactLatex: formatComplexLatex(re, im, true, numFormat),
      displayLatex: forcedDisplay === 'POLAR' ? polarLatex : forcedDisplay === 'RECT' ? rectLatex : rectLatex,
      isComplex: true,
      complexValue: { re, im },
      complexPolar: polarLatex,
      forcedComplexFormat: forcedDisplay ?? undefined,
    };
  } catch (err) {
    const ce = toCalcError(err);
    return {
      raw: NaN,
      decimal: ce.message,
      displayLatex: `\\text{${ce.message}}`,
      error: ce.message,
      errorPos: ce.position,
    };
  }
}
