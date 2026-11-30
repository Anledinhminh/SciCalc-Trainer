import type { StoreApi } from 'zustand';
import type { KeyId } from '../../types/keyIds';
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
  InputOutputMode,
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
} from '../../types/calculator';
import type {
  BaseNResult,
  CellMap,
  ComplexVariableScope,
  EvaluatedCellMap,
  VariableScope,
} from '../../engine';

export type PromptMode = 'NONE' | 'CALC_X' | 'CALC_Y' | 'SOLVE_X0' | 'CALC_VAR' | 'SOLVE_PARAM';
export type TableStage = 'FX' | 'GX' | 'START' | 'END' | 'STEP' | 'VIEW';
export type EqnStage = 'TYPE' | 'SIZE' | 'INPUT' | 'RESULT';
export type EqnKind = 'SIMUL' | 'POLY';
export type IneqStage = 'DEGREE' | 'OP' | 'INPUT' | 'RESULT';
export type MatrixStage = 'DEFINE' | 'ROWS' | 'COLS' | 'EDIT' | 'CALC';
export type VectorStage = 'DEFINE' | 'DIM' | 'EDIT' | 'CALC';
export type StatStage = 'SELECT' | 'DATA' | 'CALC' | 'RESULT';
export type DistStage = 'SELECT' | 'INPUT' | 'RESULT';
export type RatioStage = 'SELECT' | 'INPUT' | 'RESULT';
export type OptnTab = 'mode' | 'const' | 'units' | 'func' | 'hist';
export type ResultDisplayMode = 'EXACT' | 'DECIMAL' | 'MIXED' | 'REPEATING' | 'DMS' | 'ENG' | 'POLAR' | 'FACT';
export type SheetFillModal = 'NONE' | 'FORMULA' | 'VALUE';
export type StatColKey = 'x' | 'upperBound' | 'y' | 'freq';
export type VerifyField = 'LEFT' | 'OP' | 'RIGHT' | 'OP2' | 'THIRD';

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

export interface CalculatorState {
  mode: CalculatorMode;
  isPoweredOff: boolean;
  menuOpen: boolean;
  menuCursor: number;
  setupOpen: boolean;
  setupPage: 0 | 1 | 2;
  setupSub: 'NONE' | 'FIX_DIGITS' | 'SCI_DIGITS' | 'IO_MODE';
  clrOpen: boolean;
  clrPendingChoice: 0 | 1 | 2 | 3;
  rclOpen: boolean;
  optnOpen: boolean;
  optnTab: OptnTab;
  optnPage: 0 | 1;
  optnSub: 'NONE' | 'HYP' | 'ANGLE' | 'FUNC';
  shiftActive: boolean;
  alphaActive: boolean;
  stoPending: boolean;
  angleUnit: AngleUnit;
  ioMode: InputOutputMode;
  preferExact: boolean;
  tableDualMode: boolean;
  sheetAutoCalc: boolean;
  sheetShowFormula: boolean;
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

  // COMP / CMPLX + 2D Cursor + Error Goto + Multi-statement (:)
  expression: string;
  cursorPos: number;
  result: CalcResult | null;
  errorScreen: { message: string; gotoPos?: number } | null;
  multiStmtQueue: string[];
  multiStmtIdx: number;
  multiStmtDisp: boolean;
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
  baseNJustEvaluated: boolean;

  // TABLE (authentic f(x) -> g(x) -> Start -> End -> Step -> View + live editable x)
  tableStage: TableStage;
  tableFx: string;
  tableGx: string;
  tableCursorPos: number;
  tableStart: string;
  tableEnd: string;
  tableStep: string;
  tableRangeFresh: boolean;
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
  eqnDecimalResults: string[];
  eqnExtrema: string[];
  eqnExtremaDecimal: string[];
  eqnDecimalMode: boolean;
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
  matrixCursorPos: number;
  matrixJustEvaluated: boolean;
  matrixDecimalMode: boolean;
  matrixResultLatex: string;
  matrixResultDecimalLatex: string;
  matrixResultLabel: string;

  // VECTOR
  vectorStage: VectorStage;
  activeVector: VectorName;
  vectors: Record<VectorName, VectorData>;
  vctAns: VectorData;
  vectorEditIdx: number;
  vectorCellBuffer: string;
  vectorExpr: string;
  vectorCursorPos: number;
  vectorJustEvaluated: boolean;
  vectorDecimalMode: boolean;
  vectorResultLatex: string;
  vectorResultDecimalLatex: string;
  vectorResultLabel: string;

  // STAT
  statStage: StatStage;
  statSubMode: StatSubMode;
  statRows: StatRow[];
  statEditCell: { row: number; col: StatColKey };
  statCellBuffer: string;
  statResult: StatResult | null;
  statPredictResult: string | null;
  statCalcExpr: string;
  statCalcResult: CalcResult | null;
  statCalcJustEvaluated: boolean;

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
  sheetEditBuffer: string;
  sheetIsEditing: boolean;
  sheetFillModal: SheetFillModal;
  sheetFillExpr: string;
  sheetFillRange: string;
  sheetFillActiveField: 'EXPR' | 'RANGE';

  // RATIO
  ratioStage: RatioStage;
  ratioActiveIdx: number;
  ratioUnknown: 'C' | 'X';
  ratioA: string;
  ratioB: string;
  ratioCOrD: string;
  ratioResultLatex: string;
  ratioResultDecimalLatex: string;
  ratioDecimalMode: boolean;

  // VERIFY
  verifyLeft: string;
  verifyOp: '=' | '!=' | '>' | '<' | '>=' | '<=';
  verifyRight: string;
  verifyOp2: '' | '=' | '!=' | '>' | '<' | '>=' | '<=';
  verifyThird: string;
  verifyActiveField: VerifyField;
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
  recalculateSheetNow: () => void;
  fillSheetFormula: (col: 'A' | 'B' | 'C' | 'D' | 'E', startRow: number, endRow: number, formula: string) => void;
  fillSheetFormulaRangeNow: (rangeStr: string, formula: string) => void;
  fillSheetValueRangeNow: (rangeStr: string, valExpr: string) => void;
  setSheetFillModal: (modal: SheetFillModal) => void;
  setSheetSelectedCell: (ref: string) => void;
  insertSheetToken: (token: string) => void;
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

export type CalculatorSet = StoreApi<CalculatorState>['setState'];
export type CalculatorGet = StoreApi<CalculatorState>['getState'];
export type KeyHandler = (
  keyId: KeyId,
  s: CalculatorState,
  set: CalculatorSet,
  get: CalculatorGet
) => boolean;
