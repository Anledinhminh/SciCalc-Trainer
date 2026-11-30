import React, { useState } from 'react';
import { useCalculatorStore } from '../../../store/calculatorStore';
import { useTrainerStore } from '../../../store/trainerStore';
import { vi } from '../../../i18n/vi';
import { en } from '../../../i18n/en';
import { formatNumber, SCIENTIFIC_CONSTANTS, UNIT_CONVERSIONS } from '../../../engine';
import { KatexMath } from '../../common/KatexMath';

export const OptnOverlay: React.FC = () => {
  const s = useCalculatorStore();
  const locale = useTrainerStore((t) => t.locale);
  const dict = locale === 'vi' ? vi : en;

  const [constQuery, setConstQuery] = useState('');
  const [unitInputVal, setUnitInputVal] = useState('1');
  const [selectedUnitId, setSelectedUnitId] = useState(UNIT_CONVERSIONS[0].id);

  const selectedUnit = UNIT_CONVERSIONS.find((u) => u.id === selectedUnitId) ?? UNIT_CONVERSIONS[0];
  const convertedUnitVal = selectedUnit.convert(parseFloat(unitInputVal) || 0);

  const isContextOptn =
    s.optnTab === 'mode' &&
    (s.mode === 'COMP' ||
      s.mode === 'MATRIX' ||
      s.mode === 'VECTOR' ||
      s.mode === 'CMPLX' ||
      s.mode === 'STAT' ||
      s.mode === 'BASE_N' ||
      s.mode === 'VERIFY' ||
      s.mode === 'SPREADSHEET');

  if (isContextOptn) {
    return (
      <div className="flex-1 flex flex-col justify-between min-h-0 overflow-hidden relative z-10 font-mono-tech text-[9.5px]">
        <div className="lcd-inv px-1.5 py-0.5 flex items-center justify-between font-bold shrink-0">
          <span>
            OPTN · {s.mode}
            {(s.mode === 'MATRIX' || s.mode === 'VECTOR' || s.mode === 'BASE_N' || s.mode === 'STAT' || s.mode === 'SPREADSHEET') && ` (${s.optnPage + 1}/2)`}
          </span>
          <div className="flex items-center gap-1.5">
            {(s.mode === 'MATRIX' || s.mode === 'VECTOR' || s.mode === 'BASE_N' || s.mode === 'STAT' || s.mode === 'SPREADSHEET') && (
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

        {s.mode === 'COMP' && s.optnSub === 'NONE' && (
          <div className="grid grid-cols-2 gap-x-1.5 gap-y-0.5 flex-1 content-center pt-0.5">
            {([
              ['KEY_1', '1', locale === 'vi' ? 'Hàm Hyperbolic' : 'Hyperbolic Func'],
              ['KEY_2', '2', locale === 'vi' ? 'Đơn vị góc (°/r/g)' : 'Angle Unit'],
              ['KEY_3', '3', locale === 'vi' ? 'Căn ⁿ√ / PreAns' : 'ⁿ√ / PreAns / GCD'],
              ['KEY_4', '4', dict.calc.constantsTab],
              ['KEY_5', '5', dict.calc.unitsTab],
              ['KEY_6', '6', dict.calc.historyTab],
            ] as const).map(([kid, num, lbl]) => (
              <button
                key={kid}
                type="button"
                onClick={() => s.pressKey(kid)}
                className="px-1.5 py-0.5 border border-[#131d16]/40 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer truncate font-bold"
              >
                {num}: {lbl}
              </button>
            ))}
          </div>
        )}

        {s.mode === 'COMP' && s.optnSub === 'HYP' && (
          <div className="grid grid-cols-3 gap-0.5 flex-1 content-center">
            {([
              ['KEY_1', '1:sinh'], ['KEY_2', '2:cosh'], ['KEY_3', '3:tanh'],
              ['KEY_4', '4:sinh⁻¹'], ['KEY_5', '5:cosh⁻¹'], ['KEY_6', '6:tanh⁻¹'],
            ] as const).map(([kid, lbl]) => (
              <button key={kid} type="button" onClick={() => s.pressKey(kid)} className="px-1 py-1 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold text-[8.5px]">
                {lbl}
              </button>
            ))}
          </div>
        )}

        {s.mode === 'COMP' && s.optnSub === 'ANGLE' && (
          <div className="grid grid-cols-2 gap-1 flex-1 content-center">
            {([
              ['KEY_1', '1: ° (DMS)'], ['KEY_2', '2: RAD'], ['KEY_3', '3: GRAD'], ['KEY_4', '4: DEG'],
            ] as const).map(([kid, lbl]) => (
              <button key={kid} type="button" onClick={() => s.pressKey(kid)} className="px-1.5 py-1 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">
                {lbl}
              </button>
            ))}
          </div>
        )}

        {s.mode === 'COMP' && s.optnSub === 'FUNC' && (
          <div className="grid grid-cols-3 gap-0.5 flex-1 content-center text-[8.5px]">
            {([
              ['KEY_1', '1:ⁿ√□'], ['KEY_2', '2:PreAns'], ['KEY_3', '3:GCD('],
              ['KEY_4', '4:LCM('], ['KEY_5', '5:∏ Prod'], ['KEY_6', '6:RanInt'],
            ] as const).map(([kid, lbl]) => (
              <button key={kid} type="button" onClick={() => s.pressKey(kid)} className="px-1 py-1 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">
                {lbl}
              </button>
            ))}
          </div>
        )}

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

        {s.mode === 'STAT' && s.optnPage === 0 && (
          <div className="grid grid-cols-2 gap-1 flex-1 content-center">
            {([
              ['KEY_1', '1', locale === 'vi' ? 'Chọn loại TK' : 'Select Type'],
              ['KEY_2', '2', locale === 'vi' ? 'Tính TK' : 'Stat Calc'],
              ['KEY_3', '3', locale === 'vi' ? 'Bảng dữ liệu' : 'Data Table'],
              ['KEY_4', '4', `Freq: ${s.statFreqEnabled ? 'ON' : 'OFF'}`],
              ['KEY_5', '5', locale === 'vi' ? 'Tính biểu thức' : 'Expr Screen'],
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

        {s.mode === 'STAT' && s.optnPage === 1 && (
          <div className="grid grid-cols-3 gap-0.5 flex-1 content-center text-[8.5px]">
            {([
              ['KEY_1', '1', 'x̄'],
              ['KEY_2', '2', 'σx'],
              ['KEY_3', '3', 'sx'],
              ['KEY_4', '4', 'n'],
              ['KEY_5', '5', 'ŷ(x)'],
              ['KEY_6', '6', 'x̂(y)'],
              ['KEY_7', '7', 'Reg a'],
              ['KEY_8', '8', 'Reg b'],
              ['KEY_9', '9', 'Reg r'],
            ] as const).map(([kid, num, lbl]) => (
              <button
                key={kid}
                type="button"
                onClick={() => s.pressKey(kid)}
                className="px-1 py-0.5 border border-[#131d16]/40 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold truncate"
              >
                {num}:{lbl}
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
                className="px-1.5 py-0.5 border border-[#131d16]/45 text-center hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold"
              >
                {num}: {lbl}
              </button>
            ))}
            <button
              type="button"
              onClick={() => s.pressKey('KEY_7')}
              className="col-span-3 px-1.5 py-0.5 border border-[#131d16]/45 text-center hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold text-[8.5px]"
            >
              7: {locale === 'vi' ? 'Nối vế thứ 3 (a < b < c)' : 'Chain 3rd Term (a < b < c)'}
            </button>
          </div>
        )}

        {s.mode === 'SPREADSHEET' && s.optnPage === 0 && (
          <div className="grid grid-cols-2 gap-0.5 flex-1 content-center text-[8.5px]">
            <button type="button" onClick={() => s.pressKey('KEY_1')} className="px-1.5 py-0.5 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold truncate">
              1: {locale === 'vi' ? 'Fill Công thức' : 'Fill Formula'}
            </button>
            <button type="button" onClick={() => s.pressKey('KEY_2')} className="px-1.5 py-0.5 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold truncate">
              2: {locale === 'vi' ? 'Fill Giá trị' : 'Fill Value'}
            </button>
            <button type="button" onClick={() => s.pressKey('KEY_3')} className="px-1.5 py-0.5 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold truncate">
              3: {locale === 'vi' ? 'Xóa bảng' : 'Clear Sheet'}
            </button>
            <button type="button" onClick={() => s.pressKey('KEY_4')} className="px-1.5 py-0.5 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold truncate">
              4: $ ({locale === 'vi' ? 'Khóa ô' : 'Abs Lock'})
            </button>
            <button type="button" onClick={() => s.pressKey('KEY_5')} className="px-1.5 py-0.5 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold truncate">
              5: : ({locale === 'vi' ? 'Dải ô' : 'Range'})
            </button>
            <button type="button" onClick={() => s.pressKey('KEY_6')} className="px-1.5 py-0.5 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold truncate">
              6: SUM(
            </button>
          </div>
        )}

        {s.mode === 'SPREADSHEET' && s.optnPage === 1 && (
          <div className="grid grid-cols-2 gap-0.5 flex-1 content-center text-[8.5px]">
            <button type="button" onClick={() => s.pressKey('KEY_1')} className="px-1.5 py-0.5 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold truncate">
              1: MEAN(
            </button>
            <button type="button" onClick={() => s.pressKey('KEY_2')} className="px-1.5 py-0.5 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold truncate">
              2: MIN(
            </button>
            <button type="button" onClick={() => s.pressKey('KEY_3')} className="px-1.5 py-0.5 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold truncate">
              3: MAX(
            </button>
            <button type="button" onClick={() => s.pressKey('KEY_4')} className="px-1.5 py-0.5 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold truncate">
              4: {locale === 'vi' ? 'Sửa ô (Edit)' : 'Edit Cell'}
            </button>
            <button type="button" onClick={() => s.pressKey('KEY_5')} className="px-1.5 py-0.5 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold truncate">
              5: {locale === 'vi' ? 'Tính lại (Recalc)' : 'Recalculate'}
            </button>
            <button type="button" onClick={() => s.pressKey('KEY_6')} className="px-1.5 py-0.5 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold truncate">
              6: {s.sheetShowFormula ? 'Show Value' : 'Show Formula'}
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
    );
  }

  // General OPTN (47 Constants / 40 Units / Functions / History)
  return (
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
          <button type="button" onClick={() => s.insertSnippet('nthRoot(')} className="p-1 border border-[#131d16]/45 hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">ⁿ√□ nthRoot</button>
          <button type="button" onClick={() => s.insertSnippet('PreAns')} className="p-1 border border-[#131d16]/45 hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold">PreAns</button>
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
  );
};
