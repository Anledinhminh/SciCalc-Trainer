import React, { useState } from 'react';
import { useCalculatorStore, MENU_MODE_ORDER } from '../../store/calculatorStore';
import { useTrainerStore } from '../../store/trainerStore';
import { vi } from '../../i18n/vi';
import { en } from '../../i18n/en';
import type {
  CalculatorMode,
  DistType,
  EqnSubMode,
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

export const LcdScreen: React.FC = () => {
  const s = useCalculatorStore();
  const locale = useTrainerStore((t) => t.locale);
  const dict = locale === 'vi' ? vi : en;

  const [constQuery, setConstQuery] = useState('');
  const [unitInputVal, setUnitInputVal] = useState('1');
  const [selectedUnitId, setSelectedUnitId] = useState(UNIT_CONVERSIONS[0].id);

  const selectedUnit = UNIT_CONVERSIONS.find((u) => u.id === selectedUnitId) ?? UNIT_CONVERSIONS[0];
  const convertedUnitVal = selectedUnit.convert(parseFloat(unitInputVal) || 0);
  const hasM = Math.abs(s.variables.M) > 1e-12;
  const activeMenuTile = MODE_TILES[s.menuCursor] ?? MODE_TILES[0];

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
          <button
            type="button"
            onClick={s.toggleAngleUnit}
            className="px-1 leading-tight font-bold lcd-inv cursor-pointer"
            title="DEG / RAD / GRAD"
          >
            {s.angleUnit === 'DEG' ? 'D' : s.angleUnit === 'RAD' ? 'R' : 'G'}
          </button>
          <span className="px-1 leading-tight font-bold border border-[#131d16]/70">
            {s.dmsDisplay ? 'DMS' : s.preferExact ? 'Math' : 'Line'}
          </span>
          {s.mode === 'CMPLX' && <span className="px-1 leading-tight font-bold lcd-inv italic">i</span>}
        </div>

        <div className="flex items-center gap-1.5 font-bold">
          {s.history.length > 0 && (s.mode === 'COMP' || s.mode === 'CMPLX') && (
            <span className="text-[8.5px]" title="▲▼ Replay">▲▼</span>
          )}
          <span className="text-[8.5px] opacity-80">{s.mode}</span>
        </div>
      </div>

      {/* OVERLAY 0: SHIFT + MENU (MONOCHROME SETUP) */}
      {s.setupOpen && (
        <div className="flex-1 flex flex-col justify-between text-[10px] font-mono-tech relative z-10">
          <div className="lcd-inv px-1.5 py-0.5 flex items-center justify-between font-bold text-[9.5px]">
            <span>SETUP</span>
            <button type="button" aria-label={dict.legal.close} onClick={() => s.setSetupOpen(false)} className="cursor-pointer">
              [AC]
            </button>
          </div>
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
              <span>4:{locale === 'vi' ? 'Định dạng' : 'Format'}</span>
              <span className="font-bold">{s.preferExact ? 'MathIO' : 'LineIO'}</span>
            </button>
            <button
              type="button"
              onClick={() => s.pressKey('KEY_5')}
              className="w-full px-1.5 py-0.5 border border-[#131d16]/40 flex justify-between cursor-pointer hover:bg-[#131d16]/10"
            >
              <span>5:{locale === 'vi' ? 'Âm phím' : 'Key Sound'}</span>
              <span className="font-bold">{s.soundEnabled ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>
      )}

      {/* OVERLAY 1: AUTHENTIC 192×63 MONOCHROME ICON-GRID MENU */}
      {!s.setupOpen && s.menuOpen && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative z-10">
          {/* Active App Header Bar (just like real 580VN X!) */}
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

      {/* OVERLAY 2: MONOCHROME OPTN (47 Constants / 40 Units / Functions / History) */}
      {!s.setupOpen && !s.menuOpen && s.optnOpen && (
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
              <button type="button" onClick={() => s.insertSnippet('arg(')} className="p-1 border border-[#131d16]/45 hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">Arg(z)</button>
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
      {!s.setupOpen && !s.menuOpen && !s.optnOpen && (
        <div className="flex-1 flex flex-col justify-between min-h-0 overflow-hidden relative z-10">
          {/* 1. COMP & CMPLX — Authentic 2D Natural Textbook Display */}
          {(s.mode === 'COMP' || s.mode === 'CMPLX') && (
            <>
              <div className="min-h-[42px] overflow-x-auto py-0.5 text-[15px] flex items-center">
                <KatexMath latex={exprToLatex(s.expression, s.promptMode === 'NONE')} />
              </div>

              {s.promptMode !== 'NONE' && (
                <div className="my-0.5 px-2 py-0.5 lcd-inv flex items-center justify-between font-mono-tech text-[11px] font-bold">
                  <span>
                    {s.promptMode === 'CALC_X'
                      ? 'X?'
                      : s.promptMode === 'CALC_Y'
                      ? 'Y?'
                      : 'Solve for X  (X₀?)'}
                  </span>
                  <span className="text-xs">{s.promptInput || '_'}</span>
                </div>
              )}

              <div className="pt-0.5 border-t border-[#131d16]/25 flex flex-col items-end">
                {s.statusMessage && (
                  <div className="text-[9px] font-mono-tech opacity-75 leading-tight">{s.statusMessage}</div>
                )}
                <div className="text-[20px] font-bold overflow-x-auto max-w-full leading-tight">
                  {s.result ? (
                    <KatexMath latex={s.result.displayLatex} />
                  ) : (
                    <span className="font-mono-tech opacity-35 text-lg">0</span>
                  )}
                </div>
                {s.result?.isComplex && s.result.complexPolar && !s.result.error && (
                  <div className="text-[9.5px] opacity-80 leading-tight">
                    <KatexMath latex={s.result.complexPolar} />
                  </div>
                )}
              </div>
            </>
          )}

          {/* 2. TABLE MODE */}
          {s.mode === 'TABLE' && (
            <div className="flex-1 flex flex-col gap-1 text-[10.5px] font-mono-tech min-h-0 overflow-hidden">
              {s.tableStage !== 'VIEW' ? (
                <div className="space-y-1">
                  <div className={`px-1.5 py-1 border ${s.tableStage === 'FX' ? 'border-[#131d16] bg-[#131d16]/10' : 'border-[#131d16]/35'}`}>
                    <div className="text-[8.5px] opacity-75">f(x) =</div>
                    <div className="text-xs min-h-[18px]">
                      <KatexMath latex={exprToLatex(s.tableFx, s.tableStage === 'FX')} />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {(['START', 'END', 'STEP'] as const).map((st) => {
                      const val = st === 'START' ? s.tableStart : st === 'END' ? s.tableEnd : s.tableStep;
                      return (
                        <div key={st} className={`px-1.5 py-0.5 border ${s.tableStage === st ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/35'}`}>
                          <div className="text-[8px] opacity-75">{st}?</div>
                          <div className="font-bold text-[11px]">{val || '_'}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col flex-1 min-h-0">
                  <div className="flex items-center justify-between text-[9px] pb-0.5 mb-0.5 border-b border-[#131d16]/40 shrink-0 font-bold">
                    <span>
                      MAX:{s.tableMaxRow?.fx !== null && s.tableMaxRow ? formatNumber(s.tableMaxRow.fx) : '—'} · MIN:{s.tableMinRow?.fx !== null && s.tableMinRow ? formatNumber(s.tableMinRow.fx) : '—'}
                    </span>
                    <span>{dict.calc.rootsLabel}≈{s.tableSignChanges.length}</span>
                  </div>
                  <div className="overflow-y-auto flex-1">
                    <table className="w-full text-[10px] border-collapse">
                      <thead>
                        <tr className="border-b border-[#131d16]/50">
                          <th className="text-left py-0.5 px-1 border-r border-[#131d16]/30">x</th>
                          <th className="text-right py-0.5 px-1">f(x)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {s.tableRows.map((row, idx) => {
                          const isMax = s.tableMaxRow && row.x === s.tableMaxRow.x;
                          const isMin = s.tableMinRow && row.x === s.tableMinRow.x;
                          return (
                            <tr key={idx} className={idx === s.tableSelectedIdx ? 'lcd-inv font-bold' : 'border-b border-[#131d16]/15'}>
                              <td className="py-0.5 px-1 border-r border-[#131d16]/25">{formatNumber(row.x, 6)}</td>
                              <td className="py-0.5 px-1 text-right">
                                {row.fx === null ? 'ERROR' : formatNumber(row.fx, 7)}
                                {isMax && <span className="ml-1 text-[8px] px-0.5 border border-current">MAX</span>}
                                {isMin && <span className="ml-1 text-[8px] px-0.5 border border-current">MIN</span>}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. EQN MODE */}
          {s.mode === 'EQN' && (
            <div className="flex-1 flex flex-col gap-1 text-[10px] font-mono-tech min-h-0 overflow-hidden">
              {s.eqnStage === 'SELECT' && (
                <div className="grid grid-cols-2 gap-1 overflow-y-auto">
                  {([
                    ['1', 'SIMUL_2', dict.calc.simul2], ['2', 'SIMUL_3', dict.calc.simul3],
                    ['3', 'SIMUL_4', dict.calc.simul4], ['4', 'POLY_2', dict.calc.poly2],
                    ['5', 'POLY_3', dict.calc.poly3], ['6', 'POLY_4', dict.calc.poly4],
                  ] as Array<[string, EqnSubMode, string]>).map(([k, sm, lbl]) => (
                    <button key={sm} type="button" onClick={() => s.setEqnSubMode(sm)} className="px-1.5 py-1 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer">
                      <strong>{k}:</strong> {lbl}
                    </button>
                  ))}
                </div>
              )}
              {s.eqnStage === 'INPUT' && (
                <div className="space-y-1 flex-1 overflow-y-auto">
                  <div className="flex items-center justify-between text-[9px] font-bold">
                    <span>{s.eqnSubMode} [{s.eqnActiveIdx + 1}/{s.eqnCoeffs.length}]</span>
                    <button type="button" onClick={s.solveEqnNow} className="px-1.5 py-0.5 lcd-inv cursor-pointer">{dict.calc.solveBtn} (=)</button>
                  </div>
                  <div
                    className="grid gap-1"
                    style={{
                      gridTemplateColumns: s.eqnSubMode.startsWith('SIMUL_')
                        ? `repeat(${s.eqnSubMode === 'SIMUL_2' ? 3 : s.eqnSubMode === 'SIMUL_3' ? 4 : 5}, minmax(0, 1fr))`
                        : `repeat(${s.eqnCoeffs.length}, minmax(0, 1fr))`,
                    }}
                  >
                    {s.eqnCoeffs.map((c, idx) => (
                      <input
                        key={idx}
                        type="text"
                        value={c}
                        onChange={(e) => s.setEqnCoeff(idx, e.target.value)}
                        placeholder="0"
                        className={`px-1 py-0.5 border text-center outline-none text-[11px] font-bold ${
                          idx === s.eqnActiveIdx ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/40 bg-transparent'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}
              {s.eqnStage === 'RESULT' && (
                <div className="space-y-0.5 overflow-y-auto flex-1">
                  <div className="text-[9px] font-bold opacity-75">{dict.calc.eqnSolution}:</div>
                  {s.eqnResults.map((line, i) => (
                    <div key={i} className="text-[13px] font-bold"><KatexMath latex={line} /></div>
                  ))}
                  {s.eqnExtrema.length > 0 && (
                    <div className="pt-0.5 border-t border-[#131d16]/35 text-[11px]">
                      {s.eqnExtrema.map((ex, i) => <div key={i}><KatexMath latex={ex} /></div>)}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 4. INEQ MODE */}
          {s.mode === 'INEQ' && (
            <div className="flex-1 flex flex-col gap-1 text-[10px] font-mono-tech">
              {s.ineqStage === 'DEGREE' && (
                <div className="space-y-1">
                  <div className="text-[9.5px] font-bold">{dict.calc.selectPolyDeg}</div>
                  <div className="grid grid-cols-3 gap-1">
                    {([2, 3, 4] as const).map((deg) => (
                      <button key={deg} type="button" onClick={() => s.setIneqConfig(deg, s.ineqOp)} className="p-1.5 border border-[#131d16]/50 hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">
                        {deg}: x^{deg}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {s.ineqStage === 'OP' && (
                <div className="grid grid-cols-2 gap-1">
                  {([['1', '>'], ['2', '<'], ['3', '>='], ['4', '<=']] as Array<[string, IneqOperator]>).map(([k, op]) => (
                    <button key={op} type="button" onClick={() => s.setIneqConfig(s.ineqDegree, op)} className="p-1.5 border border-[#131d16]/50 hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">
                      {k}: P(x) {op} 0
                    </button>
                  ))}
                </div>
              )}
              {s.ineqStage === 'INPUT' && (
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[9.5px] font-bold">
                    <span>deg {s.ineqDegree} ({s.ineqOp} 0)</span>
                    <button type="button" onClick={s.solveIneqNow} className="px-1.5 py-0.5 lcd-inv cursor-pointer">{dict.calc.solveBtn}</button>
                  </div>
                  <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${s.ineqCoeffs.length}, 1fr)` }}>
                    {s.ineqCoeffs.map((c, idx) => (
                      <input key={idx} value={c} onChange={(e) => s.setIneqCoeff(idx, e.target.value)} placeholder="0" className={`px-1 py-0.5 border text-center font-bold ${idx === s.ineqActiveIdx ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/45 bg-transparent'}`} />
                    ))}
                  </div>
                </div>
              )}
              {s.ineqStage === 'RESULT' && (
                <div className="py-2 text-center">
                  <div className="text-[9px] font-bold opacity-75 mb-1">{dict.calc.ineqSolution}</div>
                  <div className="text-sm font-bold"><KatexMath latex={s.ineqResultLatex} /></div>
                </div>
              )}
            </div>
          )}

          {/* 5. MATRIX MODE */}
          {s.mode === 'MATRIX' && (
            <div className="flex-1 flex flex-col gap-1 text-[9.5px] font-mono-tech min-h-0 overflow-hidden">
              <div className="flex items-center justify-between gap-1 flex-wrap shrink-0">
                <div className="flex gap-0.5">
                  {([['1', 'MatA'], ['2', 'MatB']] as Array<[string, MatrixName]>).map(([k, name]) => (
                    <button key={name} type="button" onClick={() => useCalculatorStore.setState({ activeMatrix: name, matrixStage: 'EDIT', matrixEditCell: { row: 0, col: 0 }, matrixCellBuffer: '' })} className={`px-1 py-0.5 border border-[#131d16]/50 cursor-pointer font-bold ${s.activeMatrix === name ? 'lcd-inv' : ''}`}>
                      {k}:{name}
                    </button>
                  ))}
                  {[2, 3, 4].map((dim) => (
                    <button key={dim} type="button" onClick={() => s.setMatrixDim(s.activeMatrix, dim, dim)} className="px-1 py-0.5 border border-[#131d16]/35 cursor-pointer">{dim}×{dim}</button>
                  ))}
                </div>
                <div className="flex gap-0.5">
                  <button type="button" onClick={() => s.runMatrixOp('DET')} className="px-1 py-0.5 border border-[#131d16] font-bold cursor-pointer hover:bg-[#131d16] hover:text-[#d4dfd0]">3:Det</button>
                  <button type="button" onClick={() => s.runMatrixOp('INV')} className="px-1 py-0.5 border border-[#131d16]/50 cursor-pointer">4:Inv</button>
                  <button type="button" onClick={() => s.runMatrixOp('MUL_AB')} className="px-1 py-0.5 border border-[#131d16]/50 cursor-pointer">5:A×B</button>
                  <button type="button" onClick={() => s.runMatrixOp('RANK')} className="px-1 py-0.5 border border-[#131d16]/50 cursor-pointer">6:Rk</button>
                </div>
              </div>
              {s.matrixStage === 'RESULT' ? (
                <div className="flex-1 flex flex-col items-center justify-center overflow-auto">
                  <div className="text-[9px] font-bold opacity-75">{s.matrixResultLabel}</div>
                  <div className="text-xs font-bold"><KatexMath latex={s.matrixResultLatex} /></div>
                </div>
              ) : (
                <div className="grid gap-0.5 overflow-y-auto" style={{ gridTemplateColumns: `repeat(${s.matrices[s.activeMatrix].cols}, 1fr)` }}>
                  {s.matrices[s.activeMatrix].values.map((row, r) =>
                    row.map((val, c) => {
                      const isActive = s.matrixStage === 'EDIT' && s.matrixEditCell.row === r && s.matrixEditCell.col === c;
                      return (
                        <input
                          key={`${r}-${c}`}
                          type="text"
                          value={isActive && s.matrixCellBuffer !== '' ? s.matrixCellBuffer : String(val)}
                          onChange={(e) => s.setMatrixCell(s.activeMatrix, r, c, parseFloat(e.target.value) || 0)}
                          className={`px-1 py-0.5 border text-center text-[11px] font-bold outline-none ${
                            isActive ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/35 bg-transparent'
                          }`}
                        />
                      );
                    })
                  )}
                </div>
              )}
            </div>
          )}

          {/* 6. VECTOR MODE */}
          {s.mode === 'VECTOR' && (
            <div className="flex-1 flex flex-col gap-1 text-[9.5px] font-mono-tech">
              <div className="flex items-center justify-between gap-1 flex-wrap">
                <div className="flex gap-0.5">
                  {([['1', 'VctA'], ['2', 'VctB']] as Array<[string, VectorName]>).map(([k, name]) => (
                    <button key={name} type="button" onClick={() => useCalculatorStore.setState({ activeVector: name, vectorStage: 'EDIT', vectorEditIdx: 0, vectorCellBuffer: '' })} className={`px-1 py-0.5 border border-[#131d16]/50 cursor-pointer font-bold ${s.activeVector === name ? 'lcd-inv' : ''}`}>
                      {k}:{name}
                    </button>
                  ))}
                </div>
                <div className="flex gap-0.5">
                  <button type="button" onClick={() => s.runVectorOp('CROSS')} className="px-1 py-0.5 border border-[#131d16] font-bold cursor-pointer">3:A×B</button>
                  <button type="button" onClick={() => s.runVectorOp('DOT')} className="px-1 py-0.5 border border-[#131d16]/50 cursor-pointer">4:A·B</button>
                  <button type="button" onClick={() => s.runVectorOp('ANGLE')} className="px-1 py-0.5 border border-[#131d16]/50 cursor-pointer">5:∠</button>
                  <button type="button" onClick={() => s.runVectorOp('NORM_A')} className="px-1 py-0.5 border border-[#131d16]/50 cursor-pointer">6:|A|</button>
                </div>
              </div>
              {s.vectorStage === 'RESULT' ? (
                <div className="flex-1 flex flex-col items-center justify-center">
                  <div className="text-[9px] font-bold opacity-75">{s.vectorResultLabel}</div>
                  <div className="text-sm font-bold"><KatexMath latex={s.vectorResultLatex} /></div>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="text-[9.5px] font-bold">{s.activeVector} ({s.vectors[s.activeVector].dim}D):</div>
                  <div className="grid grid-cols-3 gap-1">
                    {s.vectors[s.activeVector].values.map((val, idx) => {
                      const isActive = s.vectorStage === 'EDIT' && s.vectorEditIdx === idx;
                      return (
                        <div key={idx}>
                          <div className="text-[8.5px] opacity-75">{['x', 'y', 'z'][idx]}</div>
                          <input
                            type="text"
                            value={isActive && s.vectorCellBuffer !== '' ? s.vectorCellBuffer : String(val)}
                            onChange={(e) => s.setVectorCell(s.activeVector, idx, parseFloat(e.target.value) || 0)}
                            className={`w-full px-1 py-0.5 border text-center font-bold outline-none ${
                              isActive ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/40 bg-transparent'
                            }`}
                          />
                        </div>
                      );
                    })}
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

          {/* 8. STAT MODE */}
          {s.mode === 'STAT' && (
            <div className="flex-1 flex flex-col gap-1 text-[9.5px] font-mono-tech min-h-0 overflow-hidden">
              <div className="flex items-center justify-between gap-1 shrink-0">
                <select
                  aria-label={locale === 'vi' ? 'Chế độ thống kê' : 'Statistics sub-mode'}
                  value={s.statSubMode}
                  onChange={(e) => s.setStatSubMode(e.target.value as StatSubMode)}
                  className="px-1 py-0.5 border border-[#131d16]/50 bg-[#ced9c7] outline-none font-bold"
                >
                  {(['1_VAR', '1_VAR_GROUPED', '2_VAR_LIN', '2_VAR_QUAD', '2_VAR_EXP', '2_VAR_LOG'] as StatSubMode[]).map((sm) => (
                    <option key={sm} value={sm}>{dict.calc.statModes[sm]}</option>
                  ))}
                </select>
                <div className="flex gap-1">
                  <button type="button" aria-label={dict.calc.statAddRow} title={dict.calc.statAddRow} onClick={() => s.setStatRows([...s.statRows, { x: 0, upperBound: 10, freq: 1, y: 0 }])} className="px-1.5 py-0.5 border border-[#131d16]/50 font-bold cursor-pointer">
                    +
                  </button>
                  <button type="button" onClick={s.computeStatNow} className="px-1.5 py-0.5 lcd-inv font-bold cursor-pointer">CALC</button>
                </div>
              </div>
              {s.statResult ? (
                <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 overflow-y-auto pt-0.5 flex-1">
                  <div>n = <strong>{s.statResult.n}</strong></div>
                  <div>x̄ = <strong>{formatNumber(s.statResult.meanX, 6)}</strong></div>
                  <div>σx = <strong>{formatNumber(s.statResult.popStdX, 6)}</strong></div>
                  <div>sx = <strong>{formatNumber(s.statResult.sampleStdX, 6)}</strong></div>
                  <div>Q1 = <strong>{formatNumber(s.statResult.q1, 6)}</strong></div>
                  <div>Med = <strong>{formatNumber(s.statResult.median, 6)}</strong></div>
                  <div>Q3 = <strong>{formatNumber(s.statResult.q3, 6)}</strong></div>
                  {s.statResult.regression && (
                    <div className="col-span-2 pt-0.5 border-t border-[#131d16]/35 font-bold">
                      {s.statResult.regression.formula}: a={formatNumber(s.statResult.regression.a, 5)}, b={formatNumber(s.statResult.regression.b, 5)}
                      {s.statResult.regression.r !== undefined && `, r=${formatNumber(s.statResult.regression.r, 5)}`}
                    </div>
                  )}
                </div>
              ) : (
                <div className="overflow-y-auto flex-1 space-y-0.5">
                  {s.statRows.map((row, idx) => (
                    <div key={idx} className="flex items-center gap-1">
                      <input type="number" value={row.x} onChange={(e) => { const next = [...s.statRows]; next[idx] = { ...row, x: parseFloat(e.target.value) || 0 }; s.setStatRows(next); }} className="no-spin w-12 px-1 py-0.5 border border-[#131d16]/40 bg-transparent text-center font-bold" title={dict.calc.statXLower} aria-label={dict.calc.statXLower} />
                      {s.statSubMode === '1_VAR_GROUPED' && (
                        <input type="number" value={row.upperBound ?? row.x + 10} onChange={(e) => { const next = [...s.statRows]; next[idx] = { ...row, upperBound: parseFloat(e.target.value) || 0 }; s.setStatRows(next); }} className="no-spin w-12 px-1 py-0.5 border border-[#131d16]/40 bg-transparent text-center font-bold" title={dict.calc.statUpper} aria-label={dict.calc.statUpper} />
                      )}
                      {s.statSubMode.startsWith('2_VAR') ? (
                        <input type="number" value={row.y ?? 0} onChange={(e) => { const next = [...s.statRows]; next[idx] = { ...row, y: parseFloat(e.target.value) || 0 }; s.setStatRows(next); }} className="no-spin w-12 px-1 py-0.5 border border-[#131d16]/40 bg-transparent text-center font-bold" title={dict.calc.statY} aria-label={dict.calc.statY} />
                      ) : (
                        <input type="number" value={row.freq ?? 1} onChange={(e) => { const next = [...s.statRows]; next[idx] = { ...row, freq: parseFloat(e.target.value) || 1 }; s.setStatRows(next); }} className="no-spin w-10 px-1 py-0.5 border border-[#131d16]/40 bg-transparent text-center font-bold" title={dict.calc.statFreq} aria-label={dict.calc.statFreq} />
                      )}
                      <button type="button" aria-label={dict.calc.statDeleteRow} title={dict.calc.statDeleteRow} onClick={() => s.setStatRows(s.statRows.filter((_, i) => i !== idx))} className="px-1 border border-[#131d16]/35 cursor-pointer font-bold">
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 9. DIST MODE */}
          {s.mode === 'DIST' && (
            <div className="flex-1 flex flex-col gap-1 text-[9.5px] font-mono-tech min-h-0 overflow-hidden">
              {s.distStage === 'SELECT' && (
                <div className="grid grid-cols-2 gap-1 overflow-y-auto">
                  {([
                    ['1', 'NORMAL_PD', 'Normal PD'], ['2', 'NORMAL_CD', 'Normal CD'],
                    ['3', 'INV_NORMAL', 'Inv Normal'], ['4', 'BINOMIAL_PD', 'Binomial PD'],
                    ['5', 'BINOMIAL_CD', 'Binomial CD'], ['6', 'POISSON_PD', 'Poisson PD'],
                    ['7', 'POISSON_CD', 'Poisson CD'], ['8', 'STUDENT_T_CD', 'Student-t CD'],
                  ] as Array<[string, DistType, string]>).map(([k, dt, lbl]) => (
                    <button key={dt} type="button" onClick={() => s.selectDistType(dt)} className="px-1 py-0.5 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer">
                      <strong>{k}:</strong> {lbl}
                    </button>
                  ))}
                </div>
              )}
              {s.distStage === 'INPUT' && (
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[9.5px] font-bold">
                    <span>{s.distType}</span>
                    <button type="button" onClick={s.computeDistNow} className="px-1.5 py-0.5 lcd-inv cursor-pointer">CALC</button>
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {s.distParamKeys.map((k, idx) => (
                      <div key={k} className={`flex items-center justify-between gap-1 px-1 py-0.5 border ${idx === s.distActiveIdx ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/45'}`}>
                        <span className="uppercase text-[9px]">{k}</span>
                        <input type="text" value={s.distParams[k] ?? ''} onChange={(e) => s.setDistParam(k, e.target.value)} className="w-14 text-right bg-transparent outline-none font-bold" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {s.distStage === 'RESULT' && (
                <div className="flex-1 flex flex-col items-center justify-center">
                  <div className="text-[9.5px] font-bold opacity-75">{s.distType}</div>
                  {s.distError ? (
                    <div className="font-bold">{s.distError}</div>
                  ) : (
                    <div className="text-lg font-bold">P = {s.distResult !== null ? formatNumber(s.distResult, 8) : '—'}</div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 10. SPREADSHEET MODE */}
          {s.mode === 'SPREADSHEET' && (
            <div className="flex-1 flex flex-col gap-0.5 text-[9.5px] font-mono-tech min-h-0 overflow-hidden">
              <div className="flex items-center gap-1 shrink-0">
                <span className="px-1 py-0.5 lcd-inv font-bold">{s.sheetSelectedCell}</span>
                <input type="text" value={s.sheetCells[s.sheetSelectedCell] ?? ''} onChange={(e) => s.setSheetCell(s.sheetSelectedCell, e.target.value)} placeholder="=2*A1+1, =SUM(A1:A5)" className="flex-1 px-1 py-0.5 border border-[#131d16]/45 bg-transparent outline-none min-w-0 font-bold" />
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
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((row) => (
                      <tr key={row}>
                        <td className="border border-[#131d16]/30 px-0.5 text-center font-bold">{row}</td>
                        {(['A', 'B', 'C', 'D', 'E'] as const).map((col) => {
                          const ref = `${col}${row}`;
                          const val = s.sheetEvaluated[ref];
                          const active = s.sheetSelectedCell === ref;
                          return (
                            <td key={ref} onClick={() => s.setSheetSelectedCell(ref)} className={`border border-[#131d16]/30 px-1 py-0.5 text-right cursor-pointer truncate max-w-[46px] ${active ? 'lcd-inv font-bold' : ''}`}>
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

          {/* 11. RATIO MODE */}
          {s.mode === 'RATIO' && (
            <div className="flex-1 flex flex-col justify-between gap-1 text-[10.5px] font-mono-tech">
              <div className="flex items-center justify-between text-[9.5px] font-bold">
                <span>A : B = {s.ratioUnknown === 'C' ? 'X : D' : 'C : X'}</span>
                <button type="button" onClick={() => s.setRatioFields({ unknown: s.ratioUnknown === 'X' ? 'C' : 'X' })} className="px-1 py-0.5 border border-[#131d16]/50 cursor-pointer">{dict.calc.swapX}</button>
              </div>
              <div className="grid grid-cols-3 gap-1">
                <input value={s.ratioA} onChange={(e) => s.setRatioFields({ a: e.target.value })} placeholder="A" className="px-1.5 py-0.5 border border-[#131d16]/45 bg-transparent text-center font-bold" />
                <input value={s.ratioB} onChange={(e) => s.setRatioFields({ b: e.target.value })} placeholder="B" className="px-1.5 py-0.5 border border-[#131d16]/45 bg-transparent text-center font-bold" />
                <input value={s.ratioCOrD} onChange={(e) => s.setRatioFields({ cOrD: e.target.value })} placeholder={s.ratioUnknown === 'C' ? 'D' : 'C'} className="px-1.5 py-0.5 border border-[#131d16]/45 bg-transparent text-center font-bold" />
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-[#131d16]/35">
                <button type="button" onClick={s.solveRatioNow} className="px-1.5 py-0.5 lcd-inv text-[9.5px] font-bold cursor-pointer">{dict.calc.solveBtn} (=)</button>
                <div className="text-sm font-bold"><KatexMath latex={s.ratioResultLatex || 'X = ?'} /></div>
              </div>
            </div>
          )}

          {/* 12. VERIFY MODE */}
          {s.mode === 'VERIFY' && (
            <div className="flex-1 flex flex-col justify-between gap-1 text-[10.5px] font-mono-tech">
              <div className="flex items-center gap-1">
                <input value={s.verifyLeft} onChange={(e) => s.setVerifyFields({ left: e.target.value })} className="flex-1 px-1 py-0.5 border border-[#131d16]/45 bg-transparent min-w-0 font-bold" />
                <select value={s.verifyOp} onChange={(e) => s.setVerifyFields({ op: e.target.value as '=' | '!=' | '>' | '<' | '>=' | '<=' })} className="px-1 py-0.5 border border-[#131d16]/45 bg-[#ced9c7] font-bold">
                  {['=', '!=', '>', '<', '>=', '<='].map((op) => <option key={op} value={op}>{op}</option>)}
                </select>
                <input value={s.verifyRight} onChange={(e) => s.setVerifyFields({ right: e.target.value })} className="flex-1 px-1 py-0.5 border border-[#131d16]/45 bg-transparent min-w-0 font-bold" />
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-[#131d16]/35">
                <button type="button" onClick={s.runVerifyNow} className="px-1.5 py-0.5 lcd-inv text-[9.5px] font-bold cursor-pointer">{dict.calc.verifyBtn}</button>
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
