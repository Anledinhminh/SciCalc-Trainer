import { create } from 'zustand';
import type { KeyId } from '../types/keyIds';
import type {
  AngleUnit,
  CalcResult,
  CalculatorMode,
  DistTail,
  DistType,
  EqnSubMode,
  FractionDisplayMode,
  HistoryEntry,
  IneqOperator,
  MatrixData,
  MatrixName,
  NumberBase,
  NumberFormatConfig,
  StatResult,
  StatRow,
  StatSubMode,
  TableRow,
  VariableName,
  VectorData,
  VectorName,
} from '../types/calculator';
import {
  DEFAULT_VARIABLES,
  DEFAULT_NUMBER_FORMAT,
  type VariableScope,
  type ComplexVariableScope,
  evaluateComp,
  evaluateNumeric,
  solveExpressionForX,
  evaluateComplex,
  evaluateBaseN,
  type BaseNResult,
  formatBaseN,
  createMatrix,
  matrixDet,
  matrixInverse,
  matrixMul,
  matrixAdd,
  matrixSub,
  matrixTranspose,
  matrixRank,
  matrixRref,
  matrixToLatex,
  evaluateMatrixExpr,
  vectorDot,
  vectorCross,
  vectorNorm,
  vectorAngle,
  vectorUnit,
  vectorAdd,
  vectorSub,
  vectorToLatex,
  evaluateVectorExpr,
  solveLinearSystem,
  solvePolynomial,
  solvePolynomialInequality,
  generateTable,
  evaluateTableRow,
  analyzeTableRows,
  computeStatistics,
  predictStatY,
  predictStatX,
  computeDistribution,
  computeInverseDistributionBounds,
  evaluateSpreadsheet,
  fillFormulaDown,
  fillFormulaRange,
  fillValueRange,
  type CellMap,
  type EvaluatedCellMap,
  solveRatio,
  evaluateVerify,
  primeFactorize,
  exprToLatex,
  formatNumber,
  formatNumberLatex,
  formatEng,
  toExactLatex,
  toMixedFractionLatex,
  extractVariables,
  moveCursorLeft,
  moveCursorRight,
  moveCursorUp,
  moveCursorDown,
  insertAtCursor,
  deleteAtCursor,
  insertFractionSmart,
  snapCursorToBoundary,
} from '../engine';

export type PromptMode = 'NONE' | 'CALC_X' | 'CALC_Y' | 'SOLVE_X0' | 'CALC_VAR' | 'SOLVE_PARAM';
export type TableStage = 'FX' | 'GX' | 'START' | 'END' | 'STEP' | 'VIEW';
export type EqnStage = 'TYPE' | 'SIZE' | 'INPUT' | 'RESULT';
export type EqnKind = 'SIMUL' | 'POLY';
export type IneqStage = 'DEGREE' | 'OP' | 'INPUT' | 'RESULT';
export type MatrixStage = 'DEFINE' | 'ROWS' | 'COLS' | 'EDIT' | 'CALC';
export type VectorStage = 'DEFINE' | 'DIM' | 'EDIT' | 'CALC';
export type StatStage = 'SELECT' | 'DATA' | 'RESULT';
export type DistStage = 'SELECT' | 'INPUT' | 'RESULT';
export type RatioStage = 'SELECT' | 'INPUT' | 'RESULT';
export type OptnTab = 'mode' | 'const' | 'units' | 'func' | 'hist';
export type ResultDisplayMode = 'EXACT' | 'DECIMAL' | 'MIXED' | 'DMS' | 'ENG' | 'POLAR';
export type SheetFillModal = 'NONE' | 'FORMULA' | 'VALUE';

export const MENU_MODE_ORDER: CalculatorMode[] = [
  'COMP',
  'CMPLX',
  'BASE_N',
  'MATRIX',
  'VECTOR',
  'STAT',
  'DIST',
  'TABLE',
  'EQN',
  'INEQ',
  'SPREADSHEET',
  'RATIO',
  'VERIFY',
];

function formatDmsLatex(val: number): string {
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
function parseExprInput(
  raw: string,
  variables: VariableScope,
  angleUnit: AngleUnit,
  fallback = 0
): number {
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  // Fast path for plain number
  if (/^[+-]?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(trimmed)) {
    const n = Number(trimmed);
    if (Number.isFinite(n)) return n;
  }
  return evaluateNumeric(trimmed, variables, angleUnit);
}

export interface CalculatorState {
  mode: CalculatorMode;
  isPoweredOff: boolean;
  menuOpen: boolean;
  menuCursor: number;
  setupOpen: boolean;
  setupPage: 0 | 1 | 2;
  setupSub: 'NONE' | 'FIX_DIGITS' | 'SCI_DIGITS';
  clrOpen: boolean;
  rclOpen: boolean;
  optnOpen: boolean;
  optnTab: OptnTab;
  optnPage: 0 | 1;
  shiftActive: boolean;
  alphaActive: boolean;
  stoPending: boolean;
  angleUnit: AngleUnit;
  preferExact: boolean;
  numberFormat: NumberFormatConfig;
  fractionMode: FractionDisplayMode;
  resultDisplayMode: ResultDisplayMode;
  engShift: number;
  dmsDisplay: boolean;
  mixedFracDisplay: boolean;
  complexPolarDisplay: boolean;
  statFreqEnabled: boolean;
  soundEnabled: boolean;
  justEvaluated: boolean;
  overwriteMode: boolean;
  historyCursor: number;
  lastKeyPressed: KeyId | null;

  // COMP / CMPLX + 2D Cursor + Error Goto
  expression: string;
  cursorPos: number;
  result: CalcResult | null;
  errorScreen: { message: string; gotoPos?: number } | null;
  promptMode: PromptMode;
  promptVar: VariableName;
  promptQueue: VariableName[];
  promptQueueIdx: number;
  promptKind: 'NONE' | 'CALC' | 'SOLVE';
  solveTargetVar: VariableName;
  lastCalcRepeat: boolean;
  lastSolveRepeat: boolean;
  promptInput: string;
  variables: VariableScope;
  complexVariables: ComplexVariableScope;
  history: HistoryEntry[];
  statusMessage: string | null;

  // BASE-N
  baseN: NumberBase;
  baseNExpr: string;
  baseNResult: BaseNResult;

  // TABLE (authentic f(x) -> g(x) -> Start -> End -> Step -> View + live editable x)
  tableStage: TableStage;
  tableFx: string;
  tableGx: string;
  tableCursorPos: number;
  tableStart: string;
  tableEnd: string;
  tableStep: string;
  tableRows: TableRow[];
  tableMinRow: TableRow | null;
  tableMaxRow: TableRow | null;
  tableSignChanges: Array<{ x1: number; x2: number }>;
  tableSelectedIdx: number;
  tableEditXBuffer: string;

  // EQN
  eqnStage: EqnStage;
  eqnKind: EqnKind;
  eqnSubMode: EqnSubMode;
  eqnCoeffs: string[];
  eqnActiveIdx: number;
  eqnResults: string[];
  eqnExtrema: string[];
  eqnResultIdx: number;

  // INEQ
  ineqStage: IneqStage;
  ineqDegree: 2 | 3 | 4;
  ineqOp: IneqOperator;
  ineqCoeffs: string[];
  ineqActiveIdx: number;
  ineqResultText: string;
  ineqResultLatex: string;

  // MATRIX
  matrixStage: MatrixStage;
  activeMatrix: MatrixName;
  pendingMatRows: number;
  matrices: Record<MatrixName, MatrixData>;
  matAns: MatrixData;
  matrixEditCell: { row: number; col: number };
  matrixCellBuffer: string;
  matrixExpr: string;
  matrixResultLatex: string;
  matrixResultLabel: string;

  // VECTOR
  vectorStage: VectorStage;
  activeVector: VectorName;
  vectors: Record<VectorName, VectorData>;
  vctAns: VectorData;
  vectorEditIdx: number;
  vectorCellBuffer: string;
  vectorExpr: string;
  vectorResultLatex: string;
  vectorResultLabel: string;

  // STAT
  statStage: StatStage;
  statSubMode: StatSubMode;
  statRows: StatRow[];
  statResult: StatResult | null;
  statPredictResult: string | null;

  // DIST
  distStage: DistStage;
  distPage: 0 | 1 | 2;
  distType: DistType;
  distTail: DistTail;
  distParamKeys: string[];
  distParams: Record<string, string>;
  distActiveIdx: number;
  distResult: number | null;
  distBounds: { lower?: number; upper?: number } | null;
  distError: string | null;

  // SPREADSHEET
  sheetCells: CellMap;
  sheetEvaluated: EvaluatedCellMap;
  sheetSelectedCell: string;
  sheetFillModal: SheetFillModal;
  sheetFillExpr: string;
  sheetFillRange: string;

  // RATIO
  ratioStage: RatioStage;
  ratioActiveIdx: number;
  ratioUnknown: 'C' | 'X';
  ratioA: string;
  ratioB: string;
  ratioCOrD: string;
  ratioResultLatex: string;

  // VERIFY
  verifyLeft: string;
  verifyOp: '=' | '!=' | '>' | '<' | '>=' | '<=';
  verifyRight: string;
  verifyOp2: '' | '=' | '!=' | '>' | '<' | '>=' | '<=';
  verifyThird: string;
  verifyVerdict: boolean | null;
  verifyDetail: string;

  // Actions
  pressKey: (keyId: KeyId) => void;
  setMode: (mode: CalculatorMode) => void;
  setAngleUnit: (unit: AngleUnit) => void;
  toggleAngleUnit: () => void;
  setNumberFormat: (fmt: Partial<NumberFormatConfig>) => void;
  setFractionMode: (fm: FractionDisplayMode) => void;
  toggleStatFreq: () => void;
  toggleSound: () => void;
  setMenuOpen: (open: boolean) => void;
  setSetupOpen: (open: boolean) => void;
  setClrOpen: (open: boolean) => void;
  setRclOpen: (open: boolean) => void;
  setOptnOpen: (open: boolean, tab?: OptnTab) => void;
  setOptnTab: (tab: OptnTab) => void;
  insertSnippet: (snippet: string) => void;
  resetAll: () => void;

  // Direct UI helpers
  setTableFields: (fields: Partial<{ fx: string; gx: string; start: string; end: string; step: string }>) => void;
  runTableNow: () => void;
  updateTableRowX: (idx: number, rawX: string) => void;
  setEqnKind: (kind: EqnKind) => void;
  setEqnSubMode: (subMode: EqnSubMode) => void;
  setEqnCoeff: (idx: number, val: string) => void;
  solveEqnNow: () => void;
  setIneqConfig: (degree: 2 | 3 | 4, op: IneqOperator) => void;
  setIneqCoeff: (idx: number, val: string) => void;
  solveIneqNow: () => void;
  selectMatrixToDefine: (name: MatrixName) => void;
  setMatrixDim: (name: MatrixName, rows: number, cols: number) => void;
  setMatrixCell: (name: MatrixName, r: number, c: number, val: number) => void;
  runMatrixOp: (op: 'DET' | 'INV' | 'TRN' | 'RANK' | 'RREF' | 'MUL_AB' | 'ADD_AB' | 'SUB_AB') => void;
  evalMatrixExprNow: () => void;
  selectVectorToDefine: (name: VectorName) => void;
  setVectorDim: (name: VectorName, dim: 2 | 3) => void;
  setVectorCell: (name: VectorName, idx: number, val: number) => void;
  runVectorOp: (op: 'CROSS' | 'DOT' | 'ANGLE' | 'NORM_A' | 'UNIT_A' | 'ADD' | 'SUB') => void;
  evalVectorExprNow: () => void;
  setStatSubMode: (subMode: StatSubMode) => void;
  setStatRows: (rows: StatRow[]) => void;
  computeStatNow: () => void;
  predictStatNow: (kind: 'Y_HAT' | 'X_HAT', inputVal: number) => void;
  selectDistType: (distType: DistType) => void;
  setDistTail: (tail: DistTail) => void;
  setDistParam: (key: string, val: string) => void;
  computeDistNow: () => void;
  setBaseN: (base: NumberBase) => void;
  setSheetCell: (ref: string, val: string) => void;
  fillSheetFormula: (col: 'A' | 'B' | 'C' | 'D' | 'E', startRow: number, endRow: number, formula: string) => void;
  fillSheetFormulaRangeNow: (rangeStr: string, formula: string) => void;
  fillSheetValueRangeNow: (rangeStr: string, valExpr: string) => void;
  setSheetFillModal: (modal: SheetFillModal) => void;
  setSheetSelectedCell: (ref: string) => void;
  setRatioFields: (fields: Partial<{ unknown: 'C' | 'X'; a: string; b: string; cOrD: string }>) => void;
  solveRatioNow: () => void;
  setVerifyFields: (
    fields: Partial<{
      left: string;
      op: '=' | '!=' | '>' | '<' | '>=' | '<=';
      right: string;
      op2: '' | '=' | '!=' | '>' | '<' | '>=' | '<=';
      third: string;
    }>
  ) => void;
  runVerifyNow: () => void;
  runPrimeFactorize: () => void;
}

function getEqnCoeffCount(subMode: EqnSubMode): number {
  switch (subMode) {
    case 'SIMUL_2': return 6;
    case 'SIMUL_3': return 12;
    case 'SIMUL_4': return 20;
    case 'POLY_2': return 3;
    case 'POLY_3': return 4;
    case 'POLY_4': return 5;
  }
}

function getDistParamKeys(distType: DistType): { keys: string[]; defaults: Record<string, string> } {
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

function keyToChar(keyId: KeyId): string | null {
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

const CHAIN_OPERATORS: ReadonlySet<KeyId> = new Set([
  'KEY_ADD', 'KEY_SUB', 'KEY_MUL', 'KEY_DIV', 'KEY_SQR', 'KEY_POW',
]);

function keyToExpressionToken(
  keyId: KeyId,
  shift: boolean,
  alpha: boolean,
  mode: CalculatorMode
): string | null {
  if (alpha) {
    switch (keyId) {
      case 'KEY_CALC': return '=';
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

function nextDmsSymbol(expr: string, cursorPos: number): string {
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

const INITIAL_MATRICES: Record<MatrixName, MatrixData> = {
  MatA: { rows: 3, cols: 3, values: [[1, 2, 0], [0, 1, 3], [2, -1, 1]] },
  MatB: { rows: 3, cols: 3, values: [[2, 0, 1], [1, 1, 0], [0, 2, 1]] },
  MatC: createMatrix(2, 2, 0),
  MatD: createMatrix(2, 2, 0),
};

const INITIAL_VECTORS: Record<VectorName, VectorData> = {
  VctA: { dim: 3, values: [1, 2, -1] },
  VctB: { dim: 3, values: [2, -1, 3] },
  VctC: { dim: 3, values: [0, 0, 0] },
  VctD: { dim: 3, values: [0, 0, 0] },
};

const INITIAL_STAT_ROWS: StatRow[] = [
  { x: 10, upperBound: 20, freq: 4, y: 21 },
  { x: 20, upperBound: 30, freq: 8, y: 42 },
  { x: 30, upperBound: 40, freq: 5, y: 59 },
  { x: 40, upperBound: 50, freq: 3, y: 81 },
];

const INITIAL_SHEET_CELLS: CellMap = {
  A1: '2', A2: '=2*A1+1', A3: '=2*A2+1', A4: '=2*A3+1', A5: '=2*A4+1', B1: '=SUM(A1:A5)',
};

export function createInitialCalculatorSlice() {
  const distInit = getDistParamKeys('NORMAL_CD');
  return {
    mode: 'COMP' as CalculatorMode,
    isPoweredOff: false,
    menuOpen: false,
    menuCursor: 0,
    setupOpen: false,
    setupPage: 0 as 0 | 1 | 2,
    setupSub: 'NONE' as 'NONE' | 'FIX_DIGITS' | 'SCI_DIGITS',
    clrOpen: false,
    rclOpen: false,
    optnOpen: false,
    optnTab: 'const' as OptnTab,
    optnPage: 0 as 0 | 1,
    shiftActive: false,
    alphaActive: false,
    stoPending: false,
    angleUnit: 'RAD' as AngleUnit,
    preferExact: true,
    numberFormat: { ...DEFAULT_NUMBER_FORMAT },
    fractionMode: 'd/c' as FractionDisplayMode,
    resultDisplayMode: 'EXACT' as ResultDisplayMode,
    engShift: 0,
    dmsDisplay: false,
    mixedFracDisplay: false,
    complexPolarDisplay: false,
    statFreqEnabled: true,
    soundEnabled: true,
    justEvaluated: false,
    overwriteMode: false,
    historyCursor: -1,
    lastKeyPressed: null as KeyId | null,

    expression: '',
    cursorPos: 0,
    result: null as CalcResult | null,
    errorScreen: null as { message: string; gotoPos?: number } | null,
    promptMode: 'NONE' as PromptMode,
    promptVar: 'X' as VariableName,
    promptQueue: [] as VariableName[],
    promptQueueIdx: 0,
    promptKind: 'NONE' as 'NONE' | 'CALC' | 'SOLVE',
    solveTargetVar: 'X' as VariableName,
    lastCalcRepeat: false,
    lastSolveRepeat: false,
    promptInput: '',
    variables: { ...DEFAULT_VARIABLES },
    complexVariables: {} as ComplexVariableScope,
    history: [] as HistoryEntry[],
    statusMessage: null as string | null,

    baseN: 'DEC' as NumberBase,
    baseNExpr: '',
    baseNResult: formatBaseN(0),

    tableStage: 'FX' as TableStage,
    tableFx: '',
    tableGx: '',
    tableCursorPos: 0,
    tableStart: '-2',
    tableEnd: '2',
    tableStep: '0.5',
    tableRows: [] as TableRow[],
    tableMinRow: null as TableRow | null,
    tableMaxRow: null as TableRow | null,
    tableSignChanges: [] as Array<{ x1: number; x2: number }>,
    tableSelectedIdx: 0,
    tableEditXBuffer: '',

    eqnStage: 'TYPE' as EqnStage,
    eqnKind: 'SIMUL' as EqnKind,
    eqnSubMode: 'SIMUL_3' as EqnSubMode,
    eqnCoeffs: Array.from({ length: 12 }, () => ''),
    eqnActiveIdx: 0,
    eqnResults: [] as string[],
    eqnExtrema: [] as string[],
    eqnResultIdx: 0,

    ineqStage: 'DEGREE' as IneqStage,
    ineqDegree: 2 as 2 | 3 | 4,
    ineqOp: '>=' as IneqOperator,
    ineqCoeffs: ['1', '-5', '6'],
    ineqActiveIdx: 0,
    ineqResultText: '',
    ineqResultLatex: '',

    matrixStage: 'DEFINE' as MatrixStage,
    activeMatrix: 'MatA' as MatrixName,
    pendingMatRows: 3,
    matrices: {
      MatA: { ...INITIAL_MATRICES.MatA, values: INITIAL_MATRICES.MatA.values.map((r) => [...r]) },
      MatB: { ...INITIAL_MATRICES.MatB, values: INITIAL_MATRICES.MatB.values.map((r) => [...r]) },
      MatC: createMatrix(2, 2, 0),
      MatD: createMatrix(2, 2, 0),
    },
    matAns: createMatrix(2, 2, 0),
    matrixEditCell: { row: 0, col: 0 },
    matrixCellBuffer: '',
    matrixExpr: '',
    matrixResultLatex: '',
    matrixResultLabel: '',

    vectorStage: 'DEFINE' as VectorStage,
    activeVector: 'VctA' as VectorName,
    vectors: {
      VctA: { dim: 3 as const, values: [...INITIAL_VECTORS.VctA.values] },
      VctB: { dim: 3 as const, values: [...INITIAL_VECTORS.VctB.values] },
      VctC: { dim: 3 as const, values: [0, 0, 0] },
      VctD: { dim: 3 as const, values: [0, 0, 0] },
    },
    vctAns: { dim: 3 as const, values: [0, 0, 0] },
    vectorEditIdx: 0,
    vectorCellBuffer: '',
    vectorExpr: '',
    vectorResultLatex: '',
    vectorResultLabel: '',

    statStage: 'SELECT' as StatStage,
    statSubMode: '1_VAR_GROUPED' as StatSubMode,
    statRows: INITIAL_STAT_ROWS.map((r) => ({ ...r })),
    statResult: null as StatResult | null,
    statPredictResult: null as string | null,

    distStage: 'SELECT' as DistStage,
    distPage: 0 as 0 | 1 | 2,
    distType: 'NORMAL_CD' as DistType,
    distTail: 'LEFT' as DistTail,
    distParamKeys: distInit.keys,
    distParams: distInit.defaults,
    distActiveIdx: 0,
    distResult: null as number | null,
    distBounds: null as { lower?: number; upper?: number } | null,
    distError: null as string | null,

    sheetCells: { ...INITIAL_SHEET_CELLS },
    sheetEvaluated: evaluateSpreadsheet(INITIAL_SHEET_CELLS),
    sheetSelectedCell: 'A1',
    sheetFillModal: 'NONE' as SheetFillModal,
    sheetFillExpr: '=2*A1+1',
    sheetFillRange: 'A2:A10',

    ratioStage: 'SELECT' as RatioStage,
    ratioActiveIdx: 0,
    ratioUnknown: 'X' as 'C' | 'X',
    ratioA: '3',
    ratioB: '4',
    ratioCOrD: '9',
    ratioResultLatex: '',

    verifyLeft: 'sqrt(2)+sqrt(3)',
    verifyOp: '<' as '=' | '!=' | '>' | '<' | '>=' | '<=',
    verifyRight: 'sqrt(10)',
    verifyOp2: '' as '' | '=' | '!=' | '>' | '<' | '>=' | '<=',
    verifyThird: '',
    verifyVerdict: null as boolean | null,
    verifyDetail: '',
  };
}

export const useCalculatorStore = create<CalculatorState>((set, get) => ({
  ...createInitialCalculatorSlice(),

  resetAll: () => set((s) => ({ ...createInitialCalculatorSlice(), soundEnabled: s.soundEnabled })),

  setMenuOpen: (open) =>
    set((s) => ({
      menuOpen: open,
      menuCursor: Math.max(0, MENU_MODE_ORDER.indexOf(s.mode)),
      optnOpen: false,
      setupOpen: false,
    })),

  setSetupOpen: (open) =>
    set({ setupOpen: open, setupPage: 0, setupSub: 'NONE', menuOpen: false, optnOpen: false, clrOpen: false, rclOpen: false }),
  setClrOpen: (open) => set({ clrOpen: open, menuOpen: false, setupOpen: false, optnOpen: false, rclOpen: false }),
  setRclOpen: (open) => set({ rclOpen: open, menuOpen: false, setupOpen: false, optnOpen: false, clrOpen: false }),

  setOptnOpen: (open, tab) =>
    set((s) => ({
      optnOpen: open,
      optnTab: tab ?? s.optnTab,
      optnPage: 0,
      menuOpen: false,
      setupOpen: false,
    })),

  setOptnTab: (tab) => set({ optnTab: tab }),
  setAngleUnit: (unit) => set({ angleUnit: unit, setupOpen: false }),
  toggleAngleUnit: () =>
    set((s) => ({ angleUnit: s.angleUnit === 'RAD' ? 'DEG' : s.angleUnit === 'DEG' ? 'GRAD' : 'RAD' })),
  setNumberFormat: (fmt) =>
    set((s) => ({ numberFormat: { ...s.numberFormat, ...fmt } })),
  setFractionMode: (fm) => set({ fractionMode: fm }),
  toggleStatFreq: () => set((s) => ({ statFreqEnabled: !s.statFreqEnabled })),
  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),

  setMode: (mode) =>
    set({
      mode,
      isPoweredOff: false,
      menuOpen: false,
      setupOpen: false,
      clrOpen: false,
      rclOpen: false,
      optnOpen: false,
      optnPage: 0,
      shiftActive: false,
      alphaActive: false,
      stoPending: false,
      errorScreen: null,
      promptMode: 'NONE',
      promptKind: 'NONE',
      promptInput: '',
      lastCalcRepeat: false,
      lastSolveRepeat: false,
      statusMessage: null,
      justEvaluated: false,
      ...(mode === 'TABLE' ? { tableStage: 'FX' as TableStage, tableCursorPos: 0, tableEditXBuffer: '' } : {}),
      ...(mode === 'EQN' ? { eqnStage: 'TYPE' as EqnStage, eqnResultIdx: 0 } : {}),
      ...(mode === 'INEQ' ? { ineqStage: 'DEGREE' as IneqStage } : {}),
      ...(mode === 'MATRIX' ? { matrixStage: 'DEFINE' as MatrixStage } : {}),
      ...(mode === 'VECTOR' ? { vectorStage: 'DEFINE' as VectorStage } : {}),
      ...(mode === 'STAT' ? { statStage: 'SELECT' as StatStage, statPredictResult: null } : {}),
      ...(mode === 'DIST' ? { distStage: 'SELECT' as DistStage, distPage: 0 as 0 | 1 | 2 } : {}),
      ...(mode === 'RATIO' ? { ratioStage: 'SELECT' as RatioStage, ratioActiveIdx: 0 } : {}),
      ...(mode === 'SPREADSHEET' ? { sheetFillModal: 'NONE' as SheetFillModal } : {}),
    }),

  insertSnippet: (snippet) =>
    set((s) => {
      if (s.mode === 'TABLE' && (s.tableStage === 'FX' || s.tableStage === 'GX')) {
        const curExpr = s.tableStage === 'FX' ? s.tableFx : s.tableGx;
        const pos = Math.min(s.tableCursorPos, curExpr.length);
        const ed = insertAtCursor(curExpr, pos, snippet, s.overwriteMode);
        return s.tableStage === 'FX'
          ? { tableFx: ed.expression, tableCursorPos: ed.cursorPos, optnOpen: false }
          : { tableGx: ed.expression, tableCursorPos: ed.cursorPos, optnOpen: false };
      }
      if (s.mode === 'BASE_N') return { baseNExpr: s.baseNExpr + snippet, optnOpen: false };
      if (s.mode === 'MATRIX') return { matrixStage: 'CALC', matrixExpr: s.matrixExpr + snippet, optnOpen: false };
      if (s.mode === 'VECTOR') return { vectorStage: 'CALC', vectorExpr: s.vectorExpr + snippet, optnOpen: false };
      const baseExpr = s.justEvaluated ? '' : s.expression;
      const basePos = s.justEvaluated ? 0 : Math.min(s.cursorPos, baseExpr.length);
      const ed = insertAtCursor(baseExpr, basePos, snippet, s.overwriteMode);
      return {
        expression: ed.expression,
        cursorPos: ed.cursorPos,
        justEvaluated: false,
        errorScreen: null,
        optnOpen: false,
      };
    }),

  setTableFields: (fields) =>
    set((s) => ({
      tableFx: fields.fx ?? s.tableFx,
      tableGx: fields.gx ?? s.tableGx,
      tableStart: fields.start ?? s.tableStart,
      tableEnd: fields.end ?? s.tableEnd,
      tableStep: fields.step ?? s.tableStep,
    })),

  runTableNow: () => {
    const s = get();
    try {
      const startVal = parseExprInput(s.tableStart, s.variables, s.angleUnit, 0);
      const endVal = parseExprInput(s.tableEnd, s.variables, s.angleUnit, 5);
      const stepVal = parseExprInput(s.tableStep, s.variables, s.angleUnit, 1);
      const analysis = generateTable(
        s.tableFx,
        startVal,
        endVal,
        stepVal,
        s.tableGx,
        s.variables,
        s.angleUnit
      );
      set({
        tableStage: 'VIEW',
        tableRows: analysis.rows,
        tableMinRow: analysis.minRow,
        tableMaxRow: analysis.maxRow,
        tableSignChanges: analysis.signChanges,
        tableSelectedIdx: 0,
        tableEditXBuffer: '',
        statusMessage: analysis.truncated ? 'Insufficient MEM (max 60 rows)' : null,
      });
    } catch (err) {
      set({ statusMessage: err instanceof Error ? err.message : 'Range ERROR' });
    }
  },

  updateTableRowX: (idx, rawX) => {
    const s = get();
    if (idx < 0 || idx >= s.tableRows.length) return;
    try {
      const newX = parseExprInput(rawX, s.variables, s.angleUnit);
      const updatedRow = evaluateTableRow(s.tableFx, s.tableGx, newX, s.variables, s.angleUnit);
      const nextRows = s.tableRows.map((r, i) => (i === idx ? updatedRow : r));
      const analysis = analyzeTableRows(nextRows);
      set({
        tableRows: analysis.rows,
        tableMinRow: analysis.minRow,
        tableMaxRow: analysis.maxRow,
        tableSignChanges: analysis.signChanges,
        tableEditXBuffer: '',
        statusMessage: null,
      });
    } catch (err) {
      set({ statusMessage: err instanceof Error ? err.message : 'Syntax ERROR', tableEditXBuffer: '' });
    }
  },

  setEqnKind: (kind) => set({ eqnKind: kind, eqnStage: 'SIZE' }),

  setEqnSubMode: (subMode) => {
    const count = getEqnCoeffCount(subMode);
    set({
      eqnKind: subMode.startsWith('SIMUL') ? 'SIMUL' : 'POLY',
      eqnSubMode: subMode,
      eqnStage: 'INPUT',
      eqnCoeffs: Array.from({ length: count }, () => ''),
      eqnActiveIdx: 0,
      eqnResults: [],
      eqnExtrema: [],
      eqnResultIdx: 0,
    });
  },

  setEqnCoeff: (idx, val) =>
    set((s) => {
      const next = [...s.eqnCoeffs];
      next[idx] = val;
      return { eqnCoeffs: next, eqnActiveIdx: idx };
    }),

  solveEqnNow: () => {
    const s = get();
    let nums: number[];
    try {
      nums = s.eqnCoeffs.map((c) => parseExprInput(c, s.variables, s.angleUnit, 0));
    } catch {
      set({ eqnStage: 'RESULT', eqnResults: ['\\text{Syntax ERROR}'], eqnExtrema: [], eqnResultIdx: 0 });
      return;
    }
    if (nums.some((n) => !Number.isFinite(n))) {
      set({ eqnStage: 'RESULT', eqnResults: ['\\text{Syntax ERROR}'], eqnExtrema: [], eqnResultIdx: 0 });
      return;
    }
    if (s.eqnSubMode.startsWith('SIMUL_')) {
      const n = s.eqnSubMode === 'SIMUL_2' ? 2 : s.eqnSubMode === 'SIMUL_3' ? 3 : 4;
      const mat: number[][] = [];
      const rhs: number[] = [];
      for (let r = 0; r < n; r++) {
        const row: number[] = [];
        for (let c = 0; c < n; c++) row.push(nums[r * (n + 1) + c]);
        mat.push(row);
        rhs.push(nums[r * (n + 1) + n]);
      }
      const sol = solveLinearSystem(mat, rhs);
      set({ eqnStage: 'RESULT', eqnResults: sol.latexLines, eqnExtrema: [], eqnResultIdx: 0 });
    } else {
      const sol = solvePolynomial(nums);
      set({ eqnStage: 'RESULT', eqnResults: sol.latexLines, eqnExtrema: sol.extrema ?? [], eqnResultIdx: 0 });
    }
  },

  setIneqConfig: (degree, op) =>
    set({
      ineqDegree: degree,
      ineqOp: op,
      ineqStage: 'INPUT',
      ineqCoeffs: Array.from({ length: degree + 1 }, () => ''),
      ineqActiveIdx: 0,
      ineqResultText: '',
      ineqResultLatex: '',
    }),

  setIneqCoeff: (idx, val) =>
    set((s) => {
      const next = [...s.ineqCoeffs];
      next[idx] = val;
      return { ineqCoeffs: next, ineqActiveIdx: idx };
    }),

  solveIneqNow: () => {
    const s = get();
    try {
      const nums = s.ineqCoeffs.map((c) => parseExprInput(c, s.variables, s.angleUnit, 0));
      const sol = solvePolynomialInequality(nums, s.ineqOp);
      set({ ineqStage: 'RESULT', ineqResultText: sol.text, ineqResultLatex: sol.latex });
    } catch {
      set({ ineqStage: 'RESULT', ineqResultText: 'Syntax ERROR', ineqResultLatex: '\\text{Syntax ERROR}' });
    }
  },

  selectMatrixToDefine: (name) => set({ activeMatrix: name, matrixStage: 'ROWS' }),

  setMatrixDim: (name, rows, cols) =>
    set((s) => ({
      activeMatrix: name,
      matrices: { ...s.matrices, [name]: createMatrix(rows, cols, 0) },
      matrixStage: 'EDIT',
      matrixEditCell: { row: 0, col: 0 },
      matrixCellBuffer: '',
    })),

  setMatrixCell: (name, r, c, val) =>
    set((s) => {
      const m = s.matrices[name];
      const values = m.values.map((row, ri) =>
        ri === r ? row.map((v, ci) => (ci === c ? val : v)) : [...row]
      );
      return { matrices: { ...s.matrices, [name]: { ...m, values } } };
    }),

  evalMatrixExprNow: () => {
    const s = get();
    if (!s.matrixExpr.trim()) return;
    try {
      const out = evaluateMatrixExpr(
        s.matrixExpr,
        { ...s.matrices, MatAns: s.matAns },
        s.preferExact,
        s.variables,
        s.angleUnit
      );
      if (out.kind === 'scalar') {
        set({
          matrixStage: 'CALC',
          matrixResultLabel: s.matrixExpr,
          matrixResultLatex: out.latex,
          variables: { ...s.variables, Ans: out.value },
        });
      } else {
        set({
          matrixStage: 'CALC',
          matAns: out.matrix,
          matrixResultLabel: s.matrixExpr,
          matrixResultLatex: out.latex,
        });
      }
    } catch (err) {
      set({
        matrixStage: 'CALC',
        matrixResultLabel: 'Error',
        matrixResultLatex: `\\text{${err instanceof Error ? err.message : 'Math ERROR'}}`,
      });
    }
  },

  runMatrixOp: (op) => {
    const s = get();
    const A = s.matrices[s.activeMatrix];
    const B = s.matrices.MatB;
    try {
      if (op === 'DET') {
        const d = matrixDet(A);
        set({ matrixStage: 'CALC', matrixExpr: `Det(${s.activeMatrix})`, matrixResultLabel: `Det(${s.activeMatrix})`, matrixResultLatex: toExactLatex(d) ?? formatNumberLatex(d), variables: { ...s.variables, Ans: d } });
      } else if (op === 'INV') {
        const inv = matrixInverse(A);
        set({ matrixStage: 'CALC', matAns: inv, matrixExpr: `${s.activeMatrix}^(-1)`, matrixResultLabel: `${s.activeMatrix}⁻¹`, matrixResultLatex: matrixToLatex(inv, s.preferExact) });
      } else if (op === 'TRN') {
        const tr = matrixTranspose(A);
        set({ matrixStage: 'CALC', matAns: tr, matrixExpr: `Trn(${s.activeMatrix})`, matrixResultLabel: `Trn(${s.activeMatrix})`, matrixResultLatex: matrixToLatex(tr, s.preferExact) });
      } else if (op === 'RANK') {
        const r = matrixRank(A);
        set({ matrixStage: 'CALC', matrixExpr: `Rank(${s.activeMatrix})`, matrixResultLabel: `Rank(${s.activeMatrix})`, matrixResultLatex: String(r), variables: { ...s.variables, Ans: r } });
      } else if (op === 'RREF') {
        const rr = matrixRref(A);
        set({ matrixStage: 'CALC', matAns: rr, matrixExpr: `Rref(${s.activeMatrix})`, matrixResultLabel: `Rref(${s.activeMatrix})`, matrixResultLatex: matrixToLatex(rr, s.preferExact) });
      } else if (op === 'MUL_AB') {
        const p = matrixMul(s.matrices.MatA, B);
        set({ matrixStage: 'CALC', matAns: p, matrixExpr: 'MatA×MatB', matrixResultLabel: 'MatA×MatB', matrixResultLatex: matrixToLatex(p, s.preferExact) });
      } else if (op === 'ADD_AB') {
        const p = matrixAdd(s.matrices.MatA, B);
        set({ matrixStage: 'CALC', matAns: p, matrixExpr: 'MatA+MatB', matrixResultLabel: 'MatA+MatB', matrixResultLatex: matrixToLatex(p, s.preferExact) });
      } else if (op === 'SUB_AB') {
        const p = matrixSub(s.matrices.MatA, B);
        set({ matrixStage: 'CALC', matAns: p, matrixExpr: 'MatA-MatB', matrixResultLabel: 'MatA-MatB', matrixResultLatex: matrixToLatex(p, s.preferExact) });
      }
    } catch (err) {
      set({ matrixStage: 'CALC', matrixResultLabel: 'Error', matrixResultLatex: `\\text{${err instanceof Error ? err.message : 'Math ERROR'}}` });
    }
  },

  selectVectorToDefine: (name) => set({ activeVector: name, vectorStage: 'DIM' }),

  setVectorDim: (name, dim) =>
    set((s) => ({
      activeVector: name,
      vectors: {
        ...s.vectors,
        [name]: { dim, values: Array.from({ length: dim }, () => 0) },
      },
      vectorStage: 'EDIT',
      vectorEditIdx: 0,
      vectorCellBuffer: '',
    })),

  setVectorCell: (name, idx, val) =>
    set((s) => {
      const v = s.vectors[name];
      const nextVals = [...v.values];
      nextVals[idx] = val;
      return { vectors: { ...s.vectors, [name]: { ...v, values: nextVals } } };
    }),

  evalVectorExprNow: () => {
    const s = get();
    if (!s.vectorExpr.trim()) return;
    try {
      const out = evaluateVectorExpr(
        s.vectorExpr,
        { ...s.vectors, VctAns: s.vctAns },
        s.angleUnit,
        s.preferExact,
        s.variables
      );
      if (out.kind === 'scalar') {
        set({ vectorStage: 'CALC', vectorResultLabel: s.vectorExpr, vectorResultLatex: out.latex, variables: { ...s.variables, Ans: out.value } });
      } else {
        set({ vectorStage: 'CALC', vctAns: out.vector, vectorResultLabel: s.vectorExpr, vectorResultLatex: out.latex });
      }
    } catch (err) {
      set({ vectorStage: 'CALC', vectorResultLabel: 'Error', vectorResultLatex: `\\text{${err instanceof Error ? err.message : 'Math ERROR'}}` });
    }
  },

  runVectorOp: (op) => {
    const s = get();
    const A = s.vectors.VctA;
    const B = s.vectors.VctB;
    try {
      if (op === 'CROSS') {
        const c = vectorCross(A, B);
        set({ vectorStage: 'CALC', vctAns: c, vectorExpr: 'VctA×VctB', vectorResultLabel: 'VctA×VctB', vectorResultLatex: vectorToLatex(c, s.preferExact) });
      } else if (op === 'DOT') {
        const d = vectorDot(A, B);
        set({ vectorStage: 'CALC', vectorExpr: 'VctA·VctB', vectorResultLabel: 'VctA·VctB', vectorResultLatex: toExactLatex(d) ?? formatNumberLatex(d), variables: { ...s.variables, Ans: d } });
      } else if (op === 'ANGLE') {
        const ang = vectorAngle(A, B, s.angleUnit);
        const u = s.angleUnit === 'DEG' ? '^\\circ' : s.angleUnit === 'GRAD' ? '^g' : '\\text{ rad}';
        set({ vectorStage: 'CALC', vectorExpr: 'Angle(VctA,VctB)', vectorResultLabel: 'Angle(VctA,VctB)', vectorResultLatex: `${formatNumberLatex(ang, 6)}${u}`, variables: { ...s.variables, Ans: ang } });
      } else if (op === 'NORM_A') {
        const n = vectorNorm(A);
        set({ vectorStage: 'CALC', vectorExpr: 'Abs(VctA)', vectorResultLabel: '|VctA|', vectorResultLatex: toExactLatex(n) ?? formatNumberLatex(n), variables: { ...s.variables, Ans: n } });
      } else if (op === 'UNIT_A') {
        const u = vectorUnit(A);
        set({ vectorStage: 'CALC', vctAns: u, vectorExpr: 'UnitV(VctA)', vectorResultLabel: 'UnitV(VctA)', vectorResultLatex: vectorToLatex(u, s.preferExact) });
      } else if (op === 'ADD') {
        const r = vectorAdd(A, B);
        set({ vectorStage: 'CALC', vctAns: r, vectorExpr: 'VctA+VctB', vectorResultLabel: 'VctA+VctB', vectorResultLatex: vectorToLatex(r, s.preferExact) });
      } else if (op === 'SUB') {
        const r = vectorSub(A, B);
        set({ vectorStage: 'CALC', vctAns: r, vectorExpr: 'VctA-VctB', vectorResultLabel: 'VctA-VctB', vectorResultLatex: vectorToLatex(r, s.preferExact) });
      }
    } catch (err) {
      set({ vectorStage: 'CALC', vectorResultLabel: 'Error', vectorResultLatex: `\\text{${err instanceof Error ? err.message : 'Math ERROR'}}` });
    }
  },

  setStatSubMode: (subMode) =>
    set({ statSubMode: subMode, statStage: 'DATA', statResult: null, statPredictResult: null, optnOpen: false }),
  setStatRows: (rows) => set({ statRows: rows }),
  computeStatNow: () => {
    const s = get();
    try {
      const res = computeStatistics(s.statRows, s.statSubMode, s.statFreqEnabled);
      set({ statStage: 'RESULT', statResult: res, statPredictResult: null, optnOpen: false, statusMessage: null });
    } catch (err) {
      set({ statusMessage: err instanceof Error ? err.message : 'Data ERROR' });
    }
  },
  predictStatNow: (kind, inputVal) => {
    const s = get();
    const reg = s.statResult?.regression;
    if (!reg) {
      set({ statPredictResult: 'No regression model' });
      return;
    }
    try {
      const out = kind === 'Y_HAT' ? predictStatY(reg, inputVal) : predictStatX(reg, inputVal);
      const label = kind === 'Y_HAT' ? `ŷ(${formatNumber(inputVal, 5)}) = ${formatNumber(out, 7)}` : `x̂(${formatNumber(inputVal, 5)}) = ${formatNumber(out, 7)}`;
      set({ statPredictResult: label, variables: { ...s.variables, Ans: out } });
    } catch (err) {
      set({ statPredictResult: err instanceof Error ? err.message : 'Math ERROR' });
    }
  },

  selectDistType: (distType) => {
    const cfg = getDistParamKeys(distType);
    set({
      distType,
      distStage: 'INPUT',
      distParamKeys: cfg.keys,
      distParams: cfg.defaults,
      distActiveIdx: 0,
      distResult: null,
      distBounds: null,
      distError: null,
    });
  },

  setDistTail: (tail) => set({ distTail: tail }),
  setDistParam: (key, val) => set((s) => ({ distParams: { ...s.distParams, [key]: val } })),

  computeDistNow: () => {
    const s = get();
    try {
      const parsed: Record<string, number> = {};
      for (const k of s.distParamKeys) {
        parsed[k] = parseExprInput(s.distParams[k] ?? '0', s.variables, s.angleUnit, 0);
      }
      if (s.distType === 'INV_NORMAL' || s.distType === 'STUDENT_T_INV') {
        const inv = computeInverseDistributionBounds(s.distType, parsed, s.distTail);
        set({
          distStage: 'RESULT',
          distResult: inv.value,
          distBounds: inv.lower !== undefined ? { lower: inv.lower, upper: inv.upper } : null,
          distError: null,
          variables: { ...s.variables, Ans: inv.value },
        });
      } else {
        const val = computeDistribution(s.distType, parsed, s.distTail);
        set({ distStage: 'RESULT', distResult: val, distBounds: null, distError: null, variables: { ...s.variables, Ans: val } });
      }
    } catch (err) {
      set({ distStage: 'RESULT', distResult: null, distBounds: null, distError: err instanceof Error ? err.message : 'Math ERROR' });
    }
  },

  setBaseN: (base) => set((s) => ({ baseN: base, baseNExpr: '', baseNResult: formatBaseN(s.baseNResult.value32) })),

  setSheetCell: (ref, val) =>
    set((s) => {
      const next = { ...s.sheetCells, [ref]: val };
      return { sheetCells: next, sheetEvaluated: evaluateSpreadsheet(next, s.angleUnit, s.variables) };
    }),

  fillSheetFormula: (col, startRow, endRow, formula) =>
    set((s) => {
      const next = fillFormulaDown(s.sheetCells, col, startRow, endRow, formula);
      return { sheetCells: next, sheetEvaluated: evaluateSpreadsheet(next, s.angleUnit, s.variables) };
    }),

  fillSheetFormulaRangeNow: (rangeStr, formula) =>
    set((s) => {
      try {
        const next = fillFormulaRange(s.sheetCells, rangeStr, formula);
        return {
          sheetCells: next,
          sheetEvaluated: evaluateSpreadsheet(next, s.angleUnit, s.variables),
          sheetFillModal: 'NONE',
          optnOpen: false,
          statusMessage: `Fill ${rangeStr.toUpperCase()}`,
        };
      } catch (err) {
        return { statusMessage: err instanceof Error ? err.message : 'Range ERROR' };
      }
    }),

  fillSheetValueRangeNow: (rangeStr, valExpr) =>
    set((s) => {
      try {
        const next = fillValueRange(s.sheetCells, rangeStr, valExpr, s.angleUnit, s.variables);
        return {
          sheetCells: next,
          sheetEvaluated: evaluateSpreadsheet(next, s.angleUnit, s.variables),
          sheetFillModal: 'NONE',
          optnOpen: false,
          statusMessage: `Fill Val ${rangeStr.toUpperCase()}`,
        };
      } catch (err) {
        return { statusMessage: err instanceof Error ? err.message : 'Range ERROR' };
      }
    }),

  setSheetFillModal: (modal) => set({ sheetFillModal: modal, optnOpen: false }),
  setSheetSelectedCell: (ref) => set({ sheetSelectedCell: ref }),

  setRatioFields: (fields) =>
    set((s) => ({
      ratioUnknown: fields.unknown ?? s.ratioUnknown,
      ratioA: fields.a ?? s.ratioA,
      ratioB: fields.b ?? s.ratioB,
      ratioCOrD: fields.cOrD ?? s.ratioCOrD,
    })),

  solveRatioNow: () => {
    const s = get();
    try {
      const aVal = parseExprInput(s.ratioA, s.variables, s.angleUnit, 0);
      const bVal = parseExprInput(s.ratioB, s.variables, s.angleUnit, 0);
      const cdVal = parseExprInput(s.ratioCOrD, s.variables, s.angleUnit, 0);
      const res = solveRatio(s.ratioUnknown, aVal, bVal, cdVal);
      set({ ratioStage: 'RESULT', ratioResultLatex: `X = ${res.exactLatex}`, variables: { ...s.variables, Ans: res.value } });
    } catch (err) {
      set({ ratioStage: 'RESULT', ratioResultLatex: `\\text{${err instanceof Error ? err.message : 'Math ERROR'}}` });
    }
  },

  setVerifyFields: (fields) =>
    set((s) => ({
      verifyLeft: fields.left ?? s.verifyLeft,
      verifyOp: fields.op ?? s.verifyOp,
      verifyRight: fields.right ?? s.verifyRight,
      verifyOp2: fields.op2 !== undefined ? fields.op2 : s.verifyOp2,
      verifyThird: fields.third !== undefined ? fields.third : s.verifyThird,
    })),

  runVerifyNow: () => {
    const s = get();
    try {
      const res = evaluateVerify(
        s.verifyLeft,
        s.verifyOp,
        s.verifyRight,
        s.variables,
        s.angleUnit,
        s.verifyOp2 || undefined,
        s.verifyThird || undefined
      );
      const detail =
        s.verifyOp2 && s.verifyThird.trim()
          ? `${res.leftVal} ${s.verifyOp2} ${res.rightVal}`
          : `${res.leftVal} ${s.verifyOp} ${res.rightVal}`;
      set({ verifyVerdict: res.verdict, verifyDetail: detail });
    } catch (err) {
      set({ verifyVerdict: null, verifyDetail: err instanceof Error ? err.message : 'Syntax ERROR' });
    }
  },

  runPrimeFactorize: () => {
    const s = get();
    const num = typeof s.result?.raw === 'number' ? s.result.raw : s.variables.Ans;
    const fact = primeFactorize(num);
    set({
      result: { raw: num, decimal: fact, displayLatex: fact.replace(/×/g, '\\times ') },
      optnOpen: false,
      shiftActive: false,
      statusMessage: 'FACT',
    });
  },

  pressKey: (keyId) => {
    const s = get();

    // Real OFF state lockout: only KEY_ON wakes up the calculator (preserving variables & setup!)
    if (s.isPoweredOff) {
      if (keyId === 'KEY_ON') {
        set({
          isPoweredOff: false,
          mode: 'COMP',
          menuOpen: false,
          setupOpen: false,
          clrOpen: false,
          rclOpen: false,
          optnOpen: false,
          shiftActive: false,
          alphaActive: false,
          stoPending: false,
          errorScreen: null,
          promptMode: 'NONE',
          promptKind: 'NONE',
          promptInput: '',
          expression: '',
          cursorPos: 0,
          result: null,
          justEvaluated: false,
          statusMessage: null,
          lastKeyPressed: keyId,
        });
      }
      return;
    }

    set({ lastKeyPressed: keyId, statusMessage: null });

    if (keyId === 'KEY_ON') {
      set({
        isPoweredOff: false,
        mode: 'COMP', menuOpen: false, setupOpen: false, clrOpen: false, rclOpen: false, optnOpen: false,
        shiftActive: false, alphaActive: false, stoPending: false, errorScreen: null,
        promptMode: 'NONE', promptKind: 'NONE', promptInput: '',
        lastCalcRepeat: false, lastSolveRepeat: false,
        expression: '', cursorPos: 0, result: null,
        justEvaluated: false, dmsDisplay: false, mixedFracDisplay: false, engShift: 0,
      });
      return;
    }

    // Authentic Error Screen [AC]:Cancel / [◄][►]:Goto (jumps cursor directly to offending token!)
    if (s.errorScreen && (s.mode === 'COMP' || s.mode === 'CMPLX')) {
      if (keyId === 'KEY_AC') {
        set({ errorScreen: null, expression: '', cursorPos: 0, result: null, justEvaluated: false });
        return;
      }
      if (keyId === 'KEY_LEFT' || keyId === 'KEY_RIGHT') {
        const target =
          s.errorScreen.gotoPos !== undefined
            ? snapCursorToBoundary(s.expression, s.errorScreen.gotoPos)
            : s.expression.length;
        set({ errorScreen: null, result: null, cursorPos: target, justEvaluated: false });
        return;
      }
      // Any other key dismisses error screen and proceeds normally
      set({ errorScreen: null });
    }

    if (keyId === 'KEY_SHIFT') { set({ shiftActive: !s.shiftActive, alphaActive: false, stoPending: false }); return; }
    if (keyId === 'KEY_ALPHA') { set({ alphaActive: !s.alphaActive, shiftActive: false, stoPending: false }); return; }

    if (keyId === 'KEY_MODE' && s.shiftActive) {
      set({ setupOpen: !s.setupOpen, setupPage: 0, menuOpen: false, optnOpen: false, clrOpen: false, rclOpen: false, shiftActive: false });
      return;
    }

    // SHIFT + DEL -> INS (toggle Insert / Overwrite cursor mode!)
    if (s.shiftActive && keyId === 'KEY_DEL') {
      set({
        overwriteMode: !s.overwriteMode,
        shiftActive: false,
        statusMessage: !s.overwriteMode ? 'OVR (Overwrite)' : 'INS (Insert)',
      });
      return;
    }

    if (s.shiftActive && keyId === 'KEY_7') {
      set({ optnOpen: true, optnTab: 'const', menuOpen: false, setupOpen: false, clrOpen: false, rclOpen: false, shiftActive: false });
      return;
    }
    if (s.shiftActive && keyId === 'KEY_8') {
      set({ optnOpen: true, optnTab: 'units', menuOpen: false, setupOpen: false, clrOpen: false, rclOpen: false, shiftActive: false });
      return;
    }
    if (s.shiftActive && keyId === 'KEY_9') {
      set({ clrOpen: !s.clrOpen, menuOpen: false, setupOpen: false, optnOpen: false, rclOpen: false, shiftActive: false });
      return;
    }
    if (s.shiftActive && keyId === 'KEY_STO') {
      set({ rclOpen: !s.rclOpen, menuOpen: false, setupOpen: false, optnOpen: false, clrOpen: false, stoPending: false, shiftActive: false });
      return;
    }
    if (s.shiftActive && keyId === 'KEY_AC') {
      set({
        isPoweredOff: true,
        expression: '', cursorPos: 0, result: null, errorScreen: null,
        menuOpen: false, setupOpen: false, clrOpen: false, rclOpen: false,
        optnOpen: false, shiftActive: false, alphaActive: false, stoPending: false,
        statusMessage: 'OFF — Press ON',
      });
      return;
    }
    if (s.shiftActive && keyId === 'KEY_FRAC') {
      if (s.result && typeof s.result.raw === 'number' && !s.result.error) {
        const nextMixed = !s.mixedFracDisplay;
        const mixed = nextMixed ? toMixedFractionLatex(s.result.raw) : null;
        const displayLatex = mixed ?? (s.result.exactLatex ?? formatNumberLatex(s.result.raw, 10, s.numberFormat));
        set({
          mixedFracDisplay: Boolean(mixed),
          resultDisplayMode: mixed ? 'MIXED' : 'EXACT',
          dmsDisplay: false,
          shiftActive: false,
          result: { ...s.result, displayLatex },
        });
        return;
      }
    }
    if (s.shiftActive && keyId === 'KEY_ABS') {
      s.runPrimeFactorize();
      return;
    }

    // Handle SHIFT + 9 (CLR / Reset menu)
    if (s.clrOpen) {
      if (keyId === 'KEY_1') {
        set({
          angleUnit: 'RAD',
          preferExact: true,
          numberFormat: { ...DEFAULT_NUMBER_FORMAT },
          fractionMode: 'd/c',
          statFreqEnabled: true,
          dmsDisplay: false,
          mixedFracDisplay: false,
          clrOpen: false,
          statusMessage: 'Setup Initialized',
        });
      } else if (keyId === 'KEY_2') {
        set({ variables: { ...DEFAULT_VARIABLES }, complexVariables: {}, clrOpen: false, statusMessage: 'Memory Cleared' });
      } else if (keyId === 'KEY_3') {
        s.resetAll();
        set({ statusMessage: 'Initialized All' });
      } else if (keyId === 'KEY_AC') {
        set({ clrOpen: false });
      }
      return;
    }

    // Handle SHIFT + STO (RCL variable recall screen)
    if (s.rclOpen) {
      if (keyId === 'KEY_AC') { set({ rclOpen: false }); return; }
      const regMap: Partial<Record<KeyId, VariableName>> = {
        KEY_A: 'A', KEY_NEG: 'A', KEY_B: 'B', KEY_ABS: 'B', KEY_C: 'C', KEY_LOG: 'C',
        KEY_D: 'D', KEY_SIN: 'D', KEY_E: 'E', KEY_COS: 'E', KEY_F: 'F', KEY_TAN: 'F',
        KEY_X: 'X', KEY_RPAREN: 'X', KEY_Y: 'Y', KEY_SD: 'Y', KEY_MPLUS: 'M',
      };
      const reg = regMap[keyId];
      if (reg) {
        const cv = s.mode === 'CMPLX' ? s.complexVariables[reg] : undefined;
        if (cv && Math.abs(cv.im) > 1e-12) {
          const dec = `${formatNumber(cv.re)} ${cv.im < 0 ? '-' : '+'} ${formatNumber(Math.abs(cv.im))}i`;
          set({
            rclOpen: false,
            result: {
              raw: dec,
              decimal: dec,
              displayLatex: `${reg} = ${formatNumberLatex(cv.re)} ${cv.im < 0 ? '-' : '+'} ${formatNumberLatex(Math.abs(cv.im))}i`,
              isComplex: true,
              complexValue: cv,
            },
            statusMessage: `RCL ${reg}`,
          });
        } else {
          const v = s.variables[reg];
          set({
            rclOpen: false,
            result: {
              raw: v,
              decimal: formatNumber(v, 10, s.numberFormat),
              exactLatex: toExactLatex(v) ?? undefined,
              displayLatex: `${reg} = ${toExactLatex(v) ?? formatNumberLatex(v, 10, s.numberFormat)}`,
            },
            statusMessage: `RCL ${reg}`,
          });
        }
      }
      return;
    }

    // 3-Page Authentic SETUP Menu (Page 0 keeps 1:DEG 2:RAD 3:GRAD for 100% replay compatibility!)
    if (s.setupOpen) {
      if (keyId === 'KEY_AC' || keyId === 'KEY_MODE') { set({ setupOpen: false, setupSub: 'NONE' }); return; }
      if (s.setupSub !== 'NONE') {
        const digitMap: Partial<Record<KeyId, number>> = {
          KEY_0: 0, KEY_1: 1, KEY_2: 2, KEY_3: 3, KEY_4: 4,
          KEY_5: 5, KEY_6: 6, KEY_7: 7, KEY_8: 8, KEY_9: 9,
        };
        const d = digitMap[keyId];
        if (d !== undefined) {
          const mode = s.setupSub === 'FIX_DIGITS' ? 'FIX' : 'SCI';
          set({
            numberFormat: { ...s.numberFormat, mode, digits: d },
            setupSub: 'NONE',
            setupOpen: false,
            statusMessage: `${mode === 'FIX' ? 'Fix' : 'Sci'} ${d}`,
          });
        }
        return;
      }
      if (keyId === 'KEY_DOWN') { set({ setupPage: ((s.setupPage + 1) % 3) as 0 | 1 | 2 }); return; }
      if (keyId === 'KEY_UP') { set({ setupPage: ((s.setupPage + 2) % 3) as 0 | 1 | 2 }); return; }

      if (s.setupPage === 0) {
        if (keyId === 'KEY_1') set({ angleUnit: 'DEG', setupOpen: false });
        else if (keyId === 'KEY_2') set({ angleUnit: 'RAD', setupOpen: false });
        else if (keyId === 'KEY_3') set({ angleUnit: 'GRAD', setupOpen: false });
        else if (keyId === 'KEY_4') set({ preferExact: !s.preferExact, setupOpen: false });
        else if (keyId === 'KEY_5') set({ setupPage: 1 });
        return;
      }
      if (s.setupPage === 1) {
        if (keyId === 'KEY_1') set({ setupSub: 'FIX_DIGITS' });
        else if (keyId === 'KEY_2') set({ setupSub: 'SCI_DIGITS' });
        else if (keyId === 'KEY_3') set({ numberFormat: { ...s.numberFormat, mode: 'NORM_1' }, setupOpen: false, statusMessage: 'Norm 1' });
        else if (keyId === 'KEY_4') set({ numberFormat: { ...s.numberFormat, mode: 'NORM_2' }, setupOpen: false, statusMessage: 'Norm 2' });
        else if (keyId === 'KEY_5') set({ fractionMode: s.fractionMode === 'd/c' ? 'ab/c' : 'd/c', setupOpen: false });
        return;
      }
      // Page 2
      if (keyId === 'KEY_1') set({ statFreqEnabled: !s.statFreqEnabled, setupOpen: false });
      else if (keyId === 'KEY_2') set({ complexPolarDisplay: !s.complexPolarDisplay, setupOpen: false });
      else if (keyId === 'KEY_3') set({ numberFormat: { ...s.numberFormat, decimalMark: s.numberFormat.decimalMark === 'COMMA' ? 'DOT' : 'COMMA' }, setupOpen: false });
      else if (keyId === 'KEY_4') set({ numberFormat: { ...s.numberFormat, digitSeparator: !s.numberFormat.digitSeparator }, setupOpen: false });
      else if (keyId === 'KEY_5') set({ soundEnabled: !s.soundEnabled, setupOpen: false });
      return;
    }

    if (keyId === 'KEY_MODE') {
      set({
        menuOpen: !s.menuOpen,
        menuCursor: Math.max(0, MENU_MODE_ORDER.indexOf(s.mode)),
        optnOpen: false, setupOpen: false, shiftActive: false, alphaActive: false,
      });
      return;
    }

    // CONTEXT-SENSITIVE OPTN KEY HANDLING
    if (keyId === 'KEY_OPTN') {
      const isContextMode =
        s.mode === 'MATRIX' ||
        s.mode === 'VECTOR' ||
        s.mode === 'CMPLX' ||
        s.mode === 'STAT' ||
        s.mode === 'BASE_N' ||
        s.mode === 'VERIFY' ||
        s.mode === 'SPREADSHEET';
      set({
        optnOpen: !s.optnOpen,
        optnTab: isContextMode ? 'mode' : s.optnTab === 'mode' ? 'const' : s.optnTab,
        optnPage: 0,
        menuOpen: false,
        setupOpen: false,
        clrOpen: false,
        rclOpen: false,
        shiftActive: false,
      });
      return;
    }

    if (
      s.optnOpen &&
      s.optnTab === 'mode' &&
      (s.mode === 'MATRIX' ||
        s.mode === 'VECTOR' ||
        s.mode === 'CMPLX' ||
        s.mode === 'STAT' ||
        s.mode === 'BASE_N' ||
        s.mode === 'VERIFY' ||
        s.mode === 'SPREADSHEET')
    ) {
      if (keyId === 'KEY_AC') { set({ optnOpen: false }); return; }
      if (keyId === 'KEY_DOWN' || keyId === 'KEY_UP') {
        set({ optnPage: s.optnPage === 0 ? 1 : 0 });
        return;
      }

      if (s.mode === 'MATRIX') {
        if (s.optnPage === 0) {
          if (keyId === 'KEY_1') { set({ matrixStage: 'DEFINE', optnOpen: false }); return; }
          if (keyId === 'KEY_2') { set({ matrixStage: 'EDIT', matrixEditCell: { row: 0, col: 0 }, matrixCellBuffer: '', optnOpen: false }); return; }
          if (keyId === 'KEY_3') { s.insertSnippet('MatA'); return; }
          if (keyId === 'KEY_4') { s.insertSnippet('MatB'); return; }
          if (keyId === 'KEY_5') { s.insertSnippet('MatC'); return; }
          if (keyId === 'KEY_6') { s.insertSnippet('MatD'); return; }
        } else {
          if (keyId === 'KEY_1') { s.insertSnippet('MatAns'); return; }
          if (keyId === 'KEY_2') { s.insertSnippet('Det('); return; }
          if (keyId === 'KEY_3') { s.insertSnippet('Trn('); return; }
          if (keyId === 'KEY_4') { s.insertSnippet('Identity('); return; }
          if (keyId === 'KEY_5') { s.insertSnippet('Rank('); return; }
          if (keyId === 'KEY_6') { s.insertSnippet('Rref('); return; }
        }
        return;
      }

      if (s.mode === 'VECTOR') {
        if (s.optnPage === 0) {
          if (keyId === 'KEY_1') { set({ vectorStage: 'DEFINE', optnOpen: false }); return; }
          if (keyId === 'KEY_2') { set({ vectorStage: 'EDIT', vectorEditIdx: 0, vectorCellBuffer: '', optnOpen: false }); return; }
          if (keyId === 'KEY_3') { s.insertSnippet('VctA'); return; }
          if (keyId === 'KEY_4') { s.insertSnippet('VctB'); return; }
          if (keyId === 'KEY_5') { s.insertSnippet('VctC'); return; }
          if (keyId === 'KEY_6') { s.insertSnippet('VctD'); return; }
        } else {
          if (keyId === 'KEY_1') { s.insertSnippet('VctAns'); return; }
          if (keyId === 'KEY_2') { s.insertSnippet('·'); return; }
          if (keyId === 'KEY_3') { s.insertSnippet('Angle('); return; }
          if (keyId === 'KEY_4') { s.insertSnippet('UnitV('); return; }
          if (keyId === 'KEY_5') { s.insertSnippet('Proj('); return; }
        }
        return;
      }

      if (s.mode === 'CMPLX') {
        if (keyId === 'KEY_1') { s.insertSnippet('arg('); return; }
        if (keyId === 'KEY_2') { s.insertSnippet('conj('); return; }
        if (keyId === 'KEY_3') { s.insertSnippet('ReP('); return; }
        if (keyId === 'KEY_4') { s.insertSnippet('ImP('); return; }
        if (keyId === 'KEY_5') {
          if (s.result?.complexPolar) {
            set({ complexPolarDisplay: true, result: { ...s.result, displayLatex: s.result.complexPolar }, optnOpen: false });
          } else {
            set({ complexPolarDisplay: true, optnOpen: false });
          }
          return;
        }
        if (keyId === 'KEY_6') {
          if (s.result?.exactLatex) {
            set({ complexPolarDisplay: false, result: { ...s.result, displayLatex: s.result.exactLatex }, optnOpen: false });
          } else {
            set({ complexPolarDisplay: false, optnOpen: false });
          }
          return;
        }
        return;
      }

      if (s.mode === 'STAT') {
        if (keyId === 'KEY_1') { set({ statStage: 'SELECT', optnOpen: false }); return; }
        if (keyId === 'KEY_2') { s.computeStatNow(); return; }
        if (keyId === 'KEY_3') { set({ statStage: 'DATA', optnOpen: false }); return; }
        if (keyId === 'KEY_4') { set({ statFreqEnabled: !s.statFreqEnabled, optnOpen: false, statusMessage: `Freq ${!s.statFreqEnabled ? 'ON' : 'OFF'}` }); return; }
        return;
      }

      if (s.mode === 'BASE_N') {
        if (s.optnPage === 0) {
          if (keyId === 'KEY_1') { s.insertSnippet(' AND '); return; }
          if (keyId === 'KEY_2') { s.insertSnippet(' OR '); return; }
          if (keyId === 'KEY_3') { s.insertSnippet(' XOR '); return; }
          if (keyId === 'KEY_4') { s.insertSnippet(' NOT '); return; }
          if (keyId === 'KEY_5') { s.insertSnippet(' XNOR '); return; }
          if (keyId === 'KEY_6') { s.insertSnippet(' NEG '); return; }
        } else {
          if (keyId === 'KEY_1') { s.insertSnippet('d'); return; }
          if (keyId === 'KEY_2') { s.insertSnippet('h'); return; }
          if (keyId === 'KEY_3') { s.insertSnippet('b'); return; }
          if (keyId === 'KEY_4') { s.insertSnippet('o'); return; }
          if (keyId === 'KEY_5') { s.insertSnippet('Ans'); return; }
        }
        return;
      }

      if (s.mode === 'VERIFY') {
        const vOpMap: Partial<Record<KeyId, '=' | '!=' | '>' | '<' | '>=' | '<='>> = {
          KEY_1: '=', KEY_2: '!=', KEY_3: '>', KEY_4: '<', KEY_5: '>=', KEY_6: '<=',
        };
        if (vOpMap[keyId]) { set({ verifyOp: vOpMap[keyId]!, optnOpen: false }); }
        return;
      }

      if (s.mode === 'SPREADSHEET') {
        if (keyId === 'KEY_1') {
          set({ sheetFillModal: 'FORMULA', optnOpen: false });
          return;
        }
        if (keyId === 'KEY_2') {
          set({ sheetFillModal: 'VALUE', optnOpen: false });
          return;
        }
        if (keyId === 'KEY_3') {
          set({ sheetCells: {}, sheetEvaluated: {}, optnOpen: false, statusMessage: 'Sheet Cleared' });
          return;
        }
        return;
      }
    }

    if (s.optnOpen && keyId === 'KEY_AC') {
      set({ optnOpen: false });
      return;
    }

    // Icon-grid MENU navigation
    if (s.menuOpen) {
      if (keyId === 'KEY_RIGHT') { set({ menuCursor: (s.menuCursor + 1) % MENU_MODE_ORDER.length }); return; }
      if (keyId === 'KEY_LEFT') { set({ menuCursor: (s.menuCursor - 1 + MENU_MODE_ORDER.length) % MENU_MODE_ORDER.length }); return; }
      if (keyId === 'KEY_DOWN') { set({ menuCursor: Math.min(MENU_MODE_ORDER.length - 1, s.menuCursor + 4) }); return; }
      if (keyId === 'KEY_UP') { set({ menuCursor: Math.max(0, s.menuCursor - 4) }); return; }
      if (keyId === 'KEY_EXE') { s.setMode(MENU_MODE_ORDER[s.menuCursor] ?? 'COMP'); return; }
      const modeMap: Partial<Record<KeyId, CalculatorMode>> = {
        KEY_1: 'COMP', KEY_2: 'CMPLX', KEY_3: 'BASE_N', KEY_4: 'MATRIX',
        KEY_5: 'VECTOR', KEY_6: 'STAT', KEY_7: 'DIST', KEY_8: 'TABLE',
        KEY_9: 'EQN', KEY_A: 'INEQ', KEY_NEG: 'INEQ', KEY_B: 'SPREADSHEET',
        KEY_ABS: 'SPREADSHEET', KEY_C: 'RATIO', KEY_LOG: 'RATIO', KEY_D: 'VERIFY', KEY_SIN: 'VERIFY',
      };
      if (modeMap[keyId]) { s.setMode(modeMap[keyId]!); return; }
      if (keyId === 'KEY_AC') { set({ menuOpen: false }); return; }
      return;
    }

    // ENG / SHIFT+ENG (←ENG) on numeric result in COMP mode!
    if (keyId === 'KEY_I' && !s.alphaActive && s.mode === 'COMP' && s.justEvaluated && s.result && typeof s.result.raw === 'number' && !s.result.error) {
      const nextShift = s.resultDisplayMode === 'ENG' ? s.engShift + (s.shiftActive ? -1 : 1) : (s.shiftActive ? -1 : 0);
      const latex = formatEng(s.result.raw, nextShift, true);
      set({
        engShift: nextShift,
        resultDisplayMode: 'ENG',
        dmsDisplay: false,
        mixedFracDisplay: false,
        shiftActive: false,
        result: { ...s.result, displayLatex: latex },
      });
      return;
    }

    // S⇔D / DMS toggle & DMS input (° ' ")
    if (keyId === 'KEY_SD' && !s.alphaActive) {
      if (s.shiftActive) {
        // When typing an expression in COMP/CMPLX, SHIFT+S⇔D inserts ° / ' / " directly!
        if (!s.justEvaluated && (s.mode === 'COMP' || s.mode === 'CMPLX') && s.promptMode === 'NONE') {
          const sym = nextDmsSymbol(s.expression, s.cursorPos);
          const ed = insertAtCursor(s.expression, s.cursorPos, sym, s.overwriteMode);
          set({ expression: ed.expression, cursorPos: ed.cursorPos, shiftActive: false });
          return;
        }
        // On evaluated result: toggle DMS display!
        const nextDms = !s.dmsDisplay;
        if (s.result && typeof s.result.raw === 'number' && !s.result.error) {
          const displayLatex = nextDms
            ? formatDmsLatex(s.result.raw)
            : s.preferExact && s.result.exactLatex
            ? s.result.exactLatex
            : formatNumberLatex(s.result.raw, 10, s.numberFormat);
          set({
            dmsDisplay: nextDms,
            resultDisplayMode: nextDms ? 'DMS' : 'EXACT',
            shiftActive: false,
            result: { ...s.result, displayLatex },
          });
        } else {
          set({ dmsDisplay: nextDms, shiftActive: false });
        }
        return;
      }

      // Authentic 580 S⇔D: cycles ONLY current result display (Exact ↔ Mixed ↔ Decimal) WITHOUT flipping global MathIO!
      if (s.result && !s.result.error) {
        if (s.result.isComplex) {
          const nextToDec = s.resultDisplayMode !== 'DECIMAL';
          const displayLatex = nextToDec
            ? s.result.decimal
            : s.result.exactLatex ?? s.result.decimal;
          set({
            resultDisplayMode: nextToDec ? 'DECIMAL' : 'EXACT',
            dmsDisplay: false,
            result: { ...s.result, displayLatex },
          });
          return;
        }
        if (typeof s.result.raw === 'number') {
          const mixed = toMixedFractionLatex(s.result.raw);
          let nextMode: ResultDisplayMode;
          let displayLatex: string;

          if (s.resultDisplayMode === 'EXACT') {
            if (s.fractionMode === 'ab/c' && mixed) {
              nextMode = 'MIXED';
              displayLatex = mixed;
            } else {
              nextMode = 'DECIMAL';
              displayLatex = formatNumberLatex(s.result.raw, 10, s.numberFormat);
            }
          } else if (s.resultDisplayMode === 'MIXED') {
            nextMode = 'DECIMAL';
            displayLatex = formatNumberLatex(s.result.raw, 10, s.numberFormat);
          } else {
            nextMode = 'EXACT';
            displayLatex = s.result.exactLatex ?? formatNumberLatex(s.result.raw, 10, s.numberFormat);
          }

          set({
            resultDisplayMode: nextMode,
            dmsDisplay: false,
            mixedFracDisplay: nextMode === 'MIXED',
            result: { ...s.result, displayLatex },
          });
          return;
        }
      }
      return;
    }

    // M+ / M-
    if (keyId === 'KEY_MPLUS' && !s.alphaActive && !s.stoPending) {
      let val = s.variables.Ans;
      if (s.expression.trim() && !s.justEvaluated && (s.mode === 'COMP' || s.mode === 'CMPLX')) {
        const evalRes = evaluateComp(s.expression, s.variables, s.angleUnit, s.preferExact, s.numberFormat);
        if (typeof evalRes.raw === 'number' && Number.isFinite(evalRes.raw)) val = evalRes.raw;
      } else if (s.result && typeof s.result.raw === 'number' && Number.isFinite(s.result.raw)) {
        val = s.result.raw;
      }
      const nextM = s.variables.M + (s.shiftActive ? -val : val);
      set({
        variables: { ...s.variables, M: nextM, Ans: val },
        shiftActive: false,
        justEvaluated: true,
        statusMessage: `${s.shiftActive ? 'M−' : 'M+'} (${formatNumber(nextM)})`,
      });
      return;
    }

    // STO pending (supports BOTH real & complex values!)
    if (s.stoPending) {
      const regMap: Partial<Record<KeyId, VariableName>> = {
        KEY_A: 'A', KEY_NEG: 'A', KEY_B: 'B', KEY_ABS: 'B', KEY_C: 'C', KEY_LOG: 'C',
        KEY_D: 'D', KEY_SIN: 'D', KEY_E: 'E', KEY_COS: 'E', KEY_F: 'F', KEY_TAN: 'F',
        KEY_X: 'X', KEY_RPAREN: 'X', KEY_Y: 'Y', KEY_SD: 'Y', KEY_MPLUS: 'M',
      };
      const reg = regMap[keyId];
      if (reg) {
        if (s.mode === 'CMPLX' && s.result?.complexValue && !s.result.error) {
          const cv = s.result.complexValue;
          set({
            variables: { ...s.variables, [reg]: cv.re },
            complexVariables: { ...s.complexVariables, [reg]: cv },
            stoPending: false,
            statusMessage: `Ans → ${reg}`,
          });
          return;
        }
        let valToStore = s.variables.Ans;
        if (s.result && typeof s.result.raw === 'number' && Number.isFinite(s.result.raw)) valToStore = s.result.raw;
        const nextComplex = { ...s.complexVariables };
        delete nextComplex[reg];
        set({
          variables: { ...s.variables, [reg]: valToStore },
          complexVariables: nextComplex,
          stoPending: false,
          statusMessage: `Ans → ${reg}`,
        });
        return;
      }
      if (keyId === 'KEY_AC') { set({ stoPending: false }); return; }
    }

    if (keyId === 'KEY_STO') {
      set({ stoPending: !s.stoPending, shiftActive: false, alphaActive: false });
      return;
    }

    // ===================== MODE-SPECIFIC AUTHENTIC 580 FLOWS =====================

    // 1. TABLE MODE (FX -> GX -> START -> END -> STEP -> VIEW + live x edit!)
    if (s.mode === 'TABLE') {
      if (keyId === 'KEY_AC') {
        set({ tableStage: 'FX', tableFx: '', tableGx: '', tableCursorPos: 0, tableRows: [], tableEditXBuffer: '', statusMessage: null });
        return;
      }
      if (s.tableStage === 'VIEW') {
        if (keyId === 'KEY_DOWN') {
          set({ tableSelectedIdx: Math.min(s.tableRows.length - 1, s.tableSelectedIdx + 1), tableEditXBuffer: '' });
          return;
        }
        if (keyId === 'KEY_UP') {
          set({ tableSelectedIdx: Math.max(0, s.tableSelectedIdx - 1), tableEditXBuffer: '' });
          return;
        }
        if (keyId === 'KEY_DEL' && s.tableEditXBuffer) {
          set({ tableEditXBuffer: s.tableEditXBuffer.slice(0, -1) });
          return;
        }
        if (keyId === 'KEY_EXE') {
          if (s.tableEditXBuffer.trim()) {
            s.updateTableRowX(s.tableSelectedIdx, s.tableEditXBuffer);
          } else {
            set({ tableStage: 'FX', tableCursorPos: s.tableFx.length });
          }
          return;
        }
        const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
        if (tok) {
          set({ tableEditXBuffer: s.tableEditXBuffer + tok, shiftActive: false, alphaActive: false });
        }
        return;
      }
      if (s.tableStage === 'FX' || s.tableStage === 'GX') {
        const keyField = s.tableStage === 'FX' ? 'tableFx' : 'tableGx';
        const curExpr = s[keyField];
        const curPos = Math.min(s.tableCursorPos, curExpr.length);
        if (keyId === 'KEY_EXE') {
          if (s.tableStage === 'FX') set({ tableStage: 'GX', tableCursorPos: s.tableGx.length });
          else set({ tableStage: 'START', tableStart: '' });
          return;
        }
        if (keyId === 'KEY_DEL') {
          const ed = deleteAtCursor(curExpr, curPos);
          set({ [keyField]: ed.expression, tableCursorPos: ed.cursorPos } as Partial<CalculatorState>);
          return;
        }
        if (keyId === 'KEY_LEFT') {
          const ed = moveCursorLeft(curExpr, curPos);
          set({ tableCursorPos: ed.cursorPos });
          return;
        }
        if (keyId === 'KEY_RIGHT') {
          const ed = moveCursorRight(curExpr, curPos);
          set({ [keyField]: ed.expression, tableCursorPos: ed.cursorPos } as Partial<CalculatorState>);
          return;
        }
        if (keyId === 'KEY_UP') {
          const ed = moveCursorUp(curExpr, curPos);
          if (ed) set({ [keyField]: ed.expression, tableCursorPos: ed.cursorPos } as Partial<CalculatorState>);
          return;
        }
        if (keyId === 'KEY_DOWN') {
          const ed = moveCursorDown(curExpr, curPos);
          if (ed) set({ [keyField]: ed.expression, tableCursorPos: ed.cursorPos } as Partial<CalculatorState>);
          return;
        }
        const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
        if (tok) {
          const ed = insertAtCursor(curExpr, curPos, tok, s.overwriteMode);
          set({ [keyField]: ed.expression, tableCursorPos: ed.cursorPos, shiftActive: false, alphaActive: false } as Partial<CalculatorState>);
        }
        return;
      }
      // START / END / STEP: now accepts full expressions like pi, 2*pi, pi/6, 1/3!
      const fieldKey = s.tableStage === 'START' ? 'tableStart' : s.tableStage === 'END' ? 'tableEnd' : 'tableStep';
      const curVal = s[fieldKey];
      if (keyId === 'KEY_DEL') { set({ [fieldKey]: curVal.slice(0, -1) } as Partial<CalculatorState>); return; }
      if (keyId === 'KEY_EXE') {
        if (s.tableStage === 'START') set({ tableStart: curVal || '0', tableStage: 'END', tableEnd: '' });
        else if (s.tableStage === 'END') set({ tableEnd: curVal || '5', tableStage: 'STEP', tableStep: '' });
        else { set({ tableStep: curVal || '1' }); get().runTableNow(); }
        return;
      }
      const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
      if (tok) set({ [fieldKey]: curVal + tok, shiftActive: false, alphaActive: false } as Partial<CalculatorState>);
      return;
    }

    // 2. EQN MODE (now accepts expression coefficients like 1/3, sqrt(2)!)
    if (s.mode === 'EQN') {
      if (keyId === 'KEY_AC') { set({ eqnStage: 'TYPE', eqnResults: [], eqnExtrema: [], eqnResultIdx: 0 }); return; }
      if (s.eqnStage === 'TYPE') {
        if (keyId === 'KEY_1') s.setEqnKind('SIMUL');
        else if (keyId === 'KEY_2') s.setEqnKind('POLY');
        return;
      }
      if (s.eqnStage === 'SIZE') {
        if (keyId === 'KEY_2') s.setEqnSubMode(s.eqnKind === 'SIMUL' ? 'SIMUL_2' : 'POLY_2');
        else if (keyId === 'KEY_3') s.setEqnSubMode(s.eqnKind === 'SIMUL' ? 'SIMUL_3' : 'POLY_3');
        else if (keyId === 'KEY_4') s.setEqnSubMode(s.eqnKind === 'SIMUL' ? 'SIMUL_4' : 'POLY_4');
        return;
      }
      if (s.eqnStage === 'RESULT') {
        const totalLines = s.eqnResults.length + s.eqnExtrema.length;
        if (keyId === 'KEY_EXE' || keyId === 'KEY_DOWN') {
          if (s.eqnResultIdx + 1 < totalLines) set({ eqnResultIdx: s.eqnResultIdx + 1 });
          else set({ eqnStage: 'INPUT', eqnActiveIdx: 0, eqnResultIdx: 0 });
        } else if (keyId === 'KEY_UP') {
          set({ eqnResultIdx: Math.max(0, s.eqnResultIdx - 1) });
        }
        return;
      }
      const cur = s.eqnCoeffs[s.eqnActiveIdx] ?? '';
      if (keyId === 'KEY_DEL') { s.setEqnCoeff(s.eqnActiveIdx, cur.slice(0, -1)); return; }
      if (keyId === 'KEY_EXE') {
        const nextIdx = s.eqnActiveIdx + 1;
        if (nextIdx >= s.eqnCoeffs.length) s.solveEqnNow();
        else set({ eqnActiveIdx: nextIdx });
        return;
      }
      if (keyId === 'KEY_LEFT') { set({ eqnActiveIdx: Math.max(0, s.eqnActiveIdx - 1) }); return; }
      if (keyId === 'KEY_RIGHT') { set({ eqnActiveIdx: Math.min(s.eqnCoeffs.length - 1, s.eqnActiveIdx + 1) }); return; }
      const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
      if (tok) {
        s.setEqnCoeff(s.eqnActiveIdx, cur + tok);
        set({ shiftActive: false, alphaActive: false });
      }
      return;
    }

    // 3. INEQ MODE (now accepts expression coefficients!)
    if (s.mode === 'INEQ') {
      if (keyId === 'KEY_AC') { set({ ineqStage: 'DEGREE', ineqResultText: '', ineqResultLatex: '' }); return; }
      if (s.ineqStage === 'DEGREE') {
        if (keyId === 'KEY_2') set({ ineqDegree: 2, ineqStage: 'OP' });
        else if (keyId === 'KEY_3') set({ ineqDegree: 3, ineqStage: 'OP' });
        else if (keyId === 'KEY_4') set({ ineqDegree: 4, ineqStage: 'OP' });
        return;
      }
      if (s.ineqStage === 'OP') {
        const opMap: Partial<Record<KeyId, IneqOperator>> = { KEY_1: '>', KEY_2: '<', KEY_3: '>=', KEY_4: '<=' };
        if (opMap[keyId]) s.setIneqConfig(s.ineqDegree, opMap[keyId]!);
        return;
      }
      if (s.ineqStage === 'RESULT') {
        if (keyId === 'KEY_EXE') set({ ineqStage: 'INPUT', ineqActiveIdx: 0 });
        return;
      }
      const cur = s.ineqCoeffs[s.ineqActiveIdx] ?? '';
      if (keyId === 'KEY_DEL') { s.setIneqCoeff(s.ineqActiveIdx, cur.slice(0, -1)); return; }
      if (keyId === 'KEY_EXE') {
        const nextIdx = s.ineqActiveIdx + 1;
        if (nextIdx >= s.ineqCoeffs.length) s.solveIneqNow();
        else set({ ineqActiveIdx: nextIdx });
        return;
      }
      const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
      if (tok) {
        s.setIneqCoeff(s.ineqActiveIdx, cur + tok);
        set({ shiftActive: false, alphaActive: false });
      }
      return;
    }

    // 4. MATRIX MODE (cells now accept full expressions like 1/3, sqrt(2)!)
    if (s.mode === 'MATRIX') {
      if (s.matrixStage === 'DEFINE') {
        const mMap: Partial<Record<KeyId, MatrixName>> = { KEY_1: 'MatA', KEY_2: 'MatB', KEY_3: 'MatC', KEY_4: 'MatD' };
        if (mMap[keyId]) s.selectMatrixToDefine(mMap[keyId]!);
        else if (keyId === 'KEY_AC') set({ matrixStage: 'CALC' });
        return;
      }
      if (s.matrixStage === 'ROWS') {
        const rMap: Partial<Record<KeyId, number>> = { KEY_1: 1, KEY_2: 2, KEY_3: 3, KEY_4: 4 };
        if (rMap[keyId]) set({ pendingMatRows: rMap[keyId]!, matrixStage: 'COLS' });
        else if (keyId === 'KEY_AC') set({ matrixStage: 'DEFINE' });
        return;
      }
      if (s.matrixStage === 'COLS') {
        const cMap: Partial<Record<KeyId, number>> = { KEY_1: 1, KEY_2: 2, KEY_3: 3, KEY_4: 4 };
        if (cMap[keyId]) s.setMatrixDim(s.activeMatrix, s.pendingMatRows, cMap[keyId]!);
        else if (keyId === 'KEY_AC') set({ matrixStage: 'ROWS' });
        return;
      }
      if (s.matrixStage === 'EDIT') {
        const mat = s.matrices[s.activeMatrix];
        const { row, col } = s.matrixEditCell;
        const commitBuffer = () => {
          if (s.matrixCellBuffer.trim() !== '') {
            try {
              const val = parseExprInput(s.matrixCellBuffer, s.variables, s.angleUnit);
              if (Number.isFinite(val)) s.setMatrixCell(s.activeMatrix, row, col, val);
            } catch {
              set({ statusMessage: 'Syntax ERROR' });
            }
          }
        };
        if (keyId === 'KEY_AC') { commitBuffer(); set({ matrixStage: 'CALC', matrixCellBuffer: '' }); return; }
        if (keyId === 'KEY_DEL') { set({ matrixCellBuffer: s.matrixCellBuffer.slice(0, -1) }); return; }
        if (keyId === 'KEY_LEFT') { commitBuffer(); set({ matrixEditCell: { row, col: (col - 1 + mat.cols) % mat.cols }, matrixCellBuffer: '' }); return; }
        if (keyId === 'KEY_RIGHT') { commitBuffer(); set({ matrixEditCell: { row, col: (col + 1) % mat.cols }, matrixCellBuffer: '' }); return; }
        if (keyId === 'KEY_UP') { commitBuffer(); set({ matrixEditCell: { row: (row - 1 + mat.rows) % mat.rows, col }, matrixCellBuffer: '' }); return; }
        if (keyId === 'KEY_DOWN') { commitBuffer(); set({ matrixEditCell: { row: (row + 1) % mat.rows, col }, matrixCellBuffer: '' }); return; }
        if (keyId === 'KEY_EXE') {
          commitBuffer();
          const nextCol = (col + 1) % mat.cols;
          const nextRow = nextCol === 0 ? row + 1 : row;
          if (nextRow >= mat.rows) set({ matrixEditCell: { row: 0, col: 0 }, matrixCellBuffer: '' });
          else set({ matrixEditCell: { row: nextRow, col: nextCol }, matrixCellBuffer: '' });
          return;
        }
        const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
        if (tok) set({ matrixCellBuffer: s.matrixCellBuffer + tok, shiftActive: false, alphaActive: false });
        return;
      }
      // CALC screen
      if (keyId === 'KEY_AC') { set({ matrixExpr: '', matrixResultLatex: '', matrixResultLabel: '' }); return; }
      if (keyId === 'KEY_DEL') {
        const toks = ['Identity(', 'MatAns', 'MatA', 'MatB', 'MatC', 'MatD', 'Rref(', 'Rank(', 'Det(', 'Trn(', '^(-1)'];
        const f = toks.find((t) => s.matrixExpr.endsWith(t));
        set({ matrixExpr: f ? s.matrixExpr.slice(0, -f.length) : s.matrixExpr.slice(0, -1) });
        return;
      }
      if (keyId === 'KEY_EXE') { s.evalMatrixExprNow(); return; }
      const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
      if (tok) set({ matrixExpr: s.matrixExpr + tok, shiftActive: false, alphaActive: false });
      return;
    }

    // 5. VECTOR MODE (components accept full expressions like sqrt(3), 1/2!)
    if (s.mode === 'VECTOR') {
      if (s.vectorStage === 'DEFINE') {
        const vMap: Partial<Record<KeyId, VectorName>> = { KEY_1: 'VctA', KEY_2: 'VctB', KEY_3: 'VctC', KEY_4: 'VctD' };
        if (vMap[keyId]) s.selectVectorToDefine(vMap[keyId]!);
        else if (keyId === 'KEY_AC') set({ vectorStage: 'CALC' });
        return;
      }
      if (s.vectorStage === 'DIM') {
        if (keyId === 'KEY_2') s.setVectorDim(s.activeVector, 2);
        else if (keyId === 'KEY_3') s.setVectorDim(s.activeVector, 3);
        else if (keyId === 'KEY_AC') set({ vectorStage: 'DEFINE' });
        return;
      }
      if (s.vectorStage === 'EDIT') {
        const v = s.vectors[s.activeVector];
        const commitVecBuffer = () => {
          if (s.vectorCellBuffer.trim() !== '') {
            try {
              const val = parseExprInput(s.vectorCellBuffer, s.variables, s.angleUnit);
              if (Number.isFinite(val)) s.setVectorCell(s.activeVector, s.vectorEditIdx, val);
            } catch {
              set({ statusMessage: 'Syntax ERROR' });
            }
          }
        };
        if (keyId === 'KEY_AC') { commitVecBuffer(); set({ vectorStage: 'CALC', vectorCellBuffer: '' }); return; }
        if (keyId === 'KEY_DEL') { set({ vectorCellBuffer: s.vectorCellBuffer.slice(0, -1) }); return; }
        if (keyId === 'KEY_UP' || keyId === 'KEY_LEFT') { commitVecBuffer(); set({ vectorEditIdx: (s.vectorEditIdx - 1 + v.dim) % v.dim, vectorCellBuffer: '' }); return; }
        if (keyId === 'KEY_DOWN' || keyId === 'KEY_RIGHT') { commitVecBuffer(); set({ vectorEditIdx: (s.vectorEditIdx + 1) % v.dim, vectorCellBuffer: '' }); return; }
        if (keyId === 'KEY_EXE') {
          commitVecBuffer();
          const nextIdx = (s.vectorEditIdx + 1) % v.dim;
          set({ vectorEditIdx: nextIdx, vectorCellBuffer: '' });
          return;
        }
        const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
        if (tok) set({ vectorCellBuffer: s.vectorCellBuffer + tok, shiftActive: false, alphaActive: false });
        return;
      }
      // CALC screen
      if (keyId === 'KEY_AC') { set({ vectorExpr: '', vectorResultLatex: '', vectorResultLabel: '' }); return; }
      if (keyId === 'KEY_DEL') {
        const toks = ['VctAns', 'VctA', 'VctB', 'VctC', 'VctD', 'Angle(', 'UnitV(', 'Proj(', 'abs('];
        const f = toks.find((t) => s.vectorExpr.endsWith(t));
        set({ vectorExpr: f ? s.vectorExpr.slice(0, -f.length) : s.vectorExpr.slice(0, -1) });
        return;
      }
      if (keyId === 'KEY_EXE') { s.evalVectorExprNow(); return; }
      if (keyId === 'KEY_MUL') { set({ vectorExpr: s.vectorExpr + '×' }); return; }
      const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
      if (tok) set({ vectorExpr: s.vectorExpr + tok, shiftActive: false, alphaActive: false });
      return;
    }

    // 6. STAT MODE (supports all 9 sub-modes!)
    if (s.mode === 'STAT') {
      if (keyId === 'KEY_AC') {
        if (s.statStage === 'RESULT') set({ statStage: 'DATA' });
        else set({ statStage: 'SELECT', statResult: null });
        return;
      }
      if (s.statStage === 'SELECT') {
        const smMap: Partial<Record<KeyId, StatSubMode>> = {
          KEY_1: '1_VAR', KEY_2: '2_VAR_LIN', KEY_3: '2_VAR_QUAD',
          KEY_4: '2_VAR_LOG', KEY_5: '2_VAR_EXP', KEY_6: '1_VAR_GROUPED',
          KEY_7: '2_VAR_ABEXP', KEY_8: '2_VAR_PWR', KEY_9: '2_VAR_INV',
        };
        if (smMap[keyId]) s.setStatSubMode(smMap[keyId]!);
        return;
      }
      if (keyId === 'KEY_EXE') { s.computeStatNow(); return; }
      return;
    }

    // 7. DIST MODE (3 pages including STUDENT_T_INV, expression param input, Tail support!)
    if (s.mode === 'DIST') {
      if (keyId === 'KEY_AC') { set({ distStage: 'SELECT', distResult: null, distBounds: null, distError: null }); return; }
      if (s.distStage === 'SELECT') {
        if (keyId === 'KEY_DOWN') { set({ distPage: ((s.distPage + 1) % 3) as 0 | 1 | 2 }); return; }
        if (keyId === 'KEY_UP') { set({ distPage: ((s.distPage + 2) % 3) as 0 | 1 | 2 }); return; }
        const dMap: Partial<Record<KeyId, DistType>> =
          s.distPage === 0
            ? { KEY_1: 'NORMAL_PD', KEY_2: 'NORMAL_CD', KEY_3: 'INV_NORMAL', KEY_4: 'BINOMIAL_PD' }
            : s.distPage === 1
            ? { KEY_1: 'BINOMIAL_CD', KEY_2: 'POISSON_PD', KEY_3: 'POISSON_CD', KEY_4: 'STUDENT_T_CD' }
            : { KEY_1: 'STUDENT_T_INV' };
        if (dMap[keyId]) s.selectDistType(dMap[keyId]!);
        return;
      }
      if (s.distStage === 'RESULT') {
        if (keyId === 'KEY_EXE') set({ distStage: 'INPUT', distActiveIdx: 0 });
        return;
      }
      const paramKey = s.distParamKeys[s.distActiveIdx];
      const cur = s.distParams[paramKey] ?? '';
      if (keyId === 'KEY_UP') { set({ distActiveIdx: Math.max(0, s.distActiveIdx - 1) }); return; }
      if (keyId === 'KEY_DOWN') { set({ distActiveIdx: Math.min(s.distParamKeys.length - 1, s.distActiveIdx + 1) }); return; }
      if (keyId === 'KEY_DEL') { s.setDistParam(paramKey, cur.slice(0, -1)); return; }
      if (keyId === 'KEY_EXE') {
        const nextIdx = s.distActiveIdx + 1;
        if (nextIdx >= s.distParamKeys.length) s.computeDistNow();
        else set({ distActiveIdx: nextIdx });
        return;
      }
      if (keyId === 'KEY_EXP') { s.setDistParam(paramKey, cur + 'e'); return; }
      const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
      if (tok) {
        s.setDistParam(paramKey, cur + tok);
        set({ shiftActive: false, alphaActive: false });
      }
      return;
    }

    // 8. BASE-N MODE (with Ans, d/h/b/o prefixes, XNOR, NEG, 32-bit overflow!)
    if (s.mode === 'BASE_N') {
      if (keyId === 'KEY_SQR') { s.setBaseN('DEC'); return; }
      if (keyId === 'KEY_POW') { s.setBaseN('HEX'); return; }
      if (keyId === 'KEY_LOG') { s.setBaseN('BIN'); return; }
      if (keyId === 'KEY_LN') { s.setBaseN('OCT'); return; }
      if (keyId === 'KEY_AC') { set({ baseNExpr: '', baseNResult: formatBaseN(0) }); return; }
      if (keyId === 'KEY_DEL') { set({ baseNExpr: s.baseNExpr.slice(0, -1) }); return; }
      if (keyId === 'KEY_EXE') {
        set({ baseNResult: evaluateBaseN(s.baseNExpr, s.baseN, s.baseNResult.value32) });
        return;
      }
      if (keyId === 'KEY_ANS') { set({ baseNExpr: s.baseNExpr + 'Ans' }); return; }
      const bMap: Partial<Record<KeyId, string>> = {
        KEY_0: '0', KEY_1: '1', KEY_2: '2', KEY_3: '3', KEY_4: '4',
        KEY_5: '5', KEY_6: '6', KEY_7: '7', KEY_8: '8', KEY_9: '9',
        KEY_A: 'A', KEY_NEG: 'A', KEY_B: 'B', KEY_ABS: 'B', KEY_C: 'C', KEY_LOGBASE: 'C',
        KEY_D: 'D', KEY_SIN: 'D', KEY_E: 'E', KEY_COS: 'E', KEY_F: 'F', KEY_TAN: 'F',
        KEY_ADD: '+', KEY_SUB: '-', KEY_MUL: '*', KEY_DIV: '/', KEY_LPAREN: '(', KEY_RPAREN: ')',
      };
      if (bMap[keyId]) set({ baseNExpr: s.baseNExpr + bMap[keyId] });
      return;
    }

    // 9. SPREADSHEET MODE (D-pad navigation across full A1:E45!)
    if (s.mode === 'SPREADSHEET') {
      if (s.sheetFillModal !== 'NONE') {
        if (keyId === 'KEY_AC') { set({ sheetFillModal: 'NONE' }); return; }
        return;
      }
      const cols = ['A', 'B', 'C', 'D', 'E'] as const;
      const m = s.sheetSelectedCell.match(/^([A-E])(\d+)$/);
      const colIdx = m ? cols.indexOf(m[1] as typeof cols[number]) : 0;
      const rowNum = m ? parseInt(m[2], 10) : 1;
      if (keyId === 'KEY_RIGHT') { set({ sheetSelectedCell: `${cols[Math.min(4, colIdx + 1)]}${rowNum}` }); return; }
      if (keyId === 'KEY_LEFT') { set({ sheetSelectedCell: `${cols[Math.max(0, colIdx - 1)]}${rowNum}` }); return; }
      if (keyId === 'KEY_DOWN') { set({ sheetSelectedCell: `${cols[colIdx]}${Math.min(45, rowNum + 1)}` }); return; }
      if (keyId === 'KEY_UP') { set({ sheetSelectedCell: `${cols[colIdx]}${Math.max(1, rowNum - 1)}` }); return; }
      if (keyId === 'KEY_DEL') { s.setSheetCell(s.sheetSelectedCell, ''); return; }
      return;
    }

    // 10. RATIO MODE (now accepts expression inputs!)
    if (s.mode === 'RATIO') {
      if (keyId === 'KEY_AC') { set({ ratioStage: 'SELECT', ratioResultLatex: '' }); return; }
      if (s.ratioStage === 'SELECT') {
        if (keyId === 'KEY_1') set({ ratioUnknown: 'C', ratioStage: 'INPUT', ratioActiveIdx: 0, ratioA: '', ratioB: '', ratioCOrD: '', ratioResultLatex: '' });
        else if (keyId === 'KEY_2') set({ ratioUnknown: 'X', ratioStage: 'INPUT', ratioActiveIdx: 0, ratioA: '', ratioB: '', ratioCOrD: '', ratioResultLatex: '' });
        return;
      }
      if (s.ratioStage === 'RESULT') {
        if (keyId === 'KEY_EXE') set({ ratioStage: 'INPUT', ratioActiveIdx: 0 });
        return;
      }
      const fieldKey = s.ratioActiveIdx === 0 ? 'ratioA' : s.ratioActiveIdx === 1 ? 'ratioB' : 'ratioCOrD';
      const curVal = s[fieldKey];
      if (keyId === 'KEY_DEL') { set({ [fieldKey]: curVal.slice(0, -1) } as Partial<CalculatorState>); return; }
      if (keyId === 'KEY_LEFT') { set({ ratioActiveIdx: Math.max(0, s.ratioActiveIdx - 1) }); return; }
      if (keyId === 'KEY_RIGHT') { set({ ratioActiveIdx: Math.min(2, s.ratioActiveIdx + 1) }); return; }
      if (keyId === 'KEY_EXE') {
        if (s.ratioActiveIdx < 2) set({ ratioActiveIdx: s.ratioActiveIdx + 1 });
        else s.solveRatioNow();
        return;
      }
      const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
      if (tok) set({ [fieldKey]: curVal + tok, shiftActive: false, alphaActive: false } as Partial<CalculatorState>);
      return;
    }

    if (s.mode === 'VERIFY') {
      if (keyId === 'KEY_EXE') { s.runVerifyNow(); return; }
      if (keyId === 'KEY_AC') { set({ verifyLeft: '', verifyRight: '', verifyOp2: '', verifyThird: '', verifyVerdict: null, verifyDetail: '' }); return; }
      return;
    }

    // ===================== COMP & CMPLX MODES =====================

    // Multi-variable CALC & SOLVE prompt machine (accepts full expressions like pi/4, sqrt(2), 1/3!)
    if (s.promptMode !== 'NONE') {
      if (keyId === 'KEY_AC') {
        set({ promptMode: 'NONE', promptKind: 'NONE', promptInput: '', lastCalcRepeat: false, lastSolveRepeat: false });
        return;
      }
      if (keyId === 'KEY_DEL') {
        set({ promptInput: s.promptInput.slice(0, -1) });
        return;
      }
      if (keyId === 'KEY_EXE') {
        const currentVar = s.promptVar;
        const fallbackVal = s.variables[currentVar];
        let val: number;
        try {
          val = s.promptInput.trim() === ''
            ? fallbackVal
            : parseExprInput(s.promptInput, s.variables, s.angleUnit, fallbackVal);
        } catch {
          set({ statusMessage: 'Syntax ERROR', promptMode: 'NONE', promptKind: 'NONE', promptInput: '' });
          return;
        }
        if (!Number.isFinite(val)) {
          set({ statusMessage: 'Syntax ERROR', promptMode: 'NONE', promptKind: 'NONE', promptInput: '' });
          return;
        }

        const nextVars: VariableScope = { ...s.variables, [currentVar]: val };

        if (s.promptKind === 'CALC') {
          const nextQueueIdx = s.promptQueueIdx + 1;
          if (nextQueueIdx < s.promptQueue.length) {
            const nextVar = s.promptQueue[nextQueueIdx];
            const nextPm: PromptMode = nextVar === 'X' ? 'CALC_X' : nextVar === 'Y' ? 'CALC_Y' : 'CALC_VAR';
            set({
              variables: nextVars,
              promptMode: nextPm,
              promptVar: nextVar,
              promptQueueIdx: nextQueueIdx,
              promptInput: '',
            });
            return;
          }
          // All variables collected -> evaluate!
          const evalRes =
            s.mode === 'CMPLX'
              ? evaluateComplex(s.expression, nextVars, s.angleUnit, s.preferExact, s.complexVariables, s.numberFormat)
              : evaluateComp(s.expression, nextVars, s.angleUnit, s.preferExact, s.numberFormat, s.fractionMode === 'ab/c');
          const ansVal = typeof evalRes.raw === 'number' && Number.isFinite(evalRes.raw) ? evalRes.raw : nextVars.Ans;
          const nextComplexVars =
            s.mode === 'CMPLX' && evalRes.complexValue
              ? { ...s.complexVariables, Ans: evalRes.complexValue }
              : s.complexVariables;
          const summaryTag = s.promptQueue.map((v) => `${v}=${formatNumber(nextVars[v])}`).join(', ');
          const calcEntry: HistoryEntry = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            mode: s.mode,
            input: `${s.expression} [${summaryTag}]`,
            inputLatex: exprToLatex(s.expression),
            outputLatex: evalRes.displayLatex,
            decimal: evalRes.decimal,
            timestamp: Date.now(),
          };
          set({
            variables: { ...nextVars, Ans: ansVal },
            complexVariables: nextComplexVars,
            result: evalRes,
            resultDisplayMode: s.preferExact ? 'EXACT' : 'DECIMAL',
            history: [calcEntry, ...s.history].slice(0, 30),
            promptMode: 'NONE',
            promptKind: 'NONE',
            promptInput: '',
            justEvaluated: true,
            lastCalcRepeat: true,
            lastSolveRepeat: false,
            statusMessage: `CALC (${summaryTag})`,
          });
          return;
        }

        // SOLVE workflow: collect parameters first, then solve for targetVar
        if (s.promptKind === 'SOLVE') {
          const nextQueueIdx = s.promptQueueIdx + 1;
          if (nextQueueIdx < s.promptQueue.length) {
            const nextVar = s.promptQueue[nextQueueIdx];
            const isTarget = nextQueueIdx === s.promptQueue.length - 1;
            set({
              variables: nextVars,
              promptMode: isTarget ? 'SOLVE_X0' : 'SOLVE_PARAM',
              promptVar: nextVar,
              promptQueueIdx: nextQueueIdx,
              promptInput: '',
            });
            return;
          }

          // Final prompt was target initial guess -> run Hybrid Brent-Newton SOLVE!
          const sol = solveExpressionForX(
            s.expression,
            val,
            nextVars,
            s.angleUnit,
            s.solveTargetVar,
            s.numberFormat
          );
          const rootVal = typeof sol.raw === 'number' && Number.isFinite(sol.raw) ? sol.raw : nextVars[s.solveTargetVar];
          const solveEntry: HistoryEntry = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            mode: s.mode,
            input: `SOLVE(${s.expression})`,
            inputLatex: exprToLatex(s.expression),
            outputLatex: sol.displayLatex,
            decimal: sol.decimal,
            timestamp: Date.now(),
          };
          set({
            variables: { ...nextVars, [s.solveTargetVar]: rootVal, Ans: rootVal },
            result: sol,
            resultDisplayMode: 'DECIMAL',
            history: [solveEntry, ...s.history].slice(0, 30),
            promptMode: 'NONE',
            promptKind: 'NONE',
            promptInput: '',
            justEvaluated: true,
            lastCalcRepeat: false,
            lastSolveRepeat: !sol.error,
            statusMessage: sol.error ? sol.error : null,
          });
          return;
        }
      }

      if (keyId === 'KEY_EXP') { set({ promptInput: s.promptInput + 'e' }); return; }
      const ch = keyToChar(keyId);
      if (ch) { set({ promptInput: s.promptInput + ch }); return; }
      const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
      if (tok) set({ promptInput: s.promptInput + tok, shiftActive: false, alphaActive: false });
      return;
    }

    // 2D Vertical Cursor Navigation (▲ / ▼) inside frac/int/sum/prod/logBase FIRST, then Replay History!
    if (keyId === 'KEY_UP') {
      if (!s.justEvaluated) {
        const upJump = moveCursorUp(s.expression, s.cursorPos);
        if (upJump) {
          set({ expression: upJump.expression, cursorPos: upJump.cursorPos });
          return;
        }
      }
      if (s.history.length > 0) {
        const nextIdx = Math.min(s.history.length - 1, s.historyCursor + 1);
        const entry = s.history[nextIdx];
        if (entry) {
          const cleanExpr = entry.input.split(' [')[0].replace(/^SOLVE\((.*)\)$/, '$1');
          set({
            expression: cleanExpr,
            cursorPos: cleanExpr.length,
            historyCursor: nextIdx,
            justEvaluated: false,
            lastCalcRepeat: false,
            lastSolveRepeat: false,
            statusMessage: `REPLAY (${nextIdx + 1}/${s.history.length})`,
          });
        }
      }
      return;
    }
    if (keyId === 'KEY_DOWN') {
      if (!s.justEvaluated) {
        const downJump = moveCursorDown(s.expression, s.cursorPos);
        if (downJump) {
          set({ expression: downJump.expression, cursorPos: downJump.cursorPos });
          return;
        }
      }
      if (s.historyCursor > 0) {
        const nextIdx = s.historyCursor - 1;
        const entry = s.history[nextIdx];
        if (entry) {
          const cleanExpr = entry.input.split(' [')[0].replace(/^SOLVE\((.*)\)$/, '$1');
          set({
            expression: cleanExpr,
            cursorPos: cleanExpr.length,
            historyCursor: nextIdx,
            justEvaluated: false,
            statusMessage: `REPLAY (${nextIdx + 1}/${s.history.length})`,
          });
        }
      } else if (s.historyCursor === 0) {
        set({ expression: '', cursorPos: 0, historyCursor: -1, justEvaluated: false });
      }
      return;
    }

    // 2D Horizontal Cursor Navigation (◄ / ►)!
    if (keyId === 'KEY_LEFT') {
      if (s.justEvaluated && s.expression.length > 0) {
        // Authentic 580: pressing ◄ right after = enters edit mode with cursor at END of expression!
        set({ cursorPos: s.expression.length, justEvaluated: false, lastCalcRepeat: false, lastSolveRepeat: false });
        return;
      }
      const ed = moveCursorLeft(s.expression, s.cursorPos);
      set({ expression: ed.expression, cursorPos: ed.cursorPos, justEvaluated: false });
      return;
    }
    if (keyId === 'KEY_RIGHT') {
      if (s.justEvaluated && s.expression.length > 0) {
        // Authentic 580: pressing ► right after = enters edit mode with cursor at START of expression!
        set({ cursorPos: 0, justEvaluated: false, lastCalcRepeat: false, lastSolveRepeat: false });
        return;
      }
      const ed = moveCursorRight(s.expression, s.cursorPos);
      set({ expression: ed.expression, cursorPos: ed.cursorPos, justEvaluated: false });
      return;
    }

    // CALC & SOLVE initiation (multi-variable queue!)
    const startCalcPrompt = () => {
      const vars = extractVariables(s.expression);
      const queue: VariableName[] = vars.length > 0 ? vars : ['X'];
      const firstVar = queue[0];
      const pm: PromptMode = firstVar === 'X' ? 'CALC_X' : firstVar === 'Y' ? 'CALC_Y' : 'CALC_VAR';
      set({
        promptMode: pm,
        promptKind: 'CALC',
        promptVar: firstVar,
        promptQueue: queue,
        promptQueueIdx: 0,
        promptInput: '',
        shiftActive: false,
      });
    };

    const startSolvePrompt = () => {
      const vars = extractVariables(s.expression);
      const target: VariableName = vars.includes('X') ? 'X' : (vars[0] ?? 'X');
      const params = vars.filter((v) => v !== target);
      const queue: VariableName[] = [...params, target];
      const firstVar = queue[0];
      const isTarget = queue.length === 1;
      set({
        promptMode: isTarget ? 'SOLVE_X0' : 'SOLVE_PARAM',
        promptKind: 'SOLVE',
        solveTargetVar: target,
        promptVar: firstVar,
        promptQueue: queue,
        promptQueueIdx: 0,
        promptInput: '',
        shiftActive: false,
      });
    };

    if (keyId === 'KEY_CALC') {
      if (s.alphaActive) {
        const baseExpr = s.justEvaluated ? '' : s.expression;
        const basePos = s.justEvaluated ? 0 : Math.min(s.cursorPos, baseExpr.length);
        const ed = insertAtCursor(baseExpr, basePos, '=', s.overwriteMode);
        set({ expression: ed.expression, cursorPos: ed.cursorPos, alphaActive: false, justEvaluated: false });
      } else if (s.shiftActive) {
        startSolvePrompt();
      } else {
        startCalcPrompt();
      }
      return;
    }

    if (keyId === 'KEY_SOLVE') {
      startSolvePrompt();
      return;
    }

    if (keyId === 'KEY_AC') {
      set({
        expression: '', cursorPos: 0, result: null, errorScreen: null,
        shiftActive: false, alphaActive: false, stoPending: false,
        justEvaluated: false, lastCalcRepeat: false, lastSolveRepeat: false,
        historyCursor: -1, dmsDisplay: false, mixedFracDisplay: false, engShift: 0,
      });
      return;
    }

    if (keyId === 'KEY_DEL') {
      const ed = deleteAtCursor(s.expression, s.cursorPos);
      set({ expression: ed.expression, cursorPos: ed.cursorPos, justEvaluated: false, lastCalcRepeat: false, lastSolveRepeat: false });
      return;
    }

    if (keyId === 'KEY_EXE') {
      if (!s.expression.trim()) return;
      // Pressing = right after CALC or SOLVE seamlessly repeats the loop (authentic 580!)
      if (s.justEvaluated && s.lastCalcRepeat) {
        startCalcPrompt();
        return;
      }
      if (s.justEvaluated && s.lastSolveRepeat) {
        startSolvePrompt();
        return;
      }

      const evalRes =
        s.mode === 'CMPLX'
          ? evaluateComplex(s.expression, s.variables, s.angleUnit, s.preferExact, s.complexVariables, s.numberFormat)
          : evaluateComp(s.expression, s.variables, s.angleUnit, s.preferExact, s.numberFormat, s.fractionMode === 'ab/c');

      const nextAns = typeof evalRes.raw === 'number' && Number.isFinite(evalRes.raw) ? evalRes.raw : s.variables.Ans;
      const nextComplexVars =
        s.mode === 'CMPLX' && evalRes.complexValue
          ? { ...s.complexVariables, Ans: evalRes.complexValue }
          : s.complexVariables;

      const entry: HistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        mode: s.mode,
        input: s.expression,
        inputLatex: exprToLatex(s.expression),
        outputLatex: evalRes.displayLatex,
        decimal: evalRes.decimal,
        timestamp: Date.now(),
      };

      const displayResult =
        s.mode === 'CMPLX' && s.complexPolarDisplay && evalRes.complexPolar && !evalRes.error
          ? { ...evalRes, displayLatex: evalRes.complexPolar }
          : evalRes;

      set({
        result: displayResult,
        errorScreen: evalRes.error ? { message: evalRes.error, gotoPos: evalRes.errorPos } : null,
        resultDisplayMode: s.preferExact ? 'EXACT' : 'DECIMAL',
        engShift: 0,
        variables: { ...s.variables, ...(evalRes.extraVars ?? {}), Ans: nextAns },
        complexVariables: nextComplexVars,
        history: evalRes.error ? s.history : [entry, ...s.history].slice(0, 30),
        shiftActive: false,
        alphaActive: false,
        justEvaluated: true,
        lastCalcRepeat: false,
        lastSolveRepeat: false,
        historyCursor: -1,
        dmsDisplay: false,
        mixedFracDisplay: false,
      });
      return;
    }

    // Smart KEY_FRAC in COMP/CMPLX: lifts preceding number/var/(...) into numerator like real 580!
    if (keyId === 'KEY_FRAC' && !s.shiftActive && !s.alphaActive) {
      const baseExpr = s.justEvaluated ? '' : s.expression;
      const basePos = s.justEvaluated ? 0 : Math.min(s.cursorPos, baseExpr.length);
      const ed = insertFractionSmart(baseExpr, basePos);
      set({
        expression: ed.expression,
        cursorPos: ed.cursorPos,
        justEvaluated: false,
        lastCalcRepeat: false,
        lastSolveRepeat: false,
        errorScreen: null,
      });
      return;
    }

    const token = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, s.mode);
    if (token !== null) {
      let baseExpr = s.expression;
      let basePos = Math.min(s.cursorPos, baseExpr.length);
      if (s.justEvaluated) {
        if ((CHAIN_OPERATORS.has(keyId) && !s.shiftActive && !s.alphaActive) || token === '!' || token === '%' || token === '𝐏' || token === '𝐂') {
          baseExpr = 'Ans';
          basePos = baseExpr.length;
        } else {
          baseExpr = '';
          basePos = 0;
        }
      }
      const ed = insertAtCursor(baseExpr, basePos, token, s.overwriteMode);
      set({
        expression: ed.expression,
        cursorPos: ed.cursorPos,
        shiftActive: false,
        alphaActive: false,
        justEvaluated: false,
        lastCalcRepeat: false,
        lastSolveRepeat: false,
        errorScreen: null,
      });
    }
  },
}));
