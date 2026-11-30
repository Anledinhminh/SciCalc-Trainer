import React from 'react';
import { useCalculatorStore } from '../../../store/calculatorStore';
import { useTrainerStore } from '../../../store/trainerStore';
import { vi } from '../../../i18n/vi';
import { en } from '../../../i18n/en';
import { KatexMath } from '../../common/KatexMath';

function opGlyph(op: string): string {
  if (op === '!=') return '≠';
  if (op === '>=') return '≥';
  if (op === '<=') return '≤';
  return op;
}

export const RatioVerifyScreen: React.FC = () => {
  const s = useCalculatorStore();
  const locale = useTrainerStore((t) => t.locale);
  const dict = locale === 'vi' ? vi : en;

  if (s.mode === 'RATIO') {
    return (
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
              <KatexMath latex={(s.ratioDecimalMode && s.ratioResultDecimalLatex ? s.ratioResultDecimalLatex : s.ratioResultLatex) || 'X = ?'} />
            </div>
            <div className="text-[8.5px] opacity-75 text-right border-t border-[#131d16]/25 pt-0.5">
              [=] {locale === 'vi' ? 'Sửa số' : 'Edit'} · [AC] {locale === 'vi' ? 'Chọn dạng' : 'Type'}
            </div>
          </>
        )}
      </div>
    );
  }

  // VERIFY MODE — 100% Virtual Keypad + Direct Tap Field Selection
  const activeFieldLabel =
    s.verifyActiveField === 'LEFT'
      ? locale === 'vi' ? 'Vế 1' : 'Left'
      : s.verifyActiveField === 'OP'
      ? locale === 'vi' ? 'Dấu 1 (▲▼/OPTN)' : 'Op 1 (▲▼/OPTN)'
      : s.verifyActiveField === 'RIGHT'
      ? locale === 'vi' ? 'Vế 2' : 'Right'
      : s.verifyActiveField === 'OP2'
      ? locale === 'vi' ? 'Dấu 2 (▲▼/DEL)' : 'Op 2 (▲▼/DEL)'
      : locale === 'vi' ? 'Vế 3' : 'Third';

  return (
    <div className="flex-1 flex flex-col justify-between gap-0.5 text-[10px] font-mono-tech">
      <div className="flex items-center justify-between text-[8.5px] font-bold border-b border-[#131d16]/30 pb-0.5">
        <span>VERIFY · ◄► {activeFieldLabel}</span>
        <button type="button" onClick={() => s.pressKey('KEY_OPTN')} className="px-1.5 lcd-inv cursor-pointer">
          [OPTN] {opGlyph(s.verifyOp)}
        </button>
      </div>
      <div className="flex items-center gap-0.5">
        <input
          value={s.verifyLeft}
          onFocus={() => useCalculatorStore.setState({ verifyActiveField: 'LEFT' })}
          onClick={() => useCalculatorStore.setState({ verifyActiveField: 'LEFT' })}
          onChange={(e) => s.setVerifyFields({ left: e.target.value })}
          aria-label="Left expression"
          className={`flex-1 px-1 py-0.5 border min-w-0 font-bold outline-none ${
            s.verifyActiveField === 'LEFT' ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/45 bg-transparent'
          }`}
        />
        <button
          type="button"
          onClick={() => {
            useCalculatorStore.setState({ verifyActiveField: 'OP' });
            s.pressKey('KEY_OPTN');
          }}
          className={`px-1 py-0.5 font-bold cursor-pointer shrink-0 border ${
            s.verifyActiveField === 'OP' ? 'lcd-inv border-[#131d16] ring-1 ring-[#131d16]' : 'border-[#131d16]/60'
          }`}
        >
          {opGlyph(s.verifyOp)}
        </button>
        <input
          value={s.verifyRight}
          onFocus={() => useCalculatorStore.setState({ verifyActiveField: 'RIGHT' })}
          onClick={() => useCalculatorStore.setState({ verifyActiveField: 'RIGHT' })}
          onChange={(e) => s.setVerifyFields({ right: e.target.value })}
          aria-label="Right expression"
          className={`flex-1 px-1 py-0.5 border min-w-0 font-bold outline-none ${
            s.verifyActiveField === 'RIGHT' ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/45 bg-transparent'
          }`}
        />
        {s.verifyOp2 ? (
          <>
            <select
              value={s.verifyOp2}
              onFocus={() => useCalculatorStore.setState({ verifyActiveField: 'OP2' })}
              onChange={(e) => s.setVerifyFields({ op2: e.target.value as typeof s.verifyOp2 })}
              aria-label="Second comparison operator"
              className={`px-0.5 py-0.5 font-bold text-[9px] outline-none border ${
                s.verifyActiveField === 'OP2' ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/60 bg-[#ced9c7]'
              }`}
            >
              <option value="">×</option>
              <option value="<">&lt;</option>
              <option value="<=">≤</option>
              <option value=">">&gt;</option>
              <option value=">=">≥</option>
              <option value="=">=</option>
            </select>
            <input
              value={s.verifyThird}
              onFocus={() => useCalculatorStore.setState({ verifyActiveField: 'THIRD' })}
              onClick={() => useCalculatorStore.setState({ verifyActiveField: 'THIRD' })}
              onChange={(e) => s.setVerifyFields({ third: e.target.value })}
              aria-label="Third expression"
              className={`flex-1 px-1 py-0.5 border min-w-0 font-bold outline-none ${
                s.verifyActiveField === 'THIRD' ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/45 bg-transparent'
              }`}
              placeholder="c"
            />
          </>
        ) : (
          <button
            type="button"
            onClick={() => {
              s.setVerifyFields({ op2: '<', third: '' });
              useCalculatorStore.setState({ verifyActiveField: 'THIRD' });
            }}
            className="px-1 py-0.5 border border-[#131d16]/40 text-[8.5px] font-bold cursor-pointer shrink-0"
            title="Chain 2nd comparison"
          >
            +&lt;
          </button>
        )}
      </div>
      <div className="flex items-center justify-between pt-0.5 border-t border-[#131d16]/35">
        <button type="button" onClick={s.runVerifyNow} className="px-1.5 py-0.5 lcd-inv text-[9.5px] font-bold cursor-pointer">
          [=] {dict.calc.verifyBtn}
        </button>
        <div className="flex items-center gap-1.5">
          <span className="text-[9px] opacity-80 truncate max-w-[110px]">{s.verifyDetail}</span>
          {s.verifyVerdict !== null && (
            <span className="px-1.5 py-0.5 lcd-inv font-bold text-[10.5px]">
              {s.verifyVerdict ? 'TRUE' : 'FALSE'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
