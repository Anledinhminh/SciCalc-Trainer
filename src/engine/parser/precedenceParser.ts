// Clean-room 10-level 580-class Precedence Recursive-Descent Parser
// Priority sequence (high -> low):
//   1. Parentheses & function calls with (...)
//   2. Type A postfix functions (x², x³, x!, %, DMS ° ' ") & tight ×10^x (SCI_EXP)
//   3. Powers (x^y, right-associative) & prefix trig/log without parens (e.g. sin 2x, sin²(x))
//   4. Fractions (frac(a,b))
//   5. Unary sign (+ / -)
//   6. Implicit / abbreviated multiplication (2π, 2(3), 2X, 2√3, XY) -> HIGHER than ÷/×!
//   7. Permutations / Combinations / Polar angle (nPr, nCr, ∠)
//   8. Explicit multiplication & division (×, ÷)
//   9. Addition & subtraction (+, -)
// Max nesting depth enforced at 24 -> Stack ERROR.

import { CalcError } from './errors';
import {
  FUNCTION_NAMES,
  tokenizeExpression,
  type Token,
  type TokenType,
} from './tokenizer';

export type ExprNode =
  | { kind: 'number'; value: string; pos: number; end: number }
  | { kind: 'var'; name: string; pos: number; end: number }
  | { kind: 'unary'; op: '+' | '-'; operand: ExprNode; pos: number; end: number }
  | { kind: 'postfix'; op: '!' | '%' | 'sqr' | 'cube'; operand: ExprNode; pos: number; end: number }
  | { kind: 'dms'; deg: ExprNode; min?: ExprNode; sec?: ExprNode; pos: number; end: number }
  | { kind: 'sciExp'; mantissa: ExprNode; exponent: ExprNode; pos: number; end: number }
  | {
      kind: 'binary';
      op: '+' | '-' | '*' | '/' | '^' | 'impMul' | 'nPr' | 'nCr' | 'polar';
      left: ExprNode;
      right: ExprNode;
      pos: number;
      end: number;
    }
  | { kind: 'call'; name: string; args: ExprNode[]; pos: number; end: number };

const MAX_STACK_DEPTH = 24;

const UNARY_PREFIX_FUNCS = new Set([
  'sin', 'cos', 'tan', 'asin', 'acos', 'atan',
  'Asin', 'Acos', 'Atan',
  'sinh', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh',
  'sqrt', 'cbrt', 'abs', 'Abs', 'ln', 'log', 'exp',
  'conj', 'Conjg', 'arg', 'Arg', 'ReP', 'ImP', 'Rnd',
]);

export function parseExpression(raw: string): ExprNode {
  const tokens = tokenizeExpression(raw);
  let idx = 0;
  let depth = 0;

  const peek = (offset = 0): Token => tokens[Math.min(idx + offset, tokens.length - 1)];
  const consume = (): Token => tokens[idx++];

  const enterDepth = (tok: Token) => {
    depth++;
    if (depth > MAX_STACK_DEPTH) {
      throw new CalcError('STACK', 'Stack ERROR', tok.pos, tok.end - tok.pos);
    }
  };
  const exitDepth = () => {
    depth--;
  };

  // Level 9: + / -
  function parseAddSub(): ExprNode {
    let left = parseMulDiv();
    while (peek().type === 'PLUS' || peek().type === 'MINUS') {
      const opTok = consume();
      const right = parseMulDiv();
      left = {
        kind: 'binary',
        op: opTok.type === 'PLUS' ? '+' : '-',
        left,
        right,
        pos: left.pos,
        end: right.end,
      };
    }
    return left;
  }

  // Level 8: Explicit * / /
  function parseMulDiv(): ExprNode {
    let left = parseCombPolar();
    while (peek().type === 'MUL' || peek().type === 'DIV') {
      const opTok = consume();
      const right = parseCombPolar();
      left = {
        kind: 'binary',
        op: opTok.type === 'MUL' ? '*' : '/',
        left,
        right,
        pos: left.pos,
        end: right.end,
      };
    }
    return left;
  }

  // Level 7: nPr, nCr, polar ∠ (higher than explicit ×/÷, lower than implicit mult or same tier)
  function parseCombPolar(): ExprNode {
    let left = parseImplicitMul();
    while (peek().type === 'NPR' || peek().type === 'NCR' || peek().type === 'ANGLE') {
      const opTok = consume();
      const right = parseImplicitMul();
      const op = opTok.type === 'NPR' ? 'nPr' : opTok.type === 'NCR' ? 'nCr' : 'polar';
      left = {
        kind: 'binary',
        op,
        left,
        right,
        pos: left.pos,
        end: right.end,
      };
    }
    return left;
  }

  function canStartImplicitFactor(t: Token): boolean {
    return t.type === 'LPAREN' || t.type === 'IDENT' || t.type === 'NUMBER';
  }

  // Level 6: Implicit / abbreviated multiplication (2π, 2(3), 2X, 2√3, XY)
  // Crucially HIGHER priority than explicit ÷ and ×!
  function parseImplicitMul(stopAtPrefixFunc = false): ExprNode {
    let left = parseUnary();
    while (canStartImplicitFactor(peek())) {
      if (stopAtPrefixFunc && peek().type === 'IDENT' && FUNCTION_NAMES.has(peek().value)) {
        break;
      }
      // Never treat two consecutive raw numbers as implicit mult (e.g. "2 3" is syntax error)
      if (left.kind === 'number' && peek().type === 'NUMBER') {
        const bad = peek();
        throw new CalcError('SYNTAX', 'Syntax ERROR', bad.pos, bad.end - bad.pos);
      }
      // In implicit multiplication chains, parse the right factor at power/postfix level (no unary +/-)
      const right = parsePower();
      left = {
        kind: 'binary',
        op: 'impMul',
        left,
        right,
        pos: left.pos,
        end: right.end,
      };
    }
    return left;
  }

  // Level 5: Unary + / - (lower priority than ^ so -2^2 = -(2^2) = -4!)
  function parseUnary(): ExprNode {
    const t = peek();
    if (t.type === 'PLUS' || t.type === 'MINUS') {
      consume();
      enterDepth(t);
      const operand = parseUnary();
      exitDepth();
      return {
        kind: 'unary',
        op: t.type === 'PLUS' ? '+' : '-',
        operand,
        pos: t.pos,
        end: operand.end,
      };
    }
    return parsePower();
  }

  // Level 3: Power ^ (right-associative: 2^3^2 = 2^(3^2) = 512, and allows unary minus in exponent: 2^-3)
  function parsePower(): ExprNode {
    let left = parseSciExp();
    if (peek().type === 'POW') {
      const powTok = consume();
      enterDepth(powTok);
      const right = parseUnary();
      exitDepth();
      left = {
        kind: 'binary',
        op: '^',
        left,
        right,
        pos: left.pos,
        end: right.end,
      };
    }
    return left;
  }

  // Level 2B: Tight scientific exponent ×10^x (6 ÷ 2×10^3 = 6 ÷ (2×10^3) = 0.003!)
  function parseSciExp(): ExprNode {
    let left = parsePostfix();
    if (peek().type === 'SCI_EXP') {
      const expTok = consume();
      enterDepth(expTok);
      // Exponent can be signed unary integer/expression, e.g. 2×10^-3 or 2×10^(3)
      const exponent = parseUnary();
      exitDepth();
      left = {
        kind: 'sciExp',
        mantissa: left,
        exponent,
        pos: left.pos,
        end: exponent.end,
      };
    }
    return left;
  }

  // Level 2A: Postfix operators (!, %, ², ³, DMS ° ' ")
  function parsePostfix(): ExprNode {
    let node = parsePrimary();

    while (true) {
      const t = peek();
      if (t.type === 'BANG') {
        consume();
        node = { kind: 'postfix', op: '!', operand: node, pos: node.pos, end: t.end };
        continue;
      }
      if (t.type === 'PERCENT') {
        consume();
        node = { kind: 'postfix', op: '%', operand: node, pos: node.pos, end: t.end };
        continue;
      }
      if (t.type === 'SUP_TWO') {
        consume();
        node = { kind: 'postfix', op: 'sqr', operand: node, pos: node.pos, end: t.end };
        continue;
      }
      if (t.type === 'SUP_THREE') {
        consume();
        node = { kind: 'postfix', op: 'cube', operand: node, pos: node.pos, end: t.end };
        continue;
      }
      if (t.type === 'DEG_SYM') {
        consume();
        let min: ExprNode | undefined;
        let sec: ExprNode | undefined;
        let endPos = t.end;

        // Optional minutes: e.g. 30°15' or 30°15° (on 580 pressing °'" repeatedly produces ° ° °!)
        if (peek().type === 'NUMBER' || peek().type === 'LPAREN') {
          const nextNum = parsePrimary();
          if (peek().type === 'MIN_SYM' || peek().type === 'DEG_SYM') {
            const mTok = consume();
            min = nextNum;
            endPos = mTok.end;

            // Optional seconds: e.g. 20" or 20°
            if (peek().type === 'NUMBER' || peek().type === 'LPAREN') {
              const secNum = parsePrimary();
              if (peek().type === 'SEC_SYM' || peek().type === 'DEG_SYM' || peek().type === 'MIN_SYM') {
                const sTok = consume();
                sec = secNum;
                endPos = sTok.end;
              } else {
                sec = secNum;
                endPos = secNum.end;
              }
            }
          } else {
            // Bare number right after ° without minute symbol: treat as minutes (standard 580 shorthand: 30°15)
            min = nextNum;
            endPos = nextNum.end;
          }
        }
        node = { kind: 'dms', deg: node, min, sec, pos: node.pos, end: endPos };
        continue;
      }
      break;
    }

    return node;
  }

  // Level 1: Primary (Number, Variable, Parenthesized, Function call including sin²(x) and sin 2x)
  function parsePrimary(): ExprNode {
    const t = peek();

    if (t.type === 'NUMBER') {
      consume();
      return { kind: 'number', value: t.value, pos: t.pos, end: t.end };
    }

    if (t.type === 'LPAREN') {
      const openTok = consume();
      enterDepth(openTok);
      if (peek().type === 'RPAREN') {
        throw new CalcError('SYNTAX', 'Syntax ERROR', openTok.pos, 2);
      }
      const inner = parseAddSub();
      if (peek().type === 'RPAREN') {
        const closeTok = consume();
        exitDepth();
        return { ...inner, pos: openTok.pos, end: closeTok.end };
      }
      // Authentic 580 auto-closes trailing missing ')' at EOF!
      if (peek().type === 'EOF') {
        exitDepth();
        return inner;
      }
      const bad = peek();
      throw new CalcError('SYNTAX', 'Syntax ERROR', bad.pos, Math.max(1, bad.end - bad.pos));
    }

    if (t.type === 'IDENT') {
      consume();

      if (FUNCTION_NAMES.has(t.value)) {
        // Support sin²(x), sin³(x), or sin^2(x) notation!
        let trigPow: ExprNode | null = null;
        if (peek().type === 'SUP_TWO') {
          const s2 = consume();
          trigPow = { kind: 'number', value: '2', pos: s2.pos, end: s2.end };
        } else if (peek().type === 'SUP_THREE') {
          const s3 = consume();
          trigPow = { kind: 'number', value: '3', pos: s3.pos, end: s3.end };
        } else if (peek().type === 'POW') {
          consume();
          trigPow = parseUnary();
        }

        // Standard function call with parentheses: fn(arg1, arg2, ...)
        if (peek().type === 'LPAREN') {
          const openTok = consume();
          enterDepth(openTok);
          const args: ExprNode[] = [];
          if (peek().type !== 'RPAREN' && peek().type !== 'EOF') {
            args.push(parseAddSub());
            while (peek().type === 'COMMA') {
              consume();
              args.push(parseAddSub());
            }
          }
          let endPos = peek().pos;
          if (peek().type === 'RPAREN') {
            endPos = consume().end;
          } else if (peek().type !== 'EOF') {
            const bad = peek();
            throw new CalcError('SYNTAX', 'Syntax ERROR', bad.pos, Math.max(1, bad.end - bad.pos));
          }
          exitDepth();

          const callNode: ExprNode = {
            kind: 'call',
            name: t.value,
            args,
            pos: t.pos,
            end: endPos,
          };

          if (trigPow) {
            return {
              kind: 'binary',
              op: '^',
              left: callNode,
              right: trigPow,
              pos: t.pos,
              end: endPos,
            };
          }
          return callNode;
        }

        // Zero-arg Ran without parens? Usually Ran() has parens, allow Ran as 0-arg if at end
        if (t.value === 'Ran') {
          return { kind: 'call', name: 'Ran', args: [], pos: t.pos, end: t.end };
        }

        // Prefix Type-B function without parentheses: e.g. sin 2x, cos pi, √3 (stops before another prefix func like sin 30 cos 60!)
        if (UNARY_PREFIX_FUNCS.has(t.value)) {
          enterDepth(t);
          const arg = parseImplicitMul(true);
          exitDepth();
          const callNode: ExprNode = {
            kind: 'call',
            name: t.value,
            args: [arg],
            pos: t.pos,
            end: arg.end,
          };
          if (trigPow) {
            return {
              kind: 'binary',
              op: '^',
              left: callNode,
              right: trigPow,
              pos: t.pos,
              end: arg.end,
            };
          }
          return callNode;
        }

        throw new CalcError('SYNTAX', 'Syntax ERROR', t.pos, t.end - t.pos);
      }

      // Variable / constant
      return { kind: 'var', name: t.value, pos: t.pos, end: t.end };
    }

    throw new CalcError('SYNTAX', 'Syntax ERROR', t.pos, Math.max(1, t.end - t.pos));
  }

  if (peek().type === 'EOF') {
    throw new CalcError('SYNTAX', 'Syntax ERROR', 0, 0);
  }

  const ast = parseAddSub();
  const leftover = peek();
  if (leftover.type !== 'EOF') {
    throw new CalcError('SYNTAX', 'Syntax ERROR', leftover.pos, Math.max(1, leftover.end - leftover.pos));
  }

  return ast;
}

/**
 * Extracts all free variables (A–F, M, X, Y) appearing in an expression in order of first appearance,
 * excluding variables bound inside int/diff/sum/prod (which bind X).
 */
export function extractVariables(raw: string): Array<'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'M' | 'X' | 'Y'> {
  const validVars = new Set(['A', 'B', 'C', 'D', 'E', 'F', 'M', 'X', 'Y']);
  const found: Array<'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'M' | 'X' | 'Y'> = [];
  const seen = new Set<string>();

  const addVar = (v: string) => {
    const upper = v === 'x' ? 'X' : v === 'y' ? 'Y' : v;
    if (validVars.has(upper) && !seen.has(upper)) {
      seen.add(upper);
      found.push(upper as 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'M' | 'X' | 'Y');
    }
  };

  function walk(node: ExprNode, boundX: boolean) {
    switch (node.kind) {
      case 'var':
        if ((node.name === 'X' || node.name === 'x') && boundX) return;
        addVar(node.name);
        return;
      case 'unary':
      case 'postfix':
        walk(node.operand, boundX);
        return;
      case 'dms':
        walk(node.deg, boundX);
        if (node.min) walk(node.min, boundX);
        if (node.sec) walk(node.sec, boundX);
        return;
      case 'sciExp':
        walk(node.mantissa, boundX);
        walk(node.exponent, boundX);
        return;
      case 'binary':
        walk(node.left, boundX);
        walk(node.right, boundX);
        return;
      case 'call':
        if (node.name === 'int' || node.name === 'sum' || node.name === 'prod') {
          if (node.args[0]) walk(node.args[0], true);
          for (let i = 1; i < node.args.length; i++) walk(node.args[i], boundX);
        } else if (node.name === 'diff') {
          if (node.args[0]) walk(node.args[0], true);
          if (node.args[1]) walk(node.args[1], boundX);
        } else {
          for (const a of node.args) walk(a, boundX);
        }
        return;
      case 'number':
        return;
    }
  }

  try {
    // Handle equation LHS = RHS for SOLVE and multi-statement ':' for CALC
    const parts = raw.split(/[=:]/);
    for (const p of parts) {
      if (p.trim()) {
        walk(parseExpression(p), false);
      }
    }
  } catch {
    // Fallback regex scan if partially typed
    const matches = raw.match(/\b([A-FMXY])\b/g) ?? [];
    for (const m of matches) addVar(m);
  }

  return found;
}

export type { TokenType };
