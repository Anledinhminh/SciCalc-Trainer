// Clean-room expression tokenizer with exact source spans for Syntax ERROR -> Goto
import { CalcError } from './errors';

export type TokenType =
  | 'NUMBER'
  | 'IDENT'
  | 'PLUS'
  | 'MINUS'
  | 'MUL'
  | 'DIV'
  | 'POW'
  | 'SCI_EXP' // ×10^x tight scientific notation operator (higher priority than ÷!)
  | 'LPAREN'
  | 'RPAREN'
  | 'COMMA'
  | 'BANG' // !
  | 'PERCENT' // %
  | 'DEG_SYM' // °
  | 'MIN_SYM' // '
  | 'SEC_SYM' // "
  | 'NPR' // 𝐏 or nPr infix
  | 'NCR' // 𝐂 or nCr infix
  | 'ANGLE' // ∠
  | 'SUP_TWO' // ²
  | 'SUP_THREE' // ³
  | 'EOF';

export interface Token {
  type: TokenType;
  value: string;
  pos: number;
  end: number;
}

export const FUNCTION_NAMES = new Set([
  'sin', 'cos', 'tan', 'asin', 'acos', 'atan',
  'Asin', 'Acos', 'Atan',
  'sinh', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh',
  'sqrt', 'cbrt', 'nthRoot', 'abs', 'Abs', 'ln', 'log', 'logBase', 'exp',
  'frac', 'fact', 'nPr', 'nCr', 'gcd', 'lcm',
  'int', 'diff', 'sum', 'prod',
  'conj', 'Conjg', 'arg', 'Arg', 'ReP', 'ImP', 'Pol', 'Rec',
  'Rnd', 'Ran', 'RanInt',
]);

export const CONSTANT_AND_VAR_NAMES = new Set([
  'A', 'B', 'C', 'D', 'E', 'F', 'M', 'X', 'Y', 'x', 'y', 'i', 'e', 'pi', 'Ans', 'PreAns',
]);

const KNOWN_LONG_IDENTS = [
  ...Array.from(FUNCTION_NAMES),
  'PreAns', 'Ans', 'pi',
].sort((a, b) => b.length - a.length);

export function tokenizeExpression(raw: string): Token[] {
  const tokens: Token[] = [];
  const len = raw.length;
  let i = 0;

  while (i < len) {
    const ch = raw[i];

    // Skip whitespace
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // Scientific exponent token: '⏨' or explicit '×10^' (when pressed from KEY_EXP!)
    if (ch === '⏨') {
      tokens.push({ type: 'SCI_EXP', value: '⏨', pos: i, end: i + 1 });
      i++;
      continue;
    }
    if (raw.startsWith('×10^', i)) {
      // Only treat as tight SCI_EXP when preceded by a value (digit, ')', or ident)
      const prev = tokens[tokens.length - 1];
      if (prev && (prev.type === 'NUMBER' || prev.type === 'RPAREN' || prev.type === 'IDENT')) {
        tokens.push({ type: 'SCI_EXP', value: '×10^', pos: i, end: i + 4 });
        i += 4;
        continue;
      }
    }

    // Numbers: integer, decimal (.5 or 12.34), and standard JS scientific notation (1e-5, 2.5E+3)
    if (/[0-9]/.test(ch) || (ch === '.' && i + 1 < len && /[0-9]/.test(raw[i + 1]))) {
      const start = i;
      let hasDot = false;
      while (i < len && (/[0-9]/.test(raw[i]) || (raw[i] === '.' && !hasDot))) {
        if (raw[i] === '.') hasDot = true;
        i++;
      }
      // Check standard float notation like 1.5e-6 or 2E+3 (only if e/E is followed by [+-]?digit)
      if (i < len && (raw[i] === 'e' || raw[i] === 'E')) {
        const next1 = raw[i + 1];
        const next2 = raw[i + 2];
        if (
          (next1 && /[0-9]/.test(next1)) ||
          ((next1 === '+' || next1 === '-') && next2 && /[0-9]/.test(next2))
        ) {
          i++; // consume e/E
          if (raw[i] === '+' || raw[i] === '-') i++;
          while (i < len && /[0-9]/.test(raw[i])) i++;
        }
      }
      tokens.push({ type: 'NUMBER', value: raw.slice(start, i), pos: start, end: i });
      continue;
    }

    // Operators & punctuation
    if (ch === '+') {
      tokens.push({ type: 'PLUS', value: '+', pos: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === '-' || ch === '−') {
      tokens.push({ type: 'MINUS', value: '-', pos: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === '*' || ch === '×') {
      tokens.push({ type: 'MUL', value: '*', pos: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === '/' || ch === '÷') {
      tokens.push({ type: 'DIV', value: '/', pos: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === '^') {
      tokens.push({ type: 'POW', value: '^', pos: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'LPAREN', value: '(', pos: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'RPAREN', value: ')', pos: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === ',') {
      tokens.push({ type: 'COMMA', value: ',', pos: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === '!') {
      tokens.push({ type: 'BANG', value: '!', pos: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === '%') {
      tokens.push({ type: 'PERCENT', value: '%', pos: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === '°') {
      tokens.push({ type: 'DEG_SYM', value: '°', pos: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === "'" || ch === '′') {
      tokens.push({ type: 'MIN_SYM', value: "'", pos: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === '"' || ch === '″') {
      tokens.push({ type: 'SEC_SYM', value: '"', pos: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === '∠') {
      tokens.push({ type: 'ANGLE', value: '∠', pos: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === 'π') {
      tokens.push({ type: 'IDENT', value: 'pi', pos: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === '²') {
      tokens.push({ type: 'SUP_TWO', value: '²', pos: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === '³') {
      tokens.push({ type: 'SUP_THREE', value: '³', pos: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === '√') {
      tokens.push({ type: 'IDENT', value: 'sqrt', pos: i, end: i + 1 });
      i++;
      continue;
    }

    // Unicode bold P / C (surrogate pairs: '𝐏' = \uD835\uDC0F, '𝐂' = \uD835\uDC02)
    if (raw.startsWith('𝐏', i)) {
      tokens.push({ type: 'NPR', value: '𝐏', pos: i, end: i + '𝐏'.length });
      i += '𝐏'.length;
      continue;
    }
    if (raw.startsWith('𝐂', i)) {
      tokens.push({ type: 'NCR', value: '𝐂', pos: i, end: i + '𝐂'.length });
      i += '𝐂'.length;
      continue;
    }

    // Identifiers: match longest known function/constant first, OR split adjacent single-letter variables (e.g., 2AX -> 2, A, X; 5P2 / 5C2 / 5nCr2)
    if (/[A-Za-z]/.test(ch)) {
      // Check infix nPr / nCr when immediately preceded by a value (e.g. 5nCr2)
      const prev = tokens[tokens.length - 1];
      const prevIsVal =
        prev &&
        (prev.type === 'NUMBER' ||
          prev.type === 'RPAREN' ||
          prev.type === 'IDENT' ||
          prev.type === 'BANG' ||
          prev.type === 'SUP_TWO' ||
          prev.type === 'SUP_THREE');

      if (prevIsVal && raw.startsWith('nCr', i) && raw[i + 3] !== '(') {
        tokens.push({ type: 'NCR', value: 'nCr', pos: i, end: i + 3 });
        i += 3;
        continue;
      }
      if (prevIsVal && raw.startsWith('nPr', i) && raw[i + 3] !== '(') {
        tokens.push({ type: 'NPR', value: 'nPr', pos: i, end: i + 3 });
        i += 3;
        continue;
      }

      // Check infix single-letter P or C between digits/parens: e.g. 5C2 or 5P2 (NOT when C is variable like 2C+1)
      if (
        prev &&
        prev.type === 'NUMBER' &&
        (ch === 'P' || ch === 'C') &&
        i + 1 < len &&
        /[0-9(]/.test(raw[i + 1])
      ) {
        tokens.push({ type: ch === 'P' ? 'NPR' : 'NCR', value: ch, pos: i, end: i + 1 });
        i++;
        continue;
      }

      // Try matching longest known function / Ans / pi at i
      let matchedLong: string | null = null;
      for (const name of KNOWN_LONG_IDENTS) {
        if (raw.startsWith(name, i)) {
          // Ensure not a prefix of a longer lowercase word unless followed by non-letter or another uppercase variable
          const after = raw[i + name.length] ?? '';
          if (FUNCTION_NAMES.has(name)) {
            // Allow sin(x), sin^2(x), sin²(x), sin 2x, sinx, etc.
            // Guard: 'e' shouldn't match 'exp', handled because longest matches first.
            // Guard: 'log' shouldn't break 'logBase', handled because longest matches first.
            // Guard: 'in' isn't a func, 'int' requires '(' after it so 'i' * something isn't confused
            if ((name === 'int' || name === 'sum' || name === 'prod' || name === 'diff' || name === 'frac') && after !== '(') {
              continue;
            }
            matchedLong = name;
            break;
          } else {
            // 'Ans' or 'pi'
            if (!/[a-z]/.test(after)) {
              matchedLong = name;
              break;
            }
          }
        }
      }

      if (matchedLong) {
        tokens.push({
          type: 'IDENT',
          value: matchedLong,
          pos: i,
          end: i + matchedLong.length,
        });
        i += matchedLong.length;
        continue;
      }

      // Single-letter variable/constant (A-F, M, X, Y, x, y, e, i)
      if (CONSTANT_AND_VAR_NAMES.has(ch)) {
        tokens.push({ type: 'IDENT', value: ch, pos: i, end: i + 1 });
        i++;
        continue;
      }

      throw new CalcError('SYNTAX', 'Syntax ERROR', i, 1);
    }

    throw new CalcError('SYNTAX', 'Syntax ERROR', i, 1);
  }

  tokens.push({ type: 'EOF', value: '', pos: len, end: len });
  return tokens;
}
