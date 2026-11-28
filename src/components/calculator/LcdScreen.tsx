import React, { useState } from 'react';
import { useCalculatorStore } from '../../store/calculatorStore';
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
import { Plus, Trash2, X } from 'lucide-react';

const MODE_TILES: Array<{ key: string; mode: CalculatorMode; labelVi: string; labelEn: string }> = [
  { key: '1', mode: 'COMP', labelVi: 'Tính toán', labelEn: 'Calculate' },
  { key: '2', mode: 'CMPLX', labelVi: 'Số phức', labelEn: 'Complex' },
  { key: '3', mode: 'BASE_N', labelVi: 'Hệ cơ số', labelEn: 'Base-N' },
  { key: '4', mode: 'MATRIX', labelVi: 'Ma trận', labelEn: 'Matrix' },
  { key: '5', mode: 'VECTOR', labelVi: 'Véc-tơ', labelEn: 'Vector' },
  { key: '6', mode: 'STAT', labelVi: 'Thống kê', labelEn: 'Statistics' },
  { key: '7', mode: 'DIST', labelVi: 'Phân phối', labelEn: 'Distribut.' },
  { key: '8', mode: 'TABLE', labelVi: 'Bảng GT', labelEn: 'Table' },
  { key: '9', mode: 'EQN', labelVi: 'Phương trình', labelEn: 'Equation' },
  { key: 'A', mode: 'INEQ', labelVi: 'Bất PT', labelEn: 'Inequality' },
  { key: 'B', mode: 'SPREADSHEET', labelVi: 'Bảng tính', labelEn: 'Sheet' },
  { key: 'C', mode: 'RATIO', labelVi: 'Tỉ lệ thức', labelEn: 'Ratio' },
  { key: 'D', mode: 'VERIFY', labelVi: 'Kiểm chứng', labelEn: 'Verify' },
];

export const LcdScreen: React.FC = () => {
  const s = useCalculatorStore();
  const locale = useTrainerStore((t) => t.locale);
  const dict = locale === 'vi' ? vi : en;

  const [optnTab, setOptnTab] = useState<'const' | 'units' | 'func' | 'hist'>('const');
  const [constQuery, setConstQuery] = useState('');
  const [unitInputVal, setUnitInputVal] = useState('1');
  const [selectedUnitId, setSelectedUnitId] = useState(UNIT_CONVERSIONS[0].id);

  const selectedUnit = UNIT_CONVERSIONS.find((u) => u.id === selectedUnitId) ?? UNIT_CONVERSIONS[0];
  const convertedUnitVal = selectedUnit.convert(parseFloat(unitInputVal) || 0);

  return (
    <div
      className="lcd-dot-matrix relative rounded-lg border-2 p-2.5 flex flex-col justify-between overflow-hidden h-[176px]"
      style={{
        borderColor: 'var(--lcd-border)',
        color: 'var(--lcd-text)',
      }}
    >
      {/* Top Instrument Status Bar */}
      <div
        className="flex items-center justify-between gap-1.5 pb-1 mb-1.5 border-b text-[10px] font-mono-tech tracking-wider uppercase select-none shrink-0"
        style={{ borderColor: 'var(--lcd-border)', color: 'var(--lcd-text-dim)' }}
      >
        <div className="flex items-center gap-1 flex-wrap">
          <span
            className="px-1.5 py-0.2 rounded font-bold text-[10px]"
            style={{ backgroundColor: 'var(--lcd-accent)', color: '#fff' }}
          >
            {s.mode}
          </span>
          {s.shiftActive && (
            <span className="px-1 py-0.2 rounded bg-amber-500 text-black font-bold">S</span>
          )}
          {s.alphaActive && (
            <span className="px-1 py-0.2 rounded bg-red-500 text-white font-bold">A</span>
          )}
          {s.stoPending && (
            <span className="px-1 py-0.2 rounded bg-orange-500 text-white font-bold animate-pulse">
              STO→
            </span>
          )}
          <span className="px-1 py-0.2 rounded border border-current opacity-80">
            {s.preferExact ? 'EXACT' : 'DEC'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={s.toggleAngleUnit}
            className="px-1.5 py-0.2 rounded border border-current hover:opacity-100 opacity-85 cursor-pointer"
            title="DEG / RAD / GRAD"
          >
            {s.angleUnit}
          </button>
          <span className="opacity-60">MATH</span>
        </div>
      </div>

      {/* OVERLAY 1: 13-MODE MENU */}
      {s.menuOpen && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="flex items-center justify-between text-[10px] font-mono-tech mb-1 opacity-80 shrink-0">
            <span>{dict.calc.modeMenuTitle}</span>
            <button type="button" aria-label={dict.legal.close} onClick={() => s.setMenuOpen(false)} className="cursor-pointer hover:opacity-100">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-1 text-[10px] overflow-y-auto">
            {MODE_TILES.map((item) => {
              const active = s.mode === item.mode;
              return (
                <button
                  key={item.mode}
                  type="button"
                  onClick={() => s.setMode(item.mode)}
                  className="flex items-center gap-1 px-1.5 py-1 rounded border text-left transition cursor-pointer"
                  style={{
                    borderColor: active ? 'var(--lcd-accent)' : 'var(--lcd-border)',
                    backgroundColor: active ? 'rgba(249,115,22,0.18)' : 'transparent',
                  }}
                >
                  <span className="font-mono-tech font-bold text-orange-400">{item.key}</span>
                  <span className="truncate">{locale === 'vi' ? item.labelVi : item.labelEn}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* OVERLAY 2: OPTN (47 Constants / 40 Units / Extra Functions / History) */}
      {!s.menuOpen && s.optnOpen && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="flex items-center justify-between gap-1 mb-1 shrink-0">
            <div className="flex gap-1 text-[10px] font-mono-tech flex-wrap">
              {(['const', 'units', 'func', 'hist'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setOptnTab(t)}
                  className="px-1.5 py-0.5 rounded border cursor-pointer"
                  style={{
                    borderColor: optnTab === t ? 'var(--lcd-accent)' : 'var(--lcd-border)',
                    backgroundColor: optnTab === t ? 'rgba(249,115,22,0.2)' : 'transparent',
                  }}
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
            <button type="button" aria-label={dict.legal.close} onClick={() => s.setOptnOpen(false)} className="cursor-pointer shrink-0">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {optnTab === 'const' && (
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <input
                type="text"
                value={constQuery}
                onChange={(e) => setConstQuery(e.target.value)}
                placeholder={dict.calc.searchConstPlaceholder}
                className="w-full px-2 py-0.5 mb-1 text-[11px] font-mono-tech rounded border bg-transparent outline-none shrink-0"
                style={{ borderColor: 'var(--lcd-border)' }}
              />
              <div className="overflow-y-auto space-y-1 pr-1 text-[11px] flex-1">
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
                    className="w-full flex items-center justify-between px-1.5 py-0.5 rounded border hover:bg-orange-500/10 text-left cursor-pointer"
                    style={{ borderColor: 'var(--lcd-border)' }}
                  >
                    <span className="truncate">
                      <strong className="font-mono-tech text-orange-400 mr-1.5">{c.symbol}</strong>
                      {locale === 'vi' ? c.nameVi : c.nameEn}
                    </span>
                    <span className="font-mono-tech text-[10px] opacity-85 ml-2 shrink-0">
                      {formatNumber(c.value, 6)} {c.unit}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {optnTab === 'units' && (
            <div className="flex-1 flex flex-col justify-between gap-1 text-[11px] font-mono-tech">
              <div className="flex gap-1.5">
                <input
                  type="number"
                  value={unitInputVal}
                  onChange={(e) => setUnitInputVal(e.target.value)}
                  className="no-spin w-20 px-2 py-1 rounded border bg-transparent outline-none"
                  style={{ borderColor: 'var(--lcd-border)' }}
                />
                <select
                  value={selectedUnitId}
                  onChange={(e) => setSelectedUnitId(e.target.value)}
                  className="flex-1 px-2 py-1 rounded border bg-black/15 outline-none"
                  style={{ borderColor: 'var(--lcd-border)' }}
                >
                  {UNIT_CONVERSIONS.map((u) => (
                    <option key={u.id} value={u.id} className="bg-zinc-900 text-white">
                      [{dict.calc.unitCategories[u.category] ?? u.category}] {u.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="p-2 rounded border flex items-center justify-between" style={{ borderColor: 'var(--lcd-border)' }}>
                <span className="opacity-75">{selectedUnit.label}</span>
                <span className="text-sm font-bold text-orange-400">{formatNumber(convertedUnitVal, 8)}</span>
              </div>
              <button
                type="button"
                onClick={() => s.insertSnippet(`(${convertedUnitVal})`)}
                className="px-2.5 py-1 rounded bg-orange-500 text-white text-[10px] font-bold self-end cursor-pointer"
              >
                {dict.calc.insertToLcd}
              </button>
            </div>
          )}

          {optnTab === 'func' && (
            <div className="grid grid-cols-3 gap-1 text-[11px] font-mono-tech overflow-y-auto">
              <button type="button" onClick={s.runPrimeFactorize} className="p-1.5 rounded border hover:bg-orange-500/15 cursor-pointer" style={{ borderColor: 'var(--lcd-border)' }}>FACT (Ans)</button>
              <button type="button" onClick={() => s.insertSnippet('gcd(')} className="p-1.5 rounded border hover:bg-orange-500/15 cursor-pointer" style={{ borderColor: 'var(--lcd-border)' }}>GCD(a,b)</button>
              <button type="button" onClick={() => s.insertSnippet('lcm(')} className="p-1.5 rounded border hover:bg-orange-500/15 cursor-pointer" style={{ borderColor: 'var(--lcd-border)' }}>LCM(a,b)</button>
              <button type="button" onClick={() => s.insertSnippet('nCr(')} className="p-1.5 rounded border hover:bg-orange-500/15 cursor-pointer" style={{ borderColor: 'var(--lcd-border)' }}>nCr(n,r)</button>
              <button type="button" onClick={() => s.insertSnippet('nPr(')} className="p-1.5 rounded border hover:bg-orange-500/15 cursor-pointer" style={{ borderColor: 'var(--lcd-border)' }}>nPr(n,r)</button>
              <button type="button" onClick={() => s.insertSnippet('fact(')} className="p-1.5 rounded border hover:bg-orange-500/15 cursor-pointer" style={{ borderColor: 'var(--lcd-border)' }}>n! fact()</button>
              <button type="button" onClick={() => s.insertSnippet('conj(')} className="p-1.5 rounded border hover:bg-orange-500/15 cursor-pointer" style={{ borderColor: 'var(--lcd-border)' }}>Conjg(z)</button>
              <button type="button" onClick={() => s.insertSnippet('arg(')} className="p-1.5 rounded border hover:bg-orange-500/15 cursor-pointer" style={{ borderColor: 'var(--lcd-border)' }}>Arg(z)</button>
              <button type="button" onClick={() => s.insertSnippet('prod(')} className="p-1.5 rounded border hover:bg-orange-500/15 cursor-pointer" style={{ borderColor: 'var(--lcd-border)' }}>∏ Prod</button>
            </div>
          )}

          {optnTab === 'hist' && (
            <div className="overflow-y-auto space-y-1 text-[11px] font-mono-tech flex-1">
              {s.history.length === 0 ? (
                <div className="opacity-60 py-6 text-center">{dict.calc.noHistory}</div>
              ) : (
                s.history.map((h) => {
                  const tagMatch = h.input.match(/(\s\[.*\])$/);
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => s.insertSnippet(h.input.split(' [')[0].replace(/^SOLVE\((.*)\)$/, '$1'))}
                      className="w-full flex items-center justify-between px-1.5 py-1 rounded border hover:bg-orange-500/10 cursor-pointer text-left"
                      style={{ borderColor: 'var(--lcd-border)' }}
                    >
                      <span className="truncate opacity-90 flex items-center gap-1 min-w-0">
                        <KatexMath latex={h.inputLatex} className="text-[11px]" />
                        {tagMatch && <span className="text-[9.5px] opacity-70">{tagMatch[1]}</span>}
                      </span>
                      <span className="text-orange-400 ml-2 shrink-0 font-bold">= {h.decimal}</span>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}

      {/* MAIN MODE VIEWS */}
      {!s.menuOpen && !s.optnOpen && (
        <div className="flex-1 flex flex-col justify-between min-h-0 overflow-hidden">
          {/* 1. COMP & CMPLX */}
          {(s.mode === 'COMP' || s.mode === 'CMPLX') && (
            <>
              <div className="min-h-[46px] overflow-x-auto py-0.5 text-base flex items-center">
                {s.expression ? (
                  <KatexMath latex={exprToLatex(s.expression)} />
                ) : (
                  <span className="font-mono-tech text-xs opacity-45">
                    {s.mode === 'CMPLX' ? 'a + bi  |  Abs(z)  |  r∠θ' : '0'}
                  </span>
                )}
                <span className="inline-block w-1.5 h-4 ml-0.5 bg-orange-500 animate-pulse shrink-0" />
              </div>

              {s.promptMode !== 'NONE' && (
                <div
                  className="my-0.5 px-2.5 py-1 rounded border flex items-center justify-between font-mono-tech text-xs"
                  style={{ borderColor: 'var(--lcd-accent)', backgroundColor: 'rgba(249,115,22,0.12)' }}
                >
                  <span className="font-bold text-orange-400">
                    {s.promptMode === 'CALC_X'
                      ? 'CALC  X = ?'
                      : s.promptMode === 'CALC_Y'
                      ? 'CALC  Y = ?'
                      : 'SOLVE  X₀ = ?'}
                  </span>
                  <span className="text-sm font-bold">{s.promptInput || '_'}</span>
                </div>
              )}

              <div className="pt-1.5 border-t flex flex-col items-end" style={{ borderColor: 'var(--lcd-border)' }}>
                {s.statusMessage && (
                  <div className="text-[10px] font-mono-tech opacity-75 mb-0.5">{s.statusMessage}</div>
                )}
                <div className="text-xl font-semibold overflow-x-auto max-w-full">
                  {s.result ? (
                    <KatexMath latex={s.result.displayLatex} />
                  ) : (
                    <span className="font-mono-tech opacity-30">0</span>
                  )}
                </div>
                {s.result?.isComplex && s.result.complexPolar && !s.result.error && (
                  <div className="text-[10px] opacity-75 mt-0.5">
                    <KatexMath latex={s.result.complexPolar} />
                  </div>
                )}
              </div>
            </>
          )}

          {/* 2. TABLE MODE */}
          {s.mode === 'TABLE' && (
            <div className="flex-1 flex flex-col gap-1 text-xs font-mono-tech min-h-0 overflow-hidden">
              {s.tableStage !== 'VIEW' ? (
                <div className="space-y-1.5">
                  <div className="p-1.5 rounded border" style={{ borderColor: s.tableStage === 'FX' ? 'var(--lcd-accent)' : 'var(--lcd-border)' }}>
                    <div className="text-[10px] opacity-70">f(X) =</div>
                    <div className="text-sm min-h-[20px]">
                      {s.tableFx ? <KatexMath latex={exprToLatex(s.tableFx)} /> : <span className="opacity-40">X^3 - 3X^2 + 2</span>}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['START', 'END', 'STEP'] as const).map((st) => {
                      const val = st === 'START' ? s.tableStart : st === 'END' ? s.tableEnd : s.tableStep;
                      return (
                        <div
                          key={st}
                          className="p-1 rounded border"
                          style={{ borderColor: s.tableStage === st ? 'var(--lcd-accent)' : 'var(--lcd-border)' }}
                        >
                          <div className="text-[9px] opacity-70">{st}?</div>
                          <div className="font-bold text-xs">{val || '_'}</div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={s.runTableNow}
                      className="px-2 py-0.5 rounded bg-orange-500 text-white text-[10px] font-bold cursor-pointer"
                    >
                      {dict.calc.generateTable}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col flex-1 min-h-0">
                  <div className="flex items-center justify-between text-[10px] pb-1 mb-1 border-b shrink-0" style={{ borderColor: 'var(--lcd-border)' }}>
                    <span>
                      MAX: <strong className="text-emerald-400">{s.tableMaxRow?.fx !== null && s.tableMaxRow ? formatNumber(s.tableMaxRow.fx) : '—'}</strong>
                      {' · '}
                      MIN: <strong className="text-amber-400">{s.tableMinRow?.fx !== null && s.tableMinRow ? formatNumber(s.tableMinRow.fx) : '—'}</strong>
                    </span>
                    <span className="text-orange-400">{dict.calc.rootsLabel}≈{s.tableSignChanges.length}</span>
                  </div>
                  <div className="overflow-y-auto flex-1">
                    <table className="w-full text-[11px]">
                      <thead>
                        <tr className="opacity-70 border-b" style={{ borderColor: 'var(--lcd-border)' }}>
                          <th className="text-left py-0.5">X</th>
                          <th className="text-right py-0.5">f(X)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {s.tableRows.map((row, idx) => {
                          const isMax = s.tableMaxRow && row.x === s.tableMaxRow.x;
                          const isMin = s.tableMinRow && row.x === s.tableMinRow.x;
                          return (
                            <tr
                              key={idx}
                              className={idx === s.tableSelectedIdx ? 'bg-orange-500/20' : ''}
                            >
                              <td className="py-0.5">{formatNumber(row.x, 6)}</td>
                              <td className="py-0.5 text-right">
                                {row.fx === null ? 'ERROR' : formatNumber(row.fx, 7)}
                                {isMax && <span className="ml-1 text-[9px] text-emerald-400 font-bold">MAX</span>}
                                {isMin && <span className="ml-1 text-[9px] text-amber-400 font-bold">MIN</span>}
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
            <div className="flex-1 flex flex-col gap-1 text-xs font-mono-tech min-h-0 overflow-hidden">
              {s.eqnStage === 'SELECT' && (
                <div className="grid grid-cols-2 gap-1 overflow-y-auto">
                  {([
                    ['1', 'SIMUL_2', dict.calc.simul2],
                    ['2', 'SIMUL_3', dict.calc.simul3],
                    ['3', 'SIMUL_4', dict.calc.simul4],
                    ['4', 'POLY_2', dict.calc.poly2],
                    ['5', 'POLY_3', dict.calc.poly3],
                    ['6', 'POLY_4', dict.calc.poly4],
                  ] as Array<[string, EqnSubMode, string]>).map(([k, sm, lbl]) => (
                    <button
                      key={sm}
                      type="button"
                      onClick={() => s.setEqnSubMode(sm)}
                      className="p-1.5 rounded border text-left hover:bg-orange-500/15 cursor-pointer"
                      style={{ borderColor: 'var(--lcd-border)' }}
                    >
                      <span className="text-orange-400 font-bold mr-1">{k}:</span>
                      <span className="text-[10px]">{lbl}</span>
                    </button>
                  ))}
                </div>
              )}
              {s.eqnStage === 'INPUT' && (
                <div className="space-y-1 flex-1 overflow-y-auto">
                  <div className="flex items-center justify-between text-[10px] opacity-80">
                    <span>{s.eqnSubMode} ({s.eqnActiveIdx + 1}/{s.eqnCoeffs.length})</span>
                    <button type="button" onClick={s.solveEqnNow} className="px-2 py-0.5 rounded bg-orange-500 text-white font-bold cursor-pointer">
                      {dict.calc.solveBtn}
                    </button>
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
                        className="px-1 py-0.5 rounded border text-center bg-transparent outline-none text-xs"
                        style={{
                          borderColor: idx === s.eqnActiveIdx ? 'var(--lcd-accent)' : 'var(--lcd-border)',
                          backgroundColor: idx === s.eqnActiveIdx ? 'rgba(249,115,22,0.16)' : 'transparent',
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
              {s.eqnStage === 'RESULT' && (
                <div className="space-y-1 overflow-y-auto flex-1">
                  <div className="text-[10px] opacity-70">{dict.calc.eqnSolution} ({s.eqnSubMode}):</div>
                  {s.eqnResults.map((line, i) => (
                    <div key={i} className="text-sm">
                      <KatexMath latex={line} />
                    </div>
                  ))}
                  {s.eqnExtrema.length > 0 && (
                    <div className="pt-1 border-t text-xs opacity-85" style={{ borderColor: 'var(--lcd-border)' }}>
                      {s.eqnExtrema.map((ex, i) => (
                        <div key={i}><KatexMath latex={ex} /></div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 4. INEQ MODE */}
          {s.mode === 'INEQ' && (
            <div className="flex-1 flex flex-col gap-1.5 text-xs font-mono-tech">
              {s.ineqStage === 'DEGREE' && (
                <div className="space-y-1.5">
                  <div className="text-[10px] opacity-75">{dict.calc.selectPolyDeg}</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([2, 3, 4] as const).map((deg) => (
                      <button
                        key={deg}
                        type="button"
                        onClick={() => s.setIneqConfig(deg, s.ineqOp)}
                        className="p-2 rounded border hover:bg-orange-500/15 cursor-pointer"
                        style={{ borderColor: 'var(--lcd-border)' }}
                      >
                        {deg}: x^{deg}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {s.ineqStage === 'OP' && (
                <div className="grid grid-cols-2 gap-1.5">
                  {([
                    ['1', '>'],
                    ['2', '<'],
                    ['3', '>='],
                    ['4', '<='],
                  ] as Array<[string, IneqOperator]>).map(([k, op]) => (
                    <button
                      key={op}
                      type="button"
                      onClick={() => s.setIneqConfig(s.ineqDegree, op)}
                      className="p-2 rounded border hover:bg-orange-500/15 cursor-pointer"
                      style={{ borderColor: 'var(--lcd-border)' }}
                    >
                      {k}: P(x) {op} 0
                    </button>
                  ))}
                </div>
              )}
              {s.ineqStage === 'INPUT' && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[10px]">
                    <span>deg {s.ineqDegree} ({s.ineqOp} 0)</span>
                    <button type="button" onClick={s.solveIneqNow} className="px-2 py-0.5 rounded bg-orange-500 text-white font-bold cursor-pointer">
                      {dict.calc.solveBtn}
                    </button>
                  </div>
                  <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${s.ineqCoeffs.length}, 1fr)` }}>
                    {s.ineqCoeffs.map((c, idx) => (
                      <input
                        key={idx}
                        value={c}
                        onChange={(e) => s.setIneqCoeff(idx, e.target.value)}
                        placeholder="0"
                        className="px-1 py-1 rounded border text-center bg-transparent"
                        style={{ borderColor: idx === s.ineqActiveIdx ? 'var(--lcd-accent)' : 'var(--lcd-border)' }}
                      />
                    ))}
                  </div>
                </div>
              )}
              {s.ineqStage === 'RESULT' && (
                <div className="py-3 text-center">
                  <div className="text-[10px] opacity-70 mb-1">{dict.calc.ineqSolution}</div>
                  <div className="text-base"><KatexMath latex={s.ineqResultLatex} /></div>
                </div>
              )}
            </div>
          )}

          {/* 5. MATRIX MODE */}
          {s.mode === 'MATRIX' && (
            <div className="flex-1 flex flex-col gap-1 text-[10.5px] font-mono-tech min-h-0 overflow-hidden">
              <div className="flex items-center justify-between gap-1 flex-wrap shrink-0">
                <div className="flex gap-1">
                  {([['1', 'MatA'], ['2', 'MatB']] as Array<[string, MatrixName]>).map(([k, name]) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => useCalculatorStore.setState({ activeMatrix: name, matrixStage: 'EDIT', matrixEditCell: { row: 0, col: 0 }, matrixCellBuffer: '' })}
                      className="px-1.5 py-0.5 rounded border cursor-pointer"
                      style={{
                        borderColor: s.activeMatrix === name ? 'var(--lcd-accent)' : 'var(--lcd-border)',
                        backgroundColor: s.activeMatrix === name ? 'rgba(249,115,22,0.18)' : 'transparent',
                      }}
                    >
                      {k}:{name}
                    </button>
                  ))}
                  {[2, 3, 4].map((dim) => (
                    <button
                      key={dim}
                      type="button"
                      onClick={() => s.setMatrixDim(s.activeMatrix, dim, dim)}
                      className="px-1 py-0.5 rounded border opacity-80 hover:opacity-100 cursor-pointer"
                      style={{ borderColor: 'var(--lcd-border)' }}
                    >
                      {dim}×{dim}
                    </button>
                  ))}
                </div>
                <div className="flex gap-1">
                  <button type="button" onClick={() => s.runMatrixOp('DET')} className="px-1.5 py-0.5 rounded bg-orange-500/20 border border-orange-500/50 cursor-pointer">3:Det</button>
                  <button type="button" onClick={() => s.runMatrixOp('INV')} className="px-1.5 py-0.5 rounded border cursor-pointer" style={{ borderColor: 'var(--lcd-border)' }}>4:Inv</button>
                  <button type="button" onClick={() => s.runMatrixOp('MUL_AB')} className="px-1.5 py-0.5 rounded border cursor-pointer" style={{ borderColor: 'var(--lcd-border)' }}>5:A×B</button>
                  <button type="button" onClick={() => s.runMatrixOp('RANK')} className="px-1.5 py-0.5 rounded border cursor-pointer" style={{ borderColor: 'var(--lcd-border)' }}>6:Rank</button>
                </div>
              </div>

              {s.matrixStage === 'RESULT' ? (
                <div className="flex-1 flex flex-col items-center justify-center overflow-auto py-1">
                  <div className="text-[10px] opacity-70 mb-1">{s.matrixResultLabel}</div>
                  <div className="text-sm"><KatexMath latex={s.matrixResultLatex} /></div>
                </div>
              ) : (
                <div className="grid gap-1 overflow-y-auto" style={{ gridTemplateColumns: `repeat(${s.matrices[s.activeMatrix].cols}, 1fr)` }}>
                  {s.matrices[s.activeMatrix].values.map((row, r) =>
                    row.map((val, c) => {
                      const isActive = s.matrixStage === 'EDIT' && s.matrixEditCell.row === r && s.matrixEditCell.col === c;
                      return (
                        <input
                          key={`${r}-${c}`}
                          type="text"
                          value={isActive && s.matrixCellBuffer !== '' ? s.matrixCellBuffer : String(val)}
                          onChange={(e) => s.setMatrixCell(s.activeMatrix, r, c, parseFloat(e.target.value) || 0)}
                          className="px-1 py-0.5 rounded border text-center bg-transparent text-xs outline-none"
                          style={{
                            borderColor: isActive ? 'var(--lcd-accent)' : 'var(--lcd-border)',
                            backgroundColor: isActive ? 'rgba(249,115,22,0.2)' : 'transparent',
                          }}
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
            <div className="flex-1 flex flex-col gap-1.5 text-[10.5px] font-mono-tech">
              <div className="flex items-center justify-between gap-1 flex-wrap">
                <div className="flex gap-1">
                  {([['1', 'VctA'], ['2', 'VctB']] as Array<[string, VectorName]>).map(([k, name]) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => useCalculatorStore.setState({ activeVector: name, vectorStage: 'EDIT', vectorEditIdx: 0, vectorCellBuffer: '' })}
                      className="px-1.5 py-0.5 rounded border cursor-pointer"
                      style={{
                        borderColor: s.activeVector === name ? 'var(--lcd-accent)' : 'var(--lcd-border)',
                        backgroundColor: s.activeVector === name ? 'rgba(249,115,22,0.18)' : 'transparent',
                      }}
                    >
                      {k}:{name}
                    </button>
                  ))}
                </div>
                <div className="flex gap-1">
                  <button type="button" onClick={() => s.runVectorOp('CROSS')} className="px-1.5 py-0.5 rounded bg-orange-500/20 border border-orange-500/50 cursor-pointer">3:A×B</button>
                  <button type="button" onClick={() => s.runVectorOp('DOT')} className="px-1.5 py-0.5 rounded border cursor-pointer" style={{ borderColor: 'var(--lcd-border)' }}>4:A·B</button>
                  <button type="button" onClick={() => s.runVectorOp('ANGLE')} className="px-1.5 py-0.5 rounded border cursor-pointer" style={{ borderColor: 'var(--lcd-border)' }}>5:∠</button>
                  <button type="button" onClick={() => s.runVectorOp('NORM_A')} className="px-1.5 py-0.5 rounded border cursor-pointer" style={{ borderColor: 'var(--lcd-border)' }}>6:|A|</button>
                </div>
              </div>

              {s.vectorStage === 'RESULT' ? (
                <div className="flex-1 flex flex-col items-center justify-center py-1">
                  <div className="text-[10px] opacity-70 mb-1">{s.vectorResultLabel}</div>
                  <div className="text-base"><KatexMath latex={s.vectorResultLatex} /></div>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="text-[10px] opacity-75">
                    {s.activeVector} ({s.vectors[s.activeVector].dim}D):
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {s.vectors[s.activeVector].values.map((val, idx) => {
                      const isActive = s.vectorStage === 'EDIT' && s.vectorEditIdx === idx;
                      const axis = ['x', 'y', 'z'][idx];
                      return (
                        <div key={idx}>
                          <div className="text-[9px] opacity-65 mb-0.5">{axis}</div>
                          <input
                            type="text"
                            value={isActive && s.vectorCellBuffer !== '' ? s.vectorCellBuffer : String(val)}
                            onChange={(e) => s.setVectorCell(s.activeVector, idx, parseFloat(e.target.value) || 0)}
                            className="w-full px-1.5 py-1 rounded border text-center bg-transparent outline-none"
                            style={{
                              borderColor: isActive ? 'var(--lcd-accent)' : 'var(--lcd-border)',
                              backgroundColor: isActive ? 'rgba(249,115,22,0.2)' : 'transparent',
                            }}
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
            <div className="flex-1 flex flex-col justify-between gap-1 text-xs font-mono-tech">
              <div className="flex items-center justify-between gap-1 flex-wrap">
                <div className="flex gap-1">
                  {(['DEC', 'HEX', 'BIN', 'OCT'] as NumberBase[]).map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => s.setBaseN(b)}
                      className="px-1.5 py-0.5 rounded border text-[10px] font-bold cursor-pointer"
                      style={{
                        borderColor: s.baseN === b ? 'var(--lcd-accent)' : 'var(--lcd-border)',
                        backgroundColor: s.baseN === b ? 'rgba(249,115,22,0.22)' : 'transparent',
                      }}
                    >
                      {b}
                    </button>
                  ))}
                </div>
                <div className="flex gap-1 text-[9px]">
                  {[' AND ', ' OR ', ' XOR ', ' NOT '].map((op) => (
                    <button
                      key={op}
                      type="button"
                      onClick={() => s.insertSnippet(op)}
                      className="px-1 py-0.5 rounded border cursor-pointer"
                      style={{ borderColor: 'var(--lcd-border)' }}
                    >
                      {op.trim()}
                    </button>
                  ))}
                </div>
              </div>
              <div className="text-sm py-0.5 min-h-[22px] truncate">{s.baseNExpr || '0'}</div>
              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 pt-1 border-t text-[10px]" style={{ borderColor: 'var(--lcd-border)' }}>
                <div>DEC: <strong className="text-orange-400">{s.baseNResult.dec}</strong></div>
                <div>HEX: <strong className="text-amber-400">{s.baseNResult.hex}</strong></div>
                <div className="col-span-2 truncate">BIN: <strong>{s.baseNResult.bin}</strong></div>
                <div>OCT: <strong>{s.baseNResult.oct}</strong></div>
              </div>
            </div>
          )}

          {/* 8. STAT MODE */}
          {s.mode === 'STAT' && (
            <div className="flex-1 flex flex-col gap-1 text-[10px] font-mono-tech min-h-0 overflow-hidden">
              <div className="flex items-center justify-between gap-1 shrink-0">
                <select
                  value={s.statSubMode}
                  onChange={(e) => s.setStatSubMode(e.target.value as StatSubMode)}
                  className="px-1.5 py-0.5 rounded border bg-black/15 outline-none"
                  style={{ borderColor: 'var(--lcd-border)' }}
                >
                  {(['1_VAR', '1_VAR_GROUPED', '2_VAR_LIN', '2_VAR_QUAD', '2_VAR_EXP', '2_VAR_LOG'] as StatSubMode[]).map((sm) => (
                    <option key={sm} value={sm} className="bg-zinc-900 text-white">
                      {dict.calc.statModes[sm]}
                    </option>
                  ))}
                </select>
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label={dict.calc.statAddRow}
                    title={dict.calc.statAddRow}
                    onClick={() => s.setStatRows([...s.statRows, { x: 0, upperBound: 10, freq: 1, y: 0 }])}
                    className="px-1 py-0.5 rounded border cursor-pointer"
                    style={{ borderColor: 'var(--lcd-border)' }}
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <button type="button" onClick={s.computeStatNow} className="px-2 py-0.5 rounded bg-orange-500 text-white font-bold cursor-pointer">
                    CALC
                  </button>
                </div>
              </div>

              {s.statResult ? (
                <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 overflow-y-auto pt-1 flex-1">
                  <div>n = <strong>{s.statResult.n}</strong></div>
                  <div>x̄ = <strong className="text-orange-400">{formatNumber(s.statResult.meanX, 6)}</strong></div>
                  <div>σx = <strong>{formatNumber(s.statResult.popStdX, 6)}</strong></div>
                  <div>sx = <strong>{formatNumber(s.statResult.sampleStdX, 6)}</strong></div>
                  <div>Q1 = <strong>{formatNumber(s.statResult.q1, 6)}</strong></div>
                  <div>Med = <strong>{formatNumber(s.statResult.median, 6)}</strong></div>
                  <div>Q3 = <strong>{formatNumber(s.statResult.q3, 6)}</strong></div>
                  {s.statResult.regression && (
                    <div className="col-span-2 pt-1 border-t text-amber-400" style={{ borderColor: 'var(--lcd-border)' }}>
                      {s.statResult.regression.formula}: a={formatNumber(s.statResult.regression.a, 5)}, b={formatNumber(s.statResult.regression.b, 5)}
                      {s.statResult.regression.r !== undefined && `, r=${formatNumber(s.statResult.regression.r, 5)}`}
                    </div>
                  )}
                </div>
              ) : (
                <div className="overflow-y-auto flex-1 space-y-1">
                  {s.statRows.map((row, idx) => (
                    <div key={idx} className="flex items-center gap-1">
                      <input
                        type="number"
                        value={row.x}
                        onChange={(e) => {
                          const next = [...s.statRows];
                          next[idx] = { ...row, x: parseFloat(e.target.value) || 0 };
                          s.setStatRows(next);
                        }}
                        className="no-spin w-14 px-1.5 py-0.5 rounded border bg-transparent text-center"
                        style={{ borderColor: 'var(--lcd-border)' }}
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
                          className="no-spin w-14 px-1.5 py-0.5 rounded border bg-transparent text-center"
                          style={{ borderColor: 'var(--lcd-border)' }}
                          title={dict.calc.statUpper}
                          aria-label={dict.calc.statUpper}
                        />
                      )}
                      {s.statSubMode.startsWith('2_VAR') ? (
                        <input
                          type="number"
                          value={row.y ?? 0}
                          onChange={(e) => {
                            const next = [...s.statRows];
                            next[idx] = { ...row, y: parseFloat(e.target.value) || 0 };
                            s.setStatRows(next);
                          }}
                          className="no-spin w-14 px-1.5 py-0.5 rounded border bg-transparent text-center"
                          style={{ borderColor: 'var(--lcd-border)' }}
                          title={dict.calc.statY}
                          aria-label={dict.calc.statY}
                        />
                      ) : (
                        <input
                          type="number"
                          value={row.freq ?? 1}
                          onChange={(e) => {
                            const next = [...s.statRows];
                            next[idx] = { ...row, freq: parseFloat(e.target.value) || 1 };
                            s.setStatRows(next);
                          }}
                          className="no-spin w-12 px-1.5 py-0.5 rounded border bg-transparent text-center"
                          style={{ borderColor: 'var(--lcd-border)' }}
                          title={dict.calc.statFreq}
                          aria-label={dict.calc.statFreq}
                        />
                      )}
                      <button
                        type="button"
                        aria-label={dict.calc.statDeleteRow}
                        title={dict.calc.statDeleteRow}
                        onClick={() => s.setStatRows(s.statRows.filter((_, i) => i !== idx))}
                        className="opacity-60 hover:opacity-100 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 9. DIST MODE */}
          {s.mode === 'DIST' && (
            <div className="flex-1 flex flex-col gap-1 text-[10.5px] font-mono-tech min-h-0 overflow-hidden">
              {s.distStage === 'SELECT' && (
                <div className="grid grid-cols-2 gap-1 overflow-y-auto">
                  {([
                    ['1', 'NORMAL_PD', 'Normal PD'],
                    ['2', 'NORMAL_CD', 'Normal CD'],
                    ['3', 'INV_NORMAL', 'Inv Normal'],
                    ['4', 'BINOMIAL_PD', 'Binomial PD'],
                    ['5', 'BINOMIAL_CD', 'Binomial CD'],
                    ['6', 'POISSON_PD', 'Poisson PD'],
                    ['7', 'POISSON_CD', 'Poisson CD'],
                    ['8', 'STUDENT_T_CD', 'Student-t CD'],
                  ] as Array<[string, DistType, string]>).map(([k, dt, lbl]) => (
                    <button
                      key={dt}
                      type="button"
                      onClick={() => s.selectDistType(dt)}
                      className="px-1.5 py-1 rounded border text-left hover:bg-orange-500/15 cursor-pointer"
                      style={{ borderColor: 'var(--lcd-border)' }}
                    >
                      <span className="text-orange-400 font-bold mr-1">{k}:</span>{lbl}
                    </button>
                  ))}
                </div>
              )}
              {s.distStage === 'INPUT' && (
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-orange-400 font-bold">{s.distType}</span>
                    <button type="button" onClick={s.computeDistNow} className="px-2 py-0.5 rounded bg-orange-500 text-white font-bold cursor-pointer">CALC</button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {s.distParamKeys.map((k, idx) => (
                      <div key={k} className="flex items-center justify-between gap-1 px-1.5 py-1 rounded border" style={{ borderColor: idx === s.distActiveIdx ? 'var(--lcd-accent)' : 'var(--lcd-border)' }}>
                        <span className="opacity-75 uppercase text-[10px]">{k}</span>
                        <input
                          type="text"
                          value={s.distParams[k] ?? ''}
                          onChange={(e) => s.setDistParam(k, e.target.value)}
                          className="w-16 text-right bg-transparent outline-none font-bold"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {s.distStage === 'RESULT' && (
                <div className="flex-1 flex flex-col items-center justify-center">
                  <div className="text-[10px] opacity-70">{s.distType}</div>
                  {s.distError ? (
                    <div className="text-red-400 font-bold">{s.distError}</div>
                  ) : (
                    <div className="text-xl font-bold text-orange-400">
                      P = {s.distResult !== null ? formatNumber(s.distResult, 8) : '—'}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 10. SPREADSHEET MODE */}
          {s.mode === 'SPREADSHEET' && (
            <div className="flex-1 flex flex-col gap-1 text-[10px] font-mono-tech min-h-0 overflow-hidden">
              <div className="flex items-center gap-1 shrink-0">
                <span className="px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-400 font-bold">{s.sheetSelectedCell}</span>
                <input
                  type="text"
                  value={s.sheetCells[s.sheetSelectedCell] ?? ''}
                  onChange={(e) => s.setSheetCell(s.sheetSelectedCell, e.target.value)}
                  placeholder="=2*A1+1, =SUM(A1:A5)"
                  className="flex-1 px-1.5 py-0.5 rounded border bg-transparent outline-none min-w-0"
                  style={{ borderColor: 'var(--lcd-border)' }}
                />
              </div>
              <div className="overflow-auto flex-1">
                <table className="w-full border-collapse">
                  <thead className="sticky top-0" style={{ backgroundColor: 'var(--lcd-bg)' }}>
                    <tr className="opacity-75">
                      <th className="w-6 border px-1" style={{ borderColor: 'var(--lcd-border)' }}>#</th>
                      {(['A', 'B', 'C', 'D', 'E'] as const).map((col) => (
                        <th key={col} className="border px-1" style={{ borderColor: 'var(--lcd-border)' }}>{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((row) => (
                      <tr key={row}>
                        <td className="border px-1 text-center opacity-60" style={{ borderColor: 'var(--lcd-border)' }}>{row}</td>
                        {(['A', 'B', 'C', 'D', 'E'] as const).map((col) => {
                          const ref = `${col}${row}`;
                          const val = s.sheetEvaluated[ref];
                          const active = s.sheetSelectedCell === ref;
                          return (
                            <td
                              key={ref}
                              onClick={() => s.setSheetSelectedCell(ref)}
                              className="border px-1 py-0.5 text-right cursor-pointer truncate max-w-[54px]"
                              style={{
                                borderColor: active ? 'var(--lcd-accent)' : 'var(--lcd-border)',
                                backgroundColor: active ? 'rgba(249,115,22,0.18)' : 'transparent',
                              }}
                            >
                              {val !== undefined ? (typeof val === 'number' ? formatNumber(val, 6) : val) : ''}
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
            <div className="flex-1 flex flex-col justify-between gap-1.5 text-xs font-mono-tech">
              <div className="flex items-center justify-between text-[10px]">
                <span>A : B = {s.ratioUnknown === 'C' ? 'X : D' : 'C : X'}</span>
                <button
                  type="button"
                  onClick={() => s.setRatioFields({ unknown: s.ratioUnknown === 'X' ? 'C' : 'X' })}
                  className="px-1.5 py-0.5 rounded border cursor-pointer"
                  style={{ borderColor: 'var(--lcd-border)' }}
                >
                  {dict.calc.swapX}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <input value={s.ratioA} onChange={(e) => s.setRatioFields({ a: e.target.value })} placeholder="A" className="px-2 py-1 rounded border bg-transparent text-center" style={{ borderColor: 'var(--lcd-border)' }} />
                <input value={s.ratioB} onChange={(e) => s.setRatioFields({ b: e.target.value })} placeholder="B" className="px-2 py-1 rounded border bg-transparent text-center" style={{ borderColor: 'var(--lcd-border)' }} />
                <input value={s.ratioCOrD} onChange={(e) => s.setRatioFields({ cOrD: e.target.value })} placeholder={s.ratioUnknown === 'C' ? 'D' : 'C'} className="px-2 py-1 rounded border bg-transparent text-center" style={{ borderColor: 'var(--lcd-border)' }} />
              </div>
              <div className="flex items-center justify-between pt-1 border-t" style={{ borderColor: 'var(--lcd-border)' }}>
                <button type="button" onClick={s.solveRatioNow} className="px-2 py-0.5 rounded bg-orange-500 text-white text-[10px] font-bold cursor-pointer">
                  {dict.calc.solveBtn} (EXE)
                </button>
                <div className="text-base"><KatexMath latex={s.ratioResultLatex || 'X = ?'} /></div>
              </div>
            </div>
          )}

          {/* 12. VERIFY MODE */}
          {s.mode === 'VERIFY' && (
            <div className="flex-1 flex flex-col justify-between gap-1.5 text-xs font-mono-tech">
              <div className="flex items-center gap-1">
                <input value={s.verifyLeft} onChange={(e) => s.setVerifyFields({ left: e.target.value })} className="flex-1 px-1.5 py-1 rounded border bg-transparent min-w-0" style={{ borderColor: 'var(--lcd-border)' }} />
                <select
                  value={s.verifyOp}
                  onChange={(e) => s.setVerifyFields({ op: e.target.value as '=' | '!=' | '>' | '<' | '>=' | '<=' })}
                  className="px-1.5 py-1 rounded border bg-black/15"
                  style={{ borderColor: 'var(--lcd-border)' }}
                >
                  {['=', '!=', '>', '<', '>=', '<='].map((op) => (
                    <option key={op} value={op} className="bg-zinc-900 text-white">{op}</option>
                  ))}
                </select>
                <input value={s.verifyRight} onChange={(e) => s.setVerifyFields({ right: e.target.value })} className="flex-1 px-1.5 py-1 rounded border bg-transparent min-w-0" style={{ borderColor: 'var(--lcd-border)' }} />
              </div>
              <div className="flex items-center justify-between pt-1 border-t" style={{ borderColor: 'var(--lcd-border)' }}>
                <button type="button" onClick={s.runVerifyNow} className="px-2 py-0.5 rounded bg-orange-500 text-white text-[10px] font-bold cursor-pointer">
                  {dict.calc.verifyBtn}
                </button>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] opacity-75">{s.verifyDetail}</span>
                  {s.verifyVerdict !== null && (
                    <span className={`px-2 py-0.5 rounded font-bold text-xs ${s.verifyVerdict ? 'bg-emerald-500 text-black' : 'bg-red-500 text-white'}`}>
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
