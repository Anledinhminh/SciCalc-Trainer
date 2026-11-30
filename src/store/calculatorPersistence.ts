import type {
  AngleUnit,
  FractionDisplayMode,
  HistoryEntry,
  InputOutputMode,
  MatrixData,
  MatrixName,
  NumberFormatConfig,
  StatRow,
  StatSubMode,
  VectorData,
  VectorName,
} from '../types/calculator';
import {
  DEFAULT_NUMBER_FORMAT,
  DEFAULT_VARIABLES,
  evaluateSpreadsheet,
  type CellMap,
  type ComplexVariableScope,
  type VariableScope,
} from '../engine';
import type { CalculatorState } from './handlers/types';

export const CALC_STORAGE_KEY = 'scicalc-trainer:calc:v1';

const VALID_ANGLES = new Set<AngleUnit>(['DEG', 'RAD', 'GRAD']);
const VALID_IO = new Set<InputOutputMode>(['MATH_MATH', 'MATH_DEC', 'LINE_LINE', 'LINE_DEC']);
const VALID_FRAC = new Set<FractionDisplayMode>(['d/c', 'ab/c']);
const VALID_NUM_MODES = new Set(['NORM_1', 'NORM_2', 'FIX', 'SCI']);
const VALID_STAT_MODES = new Set<StatSubMode>([
  '1_VAR',
  '1_VAR_GROUPED',
  '2_VAR_LIN',
  '2_VAR_QUAD',
  '2_VAR_EXP',
  '2_VAR_LOG',
  '2_VAR_ABEXP',
  '2_VAR_PWR',
  '2_VAR_INV',
]);

export interface PersistedCalcSlice {
  angleUnit: AngleUnit;
  ioMode: InputOutputMode;
  preferExact: boolean;
  numberFormat: NumberFormatConfig;
  fractionMode: FractionDisplayMode;
  complexPolarDisplay: boolean;
  statFreqEnabled: boolean;
  tableDualMode: boolean;
  sheetAutoCalc: boolean;
  sheetShowFormula: boolean;
  soundEnabled: boolean;
  variables: VariableScope;
  complexVariables: ComplexVariableScope;
  history: HistoryEntry[];
  matrices: Record<MatrixName, MatrixData>;
  matAns: MatrixData;
  vectors: Record<VectorName, VectorData>;
  vctAns: VectorData;
  statSubMode: StatSubMode;
  statRows: StatRow[];
  sheetCells: CellMap;
}

function isValidMatrix(m: unknown): m is MatrixData {
  if (!m || typeof m !== 'object') return false;
  const obj = m as Record<string, unknown>;
  if (typeof obj.rows !== 'number' || typeof obj.cols !== 'number') return false;
  if (obj.rows < 1 || obj.rows > 4 || obj.cols < 1 || obj.cols > 4) return false;
  if (!Array.isArray(obj.values) || obj.values.length !== obj.rows) return false;
  return obj.values.every(
    (row) =>
      Array.isArray(row) &&
      row.length === obj.cols &&
      row.every((v) => typeof v === 'number' && Number.isFinite(v))
  );
}

function isValidVector(v: unknown): v is VectorData {
  if (!v || typeof v !== 'object') return false;
  const obj = v as Record<string, unknown>;
  if (obj.dim !== 2 && obj.dim !== 3) return false;
  if (!Array.isArray(obj.values) || obj.values.length !== obj.dim) return false;
  return obj.values.every((n) => typeof n === 'number' && Number.isFinite(n));
}

function sanitizeVariables(raw: unknown): VariableScope | null {
  if (!raw || typeof raw !== 'object') return null;
  const src = raw as Record<string, unknown>;
  const next: VariableScope = { ...DEFAULT_VARIABLES };
  for (const k of Object.keys(DEFAULT_VARIABLES) as Array<keyof VariableScope>) {
    const v = src[k];
    if (typeof v === 'number' && Number.isFinite(v)) {
      next[k] = v;
    }
  }
  return next;
}

function sanitizeComplexVars(raw: unknown): ComplexVariableScope | null {
  if (!raw || typeof raw !== 'object') return null;
  const src = raw as Record<string, unknown>;
  const out: ComplexVariableScope = {};
  for (const k of Object.keys(DEFAULT_VARIABLES) as Array<keyof VariableScope>) {
    const v = src[k];
    if (v && typeof v === 'object') {
      const cv = v as Record<string, unknown>;
      if (typeof cv.re === 'number' && Number.isFinite(cv.re) && typeof cv.im === 'number' && Number.isFinite(cv.im)) {
        out[k] = { re: cv.re, im: cv.im };
      }
    }
  }
  return out;
}

export function extractPersistedSlice(s: CalculatorState): PersistedCalcSlice {
  return {
    angleUnit: s.angleUnit,
    ioMode: s.ioMode,
    preferExact: s.preferExact,
    numberFormat: s.numberFormat,
    fractionMode: s.fractionMode,
    complexPolarDisplay: s.complexPolarDisplay,
    statFreqEnabled: s.statFreqEnabled,
    tableDualMode: s.tableDualMode,
    sheetAutoCalc: s.sheetAutoCalc,
    sheetShowFormula: s.sheetShowFormula,
    soundEnabled: s.soundEnabled,
    variables: s.variables,
    complexVariables: s.complexVariables,
    history: s.history,
    matrices: s.matrices,
    matAns: s.matAns,
    vectors: s.vectors,
    vctAns: s.vctAns,
    statSubMode: s.statSubMode,
    statRows: s.statRows,
    sheetCells: s.sheetCells,
  };
}

export function loadPersistedCalculatorState(): Partial<CalculatorState> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CALC_STORAGE_KEY);
    if (!raw) return {};
    const p = JSON.parse(raw) as Partial<PersistedCalcSlice>;
    if (!p || typeof p !== 'object') return {};

    const patch: Partial<CalculatorState> = {};

    if (p.angleUnit && VALID_ANGLES.has(p.angleUnit)) patch.angleUnit = p.angleUnit;
    if (p.ioMode && VALID_IO.has(p.ioMode)) patch.ioMode = p.ioMode;
    if (typeof p.preferExact === 'boolean') patch.preferExact = p.preferExact;
    if (p.numberFormat && typeof p.numberFormat === 'object' && VALID_NUM_MODES.has(p.numberFormat.mode)) {
      const digits = Number.isInteger(p.numberFormat.digits)
        ? Math.max(0, Math.min(9, p.numberFormat.digits))
        : DEFAULT_NUMBER_FORMAT.digits;
      patch.numberFormat = {
        mode: p.numberFormat.mode,
        digits,
        ...(p.numberFormat.decimalMark === 'COMMA' ? { decimalMark: 'COMMA' } : {}),
        ...(typeof p.numberFormat.digitSeparator === 'boolean' ? { digitSeparator: p.numberFormat.digitSeparator } : {}),
      };
    }
    if (p.fractionMode && VALID_FRAC.has(p.fractionMode)) patch.fractionMode = p.fractionMode;
    if (typeof p.complexPolarDisplay === 'boolean') patch.complexPolarDisplay = p.complexPolarDisplay;
    if (typeof p.statFreqEnabled === 'boolean') patch.statFreqEnabled = p.statFreqEnabled;
    if (typeof p.tableDualMode === 'boolean') patch.tableDualMode = p.tableDualMode;
    if (typeof p.sheetAutoCalc === 'boolean') patch.sheetAutoCalc = p.sheetAutoCalc;
    if (typeof p.sheetShowFormula === 'boolean') patch.sheetShowFormula = p.sheetShowFormula;
    if (typeof p.soundEnabled === 'boolean') patch.soundEnabled = p.soundEnabled;

    const vars = sanitizeVariables(p.variables);
    if (vars) patch.variables = vars;
    const cvars = sanitizeComplexVars(p.complexVariables);
    if (cvars) patch.complexVariables = cvars;

    if (Array.isArray(p.history)) {
      patch.history = p.history
        .filter(
          (h): h is HistoryEntry =>
            !!h &&
            typeof h === 'object' &&
            typeof h.id === 'string' &&
            typeof h.input === 'string' &&
            typeof h.outputLatex === 'string'
        )
        .slice(0, 25);
    }

    if (p.matrices && typeof p.matrices === 'object') {
      const m = p.matrices as Record<string, unknown>;
      if (isValidMatrix(m.MatA) && isValidMatrix(m.MatB) && isValidMatrix(m.MatC) && isValidMatrix(m.MatD)) {
        patch.matrices = { MatA: m.MatA, MatB: m.MatB, MatC: m.MatC, MatD: m.MatD };
      }
    }
    if (isValidMatrix(p.matAns)) patch.matAns = p.matAns;

    if (p.vectors && typeof p.vectors === 'object') {
      const v = p.vectors as Record<string, unknown>;
      if (isValidVector(v.VctA) && isValidVector(v.VctB) && isValidVector(v.VctC) && isValidVector(v.VctD)) {
        patch.vectors = { VctA: v.VctA, VctB: v.VctB, VctC: v.VctC, VctD: v.VctD };
      }
    }
    if (isValidVector(p.vctAns)) patch.vctAns = p.vctAns;

    if (p.statSubMode && VALID_STAT_MODES.has(p.statSubMode)) patch.statSubMode = p.statSubMode;
    if (Array.isArray(p.statRows) && p.statRows.length > 0 && p.statRows.length <= 200) {
      const cleanRows = p.statRows.filter(
        (r): r is StatRow => !!r && typeof r === 'object' && typeof r.x === 'number' && Number.isFinite(r.x)
      );
      if (cleanRows.length > 0) patch.statRows = cleanRows;
    }

    if (p.sheetCells && typeof p.sheetCells === 'object') {
      const cleanCells: CellMap = {};
      for (const [k, val] of Object.entries(p.sheetCells)) {
        if (/^[A-E](?:[1-9]|[1-3]\d|4[0-5])$/.test(k) && typeof val === 'string' && val.length <= 120) {
          cleanCells[k] = val;
        }
      }
      if (Object.keys(cleanCells).length > 0) {
        patch.sheetCells = cleanCells;
        patch.sheetEvaluated = evaluateSpreadsheet(cleanCells);
      }
    }

    return patch;
  } catch {
    return {};
  }
}

export function savePersistedCalculatorState(s: CalculatorState): void {
  if (typeof window === 'undefined') return;
  try {
    const slice = extractPersistedSlice(s);
    const payload: PersistedCalcSlice = { ...slice, history: slice.history.slice(0, 25) };
    window.localStorage.setItem(CALC_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota or private browsing errors
  }
}

export function clearPersistedCalculatorState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(CALC_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
