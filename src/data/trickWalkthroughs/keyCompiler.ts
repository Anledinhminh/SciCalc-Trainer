import type { KeyId } from '../../types/keyIds';

/**
 * Exact set of 50 physical buttons rendered on SC-X1 Keypad.tsx.
 * Every key emitted by compileKeys() belongs strictly to this set so manual clicks,
 * Auto-Play, and automated replay tests behave 100% identically.
 */
export const PHYSICAL_KEY_IDS: readonly KeyId[] = [
  'KEY_0', 'KEY_1', 'KEY_2', 'KEY_3', 'KEY_4', 'KEY_5', 'KEY_6', 'KEY_7', 'KEY_8', 'KEY_9',
  'KEY_DOT', 'KEY_EXP', 'KEY_NEG',
  'KEY_ADD', 'KEY_SUB', 'KEY_MUL', 'KEY_DIV', 'KEY_EXE', 'KEY_ANS', 'KEY_DEL', 'KEY_AC',
  'KEY_SHIFT', 'KEY_ALPHA', 'KEY_MODE', 'KEY_OPTN', 'KEY_ON', 'KEY_SD', 'KEY_STO', 'KEY_MPLUS',
  'KEY_UP', 'KEY_DOWN', 'KEY_LEFT', 'KEY_RIGHT',
  'KEY_CALC', 'KEY_INT', 'KEY_FRAC', 'KEY_SQRT', 'KEY_SQR', 'KEY_POW', 'KEY_LOGBASE', 'KEY_LN',
  'KEY_ABS', 'KEY_LOG', 'KEY_SIN', 'KEY_COS', 'KEY_TAN',
  'KEY_I', 'KEY_LPAREN', 'KEY_RPAREN', 'KEY_X',
] as const;

export const PHYSICAL_KEY_SET: ReadonlySet<KeyId> = new Set(PHYSICAL_KEY_IDS);

const DIGIT_MAP: Record<string, KeyId> = {
  '0': 'KEY_0', '1': 'KEY_1', '2': 'KEY_2', '3': 'KEY_3', '4': 'KEY_4',
  '5': 'KEY_5', '6': 'KEY_6', '7': 'KEY_7', '8': 'KEY_8', '9': 'KEY_9',
  '.': 'KEY_DOT',
};

const TOKEN_MAP: Record<string, KeyId[]> = {
  // System & Modifiers
  MODE: ['KEY_MODE'],
  OPTN: ['KEY_OPTN'],
  SHIFT: ['KEY_SHIFT'],
  ALPHA: ['KEY_ALPHA'],
  ON: ['KEY_ON'],
  AC: ['KEY_AC'],
  DEL: ['KEY_DEL'],
  EXE: ['KEY_EXE'],
  ANS: ['KEY_ANS'],
  SD: ['KEY_SD'],
  STO: ['KEY_STO'],
  'M+': ['KEY_MPLUS'],
  'M-': ['KEY_SHIFT', 'KEY_MPLUS'],
  ENG: ['KEY_I'],
  S_ENG: ['KEY_SHIFT', 'KEY_I'],

  // D-Pad
  UP: ['KEY_UP'],
  DOWN: ['KEY_DOWN'],
  LEFT: ['KEY_LEFT'],
  RIGHT: ['KEY_RIGHT'],

  // Mode Entry Shortcuts
  M_COMP: ['KEY_MODE', 'KEY_1'],
  M_CMPLX: ['KEY_MODE', 'KEY_2'],
  M_BASEN: ['KEY_MODE', 'KEY_3'],
  M_MATRIX: ['KEY_MODE', 'KEY_4'],
  M_VECTOR: ['KEY_MODE', 'KEY_5'],
  M_STAT: ['KEY_MODE', 'KEY_6'],
  M_DIST: ['KEY_MODE', 'KEY_7'],
  M_TABLE: ['KEY_MODE', 'KEY_8'],
  M_EQN: ['KEY_MODE', 'KEY_9'],
  M_INEQ: ['KEY_MODE', 'KEY_NEG'],
  M_SHEET: ['KEY_MODE', 'KEY_ABS'],
  M_RATIO: ['KEY_MODE', 'KEY_LOG'],
  M_VERIFY: ['KEY_MODE', 'KEY_SIN'],

  // Setup
  DEG: ['KEY_SHIFT', 'KEY_MODE', 'KEY_1'],
  RAD: ['KEY_SHIFT', 'KEY_MODE', 'KEY_2'],
  GRAD: ['KEY_SHIFT', 'KEY_MODE', 'KEY_3'],

  // Arithmetic & Punctuation
  '+': ['KEY_ADD'],
  '-': ['KEY_SUB'],
  '*': ['KEY_MUL'],
  '/': ['KEY_DIV'],
  '(': ['KEY_LPAREN'],
  ')': ['KEY_RPAREN'],
  NEG: ['KEY_NEG'],
  E10: ['KEY_EXP'],
  COMMA: ['KEY_SHIFT', 'KEY_RPAREN'],
  EQ: ['KEY_ALPHA', 'KEY_CALC'],
  COLON: ['KEY_ALPHA', 'KEY_INT'],
  SEMI: ['KEY_ALPHA', 'KEY_INT'],

  // Calculus & Solvers
  CALC: ['KEY_CALC'],
  SOLVE: ['KEY_SHIFT', 'KEY_CALC'],
  INT: ['KEY_INT'],
  DIFF: ['KEY_SHIFT', 'KEY_INT'],
  SUM: ['KEY_SHIFT', 'KEY_LOGBASE'],
  PROD: ['KEY_OPTN', 'KEY_3', 'KEY_5'],
  GCD: ['KEY_OPTN', 'KEY_3', 'KEY_3'],
  LCM: ['KEY_OPTN', 'KEY_3', 'KEY_4'],
  NTHROOT: ['KEY_OPTN', 'KEY_3', 'KEY_1'],
  SINH: ['KEY_OPTN', 'KEY_1', 'KEY_1'],
  COSH: ['KEY_OPTN', 'KEY_1', 'KEY_2'],
  TANH: ['KEY_OPTN', 'KEY_1', 'KEY_3'],

  // Algebra, Roots, Logs, Trig
  FRAC: ['KEY_FRAC'],
  MIXED: ['KEY_SHIFT', 'KEY_FRAC'],
  SQRT: ['KEY_SQRT'],
  CBRT: ['KEY_SHIFT', 'KEY_SQRT'],
  SQR: ['KEY_SQR'],
  CUBE: ['KEY_SHIFT', 'KEY_SQR'],
  POW: ['KEY_POW'],
  INV: ['KEY_SHIFT', 'KEY_POW'],
  LOG: ['KEY_LOG'],
  EXP10: ['KEY_SHIFT', 'KEY_LOG'],
  LOGB: ['KEY_LOGBASE'],
  LN: ['KEY_LN'],
  EXPE: ['KEY_SHIFT', 'KEY_LN'],
  SIN: ['KEY_SIN'],
  COS: ['KEY_COS'],
  TAN: ['KEY_TAN'],
  ASIN: ['KEY_SHIFT', 'KEY_SIN'],
  ACOS: ['KEY_SHIFT', 'KEY_COS'],
  ATAN: ['KEY_SHIFT', 'KEY_TAN'],
  ABS: ['KEY_ABS'],
  FACT: ['KEY_SHIFT', 'KEY_ABS'],
  BANG: ['KEY_SHIFT', 'KEY_LPAREN'],
  NPR: ['KEY_SHIFT', 'KEY_MUL'],
  NCR: ['KEY_SHIFT', 'KEY_DIV'],
  POL: ['KEY_SHIFT', 'KEY_ADD'],
  REC: ['KEY_SHIFT', 'KEY_SUB'],
  ANG: ['KEY_SHIFT', 'KEY_I'],
  DMS: ['KEY_SHIFT', 'KEY_SD'],
  PCT: ['KEY_SHIFT', 'KEY_ANS'],

  // Variables & Constants
  X: ['KEY_X'],
  Y: ['KEY_ALPHA', 'KEY_SD'],
  I: ['KEY_I'],
  PI: ['KEY_SHIFT', 'KEY_EXP'],
  E: ['KEY_ALPHA', 'KEY_EXP'],
  A: ['KEY_ALPHA', 'KEY_NEG'],
  B: ['KEY_ALPHA', 'KEY_ABS'],
  C: ['KEY_ALPHA', 'KEY_LOG'],
  D: ['KEY_ALPHA', 'KEY_SIN'],
  EV: ['KEY_ALPHA', 'KEY_COS'],
  FV: ['KEY_ALPHA', 'KEY_TAN'],
  MV: ['KEY_ALPHA', 'KEY_MPLUS'],

  // STO shortcuts
  STO_A: ['KEY_STO', 'KEY_NEG'],
  STO_B: ['KEY_STO', 'KEY_ABS'],
  STO_C: ['KEY_STO', 'KEY_LOG'],
  STO_D: ['KEY_STO', 'KEY_SIN'],
  STO_E: ['KEY_STO', 'KEY_COS'],
  STO_F: ['KEY_STO', 'KEY_TAN'],
  STO_X: ['KEY_STO', 'KEY_RPAREN'],
  STO_Y: ['KEY_STO', 'KEY_SD'],

  // Hex digits in BASE-N (no ALPHA needed)
  HA: ['KEY_NEG'],
  HB: ['KEY_ABS'],
  HC: ['KEY_LOG'],
  HD: ['KEY_SIN'],
  HE: ['KEY_COS'],
  HF: ['KEY_TAN'],
  B_DEC: ['KEY_SQR'],
  B_HEX: ['KEY_POW'],
  B_BIN: ['KEY_LOGBASE'],
  B_OCT: ['KEY_LN'],
  BAND: ['KEY_OPTN', 'KEY_1'],
  BOR: ['KEY_OPTN', 'KEY_2'],
  BXOR: ['KEY_OPTN', 'KEY_3'],
  BNOT: ['KEY_OPTN', 'KEY_4'],
  BXNOR: ['KEY_OPTN', 'KEY_5'],
  BNEG: ['KEY_OPTN', 'KEY_6'],
  PRE_D: ['KEY_OPTN', 'KEY_DOWN', 'KEY_1'],
  PRE_H: ['KEY_OPTN', 'KEY_DOWN', 'KEY_2'],
  PRE_B: ['KEY_OPTN', 'KEY_DOWN', 'KEY_3'],
  PRE_O: ['KEY_OPTN', 'KEY_DOWN', 'KEY_4'],

  // MATRIX OPTN
  MAT_DEF: ['KEY_OPTN', 'KEY_1'],
  MAT_A: ['KEY_OPTN', 'KEY_3'],
  MAT_B: ['KEY_OPTN', 'KEY_4'],
  MAT_C: ['KEY_OPTN', 'KEY_5'],
  MAT_D: ['KEY_OPTN', 'KEY_6'],
  MAT_ANS: ['KEY_OPTN', 'KEY_DOWN', 'KEY_1'],
  DET: ['KEY_OPTN', 'KEY_DOWN', 'KEY_2'],
  TRN: ['KEY_OPTN', 'KEY_DOWN', 'KEY_3'],
  IDENT: ['KEY_OPTN', 'KEY_DOWN', 'KEY_4'],
  RANK: ['KEY_OPTN', 'KEY_DOWN', 'KEY_5'],
  RREF: ['KEY_OPTN', 'KEY_DOWN', 'KEY_6'],

  // VECTOR OPTN
  VCT_DEF: ['KEY_OPTN', 'KEY_1'],
  VCT_A: ['KEY_OPTN', 'KEY_3'],
  VCT_B: ['KEY_OPTN', 'KEY_4'],
  VCT_C: ['KEY_OPTN', 'KEY_5'],
  VCT_D: ['KEY_OPTN', 'KEY_6'],
  VCT_ANS: ['KEY_OPTN', 'KEY_DOWN', 'KEY_1'],
  VDOT: ['KEY_OPTN', 'KEY_DOWN', 'KEY_2'],
  VANGLE: ['KEY_OPTN', 'KEY_DOWN', 'KEY_3'],
  UNITV: ['KEY_OPTN', 'KEY_DOWN', 'KEY_4'],
  PROJ: ['KEY_OPTN', 'KEY_DOWN', 'KEY_5'],

  // CMPLX OPTN
  CARG: ['KEY_OPTN', 'KEY_1'],
  CCONJ: ['KEY_OPTN', 'KEY_2'],
  CREP: ['KEY_OPTN', 'KEY_3'],
  CIMP: ['KEY_OPTN', 'KEY_4'],
  CPOLAR: ['KEY_OPTN', 'KEY_5'],
  CRECT: ['KEY_OPTN', 'KEY_6'],

  // STAT OPTN
  ST_TYPE: ['KEY_OPTN', 'KEY_1'],
  ST_CALC: ['KEY_OPTN', 'KEY_2'],
  ST_DATA: ['KEY_OPTN', 'KEY_3'],
  ST_FREQ: ['KEY_OPTN', 'KEY_4'],
  ST_MEAN: ['KEY_OPTN', 'KEY_DOWN', 'KEY_1'],
  ST_SIGMA: ['KEY_OPTN', 'KEY_DOWN', 'KEY_2'],
  ST_SX: ['KEY_OPTN', 'KEY_DOWN', 'KEY_3'],
  ST_N: ['KEY_OPTN', 'KEY_DOWN', 'KEY_4'],
  ST_YHAT: ['KEY_OPTN', 'KEY_DOWN', 'KEY_5'],
  ST_XHAT: ['KEY_OPTN', 'KEY_DOWN', 'KEY_6'],
  ST_REGA: ['KEY_OPTN', 'KEY_DOWN', 'KEY_7'],
  ST_REGB: ['KEY_OPTN', 'KEY_DOWN', 'KEY_8'],
  ST_REGR: ['KEY_OPTN', 'KEY_DOWN', 'KEY_9'],

  // SPREADSHEET OPTN
  SH_FILLF: ['KEY_OPTN', 'KEY_1'],
  SH_FILLV: ['KEY_OPTN', 'KEY_2'],
  SH_CLR: ['KEY_OPTN', 'KEY_3'],
  SH_DOLLAR: ['KEY_OPTN', 'KEY_4'],
  SH_COLON: ['KEY_OPTN', 'KEY_5'],
  SH_SUM: ['KEY_OPTN', 'KEY_6'],
  SH_MEAN: ['KEY_OPTN', 'KEY_DOWN', 'KEY_1'],
  SH_MIN: ['KEY_OPTN', 'KEY_DOWN', 'KEY_2'],
  SH_MAX: ['KEY_OPTN', 'KEY_DOWN', 'KEY_3'],
};

/**
 * Compiles a space-separated compact keystroke DSL string into exact physical KeyId[].
 * Numeric literals (e.g. "12.5", "-3.4") expand automatically into digit / KEY_NEG / KEY_DOT keys.
 */
export function compileKeys(dsl: string): KeyId[] {
  const out: KeyId[] = [];
  const tokens = dsl.trim().split(/\s+/).filter(Boolean);
  for (const tok of tokens) {
    const mapped = TOKEN_MAP[tok];
    if (mapped) {
      out.push(...mapped);
      continue;
    }
    if (/^-?\d+(?:\.\d+)?$/.test(tok)) {
      let rest = tok;
      if (rest.startsWith('-')) {
        out.push('KEY_NEG');
        rest = rest.slice(1);
      }
      for (const ch of rest) {
        const k = DIGIT_MAP[ch];
        if (!k) throw new Error(`Unknown numeric char "${ch}" in token "${tok}"`);
        out.push(k);
      }
      continue;
    }
    throw new Error(`Unknown keystroke DSL token: "${tok}" in "${dsl}"`);
  }
  return out;
}
