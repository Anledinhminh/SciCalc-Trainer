import type { AngleUnit, CalcResult, NumberFormatConfig, VariableName } from '../types/calculator';
import {
  numericalDerivative,
  numericalIntegral,
  solveNumerical,
  discreteSummation,
  discreteProduct,
} from './calculus';
import { formatNumber, formatNumberLatex, toExactLatex, toMixedFractionLatex } from './formatting';
import { CalcError, toCalcError } from './parser/errors';
import { parseExpression, type ExprNode } from './parser/precedenceParser';
import { tryEvaluateAstExact } from './exact/exactField';
import {
  CalcDecimal,
  D_E,
  D_ONE,
  D_PI,
  D_ZERO,
  acosD,
  asinD,
  atanD,
  checkRangeD,
  cosD,
  factorialD,
  finalizeDecimalToNumber,
  gcdD,
  lcmD,
  nCrD,
  nPrD,
  nthRootD,
  powD,
  sinD,
  tanD,
  toD,
  type DVal,
} from './exact/decimalMath';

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
  PreAns: 0,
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

/**
 * Legacy helper preserved for backwards compatibility with any external caller.
 */
export function preprocessExpression(raw: string): string {
  return raw
    .trim()
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi');
}

function requireArity(name: string, args: ExprNode[], min: number, max = min, pos?: number) {
  if (args.length < min || args.length > max) {
    throw new CalcError('ARGUMENT', 'Argument ERROR', pos);
  }
}

/**
 * Evaluates a parsed ExprNode AST using 24-digit internal decimal.js arithmetic
 * with outer-first evaluation for int, diff, sum, prod (fixing nested calculus variable binding!).
 */
function evalAstDecimal(
  node: ExprNode,
  variables: VariableScope,
  angleUnit: AngleUnit,
  enforce100Limit = true,
  numFormat?: NumberFormatConfig
): DVal {
  switch (node.kind) {
    case 'number':
      return checkRangeD(new CalcDecimal(node.value), enforce100Limit);

    case 'var': {
      switch (node.name) {
        case 'pi':
          return D_PI;
        case 'e':
          return D_E;
        case 'x':
        case 'X':
          return toD(variables.X);
        case 'y':
        case 'Y':
          return toD(variables.Y);
        case 'A':
        case 'B':
        case 'C':
        case 'D':
        case 'E':
        case 'F':
        case 'M':
        case 'Ans':
        case 'PreAns':
          return toD(variables[node.name]);
        default:
          throw new CalcError('SYNTAX', 'Syntax ERROR', node.pos, node.end - node.pos);
      }
    }

    case 'unary': {
      const v = evalAstDecimal(node.operand, variables, angleUnit, enforce100Limit);
      return node.op === '-' ? v.neg() : v;
    }

    case 'postfix': {
      const v = evalAstDecimal(node.operand, variables, angleUnit, enforce100Limit);
      if (node.op === '!') return factorialD(v);
      if (node.op === '%') return checkRangeD(v.div(100), enforce100Limit);
      if (node.op === 'sqr') return checkRangeD(v.times(v), enforce100Limit);
      return checkRangeD(v.times(v).times(v), enforce100Limit);
    }

    case 'dms': {
      const d = evalAstDecimal(node.deg, variables, angleUnit, enforce100Limit);
      const sign = d.isNeg() ? -1 : 1;
      const m = node.min ? evalAstDecimal(node.min, variables, angleUnit, enforce100Limit) : D_ZERO;
      const s = node.sec ? evalAstDecimal(node.sec, variables, angleUnit, enforce100Limit) : D_ZERO;
      const totalAbs = d.abs().plus(m.abs().div(60)).plus(s.abs().div(3600));
      return checkRangeD(sign < 0 ? totalAbs.neg() : totalAbs, enforce100Limit);
    }

    case 'sciExp': {
      const m = evalAstDecimal(node.mantissa, variables, angleUnit, enforce100Limit);
      const e = evalAstDecimal(node.exponent, variables, angleUnit, enforce100Limit);
      if (!e.isInteger() && e.abs().gt(1000)) throw new CalcError('MATH', 'Math ERROR', node.pos);
      return checkRangeD(m.times(new CalcDecimal(10).pow(e)), enforce100Limit);
    }

    case 'binary': {
      const l = evalAstDecimal(node.left, variables, angleUnit, enforce100Limit);
      const r = evalAstDecimal(node.right, variables, angleUnit, enforce100Limit);
      switch (node.op) {
        case '+':
          return checkRangeD(l.plus(r), enforce100Limit);
        case '-':
          return checkRangeD(l.minus(r), enforce100Limit);
        case '*':
        case 'impMul':
          return checkRangeD(l.times(r), enforce100Limit);
        case '/':
          if (r.isZero()) throw new CalcError('MATH', 'Math ERROR', node.pos);
          return checkRangeD(l.div(r), enforce100Limit);
        case '^':
          return powD(l, r);
        case 'nPr':
          return nPrD(l, r);
        case 'nCr':
          return nCrD(l, r);
        case 'polar':
        default:
          throw new CalcError('SYNTAX', 'Syntax ERROR', node.pos);
      }
    }

    case 'call': {
      const { name, args } = node;

      // Outer-first higher-order calculus operators (bind X inside body AST!)
      if (name === 'int') {
        requireArity(name, args, 3, 4, node.pos);
        const a = finalizeDecimalToNumber(evalAstDecimal(args[1], variables, angleUnit, enforce100Limit), enforce100Limit);
        const b = finalizeDecimalToNumber(evalAstDecimal(args[2], variables, angleUnit, enforce100Limit), enforce100Limit);
        const tol = args[3]
          ? Math.max(1e-12, Math.min(1e-1, Math.abs(finalizeDecimalToNumber(evalAstDecimal(args[3], variables, angleUnit, enforce100Limit), enforce100Limit))))
          : 1e-10;
        const bodyNode = args[0];
        const fn = (xVal: number) =>
          finalizeDecimalToNumber(
            evalAstDecimal(bodyNode, { ...variables, X: xVal }, angleUnit, enforce100Limit),
            enforce100Limit
          );
        return checkRangeD(toD(numericalIntegral(fn, a, b, tol)), enforce100Limit);
      }

      if (name === 'diff') {
        requireArity(name, args, 2, 2, node.pos);
        const x0 = finalizeDecimalToNumber(evalAstDecimal(args[1], variables, angleUnit, enforce100Limit), enforce100Limit);
        const bodyNode = args[0];
        const fn = (xVal: number) =>
          finalizeDecimalToNumber(
            evalAstDecimal(bodyNode, { ...variables, X: xVal }, angleUnit, enforce100Limit),
            enforce100Limit
          );
        return checkRangeD(toD(numericalDerivative(fn, x0)), enforce100Limit);
      }

      if (name === 'sum') {
        requireArity(name, args, 3, 3, node.pos);
        const a = finalizeDecimalToNumber(evalAstDecimal(args[1], variables, angleUnit, enforce100Limit), enforce100Limit);
        const b = finalizeDecimalToNumber(evalAstDecimal(args[2], variables, angleUnit, enforce100Limit), enforce100Limit);
        const bodyNode = args[0];
        const fn = (xVal: number) =>
          finalizeDecimalToNumber(
            evalAstDecimal(bodyNode, { ...variables, X: xVal }, angleUnit, enforce100Limit),
            enforce100Limit
          );
        return checkRangeD(toD(discreteSummation(fn, a, b)), enforce100Limit);
      }

      if (name === 'prod') {
        requireArity(name, args, 3, 3, node.pos);
        const a = finalizeDecimalToNumber(evalAstDecimal(args[1], variables, angleUnit, enforce100Limit), enforce100Limit);
        const b = finalizeDecimalToNumber(evalAstDecimal(args[2], variables, angleUnit, enforce100Limit), enforce100Limit);
        const bodyNode = args[0];
        const fn = (xVal: number) =>
          finalizeDecimalToNumber(
            evalAstDecimal(bodyNode, { ...variables, X: xVal }, angleUnit, enforce100Limit),
            enforce100Limit
          );
        return checkRangeD(toD(discreteProduct(fn, a, b)), enforce100Limit);
      }

      // Standard functions
      const ev = (i: number) => evalAstDecimal(args[i], variables, angleUnit, enforce100Limit);

      switch (name) {
        case 'sin':
          requireArity(name, args, 1, 1, node.pos);
          return sinD(ev(0), angleUnit);
        case 'cos':
          requireArity(name, args, 1, 1, node.pos);
          return cosD(ev(0), angleUnit);
        case 'tan':
          requireArity(name, args, 1, 1, node.pos);
          return tanD(ev(0), angleUnit);
        case 'asin':
        case 'Asin':
          requireArity(name, args, 1, 1, node.pos);
          return asinD(ev(0), angleUnit);
        case 'acos':
        case 'Acos':
          requireArity(name, args, 1, 1, node.pos);
          return acosD(ev(0), angleUnit);
        case 'atan':
        case 'Atan':
          requireArity(name, args, 1, 1, node.pos);
          return atanD(ev(0), angleUnit);
        case 'sinh':
          requireArity(name, args, 1, 1, node.pos);
          return checkRangeD(CalcDecimal.sinh(ev(0)), enforce100Limit);
        case 'cosh':
          requireArity(name, args, 1, 1, node.pos);
          return checkRangeD(CalcDecimal.cosh(ev(0)), enforce100Limit);
        case 'tanh':
          requireArity(name, args, 1, 1, node.pos);
          return checkRangeD(CalcDecimal.tanh(ev(0)), enforce100Limit);
        case 'asinh':
          requireArity(name, args, 1, 1, node.pos);
          return checkRangeD(CalcDecimal.asinh(ev(0)), enforce100Limit);
        case 'acosh': {
          requireArity(name, args, 1, 1, node.pos);
          const v = ev(0);
          if (v.lt(1)) throw new CalcError('MATH', 'Math ERROR', node.pos);
          return checkRangeD(CalcDecimal.acosh(v), enforce100Limit);
        }
        case 'atanh': {
          requireArity(name, args, 1, 1, node.pos);
          const v = ev(0);
          if (v.abs().gte(1)) throw new CalcError('MATH', 'Math ERROR', node.pos);
          return checkRangeD(CalcDecimal.atanh(v), enforce100Limit);
        }
        case 'ln': {
          requireArity(name, args, 1, 1, node.pos);
          const v = ev(0);
          if (v.lte(0)) throw new CalcError('MATH', 'Math ERROR', node.pos);
          return checkRangeD(CalcDecimal.ln(v), enforce100Limit);
        }
        case 'log': {
          requireArity(name, args, 1, 1, node.pos);
          const v = ev(0);
          if (v.lte(0)) throw new CalcError('MATH', 'Math ERROR', node.pos);
          return checkRangeD(CalcDecimal.log10(v), enforce100Limit);
        }
        case 'logBase': {
          requireArity(name, args, 2, 2, node.pos);
          const base = ev(0);
          const v = ev(1);
          if (base.lte(0) || base.eq(D_ONE) || v.lte(0)) {
            throw new CalcError('MATH', 'Math ERROR', node.pos);
          }
          return checkRangeD(CalcDecimal.ln(v).div(CalcDecimal.ln(base)), enforce100Limit);
        }
        case 'exp':
          requireArity(name, args, 1, 1, node.pos);
          return checkRangeD(CalcDecimal.exp(ev(0)), enforce100Limit);
        case 'frac': {
          requireArity(name, args, 2, 2, node.pos);
          const num = ev(0);
          const den = ev(1);
          if (den.isZero()) throw new CalcError('MATH', 'Math ERROR', node.pos);
          return checkRangeD(num.div(den), enforce100Limit);
        }
        case 'sqrt': {
          requireArity(name, args, 1, 1, node.pos);
          const v = ev(0);
          if (v.isNeg()) throw new CalcError('MATH', 'Math ERROR', node.pos);
          return checkRangeD(v.sqrt(), enforce100Limit);
        }
        case 'cbrt':
          requireArity(name, args, 1, 1, node.pos);
          return checkRangeD(CalcDecimal.cbrt(ev(0)), enforce100Limit);
        case 'nthRoot':
          requireArity(name, args, 2, 2, node.pos);
          return nthRootD(ev(0), ev(1));
        case 'abs':
        case 'Abs':
          requireArity(name, args, 1, 1, node.pos);
          return ev(0).abs();
        case 'fact':
          requireArity(name, args, 1, 1, node.pos);
          return factorialD(ev(0));
        case 'nPr':
          requireArity(name, args, 2, 2, node.pos);
          return nPrD(ev(0), ev(1));
        case 'nCr':
          requireArity(name, args, 2, 2, node.pos);
          return nCrD(ev(0), ev(1));
        case 'gcd':
          requireArity(name, args, 2, 2, node.pos);
          return gcdD(ev(0), ev(1));
        case 'lcm':
          requireArity(name, args, 2, 2, node.pos);
          return lcmD(ev(0), ev(1));
        case 'Rnd': {
          requireArity(name, args, 1, 1, node.pos);
          const v = evalAstDecimal(args[0], variables, angleUnit, enforce100Limit, numFormat);
          if (numFormat?.mode === 'FIX') {
            return v.toDecimalPlaces(Math.max(0, Math.min(9, numFormat.digits)));
          }
          if (numFormat?.mode === 'SCI') {
            const sig = numFormat.digits === 0 ? 10 : Math.max(1, Math.min(10, numFormat.digits));
            return v.toSignificantDigits(sig);
          }
          return v.toSignificantDigits(10);
        }
        case 'Ran':
          requireArity(name, args, 0, 0, node.pos);
          return toD(Math.floor(Math.random() * 1000) / 1000);
        case 'RanInt': {
          requireArity(name, args, 2, 2, node.pos);
          const a = ev(0).toNumber();
          const b = ev(1).toNumber();
          const lo = Math.ceil(Math.min(a, b));
          const hi = Math.floor(Math.max(a, b));
          if (lo > hi) throw new CalcError('MATH', 'Math ERROR', node.pos);
          return toD(Math.floor(Math.random() * (hi - lo + 1)) + lo);
        }
        default:
          throw new CalcError('SYNTAX', 'Syntax ERROR', node.pos);
      }
    }
  }
}

export function evaluateNumericDecimal(
  rawExpr: string,
  variables: VariableScope = DEFAULT_VARIABLES,
  angleUnit: AngleUnit = 'RAD',
  enforce100Limit = true
): DVal {
  const ast = parseExpression(rawExpr);
  return evalAstDecimal(ast, variables, angleUnit, enforce100Limit);
}

export function evaluateNumeric(
  rawExpr: string,
  variables: VariableScope = DEFAULT_VARIABLES,
  angleUnit: AngleUnit = 'RAD',
  enforce100Limit = true
): number {
  const d = evaluateNumericDecimal(rawExpr, variables, angleUnit, enforce100Limit);
  return finalizeDecimalToNumber(d, enforce100Limit);
}

export function evaluateComp(
  rawExpr: string,
  variables: VariableScope = DEFAULT_VARIABLES,
  angleUnit: AngleUnit = 'RAD',
  preferExact = true,
  numFormat?: NumberFormatConfig,
  preferMixedFrac = false
): CalcResult {
  try {
    // Handle Pol(x, y) and Rec(r, theta) directly just like real 580 (stores X, Y!)
    const trimmed = rawExpr.trim();
    const polMatch = trimmed.match(/^Pol\((.+)\)?$/);
    if (polMatch) {
      const ast = parseExpression(trimmed);
      if (ast.kind === 'call' && ast.name === 'Pol') {
        requireArity('Pol', ast.args, 2, 2, ast.pos);
        const x = finalizeDecimalToNumber(evalAstDecimal(ast.args[0], variables, angleUnit));
        const y = finalizeDecimalToNumber(evalAstDecimal(ast.args[1], variables, angleUnit));
        const { r, theta } = convertPol(x, y, angleUnit);
        const unitSym = angleUnit === 'DEG' ? '^\\circ' : angleUnit === 'GRAD' ? '^g' : '\\text{ rad}';
        return {
          raw: r,
          decimal: `r=${formatNumber(r, 10, numFormat)}, θ=${formatNumber(theta, 10, numFormat)}`,
          displayLatex: `\\begin{aligned} r &= ${formatNumberLatex(r, 10, numFormat)} \\\\ \\theta &= ${formatNumberLatex(theta, 10, numFormat)}${unitSym} \\end{aligned}`,
          extraVars: { X: r, Y: theta },
        };
      }
    }
    const recMatch = trimmed.match(/^Rec\((.+)\)?$/);
    if (recMatch) {
      const ast = parseExpression(trimmed);
      if (ast.kind === 'call' && ast.name === 'Rec') {
        requireArity('Rec', ast.args, 2, 2, ast.pos);
        const r = finalizeDecimalToNumber(evalAstDecimal(ast.args[0], variables, angleUnit));
        const th = finalizeDecimalToNumber(evalAstDecimal(ast.args[1], variables, angleUnit));
        const { x, y } = convertRec(r, th, angleUnit);
        return {
          raw: x,
          decimal: `x=${formatNumber(x, 10, numFormat)}, y=${formatNumber(y, 10, numFormat)}`,
          displayLatex: `\\begin{aligned} x &= ${formatNumberLatex(x, 10, numFormat)} \\\\ y &= ${formatNumberLatex(y, 10, numFormat)} \\end{aligned}`,
          extraVars: { X: x, Y: y },
        };
      }
    }

    const ast = parseExpression(rawExpr);
    const val = finalizeDecimalToNumber(evalAstDecimal(ast, variables, angleUnit, true, numFormat));
    const decimal = formatNumber(val, 10, numFormat);
    const symbolicExact = tryEvaluateAstExact(ast, variables, angleUnit);
    const exactLatex = symbolicExact ?? toExactLatex(val) ?? undefined;
    const mixedLatex = preferMixedFrac ? toMixedFractionLatex(val) : null;
    const chosenExact = mixedLatex ?? exactLatex;
    const displayLatex = preferExact && chosenExact ? chosenExact : formatNumberLatex(val, 10, numFormat);
    return {
      raw: val,
      decimal,
      exactLatex,
      displayLatex,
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

export function solveExpressionForX(
  equationExpr: string,
  x0: number,
  variables: VariableScope = DEFAULT_VARIABLES,
  angleUnit: AngleUnit = 'RAD',
  targetVar: VariableName = 'X',
  numFormat?: NumberFormatConfig
): CalcResult {
  try {
    const parts = equationExpr.split('=');
    const lhs = parts[0]?.trim();
    const rhs = parts.length > 1 ? parts.slice(1).join('=').trim() : '0';
    if (!lhs) throw new CalcError('SYNTAX', 'Syntax ERROR', 0);

    // Pre-parse both sides once (fast + catches syntax errors immediately!)
    const lhsAst = parseExpression(lhs);
    const rhsAst = parseExpression(rhs || '0');

    const fn = (v: number) => {
      const scope = { ...variables, [targetVar]: v };
      return (
        finalizeDecimalToNumber(evalAstDecimal(lhsAst, scope, angleUnit)) -
        finalizeDecimalToNumber(evalAstDecimal(rhsAst, scope, angleUnit))
      );
    };

    const { root, residual } = solveNumerical(fn, x0);
    const decimal = formatNumber(root, 10, numFormat);
    const exactLatex = toExactLatex(root) ?? undefined;
    const cleanedRes = Math.abs(residual) < 1e-10 ? 0 : residual;
    const resStr = formatNumber(cleanedRes, 4);
    const varLabel = targetVar === 'X' ? 'x' : targetVar;

    return {
      raw: root,
      decimal,
      exactLatex,
      displayLatex: `\\begin{aligned} ${varLabel} &= ${formatNumberLatex(root, 10, numFormat)} \\\\ \\text{L}-\\text{R} &= ${resStr} \\end{aligned}`,
    };
  } catch (err) {
    const ce = toCalcError(err, 'CANT_SOLVE');
    return {
      raw: NaN,
      decimal: ce.message,
      displayLatex: `\\text{${ce.message}}`,
      error: ce.message,
      errorPos: ce.position,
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
  const x = Math.abs(Math.cos(rad)) < 1e-15 ? 0 : r * Math.cos(rad);
  const y = Math.abs(Math.sin(rad)) < 1e-15 ? 0 : r * Math.sin(rad);
  return { x, y };
}
