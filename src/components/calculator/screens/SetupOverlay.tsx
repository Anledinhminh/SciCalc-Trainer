import React from 'react';
import { useCalculatorStore } from '../../../store/calculatorStore';
import { useTrainerStore } from '../../../store/trainerStore';
import { vi } from '../../../i18n/vi';
import { en } from '../../../i18n/en';
import { formatNumber } from '../../../engine';

export const SetupOverlay: React.FC = () => {
  const s = useCalculatorStore();
  const locale = useTrainerStore((t) => t.locale);
  const dict = locale === 'vi' ? vi : en;

  if (s.setupOpen) {
    return (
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

        {s.setupSub === 'IO_MODE' && (
          <div className="flex-1 flex flex-col justify-center gap-0.5 text-[9px]">
            <div className="font-bold text-[9.5px] mb-0.5">
              {locale === 'vi' ? 'Chế độ Nhập / Xuất (I/O)' : 'Input / Output Mode'}
            </div>
            {([
              ['KEY_1', '1', 'MathI / MathO', 'MATH_MATH'],
              ['KEY_2', '2', 'MathI / DecimalO', 'MATH_DEC'],
              ['KEY_3', '3', 'LineI / LineO', 'LINE_LINE'],
              ['KEY_4', '4', 'LineI / DecimalO', 'LINE_DEC'],
            ] as const).map(([kid, num, lbl, val]) => (
              <button
                key={val}
                type="button"
                onClick={() => s.pressKey(kid)}
                className={`w-full px-1.5 py-0.5 border border-[#131d16]/45 text-left cursor-pointer font-bold ${
                  s.ioMode === val ? 'lcd-inv' : 'hover:bg-[#131d16]/10'
                }`}
              >
                {num}: {lbl}
              </button>
            ))}
          </div>
        )}

        {(s.setupSub === 'FIX_DIGITS' || s.setupSub === 'SCI_DIGITS') && (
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
              <span className="font-bold">
                {s.ioMode === 'MATH_MATH'
                  ? 'MathI/MathO'
                  : s.ioMode === 'MATH_DEC'
                  ? 'MathI/DecO'
                  : s.ioMode === 'LINE_LINE'
                  ? 'LineI/LineO'
                  : 'LineI/DecO'} →
              </span>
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
          <div className="grid grid-cols-2 gap-0.5 text-[8.5px]">
            <button type="button" onClick={() => s.pressKey('KEY_1')} className="px-1 py-0.5 border border-[#131d16]/40 flex justify-between cursor-pointer">
              <span>1:Freq</span><strong>{s.statFreqEnabled ? 'ON' : 'OFF'}</strong>
            </button>
            <button type="button" onClick={() => s.pressKey('KEY_2')} className="px-1 py-0.5 border border-[#131d16]/40 flex justify-between cursor-pointer">
              <span>2:Cmplx</span><strong>{s.complexPolarDisplay ? 'r∠θ' : 'a+bi'}</strong>
            </button>
            <button type="button" onClick={() => s.pressKey('KEY_3')} className="px-1 py-0.5 border border-[#131d16]/40 flex justify-between cursor-pointer">
              <span>3:Table</span><strong>{s.tableDualMode ? 'f,g' : 'f(x)'}</strong>
            </button>
            <button type="button" onClick={() => s.pressKey('KEY_4')} className="px-1 py-0.5 border border-[#131d16]/40 flex justify-between cursor-pointer">
              <span>4:AutoC</span><strong>{s.sheetAutoCalc ? 'ON' : 'OFF'}</strong>
            </button>
            <button type="button" onClick={() => s.pressKey('KEY_5')} className="px-1 py-0.5 border border-[#131d16]/40 flex justify-between cursor-pointer">
              <span>5:Cell</span><strong>{s.sheetShowFormula ? 'Form' : 'Val'}</strong>
            </button>
            <button type="button" onClick={() => s.pressKey('KEY_6')} className="px-1 py-0.5 border border-[#131d16]/40 flex justify-between cursor-pointer">
              <span>6:Mark</span><strong>{s.numberFormat.decimalMark === 'COMMA' ? ',' : '.'}</strong>
            </button>
            <button type="button" onClick={() => s.pressKey('KEY_7')} className="px-1 py-0.5 border border-[#131d16]/40 flex justify-between cursor-pointer">
              <span>7:Sep</span><strong>{s.numberFormat.digitSeparator ? 'ON' : 'OFF'}</strong>
            </button>
            <button type="button" onClick={() => s.pressKey('KEY_8')} className="px-1 py-0.5 border border-[#131d16]/40 flex justify-between cursor-pointer">
              <span>8:Snd</span><strong>{s.soundEnabled ? 'ON' : 'OFF'}</strong>
            </button>
          </div>
        )}
      </div>
    );
  }

  if (s.clrOpen) {
    return (
      <div className="flex-1 flex flex-col justify-between text-[10px] font-mono-tech relative z-10">
        <div className="lcd-inv px-1.5 py-0.5 flex items-center justify-between font-bold text-[9.5px]">
          <span>{locale === 'vi' ? 'Xóa / Khởi tạo (RESET)' : 'Reset / Clear (CLR)'}</span>
          <button type="button" aria-label={dict.legal.close} onClick={() => s.setClrOpen(false)} className="cursor-pointer">
            [AC]
          </button>
        </div>
        {s.clrPendingChoice !== 0 ? (
          <div className="flex-1 flex flex-col justify-center gap-2 px-1">
            <div className="font-bold text-center text-[10.5px]">
              {s.clrPendingChoice === 1
                ? locale === 'vi' ? 'Khởi tạo Cài đặt (Setup)?' : 'Reset Setup Data?'
                : s.clrPendingChoice === 2
                ? locale === 'vi' ? 'Xóa Bộ nhớ biến (Memory)?' : 'Clear Memory?'
                : locale === 'vi' ? 'Khởi tạo Tất cả (Init All)?' : 'Initialize All?'}
            </div>
            <div className="flex items-center justify-center gap-3 font-bold text-[10px]">
              <button type="button" onClick={() => s.pressKey('KEY_EXE')} className="px-2 py-0.5 lcd-inv cursor-pointer">
                [=] : {locale === 'vi' ? 'Đồng ý (Yes)' : 'Yes'}
              </button>
              <button type="button" onClick={() => s.pressKey('KEY_AC')} className="px-2 py-0.5 border border-[#131d16]/60 cursor-pointer">
                [AC] : {locale === 'vi' ? 'Hủy (Cancel)' : 'Cancel'}
              </button>
            </div>
          </div>
        ) : (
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
        )}
      </div>
    );
  }

  if (s.rclOpen) {
    return (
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
    );
  }

  return null;
};
