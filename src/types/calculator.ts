export type CalculatorMode =
  | 'COMP'
  | 'CMPLX'
  | 'BASE_N'
  | 'MATRIX'
  | 'VECTOR'
  | 'STAT'
  | 'DIST'
  | 'SPREADSHEET'
  | 'TABLE'
  | 'EQN'
  | 'INEQ'
  | 'RATIO'
  | 'VERIFY';

export type AngleUnit = 'DEG' | 'RAD' | 'GRAD';

export type NumberBase = 'DEC' | 'HEX' | 'BIN' | 'OCT';

export type NumberFormatMode = 'NORM_1' | 'NORM_2' | 'FIX' | 'SCI';

export interface NumberFormatConfig {
  mode: NumberFormatMode;
  digits: number; // 0..9 for FIX and SCI
  decimalMark?: 'DOT' | 'COMMA';
  digitSeparator?: boolean;
}

export type FractionDisplayMode = 'd/c' | 'ab/c';

export type DistTail = 'LEFT' | 'CENTER' | 'RIGHT';

export interface ComplexValue {
  re: number;
  im: number;
}

export type VariableName = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'M' | 'X' | 'Y' | 'Ans';

export type MatrixName = 'MatA' | 'MatB' | 'MatC' | 'MatD';
export type VectorName = 'VctA' | 'VctB' | 'VctC' | 'VctD';

export interface CalcResult {
  raw: number | string;
  decimal: string;
  exactLatex?: string;
  displayLatex: string;
  isComplex?: boolean;
  complexValue?: ComplexValue;
  complexPolar?: string;
  extraVars?: Partial<Record<VariableName, number>>;
  error?: string;
  errorPos?: number;
}

export interface TableRow {
  x: number;
  fx: number | null;
  gx?: number | null;
}

export interface TableConfig {
  fxExpr: string;
  gxExpr: string;
  start: number;
  end: number;
  step: number;
  rows: TableRow[];
}

export type EqnSubMode =
  | 'SIMUL_2'
  | 'SIMUL_3'
  | 'SIMUL_4'
  | 'POLY_2'
  | 'POLY_3'
  | 'POLY_4';

export interface EqnState {
  subMode: EqnSubMode;
  coefficients: number[];
  results: string[];
  extrema?: string[];
  error?: string;
}

export type IneqOperator = '>' | '<' | '>=' | '<=';

export interface IneqState {
  degree: 2 | 3 | 4;
  operator: IneqOperator;
  coefficients: number[];
  solutionText: string;
  solutionLatex: string;
}

export interface MatrixData {
  rows: number;
  cols: number;
  values: number[][];
}

export interface VectorData {
  dim: 2 | 3;
  values: number[];
}

export type StatSubMode =
  | '1_VAR'
  | '1_VAR_GROUPED'
  | '2_VAR_LIN'
  | '2_VAR_QUAD'
  | '2_VAR_EXP'
  | '2_VAR_LOG'
  | '2_VAR_ABEXP'
  | '2_VAR_PWR'
  | '2_VAR_INV';

export interface StatRow {
  x: number;
  y?: number;
  freq?: number;
  upperBound?: number; // for grouped intervals [x, upperBound)
}

export interface StatResult {
  n: number;
  meanX: number;
  sumX: number;
  sumX2: number;
  popVarX: number;
  popStdX: number;
  sampleVarX: number;
  sampleStdX: number;
  minX: number;
  q1: number;
  median: number;
  q3: number;
  maxX: number;
  // 2-variable summary stats
  meanY?: number;
  sumY?: number;
  sumY2?: number;
  sumXY?: number;
  popStdY?: number;
  sampleStdY?: number;
  regression?: {
    subMode: StatSubMode;
    formula: string;
    a: number;
    b: number;
    c?: number;
    r?: number;
    r2?: number;
  };
}

export type DistType =
  | 'NORMAL_PD'
  | 'NORMAL_CD'
  | 'INV_NORMAL'
  | 'BINOMIAL_PD'
  | 'BINOMIAL_CD'
  | 'POISSON_PD'
  | 'POISSON_CD'
  | 'STUDENT_T_CD'
  | 'STUDENT_T_INV';

export interface DistState {
  distType: DistType;
  params: Record<string, number>;
  result: number | null;
  error?: string;
}

export interface RatioState {
  unknownPosition: 'C' | 'X'; // A:B = X:D  or  A:B = C:X
  a: number;
  b: number;
  cOrD: number;
  result: string | null;
}

export interface VerifyState {
  leftExpr: string;
  operator: '=' | '!=' | '>' | '<' | '>=' | '<=';
  rightExpr: string;
  verdict: boolean | null;
  leftVal?: string;
  rightVal?: string;
  error?: string;
}

export interface HistoryEntry {
  id: string;
  mode: CalculatorMode;
  input: string;
  inputLatex: string;
  outputLatex: string;
  decimal: string;
  timestamp: number;
}
