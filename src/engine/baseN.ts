import type { NumberBase } from '../types/calculator';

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

/**
 * Evaluates a Base-N expression in 32-bit signed integer arithmetic
 * with support for +, -, *, /, AND, OR, XOR, XNOR, NOT, NEG, and parentheses.
 */
export function evaluateBaseN(rawExpr: string, base: NumberBase): BaseNResult {
  try {
    const radix = RADIX[base];
    const expr = rawExpr.trim().toUpperCase();
    if (!expr) return formatBaseN(0);

    // Tokenize
    const tokens: string[] = [];
    let i = 0;
    while (i < expr.length) {
      if (/\s/.test(expr[i])) {
        i++;
        continue;
      }
      if ('()+-*/'.includes(expr[i])) {
        tokens.push(expr[i]);
        i++;
        continue;
      }
      if (expr[i] === '×') {
        tokens.push('*');
        i++;
        continue;
      }
      if (expr[i] === '÷') {
        tokens.push('/');
        i++;
        continue;
      }

      // Check keywords first
      const rest = expr.slice(i);
      const kwMatch = rest.match(/^(XNOR|XOR|AND|OR|NOT|NEG)\b/);
      if (kwMatch) {
        tokens.push(kwMatch[1]);
        i += kwMatch[1].length;
        continue;
      }

      // Number literal in current base
      const numMatch = rest.match(/^[0-9A-F]+/);
      if (numMatch) {
        const lit = numMatch[0];
        const validRegex =
          base === 'BIN'
            ? /^[01]+$/
            : base === 'OCT'
            ? /^[0-7]+$/
            : base === 'DEC'
            ? /^[0-9]+$/
            : /^[0-9A-F]+$/;
        if (!validRegex.test(lit)) {
          throw new Error(`Invalid ${base} digit: ${lit}`);
        }
        const parsed = parseInt(lit, radix);
        if (!Number.isFinite(parsed)) throw new Error('Math ERROR');
        tokens.push(`NUM:${parsed | 0}`);
        i += lit.length;
        continue;
      }

      throw new Error('Syntax ERROR');
    }

    // Recursive descent parser with proper precedence:
    // OR / XOR / XNOR < AND < + / - < * / / < unary (-, NOT, NEG) < primary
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
        left = op === '+' ? (left + right) | 0 : (left - right) | 0;
      }
      return left;
    }

    function parseMulDiv(): number {
      let left = parseUnary();
      while (peek() === '*' || peek() === '/') {
        const op = consume();
        const right = parseUnary();
        if (op === '*') {
          left = Math.imul(left, right) | 0;
        } else {
          if (right === 0) throw new Error('Math ERROR');
          left = Math.trunc(left / right) | 0;
        }
      }
      return left;
    }

    function parseUnary(): number {
      if (peek() === '-' || peek() === 'NEG') {
        consume();
        return (-parseUnary()) | 0;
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
      if (!tok) throw new Error('Syntax ERROR');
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
      throw new Error('Syntax ERROR');
    }

    const val = parseOr();
    if (pos !== tokens.length) throw new Error('Syntax ERROR');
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
