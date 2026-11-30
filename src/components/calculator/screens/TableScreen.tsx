import React, { useEffect, useRef } from 'react';
import { useCalculatorStore } from '../../../store/calculatorStore';
import { useTrainerStore } from '../../../store/trainerStore';
import { vi } from '../../../i18n/vi';
import { en } from '../../../i18n/en';
import { exprToLatex, formatNumber } from '../../../engine';
import { KatexMath } from '../../common/KatexMath';

export const TableScreen: React.FC = () => {
  const s = useCalculatorStore();
  const locale = useTrainerStore((t) => t.locale);
  const dict = locale === 'vi' ? vi : en;
  const fxScrollRef = useRef<HTMLDivElement | null>(null);
  const gxScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = s.tableStage === 'GX' ? gxScrollRef.current : fxScrollRef.current;
    const expr = s.tableStage === 'GX' ? s.tableGx : s.tableFx;
    if (!el) return;
    if (el.scrollWidth > el.clientWidth) {
      const ratio = expr.length > 0 ? s.tableCursorPos / expr.length : 1;
      el.scrollLeft = Math.max(0, ratio * el.scrollWidth - el.clientWidth * 0.72);
    }
  }, [s.tableStage, s.tableFx, s.tableGx, s.tableCursorPos]);

  const activeTableRow = s.tableRows[s.tableSelectedIdx] ?? null;
  const hasGx = s.tableGx.trim() !== '';

  return (
    <div className="flex-1 flex flex-col justify-between text-[10px] font-mono-tech min-h-0 overflow-hidden">
      {(s.tableStage === 'FX' || s.tableStage === 'GX') && (
        <>
          <div className="space-y-1">
            <div className={`px-1.5 py-1 border ${s.tableStage === 'FX' ? 'border-[#131d16] bg-[#131d16]/10' : 'border-[#131d16]/25 opacity-65'}`}>
              <div className="text-[8.5px] font-bold">f(x) =</div>
              <div ref={fxScrollRef} className="text-[13px] min-h-[20px] overflow-x-auto">
                <KatexMath latex={exprToLatex(s.tableFx, s.tableStage === 'FX', s.tableCursorPos, s.overwriteMode)} />
              </div>
            </div>
            {s.tableStage === 'GX' && (
              <div className="px-1.5 py-1 border border-[#131d16] bg-[#131d16]/10">
                <div className="text-[8.5px] font-bold">g(x) =</div>
                <div ref={gxScrollRef} className="text-[13px] min-h-[20px] overflow-x-auto">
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
                          {row.gx === null ? 'ERROR' : row.gx === undefined ? '—' : formatNumber(row.gx, 5)}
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
  );
};
