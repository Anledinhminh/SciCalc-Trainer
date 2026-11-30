import React, { useEffect, useRef, useState } from 'react';
import { useCalculatorStore, type StatColKey } from '../../../store/calculatorStore';
import { useTrainerStore } from '../../../store/trainerStore';
import { vi } from '../../../i18n/vi';
import { en } from '../../../i18n/en';
import type { DistType, StatSubMode } from '../../../types/calculator';
import { formatNumber } from '../../../engine';
import { KatexMath } from '../../common/KatexMath';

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

export const StatDistScreen: React.FC = () => {
  const s = useCalculatorStore();
  const locale = useTrainerStore((t) => t.locale);
  const dict = locale === 'vi' ? vi : en;
  const [statPredInput, setStatPredInput] = useState('5');
  const activeStatRowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (s.mode === 'STAT' && s.statStage === 'DATA') {
      activeStatRowRef.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [s.mode, s.statStage, s.statEditCell.row]);

  const selectStatCell = (row: number, col: StatColKey) => {
    useCalculatorStore.setState({ statEditCell: { row, col }, statCellBuffer: '' });
  };

  if (s.mode === 'STAT') {
    const activeColLabel =
      s.statEditCell.col === 'upperBound'
        ? 'Upper'
        : s.statEditCell.col === 'y'
        ? 'Y'
        : s.statEditCell.col === 'freq'
        ? 'Freq'
        : 'X';
    const curRowObj = s.statRows[s.statEditCell.row];
    const curCellVal = curRowObj
      ? s.statEditCell.col === 'upperBound'
        ? curRowObj.upperBound ?? curRowObj.x + 10
        : s.statEditCell.col === 'y'
        ? curRowObj.y ?? 0
        : s.statEditCell.col === 'freq'
        ? curRowObj.freq ?? 1
        : curRowObj.x
      : null;

    return (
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
              {s.statRows.map((row, idx) => {
                const isRowActive = s.statEditCell.row === idx;
                const isCell = (col: StatColKey) => isRowActive && s.statEditCell.col === col;
                return (
                  <div
                    key={idx}
                    ref={isRowActive ? activeStatRowRef : null}
                    className="flex items-center gap-1"
                  >
                    <span className={`w-3.5 text-[8px] ${isRowActive ? 'font-bold' : 'opacity-65'}`}>{idx + 1}</span>
                    <input
                      type="number"
                      value={row.x}
                      onFocus={() => selectStatCell(idx, 'x')}
                      onClick={() => selectStatCell(idx, 'x')}
                      onChange={(e) => {
                        const next = [...s.statRows];
                        next[idx] = { ...row, x: parseFloat(e.target.value) || 0 };
                        s.setStatRows(next);
                      }}
                      className={`no-spin w-12 px-1 py-0.5 border text-center font-bold outline-none ${
                        isCell('x') ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/40 bg-transparent'
                      }`}
                      title={dict.calc.statXLower}
                      aria-label={dict.calc.statXLower}
                    />
                    {s.statSubMode === '1_VAR_GROUPED' && (
                      <input
                        type="number"
                        value={row.upperBound ?? row.x + 10}
                        onFocus={() => selectStatCell(idx, 'upperBound')}
                        onClick={() => selectStatCell(idx, 'upperBound')}
                        onChange={(e) => {
                          const next = [...s.statRows];
                          next[idx] = { ...row, upperBound: parseFloat(e.target.value) || 0 };
                          s.setStatRows(next);
                        }}
                        className={`no-spin w-12 px-1 py-0.5 border text-center font-bold outline-none ${
                          isCell('upperBound') ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/40 bg-transparent'
                        }`}
                        title={dict.calc.statUpper}
                        aria-label={dict.calc.statUpper}
                      />
                    )}
                    {s.statSubMode.startsWith('2_VAR') && (
                      <input
                        type="number"
                        value={row.y ?? 0}
                        onFocus={() => selectStatCell(idx, 'y')}
                        onClick={() => selectStatCell(idx, 'y')}
                        onChange={(e) => {
                          const next = [...s.statRows];
                          next[idx] = { ...row, y: parseFloat(e.target.value) || 0 };
                          s.setStatRows(next);
                        }}
                        className={`no-spin w-11 px-1 py-0.5 border text-center font-bold outline-none ${
                          isCell('y') ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/40 bg-transparent'
                        }`}
                        title={dict.calc.statY}
                        aria-label={dict.calc.statY}
                      />
                    )}
                    {(s.statFreqEnabled || s.statSubMode === '1_VAR_GROUPED') && (
                      <input
                        type="number"
                        value={row.freq ?? 1}
                        onFocus={() => selectStatCell(idx, 'freq')}
                        onClick={() => selectStatCell(idx, 'freq')}
                        onChange={(e) => {
                          const next = [...s.statRows];
                          next[idx] = { ...row, freq: parseFloat(e.target.value) || 1 };
                          s.setStatRows(next);
                        }}
                        className={`no-spin w-9 px-1 py-0.5 border text-center font-bold outline-none ${
                          isCell('freq') ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/40 bg-transparent'
                        }`}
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
                );
              })}
              {/* Virtual Append-New-Row slot reachable with D-pad ▼ */}
              <div
                ref={s.statEditCell.row === s.statRows.length ? activeStatRowRef : null}
                onClick={() => selectStatCell(s.statRows.length, s.statEditCell.col)}
                className={`flex items-center justify-between px-1 py-0.5 border border-dashed cursor-pointer text-[8px] ${
                  s.statEditCell.row === s.statRows.length
                    ? 'lcd-inv border-[#131d16] font-bold'
                    : 'border-[#131d16]/30 opacity-65'
                }`}
              >
                <span>+{s.statRows.length + 1}</span>
                <span>
                  {s.statEditCell.row === s.statRows.length && s.statCellBuffer
                    ? `${s.statCellBuffer}▌`
                    : locale === 'vi'
                    ? 'Bấm số + [=] để thêm dòng'
                    : 'Type + [=] to append row'}
                </span>
              </div>
            </div>
            <div className="text-[8px] font-bold flex justify-between items-center border-t border-[#131d16]/30 pt-0.5 shrink-0">
              <span className="truncate">
                R{s.statEditCell.row + 1}·{activeColLabel}=
                {s.statCellBuffer !== ''
                  ? `${s.statCellBuffer}▌`
                  : curCellVal !== null
                  ? formatNumber(curCellVal, 5)
                  : '—'}
              </span>
              <button type="button" onClick={s.computeStatNow} className="underline cursor-pointer shrink-0 ml-1">
                [OPTN]→2 / CALC
              </button>
            </div>
          </div>
        )}

        {s.statStage === 'CALC' && (
          <div className="flex-1 flex flex-col justify-between min-h-0">
            <div className="flex items-center justify-between text-[8.5px] font-bold border-b border-[#131d16]/30 pb-0.5 shrink-0">
              <span>{locale === 'vi' ? 'Tính toán Thống kê (STAT Calc)' : 'STAT Calculation'}</span>
              <button
                type="button"
                onClick={() => s.pressKey('KEY_OPTN')}
                className="px-1.5 lcd-inv cursor-pointer"
              >
                [OPTN]
              </button>
            </div>
            <div className="text-[12px] font-bold min-h-[22px] py-0.5 overflow-x-auto">
              {s.statCalcExpr ? (
                `${s.statCalcExpr}${s.statCalcJustEvaluated ? '' : '▌'}`
              ) : (
                <span className="opacity-45">
                  {locale === 'vi' ? 'OPTN→▼ gọi x̄, σx, ŷ(...)' : 'OPTN→▼ for x̄, σx, ŷ(...)'}
                </span>
              )}
            </div>
            <div className="pt-0.5 border-t border-[#131d16]/30 flex flex-col items-end overflow-x-auto">
              {s.statCalcResult ? (
                <div className="text-[16px] font-bold">
                  <KatexMath latex={s.statCalcResult.displayLatex} />
                </div>
              ) : (
                <span className="text-[11px] opacity-40">0</span>
              )}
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
    );
  }

  // DIST MODE
  return (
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
              <div
                onClick={() => useCalculatorStore.setState({ distActiveIdx: -1 })}
                className={`flex items-center justify-between gap-1 px-1.5 py-0.5 border text-[8.5px] cursor-pointer ${
                  s.distActiveIdx === -1 ? 'lcd-inv border-[#131d16] font-bold' : 'border-[#131d16]/35'
                }`}
              >
                <span className="font-bold">Tail {s.distActiveIdx === -1 ? '◄►' : ''}</span>
                <div className="flex gap-0.5">
                  {(['LEFT', 'CENTER', 'RIGHT'] as const).map((t, idx) => (
                    <button
                      key={t}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        s.setDistTail(t);
                      }}
                      className={`px-1 border border-current cursor-pointer font-bold ${
                        s.distTail === t ? 'underline' : 'opacity-65'
                      }`}
                    >
                      {idx + 1}:{t === 'LEFT' ? 'L' : t === 'CENTER' ? 'C' : 'R'}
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
  );
};
