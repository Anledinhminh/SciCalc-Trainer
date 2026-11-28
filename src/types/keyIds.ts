export type KeyId =
  // Digits & numeric entry
  | 'KEY_0'
  | 'KEY_1'
  | 'KEY_2'
  | 'KEY_3'
  | 'KEY_4'
  | 'KEY_5'
  | 'KEY_6'
  | 'KEY_7'
  | 'KEY_8'
  | 'KEY_9'
  | 'KEY_DOT'
  | 'KEY_EXP'
  | 'KEY_NEG'
  // Arithmetic & Execution
  | 'KEY_ADD'
  | 'KEY_SUB'
  | 'KEY_MUL'
  | 'KEY_DIV'
  | 'KEY_EXE'
  | 'KEY_ANS'
  | 'KEY_DEL'
  | 'KEY_AC'
  // Modifiers & System
  | 'KEY_SHIFT'
  | 'KEY_ALPHA'
  | 'KEY_MODE'
  | 'KEY_OPTN'
  | 'KEY_ON'
  | 'KEY_SD'
  | 'KEY_STO'
  | 'KEY_MPLUS'
  // D-Pad
  | 'KEY_UP'
  | 'KEY_DOWN'
  | 'KEY_LEFT'
  | 'KEY_RIGHT'
  // Calculus & Solvers
  | 'KEY_CALC'
  | 'KEY_SOLVE'
  | 'KEY_INT'
  | 'KEY_DIFF'
  | 'KEY_SIGMA'
  // Algebra, Roots, Logs, Trig
  | 'KEY_FRAC'
  | 'KEY_SQRT'
  | 'KEY_SQR'
  | 'KEY_POW'
  | 'KEY_LOG'
  | 'KEY_LOGBASE'
  | 'KEY_LN'
  | 'KEY_SIN'
  | 'KEY_COS'
  | 'KEY_TAN'
  | 'KEY_ABS'
  | 'KEY_LPAREN'
  | 'KEY_RPAREN'
  | 'KEY_COMMA'
  | 'KEY_EQ'
  // Constants & Variables
  | 'KEY_X'
  | 'KEY_Y'
  | 'KEY_I'
  | 'KEY_PI'
  | 'KEY_E_CONST'
  | 'KEY_A'
  | 'KEY_B'
  | 'KEY_C'
  | 'KEY_D'
  | 'KEY_E'
  | 'KEY_F';

export const ALL_KEY_IDS: readonly KeyId[] = [
  'KEY_0', 'KEY_1', 'KEY_2', 'KEY_3', 'KEY_4', 'KEY_5', 'KEY_6', 'KEY_7', 'KEY_8', 'KEY_9',
  'KEY_DOT', 'KEY_EXP', 'KEY_NEG',
  'KEY_ADD', 'KEY_SUB', 'KEY_MUL', 'KEY_DIV', 'KEY_EXE', 'KEY_ANS', 'KEY_DEL', 'KEY_AC',
  'KEY_SHIFT', 'KEY_ALPHA', 'KEY_MODE', 'KEY_OPTN', 'KEY_ON', 'KEY_SD', 'KEY_STO', 'KEY_MPLUS',
  'KEY_UP', 'KEY_DOWN', 'KEY_LEFT', 'KEY_RIGHT',
  'KEY_CALC', 'KEY_SOLVE', 'KEY_INT', 'KEY_DIFF', 'KEY_SIGMA',
  'KEY_FRAC', 'KEY_SQRT', 'KEY_SQR', 'KEY_POW', 'KEY_LOG', 'KEY_LOGBASE', 'KEY_LN',
  'KEY_SIN', 'KEY_COS', 'KEY_TAN', 'KEY_ABS', 'KEY_LPAREN', 'KEY_RPAREN', 'KEY_COMMA', 'KEY_EQ',
  'KEY_X', 'KEY_Y', 'KEY_I', 'KEY_PI', 'KEY_E_CONST',
  'KEY_A', 'KEY_B', 'KEY_C', 'KEY_D', 'KEY_E', 'KEY_F',
] as const;
