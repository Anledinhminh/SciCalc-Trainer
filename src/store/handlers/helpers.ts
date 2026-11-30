import type { KeyId } from '../../types/keyIds';
import type { AngleUnit, CalculatorMode, DistType, EqnSubMode } from '../../types/calculator';
import { evaluateNumeric, insertFractionSmart, type VariableScope } from '../../engine';

export function formatDmsLatex(val: number): string {
  const sign = val < 0 ? '-' : '';
  const abs = Math.abs(val);
  const deg = Math.floor(abs);
  const minFloat = (abs - deg) * 60;
  const min = Math.floor(minFloat);
  const sec = Number(((minFloat - min) * 60).toFixed(2));
  return `${sign}${deg}^\\circ\\, ${min}'\\, ${sec}''`;
}

/**
 * Evaluates a numeric or expression string (e.g. "1/3", "sqrt(2)", "pi/6", "-2.5", "1e-5")
 * safely for coefficient, matrix cell, vector cell, table range, dist param, and CALC/SOLVE prompts.
 */
export function parseExprInput(
  raw: string,
  variables: VariableScope,
  angleUnit: AngleUnit,
  fallback = 0
): number {
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  if (/^[+-]?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(trimmed)) {
    const n = Number(trimmed);
    if (Number.isFinite(n)) return n;
  }
  return evaluateNumeric(trimmed, variables, angleUnit);
}

export function getEqnCoeffCount(subMode: EqnSubMode): number {
  switch (subMode) {
    case 'SIMUL_2': return 6;
    case 'SIMUL_3': return 12;
    case 'SIMUL_4': return 20;
    case 'POLY_2': return 3;
    case 'POLY_3': return 4;
    case 'POLY_4': return 5;
  }
}

export function getDistParamKeys(distType: DistType): { keys: string[]; defaults: Record<string, string> } {
  switch (distType) {
    case 'NORMAL_PD': return { keys: ['x', 'sigma', 'mu'], defaults: { x: '0', sigma: '1', mu: '0' } };
    case 'NORMAL_CD': return { keys: ['lower', 'upper', 'sigma', 'mu'], defaults: { lower: '-1.96', upper: '1.96', sigma: '1', mu: '0' } };
    case 'INV_NORMAL': return { keys: ['area', 'sigma', 'mu'], defaults: { area: '0.95', sigma: '1', mu: '0' } };
    case 'BINOMIAL_PD':
    case 'BINOMIAL_CD': return { keys: ['k', 'n', 'p'], defaults: { k: '2', n: '10', p: '0.5' } };
    case 'POISSON_PD':
    case 'POISSON_CD': return { keys: ['k', 'lambda'], defaults: { k: '3', lambda: '2' } };
    case 'STUDENT_T_CD': return { keys: ['lower', 'upper', 'df'], defaults: { lower: '-2', upper: '2', df: '10' } };
    case 'STUDENT_T_INV': return { keys: ['area', 'df'], defaults: { area: '0.975', df: '10' } };
  }
}

export function keyToChar(keyId: KeyId): string | null {
  switch (keyId) {
    case 'KEY_0': return '0';
    case 'KEY_1': return '1';
    case 'KEY_2': return '2';
    case 'KEY_3': return '3';
    case 'KEY_4': return '4';
    case 'KEY_5': return '5';
    case 'KEY_6': return '6';
    case 'KEY_7': return '7';
    case 'KEY_8': return '8';
    case 'KEY_9': return '9';
    case 'KEY_DOT': return '.';
    case 'KEY_NEG':
    case 'KEY_SUB': return '-';
    default: return null;
  }
}

export const CHAIN_OPERATORS: ReadonlySet<KeyId> = new Set([
  'KEY_ADD', 'KEY_SUB', 'KEY_MUL', 'KEY_DIV', 'KEY_SQR', 'KEY_POW',
]);

export function keyToExpressionToken(
  keyId: KeyId,
  shift: boolean,
  alpha: boolean,
  mode: CalculatorMode
): string | null {
  if (alpha) {
    switch (keyId) {
      case 'KEY_CALC': return '=';
      case 'KEY_INT': return ':';
      case 'KEY_ANS': return 'PreAns';
      case 'KEY_NEG': return 'A';
      case 'KEY_ABS': return 'B';
      case 'KEY_LOG': return 'C';
      case 'KEY_SIN': return 'D';
      case 'KEY_COS': return 'E';
      case 'KEY_TAN': return 'F';
      case 'KEY_RPAREN': return 'X';
      case 'KEY_SD': return 'Y';
      case 'KEY_MPLUS': return 'M';
      case 'KEY_EXP': return 'e';
      case 'KEY_I': return 'i';
      default: break;
    }
  }
  if (shift) {
    switch (keyId) {
      case 'KEY_INT': return 'diff(';
      case 'KEY_LOGBASE': return 'sum(';
      case 'KEY_SIN': return 'asin(';
      case 'KEY_COS': return 'acos(';
      case 'KEY_TAN': return 'atan(';
      case 'KEY_LOG': return '10^(';
      case 'KEY_LN': return 'e^(';
      case 'KEY_SQRT': return 'cbrt(';
      case 'KEY_SQR': return '^3';
      case 'KEY_POW': return '^(-1)';
      case 'KEY_SIGMA': return 'prod(';
      case 'KEY_I': return '∠';
      case 'KEY_LPAREN': return '!';
      case 'KEY_RPAREN': return ',';
      case 'KEY_ANS': return '%';
      case 'KEY_DIV': return '𝐂';
      case 'KEY_MUL': return '𝐏';
      case 'KEY_ADD': return 'Pol(';
      case 'KEY_SUB': return 'Rec(';
      case 'KEY_0': return 'Rnd(';
      case 'KEY_PI': return 'e';
      case 'KEY_DOT': return ',';
      case 'KEY_EXP': return 'pi';
      default: break;
    }
  }
  switch (keyId) {
    case 'KEY_0': return '0';
    case 'KEY_1': return '1';
    case 'KEY_2': return '2';
    case 'KEY_3': return '3';
    case 'KEY_4': return '4';
    case 'KEY_5': return '5';
    case 'KEY_6': return '6';
    case 'KEY_7': return '7';
    case 'KEY_8': return '8';
    case 'KEY_9': return '9';
    case 'KEY_DOT': return '.';
    case 'KEY_EXP': return '×10^';
    case 'KEY_NEG': return '-';
    case 'KEY_ADD': return '+';
    case 'KEY_SUB': return '-';
    case 'KEY_MUL': return '*';
    case 'KEY_DIV': return '/';
    case 'KEY_LPAREN': return '(';
    case 'KEY_RPAREN': return ')';
    case 'KEY_COMMA': return ',';
    case 'KEY_EQ': return '=';
    case 'KEY_ANS': return 'Ans';
    case 'KEY_X': return 'X';
    case 'KEY_Y': return 'Y';
    case 'KEY_A': return 'A';
    case 'KEY_B': return 'B';
    case 'KEY_C': return 'C';
    case 'KEY_D': return 'D';
    case 'KEY_E': return 'E';
    case 'KEY_F': return 'F';
    case 'KEY_I': return mode === 'CMPLX' ? 'i' : null;
    case 'KEY_PI': return 'pi';
    case 'KEY_E_CONST': return 'e';
    case 'KEY_FRAC': return 'frac(';
    case 'KEY_SQRT': return 'sqrt(';
    case 'KEY_SQR': return '^2';
    case 'KEY_POW': return '^(';
    case 'KEY_LOG': return 'log(';
    case 'KEY_LOGBASE': return 'logBase(';
    case 'KEY_LN': return 'ln(';
    case 'KEY_SIN': return 'sin(';
    case 'KEY_COS': return 'cos(';
    case 'KEY_TAN': return 'tan(';
    case 'KEY_ABS': return 'abs(';
    case 'KEY_INT': return 'int(';
    case 'KEY_DIFF': return 'diff(';
    case 'KEY_SIGMA': return 'sum(';
    default: return null;
  }
}

export function appendExprBufferKey(
  cur: string,
  keyId: KeyId,
  shift: boolean,
  alpha: boolean
): string | null {
  if (keyId === 'KEY_FRAC' && !shift && !alpha) {
    const ed = insertFractionSmart(cur, cur.length);
    return ed.expression.endsWith(',)') ? ed.expression.slice(0, -1) : ed.expression;
  }
  if (keyId === 'KEY_EXP' && !shift && !alpha) {
    return cur + '×10^';
  }
  const tok = keyToExpressionToken(keyId, shift, alpha, 'COMP');
  return tok ? cur + tok : null;
}

export function nextDmsSymbol(expr: string, cursorPos: number): string {
  const before = expr.slice(0, cursorPos);
  const lastDeg = before.lastIndexOf('°');
  const lastMin = before.lastIndexOf("'");
  const lastOp = Math.max(
    before.lastIndexOf('+'),
    before.lastIndexOf('-'),
    before.lastIndexOf('*'),
    before.lastIndexOf('/'),
    before.lastIndexOf('('),
    before.lastIndexOf(',')
  );
  if (lastMin > lastDeg && lastMin > lastOp) return '"';
  if (lastDeg > lastOp) return "'";
  return '°';
}
