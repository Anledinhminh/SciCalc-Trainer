import Fraction from 'fraction.js';

export function cleanZero(n: number): number {
  if (!Number.isFinite(n)) return n;
  return Math.abs(n) < 1e-12 ? 0 : n;
}

function normalizeSignedZero(n: number): number {
  return Object.is(n, -0) || n === 0 ? 0 : n;
}

export function formatNumber(n: number, maxSig = 10): string {
  if (Number.isNaN(n)) return 'Math ERROR';
  if (!Number.isFinite(n)) return n > 0 ? '∞' : '-∞';
  const cleaned = normalizeSignedZero(n);
  if (cleaned === 0) return '0';

  const abs = Math.abs(cleaned);
  if (abs >= 1e10 || (abs > 0 && abs < 1e-6)) {
    const expStr = cleaned.toExponential(Math.min(maxSig - 1, 7));
    const [mantissa, exponent] = expStr.split('e');
    const cleanMantissa = mantissa.replace(/\.?0+$/, '');
    const expNum = parseInt(exponent, 10);
    return `${cleanMantissa}×10^${expNum}`;
  }

  const fixed = Number(cleaned.toPrecision(maxSig));
  return String(fixed);
}

export function formatNumberLatex(n: number, maxSig = 10): string {
  if (Number.isNaN(n)) return '\\text{Math ERROR}';
  if (!Number.isFinite(n)) return n > 0 ? '+\\infty' : '-\\infty';
  const cleaned = normalizeSignedZero(n);
  if (cleaned === 0) return '0';

  const abs = Math.abs(cleaned);
  if (abs >= 1e10 || (abs > 0 && abs < 1e-6)) {
    const expStr = cleaned.toExponential(Math.min(maxSig - 1, 7));
    const [mantissa, exponent] = expStr.split('e');
    const cleanMantissa = mantissa.replace(/\.?0+$/, '');
    const expNum = parseInt(exponent, 10);
    return `${cleanMantissa} \\times 10^{${expNum}}`;
  }

  return String(Number(cleaned.toPrecision(maxSig)));
}

const SIMPLE_RADICANDS = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15];

function tryRational(val: number, maxDen = 10000, tol = 1e-9): { n: number; d: number; s: number } | null {
  if (!Number.isFinite(val)) return null;
  try {
    const f = new Fraction(val).simplify(tol);
    const n = Number(f.n);
    const d = Number(f.d);
    const s = Number(f.s);
    if (d <= maxDen && Math.abs((s * n) / d - val) < tol) {
      return { n, d, s };
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Attempts to represent a floating-point number in exact symbolic LaTeX:
 * integer, reduced fraction, rational multiple of pi, or simple radical p*sqrt(k)/q.
 */
export function toExactLatex(val: number): string | null {
  if (!Number.isFinite(val)) return null;
  const cleaned = cleanZero(val);
  if (cleaned === 0) return '0';
  if (Number.isInteger(cleaned) && Math.abs(cleaned) < 1e12) return String(cleaned);

  // 1. Direct rational fraction
  const rat = tryRational(cleaned, 10000, 1e-9);
  if (rat) {
    const sign = rat.s < 0 ? '-' : '';
    if (rat.d === 1) return `${sign}${rat.n}`;
    return `${sign}\\frac{${rat.n}}{${rat.d}}`;
  }

  // 2. Rational multiple of pi
  const piRatio = tryRational(cleaned / Math.PI, 360, 1e-8);
  if (piRatio && piRatio.n !== 0) {
    const sign = piRatio.s < 0 ? '-' : '';
    const numStr = piRatio.n === 1 ? '\\pi' : `${piRatio.n}\\pi`;
    if (piRatio.d === 1) return `${sign}${numStr}`;
    return `${sign}\\frac{${numStr}}{${piRatio.d}}`;
  }

  // 3. Simple radical p*sqrt(d)/q
  for (const rad of SIMPLE_RADICANDS) {
    const rRatio = tryRational(cleaned / Math.sqrt(rad), 100, 1e-8);
    if (rRatio && rRatio.n !== 0) {
      const sign = rRatio.s < 0 ? '-' : '';
      const numStr = rRatio.n === 1 ? `\\sqrt{${rad}}` : `${rRatio.n}\\sqrt{${rad}}`;
      if (rRatio.d === 1) return `${sign}${numStr}`;
      return `${sign}\\frac{${numStr}}{${rRatio.d}}`;
    }
  }

  return null;
}

/**
 * Converts an improper fraction value (|val| > 1) into mixed fraction LaTeX (e.g., 7/2 -> 3\frac{1}{2}).
 */
export function toMixedFractionLatex(val: number): string | null {
  if (!Number.isFinite(val)) return null;
  const cleaned = cleanZero(val);
  const rat = tryRational(cleaned, 10000, 1e-9);
  if (!rat || rat.d === 1 || rat.n < rat.d) return null;
  const whole = Math.floor(rat.n / rat.d);
  const rem = rat.n % rat.d;
  if (rem === 0) return null;
  const sign = rat.s < 0 ? '-' : '';
  return `${sign}${whole}\\frac{${rem}}{${rat.d}}`;
}

const CURSOR_MARKER = '§CUR§';

/**
 * Converts an internal calculator expression string into readable Natural Textbook KaTeX LaTeX.
 * When `showCursor` is true, renders the active cursor directly inside the active 2D template slot.
 */
export function exprToLatex(expr: string, showCursor = false): string {
  const input = showCursor ? `${expr}${CURSOR_MARKER}` : expr;
  if (!expr.trim() && !showCursor) return '\\phantom{0}';
  if (!expr.trim() && showCursor) return '\\rule[-0.15em]{1.5pt}{1.1em}';

  let out = input;

  // Replace structured functions: int(f, a, b), diff(f, x0), sum(f, a, b), prod(f, a, b), logBase(a, b), frac(n, d)
  out = replaceFunctionCall(out, 'int', (args) => {
    const f = formatSlot(args[0]);
    const a = formatSlot(args[1]);
    const b = formatSlot(args[2]);
    return `\\int_{${a}}^{${b}} \\left(${f}\\right)\\,dx`;
  });

  out = replaceFunctionCall(out, 'diff', (args) => {
    const f = formatSlot(args[0]);
    const x0 = formatSlot(args[1]);
    return `\\left.\\frac{d}{dx}\\left(${f}\\right)\\right|_{x=${x0}}`;
  });

  out = replaceFunctionCall(out, 'sum', (args) => {
    const f = formatSlot(args[0]);
    const a = formatSlot(args[1]);
    const b = formatSlot(args[2]);
    return `\\sum_{x=${a}}^{${b}} \\left(${f}\\right)`;
  });

  out = replaceFunctionCall(out, 'prod', (args) => {
    const f = formatSlot(args[0]);
    const a = formatSlot(args[1]);
    const b = formatSlot(args[2]);
    return `\\prod_{x=${a}}^{${b}} \\left(${f}\\right)`;
  });

  out = replaceFunctionCall(out, 'logBase', (args) => {
    const base = formatSlot(args[0]);
    const val = formatSlot(args[1]);
    return `\\log_{${base}}\\left(${val}\\right)`;
  });

  out = replaceFunctionCall(out, 'frac', (args) => {
    const num = formatSlot(args[0]);
    const den = formatSlot(args[1]);
    return `\\frac{${num}}{${den}}`;
  });

  out = replaceFunctionCall(out, 'sqrt', (args) => {
    return `\\sqrt{${formatSlot(args[0])}}`;
  });

  out = replaceFunctionCall(out, 'cbrt', (args) => {
    return `\\sqrt[3]{${formatSlot(args[0])}}`;
  });

  out = replaceFunctionCall(out, 'abs', (args) => {
    return `\\left|${formatSlot(args[0])}\\right|`;
  });

  out = replaceFunctionCall(out, 'conj', (args) => {
    return `\\overline{${formatSlot(args[0])}}`;
  });

  // Format all exponents cleanly (parenthesized, nested, unclosed while typing, or bare number/var)
  out = formatExponents(out);

  // Simple substitutions
  out = out
    .replace(/\bpi\b/g, '\\pi ')
    .replace(/\bAns\b/g, '\\text{Ans}')
    .replace(/\bAsin\b|\basin\b/g, '\\sin^{-1}')
    .replace(/\bAcos\b|\bacos\b/g, '\\cos^{-1}')
    .replace(/\bAtan\b|\batan\b/g, '\\tan^{-1}')
    .replace(/\bsin\b/g, '\\sin')
    .replace(/\bcos\b/g, '\\cos')
    .replace(/\btan\b/g, '\\tan')
    .replace(/\bln\b/g, '\\ln')
    .replace(/\blog\b/g, '\\log')
    .replace(/\*/g, ' \\times ')
    .replace(/÷/g, ' \\div ')
    .replace(/∠/g, '\\angle ')
    .replace(/𝐏/g, '\\mathbf{P}')
    .replace(/𝐂/g, '\\mathbf{C}');

  // Render active slot cursor cleanly inside KaTeX
  out = out.replaceAll(CURSOR_MARKER, '\\,{\\rule[-0.12em]{1.4pt}{1.05em}}');

  return out;
}

function formatExponents(input: string): string {
  let out = '';
  let i = 0;

  // Guard against double superscript like X^{3}^{2} -> {X^{3}}^{2}
  const appendCaret = (expBody: string) => {
    if (/\^\{[^}]*\}$/.test(out)) {
      out = `{${out}}^{${expBody}}`;
    } else {
      out += `^{${expBody}}`;
    }
  };

  while (i < input.length) {
    if (input[i] !== '^') {
      out += input[i];
      i++;
      continue;
    }

    // Already braced LaTeX exponent like ^{...} from earlier substitutions (e.g. \int_{a}^{b})
    if (input[i + 1] === '{') {
      out += '^';
      i++;
      continue;
    }

    // Parenthesized exponent: ^(...) or unclosed ^(... while typing
    if (input[i + 1] === '(') {
      let depth = 1;
      let j = i + 2;
      while (j < input.length && depth > 0) {
        if (input[j] === '(') depth++;
        else if (input[j] === ')') depth--;
        j++;
      }
      const rawInner = depth === 0 ? input.slice(i + 2, j - 1) : input.slice(i + 2);
      const formattedInner =
        rawInner === ''
          ? '\\square'
          : rawInner === CURSOR_MARKER
          ? `\\square${CURSOR_MARKER}`
          : formatExponents(rawInner);
      appendCaret(formattedInner);
      i = depth === 0 ? j : input.length;
      continue;
    }

    // Cursor right after ^ (e.g. after pressing ×10ˣ)
    if (input.startsWith(CURSOR_MARKER, i + 1)) {
      appendCaret(`\\square${CURSOR_MARKER}`);
      i += 1 + CURSOR_MARKER.length;
      continue;
    }

    // Trailing bare ^ at end of string
    if (i + 1 >= input.length) {
      appendCaret('\\square');
      i++;
      continue;
    }

    // Bare numeric exponent (optional LEADING minus ONLY, never swallowing infix '-' like ^3-3X!)
    const rest = input.slice(i + 1);
    const numMatch = rest.match(/^(-?\d+(?:\.\d+)?)/);
    if (numMatch) {
      appendCaret(numMatch[1]);
      i += 1 + numMatch[1].length;
      continue;
    }

    // Bare single-variable exponent (e.g., ^x, ^n)
    const varMatch = rest.match(/^([a-zA-Z])/);
    if (varMatch) {
      appendCaret(varMatch[1]);
      i += 2;
      continue;
    }

    // Fallback: wrap single char
    appendCaret(input[i + 1]);
    i += 2;
  }

  return out;
}

function formatSlot(raw: string | undefined): string {
  if (raw === undefined || raw.trim() === '') return '\\square';
  if (raw.trim() === CURSOR_MARKER) return `\\square${CURSOR_MARKER}`;
  return exprToLatex(raw, false);
}

function replaceFunctionCall(
  input: string,
  fnName: string,
  formatter: (args: string[]) => string
): string {
  const regex = new RegExp(`\\b${fnName}\\(`, 'g');
  let result = input;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(result)) !== null) {
    const startIdx = match.index;
    const argsStart = startIdx + fnName.length + 1;
    let depth = 1;
    let i = argsStart;
    const args: string[] = [];
    let current = '';

    while (i < result.length && depth > 0) {
      const ch = result[i];
      if (ch === '(') {
        depth++;
        current += ch;
      } else if (ch === ')') {
        depth--;
        if (depth === 0) {
          args.push(current.trim());
        } else {
          current += ch;
        }
      } else if (ch === ',' && depth === 1) {
        args.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
      i++;
    }

    if (depth === 0) {
      const replacement = formatter(args);
      result = result.slice(0, startIdx) + replacement + result.slice(i);
      regex.lastIndex = startIdx + replacement.length;
    } else {
      // Unclosed paren while user is still typing: render gracefully
      args.push(current.trim());
      const replacement = formatter(args);
      result = result.slice(0, startIdx) + replacement;
      break;
    }
  }

  return result;
}
