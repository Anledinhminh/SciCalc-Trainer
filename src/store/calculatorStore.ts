import { create } from 'zustand';
import type { KeyId } from '../types/keyIds';
import type {
  AngleUnit,
  CalcResult,
  CalculatorMode,
  DistType,
  EqnSubMode,
  HistoryEntry,
  IneqOperator,
  MatrixData,
  MatrixName,
  NumberBase,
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
  type VariableScope,
  evaluateComp,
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
  matrixToLatex,
  vectorDot,
  vectorCross,
  vectorNorm,
  vectorAngle,
  vectorUnit,
  vectorAdd,
  vectorSub,
  vectorToLatex,
  solveLinearSystem,
  solvePolynomial,
  solvePolynomialInequality,
  generateTable,
  computeStatistics,
  computeDistribution,
  evaluateSpreadsheet,
  fillFormulaDown,
  type CellMap,
  type EvaluatedCellMap,
  solveRatio,
  evaluateVerify,
  primeFactorize,
  exprToLatex,
  formatNumber,
  formatNumberLatex,
  toExactLatex,
} from '../engine';

export type PromptMode = 'NONE' | 'CALC_X' | 'CALC_Y' | 'SOLVE_X0';
export type TableStage = 'FX' | 'START' | 'END' | 'STEP' | 'VIEW';
export type EqnStage = 'SELECT' | 'INPUT' | 'RESULT';
export type IneqStage = 'DEGREE' | 'OP' | 'INPUT' | 'RESULT';
export type MatrixStage = 'MENU' | 'EDIT' | 'RESULT';
export type VectorStage = 'MENU' | 'EDIT' | 'RESULT';
export type DistStage = 'SELECT' | 'INPUT' | 'RESULT';
export type OptnTab = 'const' | 'units' | 'func' | 'hist';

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

export interface CalculatorState {
  mode: CalculatorMode;
  menuOpen: boolean;
  menuCursor: number;
  setupOpen: boolean;
  optnOpen: boolean;
  optnTab: OptnTab;
  shiftActive: boolean;
  alphaActive: boolean;
  stoPending: boolean;
  angleUnit: AngleUnit;
  preferExact: boolean;
  dmsDisplay: boolean;
  soundEnabled: boolean;
  justEvaluated: boolean;
  historyCursor: number;
  lastKeyPressed: KeyId | null;

  // COMP / CMPLX
  expression: string;
  result: CalcResult | null;
  promptMode: PromptMode;
  promptInput: string;
  variables: VariableScope;
  history: HistoryEntry[];
  statusMessage: string | null;

  // BASE-N
  baseN: NumberBase;
  baseNExpr: string;
  baseNResult: BaseNResult;

  // TABLE
  tableStage: TableStage;
  tableFx: string;
  tableGx: string;
  tableStart: string;
  tableEnd: string;
  tableStep: string;
  tableRows: TableRow[];
  tableMinRow: TableRow | null;
  tableMaxRow: TableRow | null;
  tableSignChanges: Array<{ x1: number; x2: number }>;
  tableSelectedIdx: number;

  // EQN
  eqnStage: EqnStage;
  eqnSubMode: EqnSubMode;
  eqnCoeffs: string[];
  eqnActiveIdx: number;
  eqnResults: string[];
  eqnExtrema: string[];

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
  matrices: Record<MatrixName, MatrixData>;
  matrixEditCell: { row: number; col: number };
  matrixCellBuffer: string;
  matrixResultLatex: string;
  matrixResultLabel: string;

  // VECTOR
  vectorStage: VectorStage;
  activeVector: VectorName;
  vectors: Record<VectorName, VectorData>;
  vectorEditIdx: number;
  vectorCellBuffer: string;
  vectorResultLatex: string;
  vectorResultLabel: string;

  // STAT
  statSubMode: StatSubMode;
  statRows: StatRow[];
  statResult: StatResult | null;

  // DIST
  distStage: DistStage;
  distType: DistType;
  distParamKeys: string[];
  distParams: Record<string, string>;
  distActiveIdx: number;
  distResult: number | null;
  distError: string | null;

  // SPREADSHEET
  sheetCells: CellMap;
  sheetEvaluated: EvaluatedCellMap;
  sheetSelectedCell: string;

  // RATIO
  ratioUnknown: 'C' | 'X';
  ratioA: string;
  ratioB: string;
  ratioCOrD: string;
  ratioResultLatex: string;

  // VERIFY
  verifyLeft: string;
  verifyOp: '=' | '!=' | '>' | '<' | '>=' | '<=';
  verifyRight: string;
  verifyVerdict: boolean | null;
  verifyDetail: string;

  // Actions
  pressKey: (keyId: KeyId) => void;
  setMode: (mode: CalculatorMode) => void;
  setAngleUnit: (unit: AngleUnit) => void;
  toggleAngleUnit: () => void;
  toggleSound: () => void;
  setMenuOpen: (open: boolean) => void;
  setSetupOpen: (open: boolean) => void;
  setOptnOpen: (open: boolean, tab?: OptnTab) => void;
  setOptnTab: (tab: OptnTab) => void;
  insertSnippet: (snippet: string) => void;
  resetAll: () => void;

  // Direct UI setters
  setTableFields: (fields: Partial<{ fx: string; gx: string; start: string; end: string; step: string }>) => void;
  runTableNow: () => void;
  setEqnSubMode: (subMode: EqnSubMode) => void;
  setEqnCoeff: (idx: number, val: string) => void;
  solveEqnNow: () => void;
  setIneqConfig: (degree: 2 | 3 | 4, op: IneqOperator) => void;
  setIneqCoeff: (idx: number, val: string) => void;
  solveIneqNow: () => void;
  setMatrixDim: (name: MatrixName, rows: number, cols: number) => void;
  setMatrixCell: (name: MatrixName, r: number, c: number, val: number) => void;
  runMatrixOp: (op: 'DET' | 'INV' | 'TRN' | 'RANK' | 'MUL_AB' | 'ADD_AB' | 'SUB_AB') => void;
  setVectorDim: (name: VectorName, dim: 2 | 3) => void;
  setVectorCell: (name: VectorName, idx: number, val: number) => void;
  runVectorOp: (op: 'CROSS' | 'DOT' | 'ANGLE' | 'NORM_A' | 'UNIT_A' | 'ADD' | 'SUB') => void;
  setStatSubMode: (subMode: StatSubMode) => void;
  setStatRows: (rows: StatRow[]) => void;
  computeStatNow: () => void;
  selectDistType: (distType: DistType) => void;
  setDistParam: (key: string, val: string) => void;
  computeDistNow: () => void;
  setBaseN: (base: NumberBase) => void;
  setSheetCell: (ref: string, val: string) => void;
  fillSheetFormula: (col: 'A' | 'B' | 'C' | 'D' | 'E', startRow: number, endRow: number, formula: string) => void;
  setSheetSelectedCell: (ref: string) => void;
  setRatioFields: (fields: Partial<{ unknown: 'C' | 'X'; a: string; b: string; cOrD: string }>) => void;
  solveRatioNow: () => void;
  setVerifyFields: (fields: Partial<{ left: string; op: '=' | '!=' | '>' | '<' | '>=' | '<='; right: string }>) => void;
  runVerifyNow: () => void;
  runPrimeFactorize: () => void;
}

const MULTI_ARG_ARITY: Record<string, number> = {
  int: 3,
  sum: 3,
  prod: 3,
  diff: 2,
  logBase: 2,
  frac: 2,
  gcd: 2,
  lcm: 2,
  nPr: 2,
  nCr: 2,
};

function smartAdvanceExpression(expr: string): string {
  const stack: Array<{ fn: string; commas: number }> = [];
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === '(') {
      const before = expr.slice(0, i);
      const m = before.match(/([A-Za-z]+)$/);
      stack.push({ fn: m ? m[1] : '', commas: 0 });
    } else if (ch === ',' && stack.length > 0) {
      stack[stack.length - 1].commas++;
    } else if (ch === ')' && stack.length > 0) {
      stack.pop();
    }
  }
  if (stack.length === 0) return expr;
  const top = stack[stack.length - 1];
  const expectedArgs = MULTI_ARG_ARITY[top.fn] ?? 1;
  if (top.commas < expectedArgs - 1) {
    return `${expr},`;
  }
  return `${expr})`;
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
    case 'NORMAL_PD':
      return { keys: ['x', 'sigma', 'mu'], defaults: { x: '0', sigma: '1', mu: '0' } };
    case 'NORMAL_CD':
      return { keys: ['lower', 'upper', 'sigma', 'mu'], defaults: { lower: '-1.96', upper: '1.96', sigma: '1', mu: '0' } };
    case 'INV_NORMAL':
      return { keys: ['area', 'sigma', 'mu'], defaults: { area: '0.95', sigma: '1', mu: '0' } };
    case 'BINOMIAL_PD':
    case 'BINOMIAL_CD':
      return { keys: ['k', 'n', 'p'], defaults: { k: '2', n: '10', p: '0.5' } };
    case 'POISSON_PD':
    case 'POISSON_CD':
      return { keys: ['k', 'lambda'], defaults: { k: '3', lambda: '2' } };
    case 'STUDENT_T_CD':
      return { keys: ['lower', 'upper', 'df'], defaults: { lower: '-2', upper: '2', df: '10' } };
    case 'STUDENT_T_INV':
      return { keys: ['area', 'df'], defaults: { area: '0.975', df: '10' } };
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
  'KEY_ADD',
  'KEY_SUB',
  'KEY_MUL',
  'KEY_DIV',
  'KEY_SQR',
  'KEY_POW',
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
      case 'KEY_I': return 'conj(';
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
      case 'KEY_LPAREN': return 'fact(';
      case 'KEY_RPAREN': return ',';
      case 'KEY_DIV': return 'nCr(';
      case 'KEY_MUL': return 'nPr(';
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
    case 'KEY_EXP': return '*10^';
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
    case 'KEY_I': return mode === 'CMPLX' ? 'i' : 'i';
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

const INITIAL_MATRICES: Record<MatrixName, MatrixData> = {
  MatA: {
    rows: 3,
    cols: 3,
    values: [
      [1, 2, 0],
      [0, 1, 3],
      [2, -1, 1],
    ],
  },
  MatB: {
    rows: 3,
    cols: 3,
    values: [
      [2, 0, 1],
      [1, 1, 0],
      [0, 2, 1],
    ],
  },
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
  A1: '2',
  A2: '=2*A1+1',
  A3: '=2*A2+1',
  A4: '=2*A3+1',
  A5: '=2*A4+1',
  B1: '=SUM(A1:A5)',
};

export function createInitialCalculatorSlice() {
  const distInit = getDistParamKeys('NORMAL_CD');
  return {
    mode: 'COMP' as CalculatorMode,
    menuOpen: false,
    menuCursor: 0,
    setupOpen: false,
    optnOpen: false,
    optnTab: 'const' as OptnTab,
    shiftActive: false,
    alphaActive: false,
    stoPending: false,
    angleUnit: 'RAD' as AngleUnit,
    preferExact: true,
    dmsDisplay: false,
    soundEnabled: true,
    justEvaluated: false,
    historyCursor: -1,
    lastKeyPressed: null as KeyId | null,

    expression: '',
    result: null as CalcResult | null,
    promptMode: 'NONE' as PromptMode,
    promptInput: '',
    variables: { ...DEFAULT_VARIABLES },
    history: [] as HistoryEntry[],
    statusMessage: null as string | null,

    baseN: 'DEC' as NumberBase,
    baseNExpr: '',
    baseNResult: formatBaseN(0),

    tableStage: 'FX' as TableStage,
    tableFx: '',
    tableGx: '',
    tableStart: '-2',
    tableEnd: '2',
    tableStep: '0.5',
    tableRows: [] as TableRow[],
    tableMinRow: null as TableRow | null,
    tableMaxRow: null as TableRow | null,
    tableSignChanges: [] as Array<{ x1: number; x2: number }>,
    tableSelectedIdx: 0,

    eqnStage: 'SELECT' as EqnStage,
    eqnSubMode: 'POLY_2' as EqnSubMode,
    eqnCoeffs: ['1', '-3', '2'],
    eqnActiveIdx: 0,
    eqnResults: [] as string[],
    eqnExtrema: [] as string[],

    ineqStage: 'DEGREE' as IneqStage,
    ineqDegree: 2 as 2 | 3 | 4,
    ineqOp: '>=' as IneqOperator,
    ineqCoeffs: ['1', '-5', '6'],
    ineqActiveIdx: 0,
    ineqResultText: '',
    ineqResultLatex: '',

    matrixStage: 'MENU' as MatrixStage,
    activeMatrix: 'MatA' as MatrixName,
    matrices: {
      MatA: { ...INITIAL_MATRICES.MatA, values: INITIAL_MATRICES.MatA.values.map((r) => [...r]) },
      MatB: { ...INITIAL_MATRICES.MatB, values: INITIAL_MATRICES.MatB.values.map((r) => [...r]) },
      MatC: createMatrix(2, 2, 0),
      MatD: createMatrix(2, 2, 0),
    },
    matrixEditCell: { row: 0, col: 0 },
    matrixCellBuffer: '',
    matrixResultLatex: '',
    matrixResultLabel: '',

    vectorStage: 'MENU' as VectorStage,
    activeVector: 'VctA' as VectorName,
    vectors: {
      VctA: { dim: 3 as const, values: [...INITIAL_VECTORS.VctA.values] },
      VctB: { dim: 3 as const, values: [...INITIAL_VECTORS.VctB.values] },
      VctC: { dim: 3 as const, values: [0, 0, 0] },
      VctD: { dim: 3 as const, values: [0, 0, 0] },
    },
    vectorEditIdx: 0,
    vectorCellBuffer: '',
    vectorResultLatex: '',
    vectorResultLabel: '',

    statSubMode: '1_VAR_GROUPED' as StatSubMode,
    statRows: INITIAL_STAT_ROWS.map((r) => ({ ...r })),
    statResult: null as StatResult | null,

    distStage: 'SELECT' as DistStage,
    distType: 'NORMAL_CD' as DistType,
    distParamKeys: distInit.keys,
    distParams: distInit.defaults,
    distActiveIdx: 0,
    distResult: null as number | null,
    distError: null as string | null,

    sheetCells: { ...INITIAL_SHEET_CELLS },
    sheetEvaluated: evaluateSpreadsheet(INITIAL_SHEET_CELLS),
    sheetSelectedCell: 'A1',

    ratioUnknown: 'X' as 'C' | 'X',
    ratioA: '3',
    ratioB: '4',
    ratioCOrD: '9',
    ratioResultLatex: '',

    verifyLeft: 'sqrt(2)+sqrt(3)',
    verifyOp: '<' as '=' | '!=' | '>' | '<' | '>=' | '<=',
    verifyRight: 'sqrt(10)',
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

  setSetupOpen: (open) => set({ setupOpen: open, menuOpen: false, optnOpen: false }),

  setOptnOpen: (open, tab) =>
    set((s) => ({
      optnOpen: open,
      optnTab: tab ?? s.optnTab,
      menuOpen: false,
      setupOpen: false,
    })),

  setOptnTab: (tab) => set({ optnTab: tab }),

  setAngleUnit: (unit) => set({ angleUnit: unit, setupOpen: false }),

  toggleAngleUnit: () =>
    set((s) => ({
      angleUnit: s.angleUnit === 'RAD' ? 'DEG' : s.angleUnit === 'DEG' ? 'GRAD' : 'RAD',
    })),

  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),

  setMode: (mode) =>
    set({
      mode,
      menuOpen: false,
      setupOpen: false,
      optnOpen: false,
      shiftActive: false,
      alphaActive: false,
      stoPending: false,
      promptMode: 'NONE',
      promptInput: '',
      statusMessage: null,
      justEvaluated: false,
      ...(mode === 'TABLE' ? { tableStage: 'FX' as TableStage } : {}),
      ...(mode === 'EQN' ? { eqnStage: 'SELECT' as EqnStage } : {}),
      ...(mode === 'INEQ' ? { ineqStage: 'DEGREE' as IneqStage } : {}),
      ...(mode === 'MATRIX' ? { matrixStage: 'MENU' as MatrixStage } : {}),
      ...(mode === 'VECTOR' ? { vectorStage: 'MENU' as VectorStage } : {}),
      ...(mode === 'DIST' ? { distStage: 'SELECT' as DistStage } : {}),
    }),

  insertSnippet: (snippet) =>
    set((s) => {
      if (s.mode === 'TABLE' && s.tableStage === 'FX') {
        return { tableFx: s.tableFx + snippet, optnOpen: false };
      }
      if (s.mode === 'BASE_N') {
        return { baseNExpr: s.baseNExpr + snippet, optnOpen: false };
      }
      return { expression: (s.justEvaluated ? '' : s.expression) + snippet, justEvaluated: false, optnOpen: false };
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
      const start = parseFloat(s.tableStart);
      const end = parseFloat(s.tableEnd);
      const step = parseFloat(s.tableStep);
      const analysis = generateTable(s.tableFx, start, end, step, s.tableGx, s.variables, s.angleUnit);
      set({
        tableStage: 'VIEW',
        tableRows: analysis.rows,
        tableMinRow: analysis.minRow,
        tableMaxRow: analysis.maxRow,
        tableSignChanges: analysis.signChanges,
        tableSelectedIdx: 0,
        statusMessage: null,
      });
    } catch (err) {
      set({ statusMessage: err instanceof Error ? err.message : 'Range ERROR' });
    }
  },

  setEqnSubMode: (subMode) => {
    const count = getEqnCoeffCount(subMode);
    set({
      eqnSubMode: subMode,
      eqnStage: 'INPUT',
      eqnCoeffs: Array.from({ length: count }, () => ''),
      eqnActiveIdx: 0,
      eqnResults: [],
      eqnExtrema: [],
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
    const nums = s.eqnCoeffs.map((c) => (c.trim() === '' ? 0 : parseFloat(c)));
    if (nums.some((n) => Number.isNaN(n))) {
      set({ eqnStage: 'RESULT', eqnResults: ['\\text{Syntax ERROR}'], eqnExtrema: [] });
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
      set({ eqnStage: 'RESULT', eqnResults: sol.latexLines, eqnExtrema: [] });
    } else {
      const sol = solvePolynomial(nums);
      set({ eqnStage: 'RESULT', eqnResults: sol.latexLines, eqnExtrema: sol.extrema ?? [] });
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
    const nums = s.ineqCoeffs.map((c) => (c.trim() === '' ? 0 : parseFloat(c)));
    const sol = solvePolynomialInequality(nums, s.ineqOp);
    set({ ineqStage: 'RESULT', ineqResultText: sol.text, ineqResultLatex: sol.latex });
  },

  setMatrixDim: (name, rows, cols) =>
    set((s) => ({
      activeMatrix: name,
      matrices: { ...s.matrices, [name]: createMatrix(rows, cols, 0) },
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

  runMatrixOp: (op) => {
    const s = get();
    const A = s.matrices[s.activeMatrix];
    const B = s.matrices.MatB;
    try {
      if (op === 'DET') {
        const d = matrixDet(A);
        set({
          matrixStage: 'RESULT',
          matrixResultLabel: `det(${s.activeMatrix})`,
          matrixResultLatex: `\\det(${s.activeMatrix}) = ${toExactLatex(d) ?? formatNumberLatex(d)}`,
          variables: { ...s.variables, Ans: d },
        });
      } else if (op === 'INV') {
        const inv = matrixInverse(A);
        set({ matrixStage: 'RESULT', matrixResultLabel: `${s.activeMatrix}⁻¹`, matrixResultLatex: matrixToLatex(inv, s.preferExact) });
      } else if (op === 'TRN') {
        const tr = matrixTranspose(A);
        set({ matrixStage: 'RESULT', matrixResultLabel: `Trn(${s.activeMatrix})`, matrixResultLatex: matrixToLatex(tr, s.preferExact) });
      } else if (op === 'RANK') {
        const r = matrixRank(A);
        set({
          matrixStage: 'RESULT',
          matrixResultLabel: `Rank(${s.activeMatrix})`,
          matrixResultLatex: `\\operatorname{rank}(${s.activeMatrix}) = ${r}`,
          variables: { ...s.variables, Ans: r },
        });
      } else if (op === 'MUL_AB') {
        set({ matrixStage: 'RESULT', matrixResultLabel: 'MatA × MatB', matrixResultLatex: matrixToLatex(matrixMul(s.matrices.MatA, B), s.preferExact) });
      } else if (op === 'ADD_AB') {
        set({ matrixStage: 'RESULT', matrixResultLabel: 'MatA + MatB', matrixResultLatex: matrixToLatex(matrixAdd(s.matrices.MatA, B), s.preferExact) });
      } else if (op === 'SUB_AB') {
        set({ matrixStage: 'RESULT', matrixResultLabel: 'MatA - MatB', matrixResultLatex: matrixToLatex(matrixSub(s.matrices.MatA, B), s.preferExact) });
      }
    } catch (err) {
      set({
        matrixStage: 'RESULT',
        matrixResultLabel: 'Error',
        matrixResultLatex: `\\text{${err instanceof Error ? err.message : 'Math ERROR'}}`,
      });
    }
  },

  setVectorDim: (name, dim) =>
    set((s) => ({
      activeVector: name,
      vectors: {
        ...s.vectors,
        [name]: { dim, values: Array.from({ length: dim }, (_, i) => s.vectors[name].values[i] ?? 0) },
      },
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

  runVectorOp: (op) => {
    const s = get();
    const A = s.vectors.VctA;
    const B = s.vectors.VctB;
    try {
      if (op === 'CROSS') {
        set({ vectorStage: 'RESULT', vectorResultLabel: 'VctA × VctB', vectorResultLatex: vectorToLatex(vectorCross(A, B), s.preferExact) });
      } else if (op === 'DOT') {
        const d = vectorDot(A, B);
        set({ vectorStage: 'RESULT', vectorResultLabel: 'VctA · VctB', vectorResultLatex: `${toExactLatex(d) ?? formatNumberLatex(d)}`, variables: { ...s.variables, Ans: d } });
      } else if (op === 'ANGLE') {
        const ang = vectorAngle(A, B, s.angleUnit);
        const u = s.angleUnit === 'DEG' ? '^\\circ' : s.angleUnit === 'GRAD' ? '^g' : '\\text{ rad}';
        set({ vectorStage: 'RESULT', vectorResultLabel: 'Angle(VctA, VctB)', vectorResultLatex: `${formatNumberLatex(ang, 6)}${u}`, variables: { ...s.variables, Ans: ang } });
      } else if (op === 'NORM_A') {
        const n = vectorNorm(A);
        set({ vectorStage: 'RESULT', vectorResultLabel: '|VctA|', vectorResultLatex: `${toExactLatex(n) ?? formatNumberLatex(n)} \\approx ${formatNumberLatex(n)}`, variables: { ...s.variables, Ans: n } });
      } else if (op === 'UNIT_A') {
        set({ vectorStage: 'RESULT', vectorResultLabel: 'UnitV(VctA)', vectorResultLatex: vectorToLatex(vectorUnit(A), s.preferExact) });
      } else if (op === 'ADD') {
        set({ vectorStage: 'RESULT', vectorResultLabel: 'VctA + VctB', vectorResultLatex: vectorToLatex(vectorAdd(A, B), s.preferExact) });
      } else if (op === 'SUB') {
        set({ vectorStage: 'RESULT', vectorResultLabel: 'VctA - VctB', vectorResultLatex: vectorToLatex(vectorSub(A, B), s.preferExact) });
      }
    } catch (err) {
      set({ vectorStage: 'RESULT', vectorResultLabel: 'Error', vectorResultLatex: `\\text{${err instanceof Error ? err.message : 'Math ERROR'}}` });
    }
  },

  setStatSubMode: (subMode) => set({ statSubMode: subMode, statResult: null }),
  setStatRows: (rows) => set({ statRows: rows }),
  computeStatNow: () => {
    const s = get();
    try {
      const res = computeStatistics(s.statRows, s.statSubMode);
      set({ statResult: res, statusMessage: null });
    } catch (err) {
      set({ statusMessage: err instanceof Error ? err.message : 'Data ERROR' });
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
      distError: null,
    });
  },

  setDistParam: (key, val) => set((s) => ({ distParams: { ...s.distParams, [key]: val } })),

  computeDistNow: () => {
    const s = get();
    try {
      const parsed: Record<string, number> = {};
      for (const k of s.distParamKeys) parsed[k] = parseFloat(s.distParams[k] ?? '0');
      const val = computeDistribution(s.distType, parsed);
      set({ distStage: 'RESULT', distResult: val, distError: null, variables: { ...s.variables, Ans: val } });
    } catch (err) {
      set({ distStage: 'RESULT', distResult: null, distError: err instanceof Error ? err.message : 'Math ERROR' });
    }
  },

  setBaseN: (base) => set((s) => ({ baseN: base, baseNExpr: '', baseNResult: formatBaseN(s.baseNResult.value32) })),

  setSheetCell: (ref, val) =>
    set((s) => {
      const next = { ...s.sheetCells, [ref]: val };
      return { sheetCells: next, sheetEvaluated: evaluateSpreadsheet(next) };
    }),

  fillSheetFormula: (col, startRow, endRow, formula) =>
    set((s) => {
      const next = fillFormulaDown(s.sheetCells, col, startRow, endRow, formula);
      return { sheetCells: next, sheetEvaluated: evaluateSpreadsheet(next) };
    }),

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
      const res = solveRatio(s.ratioUnknown, parseFloat(s.ratioA), parseFloat(s.ratioB), parseFloat(s.ratioCOrD));
      set({ ratioResultLatex: `X = ${res.exactLatex}`, variables: { ...s.variables, Ans: res.value } });
    } catch (err) {
      set({ ratioResultLatex: `\\text{${err instanceof Error ? err.message : 'Math ERROR'}}` });
    }
  },

  setVerifyFields: (fields) =>
    set((s) => ({
      verifyLeft: fields.left ?? s.verifyLeft,
      verifyOp: fields.op ?? s.verifyOp,
      verifyRight: fields.right ?? s.verifyRight,
    })),

  runVerifyNow: () => {
    const s = get();
    try {
      const res = evaluateVerify(s.verifyLeft, s.verifyOp, s.verifyRight, s.variables, s.angleUnit);
      set({ verifyVerdict: res.verdict, verifyDetail: `${res.leftVal} ${s.verifyOp} ${res.rightVal}` });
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
    set({ lastKeyPressed: keyId, statusMessage: null });

    // Hardware ON button: wake/clear to clean COMP screen (preserves memory registers like real hardware)
    if (keyId === 'KEY_ON') {
      set({
        mode: 'COMP',
        menuOpen: false,
        setupOpen: false,
        optnOpen: false,
        shiftActive: false,
        alphaActive: false,
        stoPending: false,
        promptMode: 'NONE',
        promptInput: '',
        expression: '',
        result: null,
        justEvaluated: false,
        dmsDisplay: false,
      });
      return;
    }

    // Global modifiers
    if (keyId === 'KEY_SHIFT') {
      set({ shiftActive: !s.shiftActive, alphaActive: false, stoPending: false });
      return;
    }
    if (keyId === 'KEY_ALPHA') {
      set({ alphaActive: !s.alphaActive, shiftActive: false, stoPending: false });
      return;
    }

    // SHIFT + MENU => SETUP screen
    if (keyId === 'KEY_MODE' && s.shiftActive) {
      set({ setupOpen: !s.setupOpen, menuOpen: false, optnOpen: false, shiftActive: false });
      return;
    }

    // SHIFT + 7 => CONST (47 Constants) | SHIFT + 8 => CONV (40 Conversions)
    if (s.shiftActive && keyId === 'KEY_7') {
      set({ optnOpen: true, optnTab: 'const', menuOpen: false, setupOpen: false, shiftActive: false });
      return;
    }
    if (s.shiftActive && keyId === 'KEY_8') {
      set({ optnOpen: true, optnTab: 'units', menuOpen: false, setupOpen: false, shiftActive: false });
      return;
    }

    // SHIFT + Abs => FACT prime factorization
    if (s.shiftActive && keyId === 'KEY_ABS') {
      s.runPrimeFactorize();
      return;
    }

    // SETUP screen shortcuts
    if (s.setupOpen) {
      if (keyId === 'KEY_1') set({ angleUnit: 'DEG', setupOpen: false });
      else if (keyId === 'KEY_2') set({ angleUnit: 'RAD', setupOpen: false });
      else if (keyId === 'KEY_3') set({ angleUnit: 'GRAD', setupOpen: false });
      else if (keyId === 'KEY_4') set({ preferExact: !s.preferExact, setupOpen: false });
      else if (keyId === 'KEY_5') set({ soundEnabled: !s.soundEnabled, setupOpen: false });
      else if (keyId === 'KEY_AC' || keyId === 'KEY_MODE') set({ setupOpen: false });
      return;
    }

    // MENU toggle
    if (keyId === 'KEY_MODE') {
      set({
        menuOpen: !s.menuOpen,
        menuCursor: Math.max(0, MENU_MODE_ORDER.indexOf(s.mode)),
        optnOpen: false,
        setupOpen: false,
        shiftActive: false,
        alphaActive: false,
      });
      return;
    }

    if (keyId === 'KEY_OPTN') {
      set({ optnOpen: !s.optnOpen, menuOpen: false, setupOpen: false, shiftActive: false });
      return;
    }

    // Icon-grid MENU navigation via keypad OR D-pad + EXE
    if (s.menuOpen) {
      if (keyId === 'KEY_RIGHT') {
        set({ menuCursor: (s.menuCursor + 1) % MENU_MODE_ORDER.length });
        return;
      }
      if (keyId === 'KEY_LEFT') {
        set({ menuCursor: (s.menuCursor - 1 + MENU_MODE_ORDER.length) % MENU_MODE_ORDER.length });
        return;
      }
      if (keyId === 'KEY_DOWN') {
        set({ menuCursor: Math.min(MENU_MODE_ORDER.length - 1, s.menuCursor + 4) });
        return;
      }
      if (keyId === 'KEY_UP') {
        set({ menuCursor: Math.max(0, s.menuCursor - 4) });
        return;
      }
      if (keyId === 'KEY_EXE') {
        s.setMode(MENU_MODE_ORDER[s.menuCursor] ?? 'COMP');
        return;
      }
      const modeMap: Partial<Record<KeyId, CalculatorMode>> = {
        KEY_1: 'COMP',
        KEY_2: 'CMPLX',
        KEY_3: 'BASE_N',
        KEY_4: 'MATRIX',
        KEY_5: 'VECTOR',
        KEY_6: 'STAT',
        KEY_7: 'DIST',
        KEY_8: 'TABLE',
        KEY_9: 'EQN',
        KEY_A: 'INEQ',
        KEY_NEG: 'INEQ', // Real 580 key labeled A
        KEY_B: 'SPREADSHEET',
        KEY_ABS: 'SPREADSHEET', // Real 580 key labeled B
        KEY_C: 'RATIO',
        KEY_LOG: 'RATIO', // Real 580 key labeled C
        KEY_D: 'VERIFY',
        KEY_SIN: 'VERIFY', // Real 580 key labeled D
      };
      const target = modeMap[keyId];
      if (target) {
        s.setMode(target);
        return;
      }
      if (keyId === 'KEY_AC') {
        set({ menuOpen: false });
        return;
      }
      return;
    }

    // S⇔D / DMS toggle (SHIFT + S⇔D toggles ° ' " DMS format; plain S⇔D toggles EXACT <-> DEC)
    if (keyId === 'KEY_SD' && !s.alphaActive) {
      if (s.shiftActive) {
        const nextDms = !s.dmsDisplay;
        if (s.result && typeof s.result.raw === 'number' && !s.result.error) {
          const displayLatex = nextDms
            ? formatDmsLatex(s.result.raw)
            : s.preferExact && s.result.exactLatex
            ? s.result.exactLatex
            : formatNumberLatex(s.result.raw);
          set({ dmsDisplay: nextDms, shiftActive: false, result: { ...s.result, displayLatex } });
        } else {
          set({ dmsDisplay: nextDms, shiftActive: false });
        }
        return;
      }
      const nextExact = !s.preferExact;
      if (s.result && !s.result.error) {
        const displayLatex = s.result.isComplex
          ? nextExact && s.result.exactLatex
            ? s.result.exactLatex
            : s.result.decimal
          : nextExact && s.result.exactLatex
          ? s.result.exactLatex
          : typeof s.result.raw === 'number'
          ? formatNumberLatex(s.result.raw)
          : s.result.decimal;
        set({ preferExact: nextExact, dmsDisplay: false, result: { ...s.result, displayLatex } });
      } else {
        set({ preferExact: nextExact, dmsDisplay: false });
      }
      return;
    }

    // M+ / M- independent memory register
    if (keyId === 'KEY_MPLUS' && !s.alphaActive && !s.stoPending) {
      let val = s.variables.Ans;
      if (s.expression.trim() && !s.justEvaluated && (s.mode === 'COMP' || s.mode === 'CMPLX')) {
        const evalRes = evaluateComp(s.expression, s.variables, s.angleUnit, s.preferExact);
        if (typeof evalRes.raw === 'number' && Number.isFinite(evalRes.raw)) {
          val = evalRes.raw;
        }
      } else if (s.result && typeof s.result.raw === 'number' && Number.isFinite(s.result.raw)) {
        val = s.result.raw;
      }
      const delta = s.shiftActive ? -val : val;
      const nextM = s.variables.M + delta;
      set({
        variables: { ...s.variables, M: nextM, Ans: val },
        shiftActive: false,
        justEvaluated: true,
        statusMessage: `${s.shiftActive ? 'M−' : 'M+'} (${formatNumber(nextM)})`,
      });
      return;
    }

    // STO pending: supports BOTH direct KEY_A..KEY_F AND authentic 580-class keys (-)/Abs/log/sin/cos/tan/)/S⇔D/M+
    if (s.stoPending) {
      const regMap: Partial<Record<KeyId, VariableName>> = {
        KEY_A: 'A',
        KEY_NEG: 'A',
        KEY_B: 'B',
        KEY_ABS: 'B',
        KEY_C: 'C',
        KEY_LOG: 'C',
        KEY_D: 'D',
        KEY_SIN: 'D',
        KEY_E: 'E',
        KEY_COS: 'E',
        KEY_F: 'F',
        KEY_TAN: 'F',
        KEY_X: 'X',
        KEY_RPAREN: 'X',
        KEY_Y: 'Y',
        KEY_SD: 'Y',
        KEY_MPLUS: 'M',
      };
      const reg = regMap[keyId];
      if (reg) {
        let valToStore = s.variables.Ans;
        if (s.result && typeof s.result.raw === 'number' && Number.isFinite(s.result.raw)) {
          valToStore = s.result.raw;
        }
        set({
          variables: { ...s.variables, [reg]: valToStore },
          stoPending: false,
          statusMessage: `Ans → ${reg} (${formatNumber(valToStore)})`,
        });
        return;
      }
      if (keyId === 'KEY_AC') {
        set({ stoPending: false });
        return;
      }
    }

    if (keyId === 'KEY_STO') {
      set({ stoPending: !s.stoPending, shiftActive: false, alphaActive: false });
      return;
    }

    // ===================== MODE-SPECIFIC KEYPAD HANDLERS =====================

    // 1. TABLE MODE
    if (s.mode === 'TABLE') {
      if (keyId === 'KEY_AC') {
        set({ tableStage: 'FX', tableFx: '', tableRows: [], statusMessage: null });
        return;
      }
      if (s.tableStage === 'VIEW') {
        if (keyId === 'KEY_DOWN') set({ tableSelectedIdx: Math.min(s.tableRows.length - 1, s.tableSelectedIdx + 1) });
        else if (keyId === 'KEY_UP') set({ tableSelectedIdx: Math.max(0, s.tableSelectedIdx - 1) });
        else if (keyId === 'KEY_EXE') set({ tableStage: 'FX' });
        return;
      }
      if (s.tableStage === 'FX') {
        if (keyId === 'KEY_EXE') {
          set({ tableStage: 'START', tableStart: '' });
          return;
        }
        if (keyId === 'KEY_DEL') {
          set({ tableFx: s.tableFx.slice(0, -1) });
          return;
        }
        if (keyId === 'KEY_RIGHT') {
          set({ tableFx: smartAdvanceExpression(s.tableFx) });
          return;
        }
        const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
        if (tok) set({ tableFx: s.tableFx + tok, shiftActive: false, alphaActive: false });
        return;
      }
      const fieldKey = s.tableStage === 'START' ? 'tableStart' : s.tableStage === 'END' ? 'tableEnd' : 'tableStep';
      const curVal = s[fieldKey];
      if (keyId === 'KEY_DEL') {
        set({ [fieldKey]: curVal.slice(0, -1) } as Partial<CalculatorState>);
        return;
      }
      if (keyId === 'KEY_EXE') {
        if (s.tableStage === 'START') set({ tableStart: curVal || '0', tableStage: 'END', tableEnd: '' });
        else if (s.tableStage === 'END') set({ tableEnd: curVal || '5', tableStage: 'STEP', tableStep: '' });
        else {
          set({ tableStep: curVal || '1' });
          get().runTableNow();
        }
        return;
      }
      const ch = keyToChar(keyId);
      if (ch) set({ [fieldKey]: curVal + ch } as Partial<CalculatorState>);
      return;
    }

    // 2. EQN MODE
    if (s.mode === 'EQN') {
      if (keyId === 'KEY_AC') {
        set({ eqnStage: 'SELECT', eqnResults: [], eqnExtrema: [] });
        return;
      }
      if (s.eqnStage === 'SELECT') {
        const map: Partial<Record<KeyId, EqnSubMode>> = {
          KEY_1: 'SIMUL_2', KEY_2: 'SIMUL_3', KEY_3: 'SIMUL_4',
          KEY_4: 'POLY_2', KEY_5: 'POLY_3', KEY_6: 'POLY_4',
        };
        if (map[keyId]) s.setEqnSubMode(map[keyId]!);
        return;
      }
      if (s.eqnStage === 'RESULT') {
        if (keyId === 'KEY_EXE') set({ eqnStage: 'INPUT', eqnActiveIdx: 0 });
        return;
      }
      const cur = s.eqnCoeffs[s.eqnActiveIdx] ?? '';
      if (keyId === 'KEY_DEL') {
        s.setEqnCoeff(s.eqnActiveIdx, cur.slice(0, -1));
        return;
      }
      if (keyId === 'KEY_EXE') {
        const nextIdx = s.eqnActiveIdx + 1;
        if (nextIdx >= s.eqnCoeffs.length) s.solveEqnNow();
        else set({ eqnActiveIdx: nextIdx });
        return;
      }
      if (keyId === 'KEY_LEFT') { set({ eqnActiveIdx: Math.max(0, s.eqnActiveIdx - 1) }); return; }
      if (keyId === 'KEY_RIGHT') { set({ eqnActiveIdx: Math.min(s.eqnCoeffs.length - 1, s.eqnActiveIdx + 1) }); return; }
      const ch = keyToChar(keyId);
      if (ch) s.setEqnCoeff(s.eqnActiveIdx, cur + ch);
      return;
    }

    // 3. INEQ MODE
    if (s.mode === 'INEQ') {
      if (keyId === 'KEY_AC') {
        set({ ineqStage: 'DEGREE', ineqResultText: '', ineqResultLatex: '' });
        return;
      }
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
      const ch = keyToChar(keyId);
      if (ch) s.setIneqCoeff(s.ineqActiveIdx, cur + ch);
      return;
    }

    // 4. MATRIX MODE
    if (s.mode === 'MATRIX') {
      if (keyId === 'KEY_AC') { set({ matrixStage: 'MENU', matrixCellBuffer: '' }); return; }
      if (s.matrixStage === 'MENU' || s.matrixStage === 'RESULT') {
        if (keyId === 'KEY_1') set({ activeMatrix: 'MatA', matrixStage: 'EDIT', matrixEditCell: { row: 0, col: 0 }, matrixCellBuffer: '' });
        else if (keyId === 'KEY_2') set({ activeMatrix: 'MatB', matrixStage: 'EDIT', matrixEditCell: { row: 0, col: 0 }, matrixCellBuffer: '' });
        else if (keyId === 'KEY_3') s.runMatrixOp('DET');
        else if (keyId === 'KEY_4') s.runMatrixOp('INV');
        else if (keyId === 'KEY_5') s.runMatrixOp('MUL_AB');
        else if (keyId === 'KEY_6') s.runMatrixOp('RANK');
        else if (keyId === 'KEY_7') s.runMatrixOp('TRN');
        return;
      }
      const mat = s.matrices[s.activeMatrix];
      const { row, col } = s.matrixEditCell;
      if (keyId === 'KEY_DEL') { set({ matrixCellBuffer: s.matrixCellBuffer.slice(0, -1) }); return; }
      if (keyId === 'KEY_EXE') {
        if (s.matrixCellBuffer.trim() !== '') {
          const val = parseFloat(s.matrixCellBuffer);
          if (!Number.isNaN(val)) s.setMatrixCell(s.activeMatrix, row, col, val);
        }
        const nextCol = (col + 1) % mat.cols;
        const nextRow = nextCol === 0 ? row + 1 : row;
        if (nextRow >= mat.rows) set({ matrixStage: 'MENU', matrixCellBuffer: '' });
        else set({ matrixEditCell: { row: nextRow, col: nextCol }, matrixCellBuffer: '' });
        return;
      }
      const ch = keyToChar(keyId);
      if (ch) set({ matrixCellBuffer: s.matrixCellBuffer + ch });
      return;
    }

    // 5. VECTOR MODE
    if (s.mode === 'VECTOR') {
      if (keyId === 'KEY_AC') { set({ vectorStage: 'MENU', vectorCellBuffer: '' }); return; }
      if (s.vectorStage === 'MENU' || s.vectorStage === 'RESULT') {
        if (keyId === 'KEY_1') set({ activeVector: 'VctA', vectorStage: 'EDIT', vectorEditIdx: 0, vectorCellBuffer: '' });
        else if (keyId === 'KEY_2') set({ activeVector: 'VctB', vectorStage: 'EDIT', vectorEditIdx: 0, vectorCellBuffer: '' });
        else if (keyId === 'KEY_3') s.runVectorOp('CROSS');
        else if (keyId === 'KEY_4') s.runVectorOp('DOT');
        else if (keyId === 'KEY_5') s.runVectorOp('ANGLE');
        else if (keyId === 'KEY_6') s.runVectorOp('NORM_A');
        return;
      }
      const v = s.vectors[s.activeVector];
      if (keyId === 'KEY_DEL') { set({ vectorCellBuffer: s.vectorCellBuffer.slice(0, -1) }); return; }
      if (keyId === 'KEY_EXE') {
        if (s.vectorCellBuffer.trim() !== '') {
          const val = parseFloat(s.vectorCellBuffer);
          if (!Number.isNaN(val)) s.setVectorCell(s.activeVector, s.vectorEditIdx, val);
        }
        const nextIdx = s.vectorEditIdx + 1;
        if (nextIdx >= v.dim) set({ vectorStage: 'MENU', vectorCellBuffer: '' });
        else set({ vectorEditIdx: nextIdx, vectorCellBuffer: '' });
        return;
      }
      const ch = keyToChar(keyId);
      if (ch) set({ vectorCellBuffer: s.vectorCellBuffer + ch });
      return;
    }

    // 6. DIST MODE
    if (s.mode === 'DIST') {
      if (keyId === 'KEY_AC') { set({ distStage: 'SELECT', distResult: null, distError: null }); return; }
      if (s.distStage === 'SELECT') {
        const dMap: Partial<Record<KeyId, DistType>> = {
          KEY_1: 'NORMAL_PD', KEY_2: 'NORMAL_CD', KEY_3: 'INV_NORMAL',
          KEY_4: 'BINOMIAL_PD', KEY_5: 'BINOMIAL_CD', KEY_6: 'POISSON_PD', KEY_7: 'POISSON_CD',
        };
        if (dMap[keyId]) s.selectDistType(dMap[keyId]!);
        return;
      }
      if (s.distStage === 'RESULT') {
        if (keyId === 'KEY_EXE') set({ distStage: 'INPUT', distActiveIdx: 0 });
        return;
      }
      const paramKey = s.distParamKeys[s.distActiveIdx];
      const cur = s.distParams[paramKey] ?? '';
      if (keyId === 'KEY_DEL') { s.setDistParam(paramKey, cur.slice(0, -1)); return; }
      if (keyId === 'KEY_EXE') {
        const nextIdx = s.distActiveIdx + 1;
        if (nextIdx >= s.distParamKeys.length) s.computeDistNow();
        else set({ distActiveIdx: nextIdx });
        return;
      }
      const ch = keyToChar(keyId);
      if (ch) s.setDistParam(paramKey, cur + ch);
      return;
    }

    // 7. BASE-N MODE (supports A-F both directly and via 580-class keys (-)/Abs/log/sin/cos/tan)
    if (s.mode === 'BASE_N') {
      if (keyId === 'KEY_AC') { set({ baseNExpr: '', baseNResult: formatBaseN(0) }); return; }
      if (keyId === 'KEY_DEL') { set({ baseNExpr: s.baseNExpr.slice(0, -1) }); return; }
      if (keyId === 'KEY_EXE') { set({ baseNResult: evaluateBaseN(s.baseNExpr, s.baseN) }); return; }
      const bMap: Partial<Record<KeyId, string>> = {
        KEY_0: '0', KEY_1: '1', KEY_2: '2', KEY_3: '3', KEY_4: '4',
        KEY_5: '5', KEY_6: '6', KEY_7: '7', KEY_8: '8', KEY_9: '9',
        KEY_A: 'A', KEY_NEG: 'A', KEY_B: 'B', KEY_ABS: 'B', KEY_C: 'C', KEY_LOG: 'C',
        KEY_D: 'D', KEY_SIN: 'D', KEY_E: 'E', KEY_COS: 'E', KEY_F: 'F', KEY_TAN: 'F',
        KEY_ADD: '+', KEY_SUB: '-', KEY_MUL: '*', KEY_DIV: '/', KEY_LPAREN: '(', KEY_RPAREN: ')',
      };
      if (bMap[keyId]) set({ baseNExpr: s.baseNExpr + bMap[keyId] });
      return;
    }

    if (s.mode === 'STAT' && keyId === 'KEY_EXE') { s.computeStatNow(); return; }
    if (s.mode === 'RATIO' && keyId === 'KEY_EXE') { s.solveRatioNow(); return; }
    if (s.mode === 'VERIFY' && keyId === 'KEY_EXE') { s.runVerifyNow(); return; }

    // ===================== COMP & CMPLX MODES =====================

    // Active CALC / SOLVE prompt
    if (s.promptMode !== 'NONE') {
      if (keyId === 'KEY_AC') { set({ promptMode: 'NONE', promptInput: '' }); return; }
      if (keyId === 'KEY_DEL') { set({ promptInput: s.promptInput.slice(0, -1) }); return; }
      if (keyId === 'KEY_EXE') {
        const val = s.promptInput.trim() === '' ? 0 : parseFloat(s.promptInput);
        if (Number.isNaN(val)) {
          set({ statusMessage: 'Syntax ERROR', promptMode: 'NONE', promptInput: '' });
          return;
        }
        if (s.promptMode === 'CALC_X') {
          const nextVars = { ...s.variables, X: val };
          if (/\bY\b/.test(s.expression)) {
            set({ variables: nextVars, promptMode: 'CALC_Y', promptInput: '' });
            return;
          }
          const evalRes =
            s.mode === 'CMPLX'
              ? evaluateComplex(s.expression, nextVars, s.angleUnit, s.preferExact)
              : evaluateComp(s.expression, nextVars, s.angleUnit, s.preferExact);
          const ansVal = typeof evalRes.raw === 'number' && Number.isFinite(evalRes.raw) ? evalRes.raw : nextVars.Ans;
          const calcEntry: HistoryEntry = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            mode: s.mode,
            input: `${s.expression} [X=${formatNumber(val)}]`,
            inputLatex: exprToLatex(s.expression),
            outputLatex: evalRes.displayLatex,
            decimal: evalRes.decimal,
            timestamp: Date.now(),
          };
          set({
            variables: { ...nextVars, Ans: ansVal },
            result: evalRes,
            history: [calcEntry, ...s.history].slice(0, 30),
            promptMode: 'NONE',
            promptInput: '',
            justEvaluated: true,
            statusMessage: `CALC (X = ${formatNumber(val)})`,
          });
          return;
        }
        if (s.promptMode === 'CALC_Y') {
          const nextVars = { ...s.variables, Y: val };
          const evalRes = evaluateComp(s.expression, nextVars, s.angleUnit, s.preferExact);
          const ansVal = typeof evalRes.raw === 'number' && Number.isFinite(evalRes.raw) ? evalRes.raw : nextVars.Ans;
          const calcYEntry: HistoryEntry = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            mode: s.mode,
            input: `${s.expression} [X=${formatNumber(nextVars.X)}, Y=${formatNumber(val)}]`,
            inputLatex: exprToLatex(s.expression),
            outputLatex: evalRes.displayLatex,
            decimal: evalRes.decimal,
            timestamp: Date.now(),
          };
          set({
            variables: { ...nextVars, Ans: ansVal },
            result: evalRes,
            history: [calcYEntry, ...s.history].slice(0, 30),
            promptMode: 'NONE',
            promptInput: '',
            justEvaluated: true,
            statusMessage: `CALC (X=${formatNumber(nextVars.X)}, Y=${formatNumber(val)})`,
          });
          return;
        }
        if (s.promptMode === 'SOLVE_X0') {
          const sol = solveExpressionForX(s.expression, val, s.variables, s.angleUnit);
          const rootVal = typeof sol.raw === 'number' && Number.isFinite(sol.raw) ? sol.raw : s.variables.X;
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
            variables: { ...s.variables, X: rootVal, Ans: rootVal },
            result: sol,
            history: [solveEntry, ...s.history].slice(0, 30),
            promptMode: 'NONE',
            promptInput: '',
            justEvaluated: true,
            statusMessage: sol.error ? sol.error : `SOLVE (X₀ = ${formatNumber(val)})`,
          });
          return;
        }
      }
      if (keyId === 'KEY_EXP') { set({ promptInput: s.promptInput + 'e' }); return; }
      const ch = keyToChar(keyId);
      if (ch) set({ promptInput: s.promptInput + ch });
      return;
    }

    // D-Pad UP / DOWN: Authentic Replay History in COMP / CMPLX
    if (keyId === 'KEY_UP' && s.history.length > 0) {
      const nextIdx = Math.min(s.history.length - 1, s.historyCursor + 1);
      const entry = s.history[nextIdx];
      if (entry) {
        const cleanExpr = entry.input.split(' [')[0].replace(/^SOLVE\((.*)\)$/, '$1');
        set({
          expression: cleanExpr,
          historyCursor: nextIdx,
          justEvaluated: false,
          statusMessage: `REPLAY (${nextIdx + 1}/${s.history.length})`,
        });
      }
      return;
    }
    if (keyId === 'KEY_DOWN' && s.historyCursor > 0) {
      const nextIdx = s.historyCursor - 1;
      const entry = s.history[nextIdx];
      if (entry) {
        const cleanExpr = entry.input.split(' [')[0].replace(/^SOLVE\((.*)\)$/, '$1');
        set({
          expression: cleanExpr,
          historyCursor: nextIdx,
          justEvaluated: false,
          statusMessage: `REPLAY (${nextIdx + 1}/${s.history.length})`,
        });
      }
      return;
    }

    // CALC / SOLVE / ALPHA+CALC (=)
    if (keyId === 'KEY_CALC') {
      if (s.alphaActive) {
        set({ expression: (s.justEvaluated ? '' : s.expression) + '=', alphaActive: false, justEvaluated: false });
      } else if (s.shiftActive) {
        set({ promptMode: 'SOLVE_X0', promptInput: '', shiftActive: false });
      } else {
        set({ promptMode: 'CALC_X', promptInput: '' });
      }
      return;
    }

    if (keyId === 'KEY_SOLVE') {
      set({ promptMode: 'SOLVE_X0', promptInput: '', shiftActive: false });
      return;
    }

    if (keyId === 'KEY_AC') {
      set({ expression: '', result: null, shiftActive: false, alphaActive: false, stoPending: false, justEvaluated: false, historyCursor: -1, dmsDisplay: false });
      return;
    }

    if (keyId === 'KEY_DEL') {
      const multiTokens = ['logBase(', 'sqrt(', 'cbrt(', 'asin(', 'acos(', 'atan(', 'conj(', 'frac(', 'diff(', 'prod(', 'int(', 'sum(', 'abs(', 'sin(', 'cos(', 'tan(', 'log(', 'ln(', 'fact(', 'nCr(', 'nPr(', 'Ans', '*10^'];
      let next = s.expression;
      const found = multiTokens.find((t) => next.endsWith(t));
      next = found ? next.slice(0, -found.length) : next.slice(0, -1);
      set({ expression: next, justEvaluated: false });
      return;
    }

    if (keyId === 'KEY_RIGHT') {
      set({ expression: smartAdvanceExpression(s.expression), justEvaluated: false });
      return;
    }

    if (keyId === 'KEY_EXE') {
      if (!s.expression.trim()) return;
      const evalRes =
        s.mode === 'CMPLX'
          ? evaluateComplex(s.expression, s.variables, s.angleUnit, s.preferExact)
          : evaluateComp(s.expression, s.variables, s.angleUnit, s.preferExact);

      const nextAns =
        typeof evalRes.raw === 'number' && Number.isFinite(evalRes.raw)
          ? evalRes.raw
          : s.variables.Ans;

      const entry: HistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        mode: s.mode,
        input: s.expression,
        inputLatex: exprToLatex(s.expression),
        outputLatex: evalRes.displayLatex,
        decimal: evalRes.decimal,
        timestamp: Date.now(),
      };

      set({
        result: evalRes,
        variables: { ...s.variables, Ans: nextAns },
        history: [entry, ...s.history].slice(0, 30),
        shiftActive: false,
        alphaActive: false,
        justEvaluated: true,
        historyCursor: -1,
        dmsDisplay: false,
      });
      return;
    }

    // Standard token insertion with real-calculator Ans chaining & auto-fresh entry
    const token = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, s.mode);
    if (token !== null) {
      let baseExpr = s.expression;
      if (s.justEvaluated) {
        if (CHAIN_OPERATORS.has(keyId) && !s.shiftActive && !s.alphaActive) {
          baseExpr = 'Ans';
        } else {
          baseExpr = '';
        }
      }
      set({
        expression: baseExpr + token,
        shiftActive: false,
        alphaActive: false,
        justEvaluated: false,
      });
    }
  },
}));
