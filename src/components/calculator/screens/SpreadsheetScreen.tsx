import React, { useEffect, useRef } from 'react';
import { useCalculatorStore } from '../../../store/calculatorStore';
import { useTrainerStore } from '../../../store/trainerStore';
import { formatNumber } from '../../../engine';

export const SpreadsheetScreen: React.FC = () => {
  const s = useCalculatorStore();
  const locale = useTrainerStore((t) => t.locale);
  const activeRowRef = useRef<HTMLTableRowElement | null>(null);

  const selectedRowNum = parseInt(s.sheetSelectedCell.slice(1), 10) || 1;

  useEffect(() => {
    activeRowRef.current?.scrollIntoView({ block: 'nearest' });
  }, [selectedRowNum]);

  if (s.sheetFillModal !== 'NONE') {
    return (
      <div className="flex-1 flex flex-col justify-between text-[9.5px] font-mono-tech">
        <div className="lcd-inv px-1.5 py-0.5 flex justify-between font-bold text-[9px]">
          <span>{s.sheetFillModal === 'FORMULA' ? 'Fill Formula ($A$1 OK)' : 'Fill Value'}</span>
          <button type="button" onClick={() => s.setSheetFillModal('NONE')} className="cursor-pointer">[AC]</button>
        </div>
        <div className="space-y-1 flex-1 flex flex-col justify-center">
          <div
            onClick={() => useCalculatorStore.setState({ sheetFillActiveField: 'EXPR' })}
            className={`flex items-center gap-1 px-1 py-0.5 border ${
              s.sheetFillActiveField === 'EXPR' ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/40'
            }`}
          >
            <span className="w-11 font-bold shrink-0">{s.sheetFillModal === 'FORMULA' ? 'Form:' : 'Value:'}</span>
            <input
              type="text"
              value={s.sheetFillExpr}
              onFocus={() => useCalculatorStore.setState({ sheetFillActiveField: 'EXPR' })}
              onChange={(e) => useCalculatorStore.setState({ sheetFillExpr: e.target.value })}
              className="flex-1 bg-transparent font-bold outline-none min-w-0"
            />
          </div>
          <div
            onClick={() => useCalculatorStore.setState({ sheetFillActiveField: 'RANGE' })}
            className={`flex items-center gap-1 px-1 py-0.5 border ${
              s.sheetFillActiveField === 'RANGE' ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/40'
            }`}
          >
            <span className="w-11 font-bold shrink-0">Range:</span>
            <input
              type="text"
              value={s.sheetFillRange}
              onFocus={() => useCalculatorStore.setState({ sheetFillActiveField: 'RANGE' })}
              onChange={(e) => useCalculatorStore.setState({ sheetFillRange: e.target.value })}
              placeholder="A2:A10"
              className="flex-1 bg-transparent font-bold outline-none min-w-0"
            />
          </div>
        </div>
        <div className="flex items-center justify-between gap-1">
          <div className="flex gap-0.5 text-[8.5px]">
            {(['=', '$', ':'] as const).map((tok) => (
              <button
                key={tok}
                type="button"
                onClick={() => s.insertSheetToken(tok)}
                className="px-1.5 py-0.5 border border-[#131d16]/45 font-bold cursor-pointer"
              >
                {tok}
              </button>
            ))}
          </div>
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
    );
  }

  const displayInput = s.sheetIsEditing ? s.sheetEditBuffer : (s.sheetCells[s.sheetSelectedCell] ?? '');

  return (
    <div className="flex-1 flex flex-col gap-0.5 text-[9.5px] font-mono-tech min-h-0 overflow-hidden">
      <div className="flex items-center gap-0.5 shrink-0">
        <span className="px-1 py-0.5 lcd-inv font-bold shrink-0">{s.sheetSelectedCell}</span>
        <input
          type="text"
          value={displayInput}
          onChange={(e) => s.setSheetCell(s.sheetSelectedCell, e.target.value)}
          placeholder="=$A$1*B1"
          className={`flex-1 px-1 py-0.5 border bg-transparent outline-none min-w-0 font-bold ${
            s.sheetIsEditing ? 'border-[#131d16] bg-[#131d16]/10' : 'border-[#131d16]/45'
          }`}
        />
        <div className="flex gap-0.5 shrink-0 text-[8px]">
          {([
            ['=', '='],
            ['$', '$'],
            [':', ':'],
            ['Σ', 'SUM('],
          ] as const).map(([lbl, tok]) => (
            <button
              key={lbl}
              type="button"
              onClick={() => s.insertSheetToken(tok)}
              title={tok}
              className="px-1 py-0.5 border border-[#131d16]/45 font-bold cursor-pointer hover:bg-[#131d16] hover:text-[#d4dfd0]"
            >
              {lbl}
            </button>
          ))}
        </div>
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
              <tr key={row} ref={row === selectedRowNum ? activeRowRef : null}>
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
                      {active && s.sheetIsEditing
                        ? `${s.sheetEditBuffer}▌`
                        : s.sheetShowFormula && s.sheetCells[ref]
                        ? s.sheetCells[ref]
                        : val !== undefined
                        ? typeof val === 'number'
                          ? formatNumber(val, 5)
                          : val
                        : ''}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
