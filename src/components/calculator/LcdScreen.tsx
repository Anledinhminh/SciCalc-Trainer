import React, { useState } from 'react';
import { useCalculatorStore, MENU_MODE_ORDER } from '../../store/calculatorStore';
import { useTrainerStore } from '../../store/trainerStore';
import { vi } from '../../i18n/vi';
import { en } from '../../i18n/en';
import type {
  CalculatorMode,
  DistType,
  IneqOperator,
  MatrixName,
  NumberBase,
  StatSubMode,
  VectorName,
} from '../../types/calculator';
import {
  exprToLatex,
  formatNumber,
  SCIENTIFIC_CONSTANTS,
  UNIT_CONVERSIONS,
} from '../../engine';
import { KatexMath } from '../common/KatexMath';
import { LcdModeIcon } from './LcdIcons';

interface ModeTile {
  key: string;
  mode: CalculatorMode;
  labelVi: string;
  labelEn: string;
}

const MODE_TILES: ModeTile[] = [
  { key: '1', mode: 'COMP', labelVi: 'Tính toán', labelEn: 'Calculate' },
  { key: '2', mode: 'CMPLX', labelVi: 'Số phức', labelEn: 'Complex' },
  { key: '3', mode: 'BASE_N', labelVi: 'Hệ cơ số', labelEn: 'Base-N' },
  { key: '4', mode: 'MATRIX', labelVi: 'Ma trận', labelEn: 'Matrix' },
  { key: '5', mode: 'VECTOR', labelVi: 'Véc-tơ', labelEn: 'Vector' },
  { key: '6', mode: 'STAT', labelVi: 'Thống kê', labelEn: 'Statistics' },
  { key: '7', mode: 'DIST', labelVi: 'Phân phối', labelEn: 'Distribution' },
  { key: '8', mode: 'TABLE', labelVi: 'Bảng giá trị', labelEn: 'Table' },
  { key: '9', mode: 'EQN', labelVi: 'Phương trình', labelEn: 'Equation/Func' },
  { key: 'A', mode: 'INEQ', labelVi: 'Bất PT', labelEn: 'Inequality' },
  { key: 'B', mode: 'SPREADSHEET', labelVi: 'Bảng tính', labelEn: 'Spreadsheet' },
  { key: 'C', mode: 'RATIO', labelVi: 'Tỉ lệ thức', labelEn: 'Ratio' },
  { key: 'D', mode: 'VERIFY', labelVi: 'Kiểm chứng', labelEn: 'Verify' },
];

const SIMUL_VARS = ['x', 'y', 'z', 't'];
const POLY_TERMS: Record<number, string[]> = {
  2: ['x²+', 'x+', ''],
  3: ['x³+', 'x²+', 'x+', ''],
  4: ['x⁴+', 'x³+', 'x²+', 'x+', ''],
};

const DIST_LABELS: Record<DistType, string> = {
  NORMAL_PD: 'Normal PD',
  NORMAL_CD: 'Normal CD',
  INV_NORMAL: 'Inverse Normal',
  BINOMIAL_PD: 'Binomial PD',
  BINOMIAL_CD: 'Binomial CD',
  POISSON_PD: 'Poisson PD',
  POISSON_CD: 'Poisson CD',
  STUDENT_T_CD: 'Student-t CD',
  STUDENT_T_INV: 'Student-t Inv',
};

const DIST_PARAM_LABELS: Record<string, string> = {
  x: 'x',
  lower: 'Lower',
  upper: 'Upper',
  sigma: 'σ',
  mu: 'μ',
  area: 'Area',
  k: 'x (k)',
  n: 'N',
  p: 'p',
  lambda: 'λ',
  df: 'df',
};

function formatInEquationPoly(deg: 2 | 3 | 4, op: IneqOperator): string {
  const sym = op === '>=' ? '≥' : op === '<=' ? '≤' : op;
  if (deg === 2) return `ax²+bx+c ${sym} 0`;
  if (deg === 3) return `ax³+bx²+cx+d ${sym} 0`;
  return `ax⁴+bx³+cx²+dx+e ${sym} 0`;
}

export const LcdScreen: React.FC = () => {
  const s = useCalculatorStore();
  const locale = useTrainerStore((t) => t.locale);
  const dict = locale === 'vi' ? vi : en;

  const [constQuery, setConstQuery] = useState('');
  const [unitInputVal, setUnitInputVal] = useState('1');
  const [selectedUnitId, setSelectedUnitId] = useState(UNIT_CONVERSIONS[0].id);
  const [statPredInput, setStatPredInput] = useState('5');

  const selectedUnit = UNIT_CONVERSIONS.find((u) => u.id === selectedUnitId) ?? UNIT_CONVERSIONS[0];
  const convertedUnitVal = selectedUnit.convert(parseFloat(unitInputVal) || 0);
  const hasM = Math.abs(s.variables.M) > 1e-12;
  const activeMenuTile = MODE_TILES[s.menuCursor] ?? MODE_TILES[0];

  if (s.isPoweredOff) {
    return (
      <div className="hw-lcd-glass p-2 flex flex-col items-center justify-center overflow-hidden h-[156px] select-none">
        <div className="font-mono-tech text-[11px] font-bold tracking-[0.22em] opacity-35">
          SC-X1 · OFF
        </div>
        <div className="font-mono-tech text-[8.5px] opacity-30 mt-1">
          {locale === 'vi' ? 'Bấm [ON] để bật máy' : 'Press [ON] to wake'}
        </div>
      </div>
    );
  }

  const isContextOptn =
    s.optnOpen &&
    s.optnTab === 'mode' &&
    (s.mode === 'MATRIX' ||
      s.mode === 'VECTOR' ||
      s.mode === 'CMPLX' ||
      s.mode === 'STAT' ||
      s.mode === 'BASE_N' ||
      s.mode === 'VERIFY' ||
      s.mode === 'SPREADSHEET');

  const isGeneralOptn = s.optnOpen && !isContextOptn;
  const anyOverlayOpen = s.setupOpen || s.clrOpen || s.rclOpen || s.menuOpen || s.optnOpen;

  const allEqnLines = [...s.eqnResults, ...s.eqnExtrema];
  const currentEqnLine = allEqnLines[s.eqnResultIdx] ?? allEqnLines[0] ?? '';
  const isTwoLineSolve = Boolean(s.result?.displayLatex?.includes('\\begin{aligned}'));

  const activeTableRow = s.tableRows[s.tableSelectedIdx] ?? null;
  const hasGx = s.tableGx.trim() !== '';

  return (
    <div className="hw-lcd-glass p-2 flex flex-col justify-between overflow-hidden h-[156px]">
      {/* Authentic 1-Bit Monochrome Top LCD Icon Indicator Strip */}
      <div className="flex items-center justify-between gap-1 pb-0.5 mb-1 border-b border-[#131d16]/30 text-[9px] font-mono-tech tracking-wider uppercase select-none shrink-0 relative z-10">
        <div className="flex items-center gap-1 flex-wrap">
          <span className={`px-1 leading-tight font-bold ${s.shiftActive ? 'lcd-inv' : 'opacity-20 border border-[#131d16]/40'}`}>
            S
          </span>
          <span className={`px-1 leading-tight font-bold ${s.alphaActive ? 'lcd-inv' : 'opacity-20 border border-[#131d16]/40'}`}>
            A
          </span>
          <span className={`px-1 leading-tight font-bold ${hasM ? 'lcd-inv' : 'opacity-20'}`}>
            M
          </span>
          {s.stoPending && <span className="px-1 leading-tight font-bold lcd-inv animate-pulse">STO</span>}
          {s.rclOpen && <span className="px-1 leading-tight font-bold lcd-inv">RCL</span>}
          <button
            type="button"
            onClick={s.toggleAngleUnit}
            className="px-1 leading-tight font-bold lcd-inv cursor-pointer"
            title="DEG / RAD / GRAD"
          >
            {s.angleUnit === 'DEG' ? 'D' : s.angleUnit === 'RAD' ? 'R' : 'G'}
          </button>
          {s.numberFormat.mode === 'FIX' && (
            <span className="px-1 leading-tight font-bold lcd-inv">Fix</span>
          )}
          {s.numberFormat.mode === 'SCI' && (
            <span className="px-1 leading-tight font-bold lcd-inv">Sci</span>
          )}
          <span className="px-1 leading-tight font-bold border border-[#131d16]/70">
            {s.dmsDisplay ? 'DMS' : s.preferExact ? 'Math' : 'Line'}
          </span>
          {s.overwriteMode && <span className="px-1 leading-tight font-bold lcd-inv">OVR</span>}
          {s.mode === 'CMPLX' && <span className="px-1 leading-tight font-bold lcd-inv italic">i</span>}
        </div>

        <div className="flex items-center gap-1.5 font-bold">
          {s.expression.length > 22 && (s.mode === 'COMP' || s.mode === 'CMPLX') && (
            <span className="text-[8px]" title="◄► Scroll">◄►</span>
          )}
          {s.history.length > 0 && (s.mode === 'COMP' || s.mode === 'CMPLX') && (
            <span className="text-[8.5px]" title="▲▼ Replay">▲▼</span>
          )}
          <span className="text-[8.5px] opacity-80">{s.mode}</span>
        </div>
      </div>

      {/* OVERLAY 0: SHIFT + MENU (3-PAGE AUTHENTIC MONOCHROME SETUP) */}
      {s.setupOpen && (
        <div className="flex-1 flex flex-col justify-between text-[9.5px] font-mono-tech relative z-10">
          <div className="lcd-inv px-1.5 py-0.5 flex items-center justify-between font-bold text-[9px]">
            <span>SETUP ({s.setupPage + 1}/3)</span>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => s.pressKey('KEY_DOWN')} className="cursor-pointer underline">
                ▼
              </button>
              <button type="button" aria-label={dict.legal.close} onClick={() => s.setSetupOpen(false)} className="cursor-pointer">
                [AC]
              </button>
            </div>
          </div>

          {s.setupSub !== 'NONE' && (
            <div className="flex-1 flex flex-col justify-center gap-1.5">
              <div className="font-bold text-[10px]">
                {s.setupSub === 'FIX_DIGITS'
                  ? locale === 'vi'
                    ? 'Số chữ số thập phân (Fix)?  0~9'
                    : 'Decimal places (Fix)?  0~9'
                  : locale === 'vi'
                  ? 'Số chữ số có nghĩa (Sci)?  0~9'
                  : 'Significant digits (Sci)?  0~9'}
              </div>
              <div className="grid grid-cols-5 gap-1">
                {([0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => s.pressKey(`KEY_${d}` as Parameters<typeof s.pressKey>[0])}
                    className="py-0.5 border border-[#131d16]/50 font-bold hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer"
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          )}

          {s.setupSub === 'NONE' && s.setupPage === 0 && (
            <div className="space-y-1">
              <div className="grid grid-cols-3 gap-1">
                {(['DEG', 'RAD', 'GRAD'] as const).map((u, idx) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => s.setAngleUnit(u)}
                    className={`px-1.5 py-0.5 border border-[#131d16]/50 text-left cursor-pointer ${
                      s.angleUnit === u ? 'lcd-inv font-bold' : ''
                    }`}
                  >
                    {idx + 1}:{u}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => s.pressKey('KEY_4')}
                className="w-full px-1.5 py-0.5 border border-[#131d16]/40 flex justify-between cursor-pointer hover:bg-[#131d16]/10"
              >
                <span>4:{locale === 'vi' ? 'Nhập/Xuất' : 'Input/Output'}</span>
                <span className="font-bold">{s.preferExact ? 'MathIO' : 'LineIO'}</span>
              </button>
              <button
                type="button"
                onClick={() => s.pressKey('KEY_5')}
                className="w-full px-1.5 py-0.5 border border-[#131d16]/40 flex justify-between cursor-pointer hover:bg-[#131d16]/10"
              >
                <span>5:{locale === 'vi' ? 'Định dạng số (Fix/Sci/Norm)' : 'Number Format'}</span>
                <span className="font-bold">
                  {s.numberFormat.mode === 'FIX'
                    ? `Fix ${s.numberFormat.digits}`
                    : s.numberFormat.mode === 'SCI'
                    ? `Sci ${s.numberFormat.digits}`
                    : s.numberFormat.mode === 'NORM_1'
                    ? 'Norm 1'
                    : 'Norm 2'} →
                </span>
              </button>
            </div>
          )}

          {s.setupSub === 'NONE' && s.setupPage === 1 && (
            <div className="space-y-0.5">
              <div className="grid grid-cols-2 gap-1">
                <button type="button" onClick={() => s.pressKey('KEY_1')} className={`px-1.5 py-0.5 border border-[#131d16]/45 text-left cursor-pointer ${s.numberFormat.mode === 'FIX' ? 'lcd-inv font-bold' : ''}`}>
                  1: Fix ({s.numberFormat.digits})
                </button>
                <button type="button" onClick={() => s.pressKey('KEY_2')} className={`px-1.5 py-0.5 border border-[#131d16]/45 text-left cursor-pointer ${s.numberFormat.mode === 'SCI' ? 'lcd-inv font-bold' : ''}`}>
                  2: Sci ({s.numberFormat.digits})
                </button>
                <button type="button" onClick={() => s.pressKey('KEY_3')} className={`px-1.5 py-0.5 border border-[#131d16]/45 text-left cursor-pointer ${s.numberFormat.mode === 'NORM_1' ? 'lcd-inv font-bold' : ''}`}>
                  3: Norm 1
                </button>
                <button type="button" onClick={() => s.pressKey('KEY_4')} className={`px-1.5 py-0.5 border border-[#131d16]/45 text-left cursor-pointer ${s.numberFormat.mode === 'NORM_2' ? 'lcd-inv font-bold' : ''}`}>
                  4: Norm 2
                </button>
              </div>
              <button type="button" onClick={() => s.pressKey('KEY_5')} className="w-full px-1.5 py-0.5 border border-[#131d16]/40 flex justify-between cursor-pointer hover:bg-[#131d16]/10">
                <span>5:{locale === 'vi' ? 'Phân số' : 'Fraction'}</span>
                <span className="font-bold">{s.fractionMode}</span>
              </button>
            </div>
          )}

          {s.setupSub === 'NONE' && s.setupPage === 2 && (
            <div className="grid grid-cols-2 gap-1">
              <button type="button" onClick={() => s.pressKey('KEY_1')} className="px-1.5 py-0.5 border border-[#131d16]/40 flex justify-between cursor-pointer">
                <span>1:Freq</span><strong>{s.statFreqEnabled ? 'ON' : 'OFF'}</strong>
              </button>
              <button type="button" onClick={() => s.pressKey('KEY_2')} className="px-1.5 py-0.5 border border-[#131d16]/40 flex justify-between cursor-pointer">
                <span>2:Cmplx</span><strong>{s.complexPolarDisplay ? 'r∠θ' : 'a+bi'}</strong>
              </button>
              <button type="button" onClick={() => s.pressKey('KEY_3')} className="px-1.5 py-0.5 border border-[#131d16]/40 flex justify-between cursor-pointer">
                <span>3:Mark</span><strong>{s.numberFormat.decimalMark === 'COMMA' ? ',' : '.'}</strong>
              </button>
              <button type="button" onClick={() => s.pressKey('KEY_4')} className="px-1.5 py-0.5 border border-[#131d16]/40 flex justify-between cursor-pointer">
                <span>4:Sep</span><strong>{s.numberFormat.digitSeparator ? 'ON' : 'OFF'}</strong>
              </button>
              <button type="button" onClick={() => s.pressKey('KEY_5')} className="col-span-2 px-1.5 py-0.5 border border-[#131d16]/40 flex justify-between cursor-pointer">
                <span>5:{locale === 'vi' ? 'Âm phím' : 'Key Sound'}</span><strong>{s.soundEnabled ? 'ON' : 'OFF'}</strong>
              </button>
            </div>
          )}
        </div>
      )}

      {/* OVERLAY 0B: SHIFT + 9 (MONOCHROME CLR / RESET) */}
      {!s.setupOpen && s.clrOpen && (
        <div className="flex-1 flex flex-col justify-between text-[10px] font-mono-tech relative z-10">
          <div className="lcd-inv px-1.5 py-0.5 flex items-center justify-between font-bold text-[9.5px]">
            <span>{locale === 'vi' ? 'Xóa / Khởi tạo (RESET)' : 'Reset / Clear (CLR)'}</span>
            <button type="button" aria-label={dict.legal.close} onClick={() => s.setClrOpen(false)} className="cursor-pointer">
              [AC]
            </button>
          </div>
          <div className="space-y-1 flex-1 flex flex-col justify-center">
            <button type="button" onClick={() => s.pressKey('KEY_1')} className="w-full px-2 py-1 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">
              1: {locale === 'vi' ? 'Dữ liệu cài đặt (Setup)' : 'Setup Data'}
            </button>
            <button type="button" onClick={() => s.pressKey('KEY_2')} className="w-full px-2 py-1 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">
              2: {locale === 'vi' ? 'Bộ nhớ biến (A–F, X, Y, M)' : 'Memory (A–F, X, Y, M)'}
            </button>
            <button type="button" onClick={() => s.pressKey('KEY_3')} className="w-full px-2 py-1 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">
              3: {locale === 'vi' ? 'Khởi tạo tất cả (Initialize All)' : 'Initialize All'}
            </button>
          </div>
        </div>
      )}

      {/* OVERLAY 0C: SHIFT + STO (MONOCHROME RCL VARIABLE RECALL) */}
      {!s.setupOpen && !s.clrOpen && s.rclOpen && (
        <div className="flex-1 flex flex-col justify-between text-[9.5px] font-mono-tech relative z-10">
          <div className="lcd-inv px-1.5 py-0.5 flex items-center justify-between font-bold text-[9px]">
            <span>RECALL (RCL)</span>
            <button type="button" aria-label={dict.legal.close} onClick={() => s.setRclOpen(false)} className="cursor-pointer">
              [AC]
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1 flex-1 content-center">
            {([
              ['A', 'KEY_NEG'], ['B', 'KEY_ABS'], ['C', 'KEY_LOG'],
              ['D', 'KEY_SIN'], ['E', 'KEY_COS'], ['F', 'KEY_TAN'],
              ['X', 'KEY_RPAREN'], ['Y', 'KEY_SD'], ['M', 'KEY_MPLUS'],
            ] as const).map(([v, kid]) => (
              <button
                key={v}
                type="button"
                onClick={() => s.pressKey(kid)}
                className="px-1 py-0.5 border border-[#131d16]/40 flex justify-between hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer"
              >
                <span className="font-bold">{v}=</span>
                <span className="truncate">{formatNumber(s.variables[v], 4)}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* OVERLAY 1: AUTHENTIC 192×63 MONOCHROME ICON-GRID MENU */}
      {!s.setupOpen && !s.clrOpen && !s.rclOpen && s.menuOpen && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative z-10">
          <div className="lcd-inv px-1.5 py-0.5 mb-1 flex items-center justify-between text-[9.5px] font-mono-tech font-bold shrink-0">
            <span>
              {activeMenuTile.key}: {locale === 'vi' ? activeMenuTile.labelVi : activeMenuTile.labelEn}
            </span>
            <button type="button" aria-label={dict.legal.close} onClick={() => s.setMenuOpen(false)} className="cursor-pointer opacity-80">
              [AC]
            </button>
          </div>

          <div className="grid grid-cols-4 gap-0.5 overflow-y-auto pr-0.5 flex-1">
            {MODE_TILES.map((item) => {
              const idx = MENU_MODE_ORDER.indexOf(item.mode);
              const selected = s.menuCursor === idx;
              return (
                <button
                  key={item.mode}
                  type="button"
                  onClick={() => s.setMode(item.mode)}
                  className={`flex flex-col items-center justify-center py-0.5 px-0.5 border cursor-pointer transition ${
                    selected
                      ? 'lcd-inv border-[#131d16]'
                      : 'border-[#131d16]/35 hover:bg-[#131d16]/10'
                  }`}
                >
                  <div className="flex items-center gap-0.5">
                    <span className="font-mono-tech text-[8px] font-bold">{item.key}</span>
                    <LcdModeIcon mode={item.mode} className="w-3.5 h-3.5" />
                  </div>
                  <span className="font-mono-tech text-[7px] truncate w-full text-center leading-none mt-0.5 font-semibold">
                    {locale === 'vi' ? item.labelVi : item.labelEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* OVERLAY 2A: CONTEXT-SENSITIVE MONOCHROME OPTN (MATRIX / VECTOR / CMPLX / STAT / BASE_N / VERIFY / SPREADSHEET) */}
      {!s.setupOpen && !s.clrOpen && !s.rclOpen && !s.menuOpen && isContextOptn && (
        <div className="flex-1 flex flex-col justify-between min-h-0 overflow-hidden relative z-10 font-mono-tech text-[9.5px]">
          <div className="lcd-inv px-1.5 py-0.5 flex items-center justify-between font-bold shrink-0">
            <span>
              OPTN · {s.mode}
              {(s.mode === 'MATRIX' || s.mode === 'VECTOR' || s.mode === 'BASE_N') && ` (${s.optnPage + 1}/2)`}
            </span>
            <div className="flex items-center gap-1.5">
              {(s.mode === 'MATRIX' || s.mode === 'VECTOR' || s.mode === 'BASE_N') && (
                <button
                  type="button"
                  onClick={() => s.pressKey('KEY_DOWN')}
                  className="cursor-pointer underline"
                  title={locale === 'vi' ? 'Trang tiếp (▼/▲)' : 'Next page (▼/▲)'}
                >
                  {s.optnPage === 0 ? '▼' : '▲'}
                </button>
              )}
              <button type="button" aria-label={dict.legal.close} onClick={() => s.setOptnOpen(false)} className="cursor-pointer">
                [AC]
              </button>
            </div>
          </div>

          {s.mode === 'MATRIX' && s.optnPage === 0 && (
            <div className="grid grid-cols-2 gap-x-1.5 gap-y-0.5 flex-1 content-start pt-0.5">
              {([
                ['KEY_1', '1', locale === 'vi' ? 'Tạo ma trận' : 'Define Matrix'],
                ['KEY_2', '2', locale === 'vi' ? 'Sửa ma trận' : 'Edit Matrix'],
                ['KEY_3', '3', 'MatA'],
                ['KEY_4', '4', 'MatB'],
                ['KEY_5', '5', 'MatC'],
                ['KEY_6', '6', 'MatD'],
              ] as const).map(([kid, num, lbl]) => (
                <button
                  key={kid}
                  type="button"
                  onClick={() => s.pressKey(kid)}
                  className="px-1.5 py-0.5 border border-[#131d16]/40 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer truncate"
                >
                  <strong>{num}:</strong> {lbl}
                </button>
              ))}
            </div>
          )}

          {s.mode === 'MATRIX' && s.optnPage === 1 && (
            <div className="grid grid-cols-2 gap-x-1.5 gap-y-0.5 flex-1 content-start pt-0.5">
              {([
                ['KEY_1', '1', 'MatAns'],
                ['KEY_2', '2', locale === 'vi' ? 'Định thức (Det)' : 'Determinant'],
                ['KEY_3', '3', locale === 'vi' ? 'Chuyển vị (Trn)' : 'Transposition'],
                ['KEY_4', '4', locale === 'vi' ? 'Đơn vị (Identity)' : 'Identity'],
                ['KEY_5', '5', locale === 'vi' ? 'Hạng (Rank)' : 'Rank'],
                ['KEY_6', '6', 'Rref (Gauss-Jordan)'],
              ] as const).map(([kid, num, lbl]) => (
                <button
                  key={kid}
                  type="button"
                  onClick={() => s.pressKey(kid)}
                  className="px-1.5 py-0.5 border border-[#131d16]/40 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer truncate"
                >
                  <strong>{num}:</strong> {lbl}
                </button>
              ))}
            </div>
          )}

          {s.mode === 'VECTOR' && s.optnPage === 0 && (
            <div className="grid grid-cols-2 gap-x-1.5 gap-y-0.5 flex-1 content-start pt-0.5">
              {([
                ['KEY_1', '1', locale === 'vi' ? 'Tạo véc-tơ' : 'Define Vector'],
                ['KEY_2', '2', locale === 'vi' ? 'Sửa véc-tơ' : 'Edit Vector'],
                ['KEY_3', '3', 'VctA'],
                ['KEY_4', '4', 'VctB'],
                ['KEY_5', '5', 'VctC'],
                ['KEY_6', '6', 'VctD'],
              ] as const).map(([kid, num, lbl]) => (
                <button
                  key={kid}
                  type="button"
                  onClick={() => s.pressKey(kid)}
                  className="px-1.5 py-0.5 border border-[#131d16]/40 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer truncate"
                >
                  <strong>{num}:</strong> {lbl}
                </button>
              ))}
            </div>
          )}

          {s.mode === 'VECTOR' && s.optnPage === 1 && (
            <div className="grid grid-cols-2 gap-x-1.5 gap-y-0.5 flex-1 content-start pt-0.5">
              {([
                ['KEY_1', '1', 'VctAns'],
                ['KEY_2', '2', locale === 'vi' ? 'Tích vô hướng (·)' : 'Dot Product (·)'],
                ['KEY_3', '3', locale === 'vi' ? 'Góc (Angle)' : 'Angle'],
                ['KEY_4', '4', locale === 'vi' ? 'Đơn vị (UnitV)' : 'Unit Vector'],
                ['KEY_5', '5', locale === 'vi' ? 'Chiếu (Proj)' : 'Projection (Proj)'],
              ] as const).map(([kid, num, lbl]) => (
                <button
                  key={kid}
                  type="button"
                  onClick={() => s.pressKey(kid)}
                  className="px-1.5 py-0.5 border border-[#131d16]/40 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer truncate"
                >
                  <strong>{num}:</strong> {lbl}
                </button>
              ))}
            </div>
          )}

          {s.mode === 'CMPLX' && (
            <div className="grid grid-cols-2 gap-x-1.5 gap-y-0.5 flex-1 content-start pt-0.5">
              {([
                ['KEY_1', '1', locale === 'vi' ? 'Acgumen (Arg)' : 'Argument (Arg)'],
                ['KEY_2', '2', locale === 'vi' ? 'Liên hợp (Conjg)' : 'Conjugate'],
                ['KEY_3', '3', locale === 'vi' ? 'Phần thực (ReP)' : 'Real Part (ReP)'],
                ['KEY_4', '4', locale === 'vi' ? 'Phần ảo (ImP)' : 'Imag Part (ImP)'],
                ['KEY_5', '5', '▶ r∠θ'],
                ['KEY_6', '6', '▶ a+bi'],
              ] as const).map(([kid, num, lbl]) => (
                <button
                  key={kid}
                  type="button"
                  onClick={() => s.pressKey(kid)}
                  className="px-1.5 py-0.5 border border-[#131d16]/40 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer truncate"
                >
                  <strong>{num}:</strong> {lbl}
                </button>
              ))}
            </div>
          )}

          {s.mode === 'STAT' && (
            <div className="grid grid-cols-2 gap-1 flex-1 content-center">
              {([
                ['KEY_1', '1', locale === 'vi' ? 'Chọn loại TK' : 'Select Type'],
                ['KEY_2', '2', locale === 'vi' ? 'Tính TK' : 'Stat Calc'],
                ['KEY_3', '3', locale === 'vi' ? 'Bảng dữ liệu' : 'Data Table'],
                ['KEY_4', '4', `Freq: ${s.statFreqEnabled ? 'ON' : 'OFF'}`],
              ] as const).map(([kid, num, lbl]) => (
                <button
                  key={kid}
                  type="button"
                  onClick={() => s.pressKey(kid)}
                  className="px-1.5 py-1 border border-[#131d16]/40 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer truncate"
                >
                  <strong>{num}:</strong> {lbl}
                </button>
              ))}
            </div>
          )}

          {s.mode === 'BASE_N' && s.optnPage === 0 && (
            <div className="grid grid-cols-2 gap-0.5 flex-1 content-center">
              {([
                ['KEY_1', '1', 'AND'],
                ['KEY_2', '2', 'OR'],
                ['KEY_3', '3', 'XOR'],
                ['KEY_4', '4', 'NOT'],
                ['KEY_5', '5', 'XNOR'],
                ['KEY_6', '6', 'NEG'],
              ] as const).map(([kid, num, lbl]) => (
                <button
                  key={kid}
                  type="button"
                  onClick={() => s.pressKey(kid)}
                  className="px-1.5 py-0.5 border border-[#131d16]/40 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold"
                >
                  {num}: {lbl}
                </button>
              ))}
            </div>
          )}

          {s.mode === 'BASE_N' && s.optnPage === 1 && (
            <div className="grid grid-cols-2 gap-0.5 flex-1 content-center">
              {([
                ['KEY_1', '1', 'd (DEC prefix)'],
                ['KEY_2', '2', 'h (HEX prefix)'],
                ['KEY_3', '3', 'b (BIN prefix)'],
                ['KEY_4', '4', 'o (OCT prefix)'],
                ['KEY_5', '5', 'Ans (32-bit)'],
              ] as const).map(([kid, num, lbl]) => (
                <button
                  key={kid}
                  type="button"
                  onClick={() => s.pressKey(kid)}
                  className="px-1.5 py-0.5 border border-[#131d16]/40 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold"
                >
                  {num}: {lbl}
                </button>
              ))}
            </div>
          )}

          {s.mode === 'VERIFY' && (
            <div className="grid grid-cols-3 gap-1 flex-1 content-center">
              {([
                ['KEY_1', '1', '='],
                ['KEY_2', '2', '≠'],
                ['KEY_3', '3', '>'],
                ['KEY_4', '4', '<'],
                ['KEY_5', '5', '≥'],
                ['KEY_6', '6', '≤'],
              ] as const).map(([kid, num, lbl]) => (
                <button
                  key={kid}
                  type="button"
                  onClick={() => s.pressKey(kid)}
                  className="px-1.5 py-1 border border-[#131d16]/45 text-center hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold"
                >
                  {num}: {lbl}
                </button>
              ))}
            </div>
          )}

          {s.mode === 'SPREADSHEET' && (
            <div className="flex flex-col gap-0.5 flex-1 justify-center">
              <button type="button" onClick={() => s.pressKey('KEY_1')} className="px-1.5 py-0.5 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">
                1: {locale === 'vi' ? 'Điền công thức (Fill Formula)' : 'Fill Formula (supports $A$1)'}
              </button>
              <button type="button" onClick={() => s.pressKey('KEY_2')} className="px-1.5 py-0.5 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">
                2: {locale === 'vi' ? 'Điền giá trị (Fill Value)' : 'Fill Value'}
              </button>
              <button type="button" onClick={() => s.pressKey('KEY_3')} className="px-1.5 py-0.5 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">
                3: {locale === 'vi' ? 'Xóa toàn bộ bảng tính' : 'Clear All Cells'}
              </button>
            </div>
          )}

          <div className="flex items-center justify-between text-[8px] opacity-70 pt-0.5 border-t border-[#131d16]/25 shrink-0">
            <span>
              {(s.mode === 'MATRIX' || s.mode === 'VECTOR')
                ? (locale === 'vi' ? 'Bấm ▼/▲ để chuyển trang' : 'Press ▼/▲ for more')
                : (locale === 'vi' ? 'Bấm phím số 1–6 để chọn' : 'Press 1–6 to select')}
            </span>
            <button
              type="button"
              onClick={() => s.setOptnTab('const')}
              className="underline cursor-pointer"
            >
              {locale === 'vi' ? 'Hằng số/Đơn vị' : 'Const/Conv'}
            </button>
          </div>
        </div>
      )}

      {/* OVERLAY 2B: GENERAL OPTN (47 Constants / 40 Units / Functions / History) */}
      {!s.setupOpen && !s.clrOpen && !s.rclOpen && !s.menuOpen && isGeneralOptn && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative z-10 font-mono-tech">
          <div className="flex items-center justify-between gap-1 mb-1 shrink-0 text-[9px]">
            <div className="flex gap-0.5 flex-wrap">
              {(['const', 'units', 'func', 'hist'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => s.setOptnTab(t)}
                  className={`px-1 py-0.5 border border-[#131d16]/50 cursor-pointer font-bold ${
                    s.optnTab === t ? 'lcd-inv' : 'hover:bg-[#131d16]/10'
                  }`}
                >
                  {t === 'const'
                    ? dict.calc.constantsTab
                    : t === 'units'
                    ? dict.calc.unitsTab
                    : t === 'func'
                    ? dict.calc.functionsTab
                    : dict.calc.historyTab}
                </button>
              ))}
            </div>
            <button type="button" aria-label={dict.legal.close} onClick={() => s.setOptnOpen(false)} className="cursor-pointer font-bold text-[9px]">
              [×]
            </button>
          </div>

          {s.optnTab === 'const' && (
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <input
                type="text"
                value={constQuery}
                onChange={(e) => setConstQuery(e.target.value)}
                placeholder={dict.calc.searchConstPlaceholder}
                className="w-full px-1.5 py-0.5 mb-1 text-[10px] border border-[#131d16]/45 bg-[#131d16]/5 outline-none shrink-0 placeholder:text-[#131d16]/45"
              />
              <div className="overflow-y-auto space-y-0.5 pr-0.5 text-[9.5px] flex-1">
                {SCIENTIFIC_CONSTANTS.filter((c) => {
                  const q = constQuery.toLowerCase();
                  return (
                    !q ||
                    c.code.toLowerCase().includes(q) ||
                    c.symbol.toLowerCase().includes(q) ||
                    c.nameVi.toLowerCase().includes(q) ||
                    c.nameEn.toLowerCase().includes(q)
                  );
                }).map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => s.insertSnippet(`(${c.value})`)}
                    className="w-full flex items-center justify-between px-1 py-0.5 border-b border-[#131d16]/20 hover:bg-[#131d16] hover:text-[#d4dfd0] text-left cursor-pointer"
                  >
                    <span className="truncate">
                      <strong className="mr-1">{c.symbol}</strong>
                      {locale === 'vi' ? c.nameVi : c.nameEn}
                    </span>
                    <span className="text-[9px] ml-1.5 shrink-0 font-bold">
                      {formatNumber(c.value, 6)} {c.unit}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {s.optnTab === 'units' && (
            <div className="flex-1 flex flex-col justify-between gap-1 text-[10px]">
              <div className="flex gap-1">
                <input
                  type="number"
                  value={unitInputVal}
                  onChange={(e) => setUnitInputVal(e.target.value)}
                  className="no-spin w-16 px-1.5 py-0.5 border border-[#131d16]/50 bg-[#131d16]/5 outline-none font-bold"
                />
                <select
                  value={selectedUnitId}
                  onChange={(e) => setSelectedUnitId(e.target.value)}
                  className="flex-1 px-1 py-0.5 border border-[#131d16]/50 bg-[#ced9c7] outline-none text-[9.5px]"
                >
                  {UNIT_CONVERSIONS.map((u) => (
                    <option key={u.id} value={u.id}>
                      [{dict.calc.unitCategories[u.category] ?? u.category}] {u.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="px-2 py-1 border border-[#131d16]/50 flex items-center justify-between">
                <span>{selectedUnit.label}</span>
                <span className="text-xs font-bold">{formatNumber(convertedUnitVal, 8)}</span>
              </div>
              <button
                type="button"
                onClick={() => s.insertSnippet(`(${convertedUnitVal})`)}
                className="px-2 py-0.5 lcd-inv text-[9.5px] font-bold self-end cursor-pointer"
              >
                {dict.calc.insertToLcd}
              </button>
            </div>
          )}

          {s.optnTab === 'func' && (
            <div className="grid grid-cols-3 gap-1 text-[9.5px] overflow-y-auto">
              <button type="button" onClick={s.runPrimeFactorize} className="p-1 border border-[#131d16]/45 hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">FACT(Ans)</button>
              <button type="button" onClick={() => s.insertSnippet('gcd(')} className="p-1 border border-[#131d16]/45 hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">GCD(a,b)</button>
              <button type="button" onClick={() => s.insertSnippet('lcm(')} className="p-1 border border-[#131d16]/45 hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">LCM(a,b)</button>
              <button type="button" onClick={() => s.insertSnippet('nCr(')} className="p-1 border border-[#131d16]/45 hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">nCr(n,r)</button>
              <button type="button" onClick={() => s.insertSnippet('nPr(')} className="p-1 border border-[#131d16]/45 hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">nPr(n,r)</button>
              <button type="button" onClick={() => s.insertSnippet('fact(')} className="p-1 border border-[#131d16]/45 hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">n! fact()</button>
              <button type="button" onClick={() => s.insertSnippet('conj(')} className="p-1 border border-[#131d16]/45 hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">Conjg(z)</button>
              <button type="button" onClick={() => s.insertSnippet('Pol(')} className="p-1 border border-[#131d16]/45 hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">Pol(x,y)</button>
              <button type="button" onClick={() => s.insertSnippet('Rec(')} className="p-1 border border-[#131d16]/45 hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">Rec(r,θ)</button>
              <button type="button" onClick={() => s.insertSnippet('RanInt(')} className="p-1 border border-[#131d16]/45 hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">RanInt(a,b)</button>
              <button type="button" onClick={() => s.insertSnippet('Ran()')} className="p-1 border border-[#131d16]/45 hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">Ran#</button>
              <button type="button" onClick={() => s.insertSnippet('prod(')} className="p-1 border border-[#131d16]/45 hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">∏ Prod</button>
            </div>
          )}

          {s.optnTab === 'hist' && (
            <div className="overflow-y-auto space-y-0.5 text-[10px] flex-1">
              {s.history.length === 0 ? (
                <div className="opacity-60 py-5 text-center">{dict.calc.noHistory}</div>
              ) : (
                s.history.map((h) => {
                  const tagMatch = h.input.match(/(\s\[.*\])$/);
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => s.insertSnippet(h.input.split(' [')[0].replace(/^SOLVE\((.*)\)$/, '$1'))}
                      className="w-full flex items-center justify-between px-1 py-0.5 border-b border-[#131d16]/25 hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer text-left"
                    >
                      <span className="truncate flex items-center gap-1 min-w-0">
                        <KatexMath latex={h.inputLatex} className="text-[10px]" />
                        {tagMatch && <span className="text-[8.5px] opacity-75">{tagMatch[1]}</span>}
                      </span>
                      <span className="ml-2 shrink-0 font-bold">= {h.decimal}</span>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}

      {/* MAIN MONOCHROME MODE VIEWS */}
      {!anyOverlayOpen && (
        <div className="flex-1 flex flex-col justify-between min-h-0 overflow-hidden relative z-10">
          {/* 1. COMP & CMPLX — Authentic 2D Natural Textbook Display + Error Goto */}
          {(s.mode === 'COMP' || s.mode === 'CMPLX') && s.errorScreen && (
            <div className="flex-1 flex flex-col justify-between font-mono-tech text-[10.5px]">
              <div className="lcd-inv px-2 py-1 font-bold text-center text-[11px]">
                {s.errorScreen.message}
              </div>
              <div className="flex-1 flex flex-col justify-center gap-1 px-2 text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => s.pressKey('KEY_AC')}
                  className="text-left hover:underline cursor-pointer"
                >
                  [AC] : {locale === 'vi' ? 'Hủy (Cancel)' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={() => s.pressKey('KEY_LEFT')}
                  className="text-left hover:underline cursor-pointer"
                >
                  [◄][►] : {locale === 'vi' ? 'Nhảy tới vị trí lỗi (Goto)' : 'Goto Error'}
                </button>
              </div>
            </div>
          )}

          {(s.mode === 'COMP' || s.mode === 'CMPLX') && !s.errorScreen && (
            <>
              <div className="min-h-[38px] overflow-x-auto py-0.5 text-[15px] flex items-center">
                <KatexMath
                  latex={exprToLatex(
                    s.expression,
                    s.promptMode === 'NONE' && !s.justEvaluated,
                    s.cursorPos,
                    s.overwriteMode
                  )}
                />
              </div>

              {s.promptMode !== 'NONE' && (
                <div className="my-0.5 px-2 py-0.5 lcd-inv flex items-center justify-between font-mono-tech text-[10.5px] font-bold">
                  <span>
                    {s.promptMode === 'SOLVE_X0'
                      ? locale === 'vi'
                        ? `Giải cho ${s.solveTargetVar} (${s.solveTargetVar}₀):`
                        : `Solve for ${s.solveTargetVar} (${s.solveTargetVar}₀):`
                      : `${s.promptVar} =`}
                  </span>
                  <span className="text-xs">
                    {s.promptInput !== ''
                      ? `${s.promptInput}▌`
                      : `${formatNumber(s.variables[s.promptVar])} [=]`}
                  </span>
                </div>
              )}

              <div className="pt-0.5 border-t border-[#131d16]/25 flex flex-col items-end">
                {s.statusMessage && (
                  <div className="text-[9px] font-mono-tech opacity-75 leading-tight">{s.statusMessage}</div>
                )}
                <div className={`${isTwoLineSolve ? 'text-[13px]' : 'text-[20px]'} font-bold overflow-x-auto max-w-full leading-tight`}>
                  {s.result ? (
                    <KatexMath latex={s.result.displayLatex} />
                  ) : (
                    <span className="font-mono-tech opacity-35 text-lg">0</span>
                  )}
                </div>
                {s.result?.isComplex && s.result.complexPolar && !s.result.error && !s.complexPolarDisplay && (
                  <div className="text-[9.5px] opacity-80 leading-tight">
                    <KatexMath latex={s.result.complexPolar} />
                  </div>
                )}
              </div>
            </>
          )}

          {/* 2. TABLE MODE — Authentic f(x) -> g(x) -> Table Range -> View */}
          {s.mode === 'TABLE' && (
            <div className="flex-1 flex flex-col justify-between text-[10px] font-mono-tech min-h-0 overflow-hidden">
              {(s.tableStage === 'FX' || s.tableStage === 'GX') && (
                <>
                  <div className="space-y-1">
                    <div className={`px-1.5 py-1 border ${s.tableStage === 'FX' ? 'border-[#131d16] bg-[#131d16]/10' : 'border-[#131d16]/25 opacity-65'}`}>
                      <div className="text-[8.5px] font-bold">f(x) =</div>
                      <div className="text-[13px] min-h-[20px] overflow-x-auto">
                        <KatexMath latex={exprToLatex(s.tableFx, s.tableStage === 'FX', s.tableCursorPos, s.overwriteMode)} />
                      </div>
                    </div>
                    {s.tableStage === 'GX' && (
                      <div className="px-1.5 py-1 border border-[#131d16] bg-[#131d16]/10">
                        <div className="text-[8.5px] font-bold">g(x) =</div>
                        <div className="text-[13px] min-h-[20px] overflow-x-auto">
                          <KatexMath latex={exprToLatex(s.tableGx, true, s.tableCursorPos, s.overwriteMode)} />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="text-[8.5px] opacity-75 flex justify-between border-t border-[#131d16]/25 pt-0.5">
                    <span>
                      {s.tableStage === 'FX'
                        ? (locale === 'vi' ? 'Nhập f(x), bấm [=]' : 'Enter f(x), press [=]')
                        : (locale === 'vi' ? 'Bấm [=] để bỏ qua g(x)' : 'Press [=] to skip g(x)')}
                    </span>
                    <span className="font-bold">[=] →</span>
                  </div>
                </>
              )}

              {(s.tableStage === 'START' || s.tableStage === 'END' || s.tableStage === 'STEP') && (
                <div className="flex-1 flex flex-col justify-between">
                  <div className="lcd-inv px-1.5 py-0.5 text-[9px] font-bold">
                    {locale === 'vi' ? 'Phạm vi bảng (Table Range)' : 'Table Range'}
                  </div>
                  <div className="space-y-0.5 flex-1 flex flex-col justify-center">
                    {([
                      ['START', locale === 'vi' ? 'Bắt đầu (Start)' : 'Start', s.tableStart],
                      ['END', locale === 'vi' ? 'Kết thúc (End)' : 'End', s.tableEnd],
                      ['STEP', locale === 'vi' ? 'Bước nhảy (Step)' : 'Step', s.tableStep],
                    ] as const).map(([st, lbl, val]) => {
                      const active = s.tableStage === st;
                      return (
                        <div
                          key={st}
                          className={`px-1.5 py-0.5 flex items-center justify-between border ${
                            active ? 'lcd-inv border-[#131d16] font-bold' : 'border-[#131d16]/30'
                          }`}
                        >
                          <span>{lbl}</span>
                          <span className="text-[11px] font-bold">{val || (active ? '▌' : '0')}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="text-[8px] opacity-75 text-right">
                    {locale === 'vi' ? 'Nhập số rồi bấm [=]' : 'Enter value then [=]'}
                  </div>
                </div>
              )}

              {s.tableStage === 'VIEW' && (
                <div className="flex flex-col flex-1 min-h-0">
                  <div className="flex items-center justify-between text-[8.5px] pb-0.5 mb-0.5 border-b border-[#131d16]/40 shrink-0 font-bold">
                    <span>
                      MAX:{s.tableMaxRow?.fx !== null && s.tableMaxRow ? formatNumber(s.tableMaxRow.fx) : '—'} · MIN:{s.tableMinRow?.fx !== null && s.tableMinRow ? formatNumber(s.tableMinRow.fx) : '—'}
                    </span>
                    <span>{dict.calc.rootsLabel}≈{s.tableSignChanges.length}</span>
                  </div>
                  <div className="overflow-y-auto flex-1">
                    <table className="w-full text-[9.5px] border-collapse">
                      <thead>
                        <tr className="border-b border-[#131d16]/50">
                          <th className="text-left py-0.5 px-1 border-r border-[#131d16]/25 w-5">#</th>
                          <th className="text-left py-0.5 px-1 border-r border-[#131d16]/25">x</th>
                          <th className="text-right py-0.5 px-1">f(x)</th>
                          {hasGx && <th className="text-right py-0.5 px-1 border-l border-[#131d16]/25">g(x)</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {s.tableRows.map((row, idx) => {
                          const isMax = s.tableMaxRow && row.x === s.tableMaxRow.x;
                          const isMin = s.tableMinRow && row.x === s.tableMinRow.x;
                          return (
                            <tr
                              key={idx}
                              onClick={() => useCalculatorStore.setState({ tableSelectedIdx: idx })}
                              className={`cursor-pointer ${idx === s.tableSelectedIdx ? 'lcd-inv font-bold' : 'border-b border-[#131d16]/15'}`}
                            >
                              <td className="py-0.5 px-1 border-r border-[#131d16]/20 opacity-75">{idx + 1}</td>
                              <td className="py-0.5 px-1 border-r border-[#131d16]/25">{formatNumber(row.x, 5)}</td>
                              <td className="py-0.5 px-1 text-right">
                                {row.fx === null ? 'ERROR' : formatNumber(row.fx, 6)}
                                {isMax && <span className="ml-0.5 text-[7.5px] px-0.5 border border-current">M</span>}
                                {isMin && <span className="ml-0.5 text-[7.5px] px-0.5 border border-current">m</span>}
                              </td>
                              {hasGx && (
                                <td className="py-0.5 px-1 text-right border-l border-[#131d16]/25">
                                  {row.gx === null || row.gx === undefined ? '—' : formatNumber(row.gx, 5)}
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  {activeTableRow && (
                    <div className="pt-0.5 border-t border-[#131d16]/40 flex justify-between items-center text-[9px] font-bold shrink-0">
                      <span>
                        {s.tableEditXBuffer
                          ? `x=${s.tableEditXBuffer}▌ [=]`
                          : `x=${formatNumber(activeTableRow.x, 6)}`}
                      </span>
                      <span>
                        f(x)={activeTableRow.fx === null ? 'ERROR' : formatNumber(activeTableRow.fx, 9)}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 3. EQN MODE — Authentic TYPE -> SIZE -> Template INPUT -> One-Root-Per-Screen RESULT */}
          {s.mode === 'EQN' && (
            <div className="flex-1 flex flex-col justify-between text-[10px] font-mono-tech min-h-0 overflow-hidden">
              {s.eqnStage === 'TYPE' && (
                <div className="flex-1 flex flex-col justify-between">
                  <div className="lcd-inv px-1.5 py-0.5 text-[9px] font-bold">
                    {locale === 'vi' ? 'Phương trình / Hệ PT' : 'Equation / Func'}
                  </div>
                  <div className="space-y-1 flex-1 flex flex-col justify-center">
                    <button
                      type="button"
                      onClick={() => s.setEqnKind('SIMUL')}
                      className="w-full px-2 py-1.5 border border-[#131d16]/50 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold"
                    >
                      1: {locale === 'vi' ? 'Hệ phương trình (Simul)' : 'Simul Equation'}
                    </button>
                    <button
                      type="button"
                      onClick={() => s.setEqnKind('POLY')}
                      className="w-full px-2 py-1.5 border border-[#131d16]/50 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold"
                    >
                      2: {locale === 'vi' ? 'Phương trình đa thức (Poly)' : 'Polynomial'}
                    </button>
                  </div>
                </div>
              )}

              {s.eqnStage === 'SIZE' && (
                <div className="flex-1 flex flex-col justify-between">
                  <div className="lcd-inv px-1.5 py-0.5 text-[9px] font-bold">
                    {s.eqnKind === 'SIMUL'
                      ? (locale === 'vi' ? 'Hệ phương trình' : 'Simul Equation')
                      : (locale === 'vi' ? 'Phương trình đa thức' : 'Polynomial')}
                  </div>
                  <div className="space-y-1.5 flex-1 flex flex-col justify-center">
                    <div className="text-[10.5px] font-bold">
                      {s.eqnKind === 'SIMUL'
                        ? (locale === 'vi' ? 'Chọn số ẩn?  2~4' : 'Number of unknowns?  2~4')
                        : (locale === 'vi' ? 'Chọn bậc phương trình?  2~4' : 'Polynomial Degree?  2~4')}
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {([2, 3, 4] as const).map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => s.setEqnSubMode((s.eqnKind === 'SIMUL' ? `SIMUL_${n}` : `POLY_${n}`) as typeof s.eqnSubMode)}
                          className="py-1.5 border border-[#131d16]/55 text-center font-bold hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer"
                        >
                          {n} {s.eqnKind === 'SIMUL' ? (locale === 'vi' ? 'ẩn' : 'var') : (locale === 'vi' ? 'bậc' : 'deg')}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {s.eqnStage === 'INPUT' && (
                <div className="flex-1 flex flex-col justify-between min-h-0">
                  <div className="overflow-y-auto flex-1 space-y-0.5 pr-0.5">
                    {s.eqnSubMode.startsWith('SIMUL_') ? (
                      (() => {
                        const n = s.eqnSubMode === 'SIMUL_2' ? 2 : s.eqnSubMode === 'SIMUL_3' ? 3 : 4;
                        const cols = n + 1;
                        return Array.from({ length: n }).map((_, r) => (
                          <div key={r} className="flex items-center gap-0.5 text-[9.5px] flex-nowrap">
                            {Array.from({ length: cols }).map((__, c) => {
                              const idx = r * cols + c;
                              const active = idx === s.eqnActiveIdx;
                              const val = s.eqnCoeffs[idx] || '0';
                              const suffix = c < n - 1 ? `${SIMUL_VARS[c]}+` : c === n - 1 ? `${SIMUL_VARS[c]}=` : '';
                              return (
                                <React.Fragment key={idx}>
                                  <button
                                    type="button"
                                    onClick={() => useCalculatorStore.setState({ eqnActiveIdx: idx })}
                                    className={`min-w-[26px] px-1 py-0.5 border text-center font-bold cursor-pointer truncate ${
                                      active ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/35'
                                    }`}
                                  >
                                    {val}
                                  </button>
                                  {suffix && <span className="text-[8.5px] opacity-85 shrink-0">{suffix}</span>}
                                </React.Fragment>
                              );
                            })}
                          </div>
                        ));
                      })()
                    ) : (
                      (() => {
                        const deg = s.eqnSubMode === 'POLY_2' ? 2 : s.eqnSubMode === 'POLY_3' ? 3 : 4;
                        const terms = POLY_TERMS[deg];
                        return (
                          <div className="pt-2 space-y-1.5">
                            <div className="text-[8.5px] opacity-75">
                              {deg === 2 ? 'ax² + bx + c = 0' : deg === 3 ? 'ax³ + bx² + cx + d = 0' : 'ax⁴ + bx³ + cx² + dx + e = 0'}
                            </div>
                            <div className="flex items-center gap-0.5 flex-wrap">
                              {s.eqnCoeffs.map((c, idx) => {
                                const active = idx === s.eqnActiveIdx;
                                return (
                                  <React.Fragment key={idx}>
                                    <button
                                      type="button"
                                      onClick={() => useCalculatorStore.setState({ eqnActiveIdx: idx })}
                                      className={`min-w-[30px] px-1 py-0.5 border text-center font-bold cursor-pointer ${
                                        active ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/40'
                                      }`}
                                    >
                                      {c || '0'}
                                    </button>
                                    {terms[idx] && <span className="text-[9px]">{terms[idx]}</span>}
                                  </React.Fragment>
                                );
                              })}
                              <span className="text-[9px]">= 0</span>
                            </div>
                          </div>
                        );
                      })()
                    )}
                  </div>

                  {/* Authentic Bottom Active-Cell Value Bar */}
                  <div className="pt-0.5 border-t border-[#131d16]/40 flex items-center justify-between text-[9.5px] font-bold shrink-0">
                    <span className="opacity-75">
                      [{s.eqnActiveIdx + 1}/{s.eqnCoeffs.length}]
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span>= {s.eqnCoeffs[s.eqnActiveIdx] || '0'}</span>
                      <button type="button" onClick={s.solveEqnNow} className="px-1.5 py-0.5 lcd-inv text-[8.5px] cursor-pointer">
                        [=] {dict.calc.solveBtn}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {s.eqnStage === 'RESULT' && (
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[9px] font-bold border-b border-[#131d16]/30 pb-0.5">
                    <span>
                      {dict.calc.eqnSolution} ({s.eqnResultIdx + 1}/{Math.max(1, allEqnLines.length)})
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => s.pressKey('KEY_UP')}
                        className="px-1 border border-[#131d16]/45 cursor-pointer hover:bg-[#131d16] hover:text-[#d4dfd0]"
                        aria-label="Previous root"
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        onClick={() => s.pressKey('KEY_DOWN')}
                        className="px-1 border border-[#131d16]/45 cursor-pointer hover:bg-[#131d16] hover:text-[#d4dfd0]"
                        aria-label="Next root"
                      >
                        ▼
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 flex items-center justify-end px-1 overflow-x-auto">
                    <div className="text-[19px] font-bold">
                      <KatexMath latex={currentEqnLine} />
                    </div>
                  </div>

                  <div className="text-[8.5px] opacity-75 flex justify-between border-t border-[#131d16]/25 pt-0.5">
                    <span>{locale === 'vi' ? 'Bấm [=] hoặc ▼ xem tiếp' : 'Press [=] or ▼ for next'}</span>
                    <span>[AC] {locale === 'vi' ? 'Chọn lại' : 'Reset'}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4. INEQ MODE */}
          {s.mode === 'INEQ' && (
            <div className="flex-1 flex flex-col justify-between text-[10px] font-mono-tech">
              {s.ineqStage === 'DEGREE' && (
                <div className="flex-1 flex flex-col justify-between">
                  <div className="lcd-inv px-1.5 py-0.5 text-[9px] font-bold">
                    {locale === 'vi' ? 'Bất phương trình đa thức' : 'Polynomial Inequality'}
                  </div>
                  <div className="space-y-1.5 flex-1 flex flex-col justify-center">
                    <div className="text-[10px] font-bold">{dict.calc.selectPolyDeg} (2~4)</div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {([2, 3, 4] as const).map((deg) => (
                        <button
                          key={deg}
                          type="button"
                          onClick={() => useCalculatorStore.setState({ ineqDegree: deg, ineqStage: 'OP' })}
                          className="p-1.5 border border-[#131d16]/50 hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold"
                        >
                          {deg}: x^{deg}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              {s.ineqStage === 'OP' && (
                <div className="flex-1 flex flex-col justify-between">
                  <div className="lcd-inv px-1.5 py-0.5 text-[9px] font-bold">
                    {locale === 'vi' ? `Chọn dạng dấu (Bậc ${s.ineqDegree})` : `Select Form (Deg ${s.ineqDegree})`}
                  </div>
                  <div className="space-y-0.5 flex-1 flex flex-col justify-center">
                    {([['1', '>'], ['2', '<'], ['3', '>='], ['4', '<=']] as Array<[string, IneqOperator]>).map(([k, op]) => (
                      <button
                        key={op}
                        type="button"
                        onClick={() => s.setIneqConfig(s.ineqDegree, op)}
                        className="px-1.5 py-0.5 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold"
                      >
                        {k}: {formatInEquationPoly(s.ineqDegree, op)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {s.ineqStage === 'INPUT' && (
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-center text-[9px] font-bold">
                    <span>{formatInEquationPoly(s.ineqDegree, s.ineqOp)}</span>
                    <button type="button" onClick={s.solveIneqNow} className="px-1.5 py-0.5 lcd-inv cursor-pointer">{dict.calc.solveBtn}</button>
                  </div>
                  <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${s.ineqCoeffs.length}, minmax(0, 1fr))` }}>
                    {s.ineqCoeffs.map((c, idx) => (
                      <input
                        key={idx}
                        value={c}
                        onChange={(e) => s.setIneqCoeff(idx, e.target.value)}
                        placeholder="0"
                        className={`w-full min-w-0 px-1 py-0.5 border text-center font-bold outline-none ${idx === s.ineqActiveIdx ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/45 bg-transparent'}`}
                      />
                    ))}
                  </div>
                  <div className="text-[9px] font-bold border-t border-[#131d16]/30 pt-0.5 flex justify-between">
                    <span>[{s.ineqActiveIdx + 1}/{s.ineqCoeffs.length}]</span>
                    <span>= {s.ineqCoeffs[s.ineqActiveIdx] || '0'}</span>
                  </div>
                </div>
              )}
              {s.ineqStage === 'RESULT' && (
                <div className="flex-1 flex flex-col justify-between">
                  <div className="text-[9px] font-bold opacity-75">{dict.calc.ineqSolution}</div>
                  <div className="flex-1 flex items-center justify-center text-sm font-bold overflow-x-auto">
                    <KatexMath latex={s.ineqResultLatex} />
                  </div>
                  <div className="text-[8.5px] opacity-75 text-right">[=] {locale === 'vi' ? 'Sửa hệ số' : 'Edit'}</div>
                </div>
              )}
            </div>
          )}

          {/* 5. MATRIX MODE — Authentic DEFINE -> ROWS -> COLS -> EDIT -> AC -> CALC + OPTN */}
          {s.mode === 'MATRIX' && (
            <div className="flex-1 flex flex-col justify-between text-[9.5px] font-mono-tech min-h-0 overflow-hidden">
              {s.matrixStage === 'DEFINE' && (
                <div className="flex-1 flex flex-col justify-between">
                  <div className="lcd-inv px-1.5 py-0.5 flex justify-between font-bold text-[9px]">
                    <span>{locale === 'vi' ? 'Tạo ma trận (Define)' : 'Define Matrix'}</span>
                    <button type="button" onClick={() => s.pressKey('KEY_AC')} className="cursor-pointer">[AC] Tính</button>
                  </div>
                  <div className="grid grid-cols-2 gap-1 flex-1 content-center">
                    {([
                      ['1', 'MatA'], ['2', 'MatB'], ['3', 'MatC'], ['4', 'MatD'],
                    ] as Array<[string, MatrixName]>).map(([k, name]) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => s.selectMatrixToDefine(name)}
                        className="px-1.5 py-1 border border-[#131d16]/45 flex justify-between items-center hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold"
                      >
                        <span>{k}: {name}</span>
                        <span className="text-[8px] opacity-75">
                          {s.matrices[name].rows}×{s.matrices[name].cols}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {s.matrixStage === 'ROWS' && (
                <div className="flex-1 flex flex-col justify-between">
                  <div className="lcd-inv px-1.5 py-0.5 font-bold text-[9px]">{s.activeMatrix}</div>
                  <div className="space-y-1.5 flex-1 flex flex-col justify-center">
                    <div className="text-[10.5px] font-bold">
                      {locale === 'vi' ? 'Số dòng?  1~4' : 'Number of rows?  1~4'}
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => useCalculatorStore.setState({ pendingMatRows: r, matrixStage: 'COLS' })}
                          className="py-1.5 border border-[#131d16]/55 font-bold hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer"
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {s.matrixStage === 'COLS' && (
                <div className="flex-1 flex flex-col justify-between">
                  <div className="lcd-inv px-1.5 py-0.5 font-bold text-[9px]">
                    {s.activeMatrix} ({s.pendingMatRows}×?)
                  </div>
                  <div className="space-y-1.5 flex-1 flex flex-col justify-center">
                    <div className="text-[10.5px] font-bold">
                      {locale === 'vi' ? 'Số cột?  1~4' : 'Number of columns?  1~4'}
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => s.setMatrixDim(s.activeMatrix, s.pendingMatRows, c)}
                          className="py-1.5 border border-[#131d16]/55 font-bold hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer"
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {s.matrixStage === 'EDIT' && (
                <div className="flex-1 flex flex-col justify-between min-h-0">
                  <div className="flex items-center justify-between text-[8.5px] font-bold border-b border-[#131d16]/30 pb-0.5 shrink-0">
                    <span>
                      {s.activeMatrix} ({s.matrices[s.activeMatrix].rows}×{s.matrices[s.activeMatrix].cols})
                    </span>
                    <button
                      type="button"
                      onClick={() => s.pressKey('KEY_AC')}
                      className="px-1 lcd-inv cursor-pointer"
                    >
                      [AC] → {locale === 'vi' ? 'Tính' : 'Calc'}
                    </button>
                  </div>
                  <div className="flex items-stretch gap-1 overflow-y-auto flex-1 py-0.5">
                    <div className="w-1 border-y-2 border-l-2 border-[#131d16] shrink-0" />
                    <div
                      className="grid gap-0.5 flex-1 content-center"
                      style={{ gridTemplateColumns: `repeat(${s.matrices[s.activeMatrix].cols}, minmax(0, 1fr))` }}
                    >
                      {s.matrices[s.activeMatrix].values.map((row, r) =>
                        row.map((val, c) => {
                          const isActive = s.matrixEditCell.row === r && s.matrixEditCell.col === c;
                          return (
                            <button
                              key={`${r}-${c}`}
                              type="button"
                              onClick={() => useCalculatorStore.setState({ matrixEditCell: { row: r, col: c }, matrixCellBuffer: '' })}
                              className={`px-1 py-0.5 border text-center text-[10px] font-bold cursor-pointer truncate ${
                                isActive ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/30'
                              }`}
                            >
                              {isActive && s.matrixCellBuffer !== '' ? s.matrixCellBuffer : formatNumber(val, 5)}
                            </button>
                          );
                        })
                      )}
                    </div>
                    <div className="w-1 border-y-2 border-r-2 border-[#131d16] shrink-0" />
                  </div>
                  <div className="flex items-center justify-between text-[9px] font-bold border-t border-[#131d16]/35 pt-0.5 shrink-0">
                    <span>
                      [{s.matrixEditCell.row + 1},{s.matrixEditCell.col + 1}]
                    </span>
                    <span>
                      = {s.matrixCellBuffer !== ''
                        ? `${s.matrixCellBuffer}▌`
                        : formatNumber(s.matrices[s.activeMatrix].values[s.matrixEditCell.row]?.[s.matrixEditCell.col] ?? 0, 8)}
                    </span>
                  </div>
                </div>
              )}

              {s.matrixStage === 'CALC' && (
                <div className="flex-1 flex flex-col justify-between min-h-0">
                  <div className="flex items-center justify-between text-[8.5px] font-bold border-b border-[#131d16]/30 pb-0.5 shrink-0">
                    <span>{locale === 'vi' ? 'Tính toán Ma trận' : 'Matrix Calc'}</span>
                    <button
                      type="button"
                      onClick={() => s.pressKey('KEY_OPTN')}
                      className="px-1.5 lcd-inv cursor-pointer"
                    >
                      [OPTN]
                    </button>
                  </div>
                  <div className="text-[12px] font-bold min-h-[20px] py-0.5 overflow-x-auto">
                    {s.matrixExpr ? `${s.matrixExpr}▌` : <span className="opacity-45">{locale === 'vi' ? 'Bấm OPTN để gọi MatA / Det...' : 'Press OPTN for MatA / Det...'}</span>}
                  </div>
                  <div className="pt-0.5 border-t border-[#131d16]/30 flex flex-col items-end overflow-x-auto">
                    {s.matrixResultLatex ? (
                      <div className="text-[14px] font-bold">
                        <KatexMath latex={s.matrixResultLatex} />
                      </div>
                    ) : (
                      <span className="text-[11px] opacity-40">0</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 6. VECTOR MODE — Authentic DEFINE -> DIM -> Column EDIT -> AC -> CALC + OPTN */}
          {s.mode === 'VECTOR' && (
            <div className="flex-1 flex flex-col justify-between text-[9.5px] font-mono-tech min-h-0 overflow-hidden">
              {s.vectorStage === 'DEFINE' && (
                <div className="flex-1 flex flex-col justify-between">
                  <div className="lcd-inv px-1.5 py-0.5 flex justify-between font-bold text-[9px]">
                    <span>{locale === 'vi' ? 'Tạo véc-tơ (Define)' : 'Define Vector'}</span>
                    <button type="button" onClick={() => s.pressKey('KEY_AC')} className="cursor-pointer">[AC] Tính</button>
                  </div>
                  <div className="grid grid-cols-2 gap-1 flex-1 content-center">
                    {([
                      ['1', 'VctA'], ['2', 'VctB'], ['3', 'VctC'], ['4', 'VctD'],
                    ] as Array<[string, VectorName]>).map(([k, name]) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => s.selectVectorToDefine(name)}
                        className="px-1.5 py-1 border border-[#131d16]/45 flex justify-between items-center hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold"
                      >
                        <span>{k}: {name}</span>
                        <span className="text-[8px] opacity-75">{s.vectors[name].dim}D</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {s.vectorStage === 'DIM' && (
                <div className="flex-1 flex flex-col justify-between">
                  <div className="lcd-inv px-1.5 py-0.5 font-bold text-[9px]">{s.activeVector}</div>
                  <div className="space-y-1.5 flex-1 flex flex-col justify-center">
                    <div className="text-[10.5px] font-bold">
                      {locale === 'vi' ? 'Kích thước (Số chiều)?  2~3' : 'Dimension?  2~3'}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {([2, 3] as const).map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => s.setVectorDim(s.activeVector, d)}
                          className="py-1.5 border border-[#131d16]/55 font-bold hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer"
                        >
                          {d}: {d}D ({d === 2 ? 'x, y' : 'x, y, z'})
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {s.vectorStage === 'EDIT' && (
                <div className="flex-1 flex flex-col justify-between min-h-0">
                  <div className="flex items-center justify-between text-[8.5px] font-bold border-b border-[#131d16]/30 pb-0.5 shrink-0">
                    <span>{s.activeVector} ({s.vectors[s.activeVector].dim}D)</span>
                    <div className="flex gap-1">
                      <button type="button" onClick={() => s.pressKey('KEY_OPTN')} className="px-1 border border-[#131d16]/50 cursor-pointer">
                        OPTN
                      </button>
                      <button type="button" onClick={() => s.pressKey('KEY_AC')} className="px-1 lcd-inv cursor-pointer">
                        [AC] → {locale === 'vi' ? 'Tính' : 'Calc'}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-stretch justify-center gap-1.5 py-0.5 flex-1">
                    <div className="w-1.5 border-y-2 border-l-2 border-[#131d16]" />
                    <div className="flex flex-col justify-center gap-0.5 w-32">
                      {s.vectors[s.activeVector].values.map((val, idx) => {
                        const isActive = s.vectorEditIdx === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => useCalculatorStore.setState({ vectorEditIdx: idx, vectorCellBuffer: '' })}
                            className={`px-2 py-0.5 border flex items-center justify-between text-[10px] font-bold cursor-pointer ${
                              isActive ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/30'
                            }`}
                          >
                            <span className="opacity-70">{['x', 'y', 'z'][idx]}</span>
                            <span>{isActive && s.vectorCellBuffer !== '' ? `${s.vectorCellBuffer}▌` : formatNumber(val, 6)}</span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="w-1.5 border-y-2 border-r-2 border-[#131d16]" />
                  </div>
                  <div className="text-[8.5px] opacity-75 flex justify-between border-t border-[#131d16]/30 pt-0.5 shrink-0">
                    <span>{locale === 'vi' ? 'OPTN→1 Tạo tiếp VctB' : 'OPTN→1 Define VctB'}</span>
                    <span>[AC] {locale === 'vi' ? 'Tính' : 'Calc'}</span>
                  </div>
                </div>
              )}

              {s.vectorStage === 'CALC' && (
                <div className="flex-1 flex flex-col justify-between min-h-0">
                  <div className="flex items-center justify-between text-[8.5px] font-bold border-b border-[#131d16]/30 pb-0.5 shrink-0">
                    <span>{locale === 'vi' ? 'Tính toán Véc-tơ' : 'Vector Calc'}</span>
                    <button
                      type="button"
                      onClick={() => s.pressKey('KEY_OPTN')}
                      className="px-1.5 lcd-inv cursor-pointer"
                    >
                      [OPTN]
                    </button>
                  </div>
                  <div className="text-[12px] font-bold min-h-[20px] py-0.5 overflow-x-auto">
                    {s.vectorExpr ? `${s.vectorExpr}▌` : <span className="opacity-45">{locale === 'vi' ? 'Bấm OPTN để gọi VctA × VctB...' : 'Press OPTN for VctA × VctB...'}</span>}
                  </div>
                  <div className="pt-0.5 border-t border-[#131d16]/30 flex flex-col items-end overflow-x-auto">
                    {s.vectorResultLatex ? (
                      <div className="text-[14px] font-bold">
                        <KatexMath latex={s.vectorResultLatex} />
                      </div>
                    ) : (
                      <span className="text-[11px] opacity-40">0</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 7. BASE-N MODE */}
          {s.mode === 'BASE_N' && (
            <div className="flex-1 flex flex-col justify-between gap-0.5 text-[10px] font-mono-tech">
              <div className="flex items-center justify-between gap-1 flex-wrap">
                <div className="flex gap-0.5">
                  {(['DEC', 'HEX', 'BIN', 'OCT'] as NumberBase[]).map((b) => (
                    <button key={b} type="button" onClick={() => s.setBaseN(b)} className={`px-1 py-0.5 border border-[#131d16]/50 text-[9px] font-bold cursor-pointer ${s.baseN === b ? 'lcd-inv' : ''}`}>
                      {b}
                    </button>
                  ))}
                </div>
                <div className="flex gap-0.5 text-[8.5px]">
                  {[' AND ', ' OR ', ' XOR ', ' NOT '].map((op) => (
                    <button key={op} type="button" onClick={() => s.insertSnippet(op)} className="px-1 py-0.5 border border-[#131d16]/45 cursor-pointer font-bold">{op.trim()}</button>
                  ))}
                </div>
              </div>
              <div className="text-xs font-bold min-h-[18px] truncate">{s.baseNExpr || '0'}</div>
              <div className="grid grid-cols-2 gap-x-2 pt-0.5 border-t border-[#131d16]/35 text-[9.5px]">
                <div>DEC: <strong>{s.baseNResult.dec}</strong></div>
                <div>HEX: <strong>{s.baseNResult.hex}</strong></div>
                <div className="col-span-2 truncate">BIN: <strong>{s.baseNResult.bin}</strong></div>
                <div>OCT: <strong>{s.baseNResult.oct}</strong></div>
              </div>
            </div>
          )}

          {/* 8. STAT MODE — Authentic SELECT -> DATA -> OPTN -> RESULT */}
          {s.mode === 'STAT' && (
            <div className="flex-1 flex flex-col justify-between text-[9.5px] font-mono-tech min-h-0 overflow-hidden">
              {s.statStage === 'SELECT' && (
                <div className="flex-1 flex flex-col justify-between">
                  <div className="lcd-inv px-1.5 py-0.5 text-[9px] font-bold">
                    {locale === 'vi' ? 'Chọn loại thống kê' : 'Statistics Type'}
                  </div>
                  <div className="grid grid-cols-3 gap-0.5 flex-1 content-center pt-0.5 text-[8.5px]">
                    {([
                      ['1', '1_VAR', locale === 'vi' ? '1-Biến' : '1-Var'],
                      ['2', '2_VAR_LIN', 'a+bx'],
                      ['3', '2_VAR_QUAD', 'a+bx+cx²'],
                      ['4', '2_VAR_LOG', 'a+b·lnx'],
                      ['5', '2_VAR_EXP', 'a·e^(bx)'],
                      ['6', '1_VAR_GROUPED', '[a;b)'],
                      ['7', '2_VAR_ABEXP', 'a·b^x'],
                      ['8', '2_VAR_PWR', 'a·x^b'],
                      ['9', '2_VAR_INV', 'a+b/x'],
                    ] as Array<[string, StatSubMode, string]>).map(([k, sm, lbl]) => (
                      <button
                        key={sm}
                        type="button"
                        onClick={() => s.setStatSubMode(sm)}
                        className="px-1 py-0.5 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer truncate font-bold"
                      >
                        {k}:{lbl}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {s.statStage === 'DATA' && (
                <div className="flex-1 flex flex-col min-h-0">
                  <div className="flex items-center justify-between text-[8.5px] font-bold border-b border-[#131d16]/35 pb-0.5 mb-0.5 shrink-0">
                    <span className="truncate">{dict.calc.statModes[s.statSubMode]}</span>
                    <div className="flex gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label={dict.calc.statAddRow}
                        onClick={() => s.setStatRows([...s.statRows, { x: 0, upperBound: 10, freq: 1, y: 0 }])}
                        className="px-1 border border-[#131d16]/50 cursor-pointer"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => s.pressKey('KEY_OPTN')}
                        className="px-1 lcd-inv cursor-pointer"
                      >
                        OPTN
                      </button>
                    </div>
                  </div>
                  <div className="overflow-y-auto flex-1 space-y-0.5">
                    {s.statRows.map((row, idx) => (
                      <div key={idx} className="flex items-center gap-1">
                        <span className="w-3.5 text-[8px] opacity-65">{idx + 1}</span>
                        <input
                          type="number"
                          value={row.x}
                          onChange={(e) => {
                            const next = [...s.statRows];
                            next[idx] = { ...row, x: parseFloat(e.target.value) || 0 };
                            s.setStatRows(next);
                          }}
                          className="no-spin w-12 px-1 py-0.5 border border-[#131d16]/40 bg-transparent text-center font-bold"
                          title={dict.calc.statXLower}
                          aria-label={dict.calc.statXLower}
                        />
                        {s.statSubMode === '1_VAR_GROUPED' && (
                          <input
                            type="number"
                            value={row.upperBound ?? row.x + 10}
                            onChange={(e) => {
                              const next = [...s.statRows];
                              next[idx] = { ...row, upperBound: parseFloat(e.target.value) || 0 };
                              s.setStatRows(next);
                            }}
                            className="no-spin w-12 px-1 py-0.5 border border-[#131d16]/40 bg-transparent text-center font-bold"
                            title={dict.calc.statUpper}
                            aria-label={dict.calc.statUpper}
                          />
                        )}
                        {s.statSubMode.startsWith('2_VAR') && (
                          <input
                            type="number"
                            value={row.y ?? 0}
                            onChange={(e) => {
                              const next = [...s.statRows];
                              next[idx] = { ...row, y: parseFloat(e.target.value) || 0 };
                              s.setStatRows(next);
                            }}
                            className="no-spin w-11 px-1 py-0.5 border border-[#131d16]/40 bg-transparent text-center font-bold"
                            title={dict.calc.statY}
                            aria-label={dict.calc.statY}
                          />
                        )}
                        {(s.statFreqEnabled || s.statSubMode === '1_VAR_GROUPED') && (
                          <input
                            type="number"
                            value={row.freq ?? 1}
                            onChange={(e) => {
                              const next = [...s.statRows];
                              next[idx] = { ...row, freq: parseFloat(e.target.value) || 1 };
                              s.setStatRows(next);
                            }}
                            className="no-spin w-9 px-1 py-0.5 border border-[#131d16]/40 bg-transparent text-center font-bold"
                            title={dict.calc.statFreq}
                            aria-label={dict.calc.statFreq}
                          />
                        )}
                        <button
                          type="button"
                          aria-label={dict.calc.statDeleteRow}
                          onClick={() => s.setStatRows(s.statRows.filter((_, i) => i !== idx))}
                          className="px-1 border border-[#131d16]/35 cursor-pointer font-bold"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="text-[8px] opacity-75 flex justify-between border-t border-[#131d16]/25 pt-0.5 shrink-0">
                    <span>[OPTN] → 2 {locale === 'vi' ? 'Tính toán' : 'Calc'}</span>
                    <button type="button" onClick={s.computeStatNow} className="font-bold underline cursor-pointer">
                      [=] CALC
                    </button>
                  </div>
                </div>
              )}

              {s.statStage === 'RESULT' && s.statResult && (
                <div className="flex-1 flex flex-col min-h-0">
                  <div className="flex items-center justify-between text-[8.5px] font-bold border-b border-[#131d16]/35 pb-0.5 shrink-0">
                    <span>{locale === 'vi' ? 'Kết quả Thống kê' : 'Stat Results'}</span>
                    <button type="button" onClick={() => s.pressKey('KEY_AC')} className="px-1 lcd-inv cursor-pointer">
                      [AC] {locale === 'vi' ? 'Dữ liệu' : 'Data'}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 overflow-y-auto pt-0.5 flex-1">
                    <div>x̄ = <strong>{formatNumber(s.statResult.meanX, 6)}</strong></div>
                    <div>n = <strong>{s.statResult.n}</strong></div>
                    <div>Σx = <strong>{formatNumber(s.statResult.sumX, 6)}</strong></div>
                    <div>Σx² = <strong>{formatNumber(s.statResult.sumX2, 6)}</strong></div>
                    <div>σx = <strong>{formatNumber(s.statResult.popStdX, 6)}</strong></div>
                    <div>sx = <strong>{formatNumber(s.statResult.sampleStdX, 6)}</strong></div>
                    <div>Q1 = <strong>{formatNumber(s.statResult.q1, 6)}</strong></div>
                    <div>Med = <strong>{formatNumber(s.statResult.median, 6)}</strong></div>
                    <div>Q3 = <strong>{formatNumber(s.statResult.q3, 6)}</strong></div>
                    {s.statResult.sumY !== undefined && (
                      <>
                        <div>ȳ = <strong>{formatNumber(s.statResult.meanY ?? 0, 6)}</strong></div>
                        <div>Σy = <strong>{formatNumber(s.statResult.sumY, 6)}</strong></div>
                        <div>Σy² = <strong>{formatNumber(s.statResult.sumY2 ?? 0, 6)}</strong></div>
                        <div>Σxy = <strong>{formatNumber(s.statResult.sumXY ?? 0, 6)}</strong></div>
                      </>
                    )}
                    {s.statResult.regression && (
                      <div className="col-span-2 pt-0.5 border-t border-[#131d16]/35 space-y-0.5">
                        <div className="font-bold">
                          {s.statResult.regression.formula}: a={formatNumber(s.statResult.regression.a, 5)}, b={formatNumber(s.statResult.regression.b, 5)}
                          {s.statResult.regression.c !== undefined && `, c=${formatNumber(s.statResult.regression.c, 5)}`}
                          {s.statResult.regression.r !== undefined && `, r=${formatNumber(s.statResult.regression.r, 5)}`}
                        </div>
                        <div className="flex items-center gap-1 text-[8.5px]">
                          <input
                            type="number"
                            value={statPredInput}
                            onChange={(e) => setStatPredInput(e.target.value)}
                            className="no-spin w-12 px-1 py-0.5 border border-[#131d16]/45 bg-transparent font-bold"
                            aria-label="Predict value"
                          />
                          <button
                            type="button"
                            onClick={() => s.predictStatNow('Y_HAT', parseFloat(statPredInput) || 0)}
                            className="px-1 py-0.5 lcd-inv font-bold cursor-pointer"
                          >
                            ŷ(x)
                          </button>
                          <button
                            type="button"
                            onClick={() => s.predictStatNow('X_HAT', parseFloat(statPredInput) || 0)}
                            className="px-1 py-0.5 border border-[#131d16]/50 font-bold cursor-pointer"
                          >
                            x̂(y)
                          </button>
                          {s.statPredictResult && <span className="font-bold truncate">{s.statPredictResult}</span>}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 9. DIST MODE — Authentic Paginated 4-Item Menu -> Vertical Param List -> Result */}
          {s.mode === 'DIST' && (
            <div className="flex-1 flex flex-col justify-between text-[9.5px] font-mono-tech min-h-0 overflow-hidden">
              {s.distStage === 'SELECT' && (
                <div className="flex-1 flex flex-col justify-between">
                  <div className="lcd-inv px-1.5 py-0.5 flex justify-between font-bold text-[9px]">
                    <span>{locale === 'vi' ? 'Phân phối (Distribution)' : 'Distribution'}</span>
                    <button type="button" onClick={() => s.pressKey('KEY_DOWN')} className="cursor-pointer">
                      {s.distPage + 1}/3 ▼
                    </button>
                  </div>
                  <div className="space-y-0.5 flex-1 flex flex-col justify-center">
                    {(s.distPage === 0
                      ? ([
                          ['1', 'NORMAL_PD'],
                          ['2', 'NORMAL_CD'],
                          ['3', 'INV_NORMAL'],
                          ['4', 'BINOMIAL_PD'],
                        ] as Array<[string, DistType]>)
                      : s.distPage === 1
                      ? ([
                          ['1', 'BINOMIAL_CD'],
                          ['2', 'POISSON_PD'],
                          ['3', 'POISSON_CD'],
                          ['4', 'STUDENT_T_CD'],
                        ] as Array<[string, DistType]>)
                      : ([['1', 'STUDENT_T_INV']] as Array<[string, DistType]>)
                    ).map(([k, dt]) => (
                      <button
                        key={dt}
                        type="button"
                        onClick={() => s.selectDistType(dt)}
                        className="w-full px-1.5 py-0.5 border border-[#131d16]/40 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold"
                      >
                        {k}: {DIST_LABELS[dt]}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {s.distStage === 'INPUT' && (
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-center text-[9px] font-bold border-b border-[#131d16]/30 pb-0.5">
                    <span>{DIST_LABELS[s.distType]}</span>
                    <button type="button" onClick={s.computeDistNow} className="px-1.5 py-0.5 lcd-inv cursor-pointer">[=] CALC</button>
                  </div>
                  <div className="space-y-0.5 flex-1 overflow-y-auto py-0.5">
                    {(s.distType === 'INV_NORMAL' || s.distType === 'STUDENT_T_INV') && (
                      <div className="flex items-center justify-between gap-1 px-1.5 py-0.5 border border-[#131d16]/35 text-[8.5px]">
                        <span className="font-bold">Tail</span>
                        <div className="flex gap-0.5">
                          {(['LEFT', 'CENTER', 'RIGHT'] as const).map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => s.setDistTail(t)}
                              className={`px-1 border border-[#131d16]/45 cursor-pointer font-bold ${
                                s.distTail === t ? 'lcd-inv' : ''
                              }`}
                            >
                              {t === 'LEFT' ? 'Left' : t === 'CENTER' ? 'Center' : 'Right'}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    {s.distParamKeys.map((k, idx) => (
                      <div
                        key={k}
                        onClick={() => useCalculatorStore.setState({ distActiveIdx: idx })}
                        className={`flex items-center justify-between gap-1 px-1.5 py-0.5 border cursor-pointer ${
                          idx === s.distActiveIdx ? 'lcd-inv border-[#131d16] font-bold' : 'border-[#131d16]/35'
                        }`}
                      >
                        <span>{DIST_PARAM_LABELS[k] ?? k}</span>
                        <input
                          type="text"
                          value={s.distParams[k] ?? ''}
                          onChange={(e) => s.setDistParam(k, e.target.value)}
                          className="w-20 text-right bg-transparent outline-none font-bold"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {s.distStage === 'RESULT' && (
                <div className="flex-1 flex flex-col justify-between">
                  <div className="text-[9px] font-bold opacity-75 border-b border-[#131d16]/30 pb-0.5 flex justify-between">
                    <span>{DIST_LABELS[s.distType]}</span>
                    {(s.distType === 'INV_NORMAL' || s.distType === 'STUDENT_T_INV') && (
                      <span>Tail: {s.distTail}</span>
                    )}
                  </div>
                  <div className="flex-1 flex flex-col items-end justify-center px-1">
                    {s.distError ? (
                      <div className="font-bold text-xs">{s.distError}</div>
                    ) : s.distBounds?.lower !== undefined && s.distBounds?.upper !== undefined ? (
                      <div className="text-right font-bold text-xs space-y-0.5">
                        <div>x₁ = {formatNumber(s.distBounds.lower, 7)}</div>
                        <div>x₂ = {formatNumber(s.distBounds.upper, 7)}</div>
                      </div>
                    ) : (
                      <div className="text-lg font-bold">
                        {s.distType === 'INV_NORMAL' || s.distType === 'STUDENT_T_INV' ? 'x = ' : 'p = '}
                        {s.distResult !== null ? formatNumber(s.distResult, 8) : '—'}
                      </div>
                    )}
                  </div>
                  <div className="text-[8.5px] opacity-75 text-right border-t border-[#131d16]/25 pt-0.5">
                    [=] {locale === 'vi' ? 'Sửa tham số' : 'Edit'} · [AC] {locale === 'vi' ? 'Chọn lại' : 'Menu'}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 10. SPREADSHEET MODE (45 rows + $A$1 + Fill Formula / Fill Value modal) */}
          {s.mode === 'SPREADSHEET' && s.sheetFillModal !== 'NONE' && (
            <div className="flex-1 flex flex-col justify-between text-[9.5px] font-mono-tech">
              <div className="lcd-inv px-1.5 py-0.5 flex justify-between font-bold text-[9px]">
                <span>{s.sheetFillModal === 'FORMULA' ? 'Fill Formula ($A$1 OK)' : 'Fill Value'}</span>
                <button type="button" onClick={() => s.setSheetFillModal('NONE')} className="cursor-pointer">[AC]</button>
              </div>
              <div className="space-y-1 flex-1 flex flex-col justify-center">
                <div className="flex items-center gap-1">
                  <span className="w-12 font-bold">{s.sheetFillModal === 'FORMULA' ? 'Form:' : 'Value:'}</span>
                  <input
                    type="text"
                    value={s.sheetFillExpr}
                    onChange={(e) => useCalculatorStore.setState({ sheetFillExpr: e.target.value })}
                    className="flex-1 px-1 py-0.5 border border-[#131d16]/50 bg-transparent font-bold outline-none"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-12 font-bold">Range:</span>
                  <input
                    type="text"
                    value={s.sheetFillRange}
                    onChange={(e) => useCalculatorStore.setState({ sheetFillRange: e.target.value })}
                    placeholder="A2:A10"
                    className="flex-1 px-1 py-0.5 border border-[#131d16]/50 bg-transparent font-bold outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    s.sheetFillModal === 'FORMULA'
                      ? s.fillSheetFormulaRangeNow(s.sheetFillRange, s.sheetFillExpr)
                      : s.fillSheetValueRangeNow(s.sheetFillRange, s.sheetFillExpr)
                  }
                  className="px-2 py-0.5 lcd-inv font-bold cursor-pointer"
                >
                  [=] {locale === 'vi' ? 'Thực hiện' : 'Execute'}
                </button>
              </div>
            </div>
          )}

          {s.mode === 'SPREADSHEET' && s.sheetFillModal === 'NONE' && (
            <div className="flex-1 flex flex-col gap-0.5 text-[9.5px] font-mono-tech min-h-0 overflow-hidden">
              <div className="flex items-center gap-1 shrink-0">
                <span className="px-1 py-0.5 lcd-inv font-bold">{s.sheetSelectedCell}</span>
                <input
                  type="text"
                  value={s.sheetCells[s.sheetSelectedCell] ?? ''}
                  onChange={(e) => s.setSheetCell(s.sheetSelectedCell, e.target.value)}
                  placeholder="=$A$1*B1, =SUM(A1:A5)"
                  className="flex-1 px-1 py-0.5 border border-[#131d16]/45 bg-transparent outline-none min-w-0 font-bold"
                />
              </div>
              <div className="overflow-auto flex-1">
                <table className="w-full border-collapse">
                  <thead className="sticky top-0 bg-[#ced9c7]">
                    <tr>
                      <th className="w-5 border border-[#131d16]/40 px-0.5">#</th>
                      {(['A', 'B', 'C', 'D', 'E'] as const).map((col) => (
                        <th key={col} className="border border-[#131d16]/40 px-0.5">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: 45 }, (_, i) => i + 1).map((row) => (
                      <tr key={row}>
                        <td className="border border-[#131d16]/30 px-0.5 text-center font-bold">{row}</td>
                        {(['A', 'B', 'C', 'D', 'E'] as const).map((col) => {
                          const ref = `${col}${row}`;
                          const val = s.sheetEvaluated[ref];
                          const active = s.sheetSelectedCell === ref;
                          return (
                            <td
                              key={ref}
                              onClick={() => s.setSheetSelectedCell(ref)}
                              className={`border border-[#131d16]/30 px-1 py-0.5 text-right cursor-pointer truncate max-w-[46px] ${active ? 'lcd-inv font-bold' : ''}`}
                            >
                              {val !== undefined ? (typeof val === 'number' ? formatNumber(val, 5) : val) : ''}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 11. RATIO MODE — Authentic 1: A:B=X:D | 2: A:B=C:X -> Keypad Input -> Result */}
          {s.mode === 'RATIO' && (
            <div className="flex-1 flex flex-col justify-between gap-1 text-[10px] font-mono-tech">
              {s.ratioStage === 'SELECT' && (
                <>
                  <div className="lcd-inv px-1.5 py-0.5 text-[9px] font-bold">
                    {locale === 'vi' ? 'Tỉ lệ thức (Ratio)' : 'Ratio'}
                  </div>
                  <div className="space-y-1 flex-1 flex flex-col justify-center">
                    <button type="button" onClick={() => s.pressKey('KEY_1')} className="w-full px-2 py-1.5 border border-[#131d16]/50 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">
                      1: A : B = X : D
                    </button>
                    <button type="button" onClick={() => s.pressKey('KEY_2')} className="w-full px-2 py-1.5 border border-[#131d16]/50 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">
                      2: A : B = C : X
                    </button>
                  </div>
                </>
              )}
              {s.ratioStage === 'INPUT' && (
                <>
                  <div className="flex items-center justify-between text-[9px] font-bold border-b border-[#131d16]/30 pb-0.5">
                    <span>A : B = {s.ratioUnknown === 'C' ? 'X : D' : 'C : X'}</span>
                    <button type="button" onClick={s.solveRatioNow} className="px-1.5 py-0.5 lcd-inv cursor-pointer">[=] {dict.calc.solveBtn}</button>
                  </div>
                  <div className="grid grid-cols-3 gap-1 flex-1 items-center">
                    {([
                      ['A', s.ratioA, 0, (v: string) => s.setRatioFields({ a: v })],
                      ['B', s.ratioB, 1, (v: string) => s.setRatioFields({ b: v })],
                      [s.ratioUnknown === 'C' ? 'D' : 'C', s.ratioCOrD, 2, (v: string) => s.setRatioFields({ cOrD: v })],
                    ] as const).map(([lbl, val, idx, onCh]) => (
                      <div key={lbl} onClick={() => useCalculatorStore.setState({ ratioActiveIdx: idx })} className="cursor-pointer">
                        <div className="text-[8.5px] font-bold opacity-75">{lbl}</div>
                        <input
                          value={val}
                          onChange={(e) => onCh(e.target.value)}
                          placeholder="0"
                          className={`w-full px-1 py-0.5 border text-center font-bold outline-none ${
                            s.ratioActiveIdx === idx ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/45 bg-transparent'
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="text-[8.5px] opacity-75 text-right border-t border-[#131d16]/25 pt-0.5">
                    {locale === 'vi' ? 'Nhập số rồi bấm [=]' : 'Enter values then [=]'}
                  </div>
                </>
              )}
              {s.ratioStage === 'RESULT' && (
                <>
                  <div className="text-[9px] font-bold opacity-75 border-b border-[#131d16]/30 pb-0.5">
                    A : B = {s.ratioUnknown === 'C' ? 'X : D' : 'C : X'}
                  </div>
                  <div className="flex-1 flex items-center justify-end text-lg font-bold">
                    <KatexMath latex={s.ratioResultLatex || 'X = ?'} />
                  </div>
                  <div className="text-[8.5px] opacity-75 text-right border-t border-[#131d16]/25 pt-0.5">
                    [=] {locale === 'vi' ? 'Sửa số' : 'Edit'} · [AC] {locale === 'vi' ? 'Chọn dạng' : 'Type'}
                  </div>
                </>
              )}
            </div>
          )}

          {/* 12. VERIFY MODE — Authentic OPTN relation picker */}
          {s.mode === 'VERIFY' && (
            <div className="flex-1 flex flex-col justify-between gap-1 text-[10px] font-mono-tech">
              <div className="flex items-center justify-between text-[8.5px] font-bold border-b border-[#131d16]/30 pb-0.5">
                <span>{locale === 'vi' ? 'Kiểm chứng (VERIFY)' : 'Verify'}</span>
                <button type="button" onClick={() => s.pressKey('KEY_OPTN')} className="px-1.5 lcd-inv cursor-pointer">[OPTN] {s.verifyOp}</button>
              </div>
              <div className="flex items-center gap-0.5">
                <input value={s.verifyLeft} onChange={(e) => s.setVerifyFields({ left: e.target.value })} className="flex-1 px-1 py-0.5 border border-[#131d16]/45 bg-transparent min-w-0 font-bold" />
                <button type="button" onClick={() => s.pressKey('KEY_OPTN')} className="px-1 py-0.5 lcd-inv font-bold cursor-pointer shrink-0">
                  {s.verifyOp === '!=' ? '≠' : s.verifyOp === '>=' ? '≥' : s.verifyOp === '<=' ? '≤' : s.verifyOp}
                </button>
                <input value={s.verifyRight} onChange={(e) => s.setVerifyFields({ right: e.target.value })} className="flex-1 px-1 py-0.5 border border-[#131d16]/45 bg-transparent min-w-0 font-bold" />
                {s.verifyOp2 ? (
                  <>
                    <select
                      value={s.verifyOp2}
                      onChange={(e) => s.setVerifyFields({ op2: e.target.value as typeof s.verifyOp2 })}
                      className="px-0.5 py-0.5 lcd-inv font-bold text-[9px] outline-none"
                    >
                      <option value="">×</option>
                      <option value="<">&lt;</option>
                      <option value="<=">≤</option>
                      <option value=">">&gt;</option>
                      <option value=">=">≥</option>
                      <option value="=">=</option>
                    </select>
                    <input value={s.verifyThird} onChange={(e) => s.setVerifyFields({ third: e.target.value })} className="flex-1 px-1 py-0.5 border border-[#131d16]/45 bg-transparent min-w-0 font-bold" placeholder="c" />
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => s.setVerifyFields({ op2: '<', third: '' })}
                    className="px-1 py-0.5 border border-[#131d16]/40 text-[8.5px] font-bold cursor-pointer shrink-0"
                    title="Chain 2nd comparison"
                  >
                    +&lt;
                  </button>
                )}
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-[#131d16]/35">
                <button type="button" onClick={s.runVerifyNow} className="px-1.5 py-0.5 lcd-inv text-[9.5px] font-bold cursor-pointer">[=] {dict.calc.verifyBtn}</button>
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] opacity-80">{s.verifyDetail}</span>
                  {s.verifyVerdict !== null && (
                    <span className="px-1.5 py-0.5 lcd-inv font-bold text-[10.5px]">
                      {s.verifyVerdict ? 'TRUE' : 'FALSE'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
