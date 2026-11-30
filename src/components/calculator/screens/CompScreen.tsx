import React, { useEffect, useRef } from 'react';
import { useCalculatorStore } from '../../../store/calculatorStore';
import { useTrainerStore } from '../../../store/trainerStore';
import type { NumberBase } from '../../../types/calculator';
import { exprToLatex, exprToLinearString, formatNumber } from '../../../engine';
import { KatexMath } from '../../common/KatexMath';

export const CompScreen: React.FC = () => {
  const s = useCalculatorStore();
  const locale = useTrainerStore((t) => t.locale);
  const exprScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = exprScrollRef.current;
    if (!el) return;
    if (el.scrollWidth > el.clientWidth) {
      const ratio = s.expression.length > 0 ? s.cursorPos / s.expression.length : 1;
      el.scrollLeft = Math.max(0, ratio * el.scrollWidth - el.clientWidth * 0.72);
    }
  }, [s.expression, s.cursorPos, s.ioMode]);

  if (s.mode === 'BASE_N') {
    return (
      <div className="flex-1 flex flex-col justify-between gap-0.5 text-[10px] font-mono-tech">
        <div className="flex items-center justify-between gap-1 flex-wrap">
          <div className="flex gap-0.5">
            {(['DEC', 'HEX', 'BIN', 'OCT'] as NumberBase[]).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => s.setBaseN(b)}
                className={`px-1 py-0.5 border border-[#131d16]/50 text-[9px] font-bold cursor-pointer ${s.baseN === b ? 'lcd-inv' : ''}`}
              >
                {b}
              </button>
            ))}
          </div>
          <div className="flex gap-0.5 text-[8.5px]">
            {[' AND ', ' OR ', ' XOR ', ' NOT '].map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => s.insertSnippet(op)}
                className="px-1 py-0.5 border border-[#131d16]/45 cursor-pointer font-bold"
              >
                {op.trim()}
              </button>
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
    );
  }

  if (s.errorScreen) {
    return (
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
    );
  }

  const isTwoLineSolve = Boolean(s.result?.displayLatex?.includes('\\begin{aligned}'));
  const isLinearInput = s.ioMode === 'LINE_LINE' || s.ioMode === 'LINE_DEC';

  return (
    <>
      <div ref={exprScrollRef} className="min-h-[38px] overflow-x-auto py-0.5 text-[15px] flex items-center">
        {isLinearInput ? (
          <div className="font-mono-tech text-[13.5px] font-bold whitespace-nowrap">
            {exprToLinearString(s.expression.slice(0, s.cursorPos))}
            {s.promptMode === 'NONE' && !s.justEvaluated && (
              <span className="lcd-cursor-blink">{s.overwriteMode ? '█' : '|'}</span>
            )}
            {exprToLinearString(s.expression.slice(s.cursorPos))}
          </div>
        ) : (
          <KatexMath
            latex={exprToLatex(
              s.expression,
              s.promptMode === 'NONE' && !s.justEvaluated,
              s.cursorPos,
              s.overwriteMode
            )}
          />
        )}
      </div>

      {s.promptMode !== 'NONE' && (
        <div className="my-0.5 px-2 py-0.5 lcd-inv flex flex-col gap-0.5 font-mono-tech text-[10px] font-bold">
          <div className="flex items-center justify-between gap-1">
            <span>
              {s.promptMode === 'SOLVE_X0'
                ? locale === 'vi'
                  ? `★ Giải ${s.solveTargetVar} (${s.solveTargetVar}₀):`
                  : `★ Solve ${s.solveTargetVar} (${s.solveTargetVar}₀):`
                : `${s.promptVar} =`}
            </span>
            <span className="text-xs">
              {s.promptInput !== ''
                ? `${s.promptInput}▌`
                : `${formatNumber(s.variables[s.promptVar])} [=]`}
            </span>
          </div>
          {s.promptKind === 'SOLVE' && s.promptQueue.length > 1 && (
            <div className="flex items-center justify-between text-[8px] opacity-85 border-t border-current/25 pt-0.5">
              <span>
                ▲▼ {s.promptQueue.map((v) => (v === s.solveTargetVar ? `★${v}` : v)).join(' ')}
              </span>
              <span>
                {locale === 'vi' ? '◄► chọn biến giải' : '◄► pick target'}
              </span>
            </div>
          )}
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
  );
};
