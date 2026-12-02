import Fraction from 'fraction.js';
import type { NumberFormatConfig } from '../types/calculator';

export const DEFAULT_NUMBER_FORMAT: NumberFormatConfig = {
  mode: 'NORM_2',
  digits: 3,
  decimalMark: 'DOT',
  digitSeparator: false,
};

export function cleanZero(n: number): number {
  if (!Number.isFinite(n)) return n;
  return Math.abs(n) < 1e-12 ? 0 : n;
}

function normalizeSignedZero(n: number): number {
  return Object.is(n, -0) || n === 0 ? 0 : n;
}

function applyDecimalStyle(s: string, fmt?: NumberFormatConfig): string {
  if (!fmt) return s;
  let out = s;
  if (fmt.digitSeparator) {
    const parts = out.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    out = parts.join('.');
  }
  if (fmt.decimalMark === 'COMMA') {
    out = out.replace('.', ',');
  }
  return out;
}

function formatScientificParts(
  val: number,
  mantissaDigits: number,
  fixedDecimals?: number
): { mantissa: string; exp: number } {
  const expStr =
    fixedDecimals !== undefined
      ? val.toExponential(Math.max(0, Math.min(9, fixedDecimals)))
      : val.toExponential(Math.max(0, Math.min(9, mantissaDigits - 1)));
  const [mantRaw, expRaw] = expStr.split('e');
  const mantissa = fixedDecimals !== undefined ? mantRaw : mantRaw.replace(/\.?0+$/, '');
  const exp = parseInt(expRaw, 10);
  return { mantissa, exp };
}

/**
 * Formats a real number with Engineering notation shift (powers of 10^(3k)),
 * just like real 580-class ENG / SHIFT+ENG (←ENG).
 */
export function formatEng(
  n: number,
  shiftStep = 0,
  asLatex = false,
  maxSig = 10
): string {
  if (Number.isNaN(n)) return asLatex ? '\\text{Math ERROR}' : 'Math ERROR';
  if (!Number.isFinite(n)) return asLatex ? (n > 0 ? '+\\infty' : '-\\infty') : n > 0 ? '∞' : '-∞';
  const cleaned = normalizeSignedZero(n);
  if (cleaned === 0) return '0';

  const baseExp = Math.floor(Math.log10(Math.abs(cleaned)));
  const baseEngExp = Math.floor(baseExp / 3) * 3;
  // Positive shiftStep = ENG key (shifts decimal right, exponent decreases by 3)
  // Negative shiftStep = SHIFT+ENG (←ENG, shifts decimal left, exponent increases by 3)
  const targetExp = baseEngExp - shiftStep * 3;
  const scaled = cleaned / Math.pow(10, targetExp);
  const mantissa = String(Number(scaled.toPrecision(maxSig)));
  if (asLatex) {
    return `${mantissa} \\times 10^{${targetExp}}`;
  }
  return `${mantissa}×10^${targetExp}`;
}

export function formatNumber(
  n: number,
  maxSig = 10,
  fmt?: NumberFormatConfig
): string {
  if (Number.isNaN(n)) return 'Math ERROR';
  if (!Number.isFinite(n)) return n > 0 ? '∞' : '-∞';
  const cleaned = normalizeSignedZero(n);
  if (cleaned === 0) {
    if (fmt?.mode === 'FIX') return applyDecimalStyle((0).toFixed(fmt.digits), fmt);
    if (fmt?.mode === 'SCI') return `${applyDecimalStyle((0).toFixed(Math.max(0, fmt.digits - 1)), fmt)}×10^0`;
    return '0';
  }

  const abs = Math.abs(cleaned);

  if (fmt?.mode === 'FIX') {
    const d = Math.max(0, Math.min(9, fmt.digits));
    if (abs >= 1e10) {
      const { mantissa, exp } = formatScientificParts(cleaned, maxSig);
      return `${applyDecimalStyle(mantissa, fmt)}×10^${exp}`;
    }
    return applyDecimalStyle(cleaned.toFixed(d), fmt);
  }

  if (fmt?.mode === 'SCI') {
    const sig = Math.max(1, Math.min(10, fmt.digits === 0 ? 10 : fmt.digits));
    const { mantissa, exp } = formatScientificParts(cleaned, sig, sig - 1);
    return `${applyDecimalStyle(mantissa, fmt)}×10^${exp}`;
  }

  // Norm 1: < 1e-2 or >= 1e10; Norm 2: < 1e-9 or >= 1e10; Legacy default (when fmt omitted): < 1e-6 or >= 1e10
  const lowThresh = fmt?.mode === 'NORM_1' ? 1e-2 : fmt?.mode === 'NORM_2' ? 1e-9 : 1e-6;

  if (abs >= 1e10 || (abs > 0 && abs < lowThresh)) {
    const { mantissa, exp } = formatScientificParts(cleaned, Math.min(maxSig, 8));
    return `${applyDecimalStyle(mantissa, fmt)}×10^${exp}`;
  }

  // Format in non-scientific decimal without JS auto-exponential for Norm 2 (e.g. 1e-8 -> 0.00000001)
  const fixed = Number(cleaned.toPrecision(maxSig));
  let str = String(fixed);
  if (str.includes('e') || str.includes('E')) {
    // Convert small decimal like 1e-7 to plain decimal string for Norm 2
    const decPlaces = Math.min(12, Math.max(0, -Math.floor(Math.log10(Math.abs(fixed))) + maxSig - 1));
    str = fixed.toFixed(decPlaces).replace(/\.?0+$/, '');
  }
  return applyDecimalStyle(str, fmt);
}

export function formatNumberLatex(
  n: number,
  maxSig = 10,
  fmt?: NumberFormatConfig
): string {
  if (Number.isNaN(n)) return '\\text{Math ERROR}';
  if (!Number.isFinite(n)) return n > 0 ? '+\\infty' : '-\\infty';
  const cleaned = normalizeSignedZero(n);
  if (cleaned === 0) {
    if (fmt?.mode === 'FIX') return applyDecimalStyle((0).toFixed(fmt.digits), fmt);
    if (fmt?.mode === 'SCI') return `${applyDecimalStyle((0).toFixed(Math.max(0, fmt.digits - 1)), fmt)} \\times 10^{0}`;
    return '0';
  }

  const abs = Math.abs(cleaned);

  if (fmt?.mode === 'FIX') {
    const d = Math.max(0, Math.min(9, fmt.digits));
    if (abs >= 1e10) {
      const { mantissa, exp } = formatScientificParts(cleaned, maxSig);
      return `${applyDecimalStyle(mantissa, fmt)} \\times 10^{${exp}}`;
    }
    return applyDecimalStyle(cleaned.toFixed(d), fmt);
  }

  if (fmt?.mode === 'SCI') {
    const sig = Math.max(1, Math.min(10, fmt.digits === 0 ? 10 : fmt.digits));
    const { mantissa, exp } = formatScientificParts(cleaned, sig, sig - 1);
    return `${applyDecimalStyle(mantissa, fmt)} \\times 10^{${exp}}`;
  }

  const lowThresh = fmt?.mode === 'NORM_1' ? 1e-2 : fmt?.mode === 'NORM_2' ? 1e-9 : 1e-6;

  if (abs >= 1e10 || (abs > 0 && abs < lowThresh)) {
    const { mantissa, exp } = formatScientificParts(cleaned, Math.min(maxSig, 8));
    return `${applyDecimalStyle(mantissa, fmt)} \\times 10^{${exp}}`;
  }

  const fixed = Number(cleaned.toPrecision(maxSig));
  let str = String(fixed);
  if (str.includes('e') || str.includes('E')) {
    const decPlaces = Math.min(12, Math.max(0, -Math.floor(Math.log10(Math.abs(fixed))) + maxSig - 1));
    str = fixed.toFixed(decPlaces).replace(/\.?0+$/, '');
  }
  return applyDecimalStyle(str, fmt);
}

const SIMPLE_RADICANDS = [
  2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17, 19, 21, 22, 23, 26, 29, 30, 31, 33, 34, 35, 37, 38, 39,
];

export function tryRational(
  val: number,
  maxDen = 10000,
  tol = 1e-9
): { n: number; d: number; s: number } | null {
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

  // 1. Direct rational fraction (tighter tolerance to avoid false positives on irrationals)
  const rat = tryRational(cleaned, 10000, 1e-10);
  if (rat) {
    const sign = rat.s < 0 ? '-' : '';
    if (rat.d === 1) return `${sign}${rat.n}`;
    return `${sign}\\frac{${rat.n}}{${rat.d}}`;
  }

  // 2. Rational multiple of pi
  const piRatio = tryRational(cleaned / Math.PI, 360, 1e-10);
  if (piRatio && piRatio.n !== 0) {
    const sign = piRatio.s < 0 ? '-' : '';
    const numStr = piRatio.n === 1 ? '\\pi' : `${piRatio.n}\\pi`;
    if (piRatio.d === 1) return `${sign}${numStr}`;
    return `${sign}\\frac{${numStr}}{${piRatio.d}}`;
  }

  // 3. Simple radical p*sqrt(d)/q
  for (const rad of SIMPLE_RADICANDS) {
    const rRatio = tryRational(cleaned / Math.sqrt(rad), 100, 1e-10);
    if (rRatio && rRatio.n !== 0) {
      const sign = rRatio.s < 0 ? '-' : '';
      const numStr = rRatio.n === 1 ? `\\sqrt{${rad}}` : `${rRatio.n}\\sqrt{${rad}}`;
      if (rRatio.d === 1) return `${sign}${numStr}`;
      return `${sign}\\frac{${numStr}}{${rRatio.d}}`;
    }
  }

  // 4. Quadratic irrational (a + b*sqrt(d)) / c for small integer coefficients (e.g. 1+√2, 3+2√2, (1+√5)/2)
  const QUAD_RADS = [2, 3, 5, 6, 7, 10];
  for (const rad of QUAD_RADS) {
    const sr = Math.sqrt(rad);
    for (let den = 1; den <= 12; den++) {
      const scaled = cleaned * den;
      for (let b = -20; b <= 20; b++) {
        if (b === 0) continue;
        const aFloat = scaled - b * sr;
        const aInt = Math.round(aFloat);
        if (aInt === 0 || Math.abs(aInt) > 25) continue;
        if (Math.abs((aInt + b * sr) / den - cleaned) < 1e-11) {
          // Reduce gcd(|aInt|, |b|, den)
          const gcd2 = (x: number, y: number): number => (y === 0 ? x : gcd2(y, x % y));
          const g = gcd2(gcd2(Math.abs(aInt), Math.abs(b)), den);
          const aR = aInt / g;
          const bR = b / g;
          const dR = den / g;
          const bAbs = Math.abs(bR);
          const radPart = bAbs === 1 ? `\\sqrt{${rad}}` : `${bAbs}\\sqrt{${rad}}`;
          let body: string;
          if (aR < 0 && bR > 0) {
            body = `${radPart} - ${Math.abs(aR)}`;
          } else {
            body = `${aR}${bR > 0 ? ' + ' : ' - '}${radPart}`;
          }
          return dR === 1 ? body : `\\frac{${body}}{${dR}}`;
        }
      }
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
  const rat = tryRational(cleaned, 10000, 1e-10);
  if (!rat || rat.d === 1 || rat.n < rat.d) return null;
  const whole = Math.floor(rat.n / rat.d);
  const rem = rat.n % rat.d;
  if (rem === 0) return null;
  const sign = rat.s < 0 ? '-' : '';
  return `${sign}${whole}\\frac{${rem}}{${rat.d}}`;
}

/**
 * Converts a repeating rational (denominator has prime factors other than 2 or 5)
 * into authentic overline repeating-decimal LaTeX (e.g. 1/3 -> 0.\overline{3}, 1/6 -> 0.1\overline{6}, 1/7 -> 0.\overline{142857}).
 * Returns null for integers, terminating decimals (like 7/2 = 3.5), irrationals, or periods > 24 digits.
 */
export function toRepeatingDecimalLatex(val: number, fmt?: NumberFormatConfig): string | null {
  if (!Number.isFinite(val)) return null;
  const cleaned = cleanZero(val);
  const rat = tryRational(cleaned, 9999, 1e-10);
  if (!rat || rat.d <= 1) return null;

  let remTest = rat.d;
  while (remTest % 2 === 0) remTest /= 2;
  while (remTest % 5 === 0) remTest /= 5;
  if (remTest === 1) return null; // terminating decimal

  const sign = rat.s < 0 ? '-' : '';
  const whole = Math.floor(rat.n / rat.d);
  let rem = rat.n % rat.d;
  const seen = new Map<number, number>();
  const digits: number[] = [];

  while (rem !== 0 && !seen.has(rem) && digits.length <= 30) {
    seen.set(rem, digits.length);
    rem *= 10;
    digits.push(Math.floor(rem / rat.d));
    rem = rem % rat.d;
  }

  if (rem === 0 || !seen.has(rem)) return null;
  const startIdx = seen.get(rem)!;
  const nonRep = digits.slice(0, startIdx).join('');
  const rep = digits.slice(startIdx).join('');
  if (rep.length === 0 || rep.length > 24) return null;

  const mark = fmt?.decimalMark === 'COMMA' ? ',' : '.';
  return `${sign}${whole}${mark}${nonRep}\\overline{${rep}}`;
}

/**
 * Renders an internal expression in linear single-line LCD format (LineI mode),
 * e.g. frac(1,2) -> 1⌟2, sqrt(2) -> √(2), pi -> π, * -> ×, / -> ÷.
 */
export function exprToLinearString(expr: string): string {
  let out = expr;
  // Convert frac(a,b) -> a⌟b iteratively (innermost first)
  let guard = 0;
  while (out.includes('frac(') && guard++ < 16) {
    out = out.replace(/frac\(([^(),]*),([^()]*)\)/g, '$1⌟$2');
    if (out.includes('frac(')) {
      out = out.replace(/frac\(([^()]*)$/g, '$1⌟');
      break;
    }
  }
  return out
    .replace(/\bsqrt\(/g, '√(')
    .replace(/\bcbrt\(/g, '³√(')
    .replace(/\bnthRoot\(/g, 'ˣ√(')
    .replace(/\bpi\b/g, 'π')
    .replace(/\*/g, '×')
    .replace(/\//g, '÷')
    .replace(/\babs\(/g, 'Abs(');
}

const CURSOR_MARKER = '§CUR§';

/**
 * Converts an internal calculator expression string into readable Natural Textbook KaTeX LaTeX.
 * When `showCursor` is true, renders the active cursor at `cursorPos` (or end of expression if omitted).
 */
export function exprToLatex(
  expr: string,
  showCursor = false,
  cursorPos?: number,
  overwriteMode = false
): string {
  const pos = cursorPos !== undefined ? Math.max(0, Math.min(expr.length, cursorPos)) : expr.length;
  const input = showCursor ? `${expr.slice(0, pos)}${CURSOR_MARKER}${expr.slice(pos)}` : expr;
  const cursorRule = overwriteMode
    ? '\\,{\\rule[-0.12em]{4.2pt}{1.05em}}'
    : '\\,{\\rule[-0.12em]{1.4pt}{1.05em}}';

  if (!expr.trim() && !showCursor) return '\\phantom{0}';
  if (!expr.trim() && showCursor) return overwriteMode ? '\\rule[-0.15em]{4.5pt}{1.1em}' : '\\rule[-0.15em]{1.5pt}{1.1em}';

  let out = input;

  // Replace structured functions: int, diff, sum, prod, logBase, frac, nthRoot, sqrt, cbrt, abs, conj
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

  out = replaceFunctionCall(out, 'nthRoot', (args) => {
    const idx = formatSlot(args[0]);
    const val = formatSlot(args[1]);
    return `\\sqrt[${idx}]{${val}}`;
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

  // Format scientific notation token ×10^ or ⏨ cleanly
  out = out.replace(/⏨/g, '×10^');

  // Format all exponents cleanly (right-associative: 2^3^2 -> 2^{3^{2}})
  out = formatExponents(out);

  // Simple substitutions
  out = out
    .replace(/\bPreAns\b/g, '\\text{PreAns}')
    .replace(/\bpi\b/g, '\\pi ')
    .replace(/\bAns\b/g, '\\text{Ans}')
    .replace(/\basinh\b/g, '\\sinh^{-1}')
    .replace(/\bacosh\b/g, '\\cosh^{-1}')
    .replace(/\batanh\b/g, '\\tanh^{-1}')
    .replace(/\bsinh\b/g, '\\sinh')
    .replace(/\bcosh\b/g, '\\cosh')
    .replace(/\btanh\b/g, '\\tanh')
    .replace(/\bAsin\b|\basin\b/g, '\\sin^{-1}')
    .replace(/\bAcos\b|\bacos\b/g, '\\cos^{-1}')
    .replace(/\bAtan\b|\batan\b/g, '\\tan^{-1}')
    .replace(/\bsin\b/g, '\\sin')
    .replace(/\bcos\b/g, '\\cos')
    .replace(/\btan\b/g, '\\tan')
    .replace(/\bln\b/g, '\\ln')
    .replace(/\blog\b/g, '\\log')
    .replace(/×/g, ' \\times ')
    .replace(/\*/g, ' \\times ')
    .replace(/÷/g, ' \\div ')
    .replace(/▶r∠θ/g, '\\triangleright r\\angle\\theta ')
    .replace(/▶a\+bi/g, '\\triangleright a+bi ')
    .replace(/∠/g, '\\angle ')
    .replace(/°/g, '^\\circ ')
    .replace(/%/g, '\\%')
    .replace(/𝐏/g, '\\mathbf{P}')
    .replace(/𝐂/g, '\\mathbf{C}');

  // Render active slot cursor cleanly inside KaTeX
  out = out.replaceAll(CURSOR_MARKER, cursorRule);

  return out;
}

/**
 * Formats caret exponents right-associatively so 2^3^2 renders as 2^{3^{2}},
 * matching both mathematical convention and 580-class evaluation (512).
 */
function formatExponents(input: string): string {
  let out = '';
  let i = 0;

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

    // Parse a chain of right-associative bare/parenthesized exponents: a^b^c -> a^{b^{c}}
    const parseExpTarget = (startIdx: number): { latex: string; nextIdx: number } => {
      if (startIdx >= input.length) {
        return { latex: '\\square', nextIdx: startIdx };
      }

      if (input.startsWith(CURSOR_MARKER, startIdx)) {
        return {
          latex: `\\square${CURSOR_MARKER}`,
          nextIdx: startIdx + CURSOR_MARKER.length,
        };
      }

      let atomLatex: string;
      let nextIdx: number;

      if (input[startIdx] === '(') {
        let depth = 1;
        let j = startIdx + 1;
        while (j < input.length && depth > 0) {
          if (input[j] === '(') depth++;
          else if (input[j] === ')') depth--;
          j++;
        }
        const rawInner = depth === 0 ? input.slice(startIdx + 1, j - 1) : input.slice(startIdx + 1);
        atomLatex =
          rawInner === ''
            ? '\\square'
            : rawInner === CURSOR_MARKER
            ? `\\square${CURSOR_MARKER}`
            : formatExponents(rawInner);
        nextIdx = depth === 0 ? j : input.length;
      } else {
        const rest = input.slice(startIdx);
        const numMatch = rest.match(/^(-?\d+(?:\.\d+)?)/);
        if (numMatch) {
          atomLatex = numMatch[1];
          nextIdx = startIdx + numMatch[1].length;
        } else {
          const varMatch = rest.match(/^([a-zA-Z])/);
          if (varMatch) {
            atomLatex = varMatch[1];
            nextIdx = startIdx + 1;
          } else {
            atomLatex = input[startIdx];
            nextIdx = startIdx + 1;
          }
        }
      }

      // Check for chained right-associative exponent: ^b^c -> b^{c}
      if (nextIdx < input.length && input[nextIdx] === '^' && input[nextIdx + 1] !== '{') {
        const right = parseExpTarget(nextIdx + 1);
        return { latex: `${atomLatex}^{${right.latex}}`, nextIdx: right.nextIdx };
      }

      return { latex: atomLatex, nextIdx };
    };

    const parsed = parseExpTarget(i + 1);
    if (/\^\{[^}]*\}$/.test(out)) {
      // Defensive guard if out already ends with a LaTeX superscript (e.g. from earlier pass)
      out = `{${out}}^{${parsed.latex}}`;
    } else {
      out += `^{${parsed.latex}}`;
    }
    i = parsed.nextIdx;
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
    let braceDepth = 0;
    let i = argsStart;
    const args: string[] = [];
    let current = '';

    while (i < result.length && depth > 0) {
      const ch = result[i];
      if (ch === '{') {
        braceDepth++;
        current += ch;
      } else if (ch === '}') {
        braceDepth = Math.max(0, braceDepth - 1);
        current += ch;
      } else if (ch === '(') {
        depth++;
        current += ch;
      } else if (ch === ')') {
        depth--;
        if (depth === 0) {
          args.push(current.trim());
        } else {
          current += ch;
        }
      } else if (ch === ',' && depth === 1 && braceDepth === 0 && result[i - 1] !== '\\') {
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
