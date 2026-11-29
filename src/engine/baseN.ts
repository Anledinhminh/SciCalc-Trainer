import type { NumberBase } from '../types/calculator';
import { CalcError } from './parser/errors';

export interface BaseNResult {
  value32: number; // signed 32-bit integer
  dec: string;
  hex: string;
  bin: string;
  oct: string;
  error?: string;
}

const RADIX: Record<NumberBase, number> = {
  DEC: 10,
  HEX: 16,
  BIN: 2,
  OCT: 8,
};

const INT32_MIN = -2147483648;
const INT32_MAX = 2147483647;

function formatUnsigned32(val32: number, radix: number): string {
  const u = val32 >>> 0;
  return u.toString(radix).toUpperCase();
}

export function formatBaseN(val32: number): BaseNResult {
  const signed = val32 | 0;
  return {
    value32: signed,
    dec: String(signed),
    hex: formatUnsigned32(signed, 16),
    bin: formatUnsigned32(signed, 2),
    oct: formatUnsigned32(signed, 8),
  };
}

function checkInt32(n: number): number {
  if (!Number.isFinite(n) || n < INT32_MIN || n > INT32_MAX) {
    throw new CalcError('MATH', 'Math ERROR');
  }
  return n | 0;
}

function parseLiteralInBase(lit: string, base: NumberBase): number {
  const validRegex =
    base === 'BIN'
      ? /^[01]+$/
      : base === 'OCT'
      ? /^[0-7]+$/
      : base === 'DEC'
      ? /^[0-9]+$/
      : /^[0-9A-F]+$/;

  if (!validRegex.test(lit)) {
    throw new CalcError('SYNTAX', 'Syntax ERROR');
  }
  const parsed = parseInt(lit, RADIX[base]);
  if (!Number.isFinite(parsed)) throw new CalcError('MATH', 'Math ERROR');
  if (base === 'DEC') {
    if (parsed > INT32_MAX) throw new CalcError('MATH', 'Math ERROR');
    return parsed | 0;
  }
  // HEX / BIN / OCT allow full 32-bit unsigned bit patterns 0..0xFFFFFFFF -> signed two's complement
  if (parsed > 0xffffffff) throw new CalcError('MATH', 'Math ERROR');
  return parsed | 0;
}

/**
 * Evaluates a Base-N expression in authentic 32-bit signed integer arithmetic:
 * - Mixed-base prefixes: d (DEC), h (HEX), b (BIN), o (OCT) e.g. "hFF + b1010 + d5"
 * - Operators: +, -, *, /, AND, OR, XOR, XNOR, NOT, NEG, Ans, parentheses
 * - Authentic 32-bit signed overflow checking -> Math ERROR!
 */
export function evaluateBaseN(
  rawExpr: string,
  base: NumberBase,
  ans32 = 0
): BaseNResult {
  try {
    const raw = rawExpr.trim();
    if (!raw) return formatBaseN(0);

    const tokens: string[] = [];
    let i = 0;
    while (i < raw.length) {
      if (/\s/.test(raw[i])) {
        i++;
        continue;
      }
      const ch = raw[i];
      if ('()+-*/'.includes(ch)) {
        tokens.push(ch);
        i++;
        continue;
      }
      if (ch === '×') {
        tokens.push('*');
        i++;
        continue;
      }
      if (ch === '÷') {
        tokens.push('/');
        i++;
        continue;
      }
      if (ch === '−') {
        tokens.push('-');
        i++;
        continue;
      }

      const rest = raw.slice(i);
      const restUpper = rest.toUpperCase();

      // Ans token
      if (/^ANS\b/.test(restUpper)) {
        tokens.push(`NUM:${ans32 | 0}`);
        i += 3;
        continue;
      }

      // Keywords first
      const kwMatch = restUpper.match(/^(XNOR|XOR|AND|OR|NOT|NEG)\b/);
      if (kwMatch) {
        tokens.push(kwMatch[1]);
        i += kwMatch[1].length;
        continue;
      }

      // Explicit mixed-base prefixes (lowercase d/h/b/o followed by digits/hex, e.g. hFF, b1010, d15, o77)
      // Must check BEFORE hex literal so "hFF" and "b101" work in any active base!
      const prefixMatch = rest.match(/^([dhbo])([0-9A-Fa-f]+)/);
      if (prefixMatch && !(base === 'HEX' && (prefixMatch[1] === 'b' || prefixMatch[1] === 'd') && /^[0-9A-F]+$/.test(rest.slice(0, prefixMatch[0].length)))) {
        const pChar = prefixMatch[1];
        const digits = prefixMatch[2].toUpperCase();
        const targetBase: NumberBase =
          pChar === 'd' ? 'DEC' : pChar === 'h' ? 'HEX' : pChar === 'b' ? 'BIN' : 'OCT';
        const val = parseLiteralInBase(digits, targetBase);
        tokens.push(`NUM:${val}`);
        i += prefixMatch[0].length;
        continue;
      }

      // Also support explicit prefix with uppercase H/O (e.g. HFF, O77) or prefixed b/d when lowercase
      const lowerPrefix = rest.match(/^([dhbo])([0-9A-Fa-f]+)/);
      if (lowerPrefix) {
        const pChar = lowerPrefix[1];
        const digits = lowerPrefix[2].toUpperCase();
        const targetBase: NumberBase =
          pChar === 'd' ? 'DEC' : pChar === 'h' ? 'HEX' : pChar === 'b' ? 'BIN' : 'OCT';
        const val = parseLiteralInBase(digits, targetBase);
        tokens.push(`NUM:${val}`);
        i += lowerPrefix[0].length;
        continue;
      }

      // Number literal in active base
      const numMatch = restUpper.match(/^[0-9A-F]+/);
      if (numMatch) {
        const val = parseLiteralInBase(numMatch[0], base);
        tokens.push(`NUM:${val}`);
        i += numMatch[0].length;
        continue;
      }

      throw new CalcError('SYNTAX', 'Syntax ERROR');
    }

    // Precedence: OR / XOR / XNOR < AND < + / - < * / / < unary (-, NOT, NEG) < primary
    let pos = 0;
    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    function parseOr(): number {
      let left = parseAnd();
      while (peek() === 'OR' || peek() === 'XOR' || peek() === 'XNOR') {
        const op = consume();
        const right = parseAnd();
        if (op === 'OR') left = (left | right) | 0;
        else if (op === 'XOR') left = (left ^ right) | 0;
        else left = (~(left ^ right)) | 0;
      }
      return left;
    }

    function parseAnd(): number {
      let left = parseAddSub();
      while (peek() === 'AND') {
        consume();
        const right = parseAddSub();
        left = (left & right) | 0;
      }
      return left;
    }

    function parseAddSub(): number {
      let left = parseMulDiv();
      while (peek() === '+' || peek() === '-') {
        const op = consume();
        const right = parseMulDiv();
        const res = op === '+' ? left + right : left - right;
        left = checkInt32(res);
      }
      return left;
    }

    function parseMulDiv(): number {
      let left = parseUnary();
      while (peek() === '*' || peek() === '/') {
        const op = consume();
        const right = parseUnary();
        if (op === '*') {
          left = checkInt32(left * right);
        } else {
          if (right === 0) throw new CalcError('MATH', 'Math ERROR');
          left = checkInt32(Math.trunc(left / right));
        }
      }
      return left;
    }

    function parseUnary(): number {
      if (peek() === 'NEG') {
        consume();
        const v = parseUnary();
        // Bitwise two's complement negation
        return (-v) | 0;
      }
      if (peek() === '-') {
        consume();
        const v = parseUnary();
        return checkInt32(-v);
      }
      if (peek() === '+') {
        consume();
        return parseUnary() | 0;
      }
      if (peek() === 'NOT') {
        consume();
        return (~parseUnary()) | 0;
      }
      return parsePrimary();
    }

    function parsePrimary(): number {
      const tok = peek();
      if (!tok) throw new CalcError('SYNTAX', 'Syntax ERROR');
      if (tok === '(') {
        consume();
        const val = parseOr();
        if (peek() === ')') consume();
        return val;
      }
      if (tok.startsWith('NUM:')) {
        consume();
        return parseInt(tok.slice(4), 10) | 0;
      }
      throw new CalcError('SYNTAX', 'Syntax ERROR');
    }

    const val = parseOr();
    if (pos !== tokens.length) throw new CalcError('SYNTAX', 'Syntax ERROR');
    return formatBaseN(val);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Syntax ERROR';
    return {
      value32: 0,
      dec: msg,
      hex: msg,
      bin: msg,
      oct: msg,
      error: msg,
    };
  }
}
