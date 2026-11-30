import React from 'react';
import { useCalculatorStore } from '../../../store/calculatorStore';
import { useTrainerStore } from '../../../store/trainerStore';
import type { MatrixName, VectorName } from '../../../types/calculator';
import { formatNumber } from '../../../engine';
import { KatexMath } from '../../common/KatexMath';

export const MatrixVectorScreen: React.FC = () => {
  const s = useCalculatorStore();
  const locale = useTrainerStore((t) => t.locale);

  if (s.mode === 'MATRIX') {
    return (
      <div className="flex-1 flex flex-col justify-between text-[9.5px] font-mono-tech min-h-0 overflow-hidden">
        {s.matrixStage === 'DEFINE' && (
          <div className="flex-1 flex flex-col justify-between">
            <div className="lcd-inv px-1.5 py-0.5 flex justify-between font-bold text-[9px]">
              <span>{locale === 'vi' ? 'Tạo ma trận (Define)' : 'Define Matrix'}</span>
              <button type="button" onClick={() => s.pressKey('KEY_AC')} className="cursor-pointer">
                [AC] {locale === 'vi' ? 'Tính' : 'Calc'}
              </button>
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
              {s.matrixExpr ? (
                s.matrixJustEvaluated ? (
                  s.matrixExpr
                ) : (
                  <>
                    {s.matrixExpr.slice(0, s.matrixCursorPos)}
                    <span>▌</span>
                    {s.matrixExpr.slice(s.matrixCursorPos)}
                  </>
                )
              ) : (
                <span className="opacity-45">{locale === 'vi' ? 'Bấm OPTN để gọi MatA / Det...' : 'Press OPTN for MatA / Det...'}</span>
              )}
            </div>
            <div className="pt-0.5 border-t border-[#131d16]/30 flex flex-col items-end overflow-x-auto">
              {s.matrixResultLatex ? (
                <div className="text-[14px] font-bold">
                  <KatexMath latex={s.matrixDecimalMode && s.matrixResultDecimalLatex ? s.matrixResultDecimalLatex : s.matrixResultLatex} />
                </div>
              ) : (
                <span className="text-[11px] opacity-40">0</span>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // VECTOR MODE
  return (
    <div className="flex-1 flex flex-col justify-between text-[9.5px] font-mono-tech min-h-0 overflow-hidden">
      {s.vectorStage === 'DEFINE' && (
        <div className="flex-1 flex flex-col justify-between">
          <div className="lcd-inv px-1.5 py-0.5 flex justify-between font-bold text-[9px]">
            <span>{locale === 'vi' ? 'Tạo véc-tơ (Define)' : 'Define Vector'}</span>
            <button type="button" onClick={() => s.pressKey('KEY_AC')} className="cursor-pointer">
              [AC] {locale === 'vi' ? 'Tính' : 'Calc'}
            </button>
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
            {s.vectorExpr ? (
              s.vectorJustEvaluated ? (
                s.vectorExpr
              ) : (
                <>
                  {s.vectorExpr.slice(0, s.vectorCursorPos)}
                  <span>▌</span>
                  {s.vectorExpr.slice(s.vectorCursorPos)}
                </>
              )
            ) : (
              <span className="opacity-45">{locale === 'vi' ? 'Bấm OPTN để gọi VctA × VctB...' : 'Press OPTN for VctA × VctB...'}</span>
            )}
          </div>
          <div className="pt-0.5 border-t border-[#131d16]/30 flex flex-col items-end overflow-x-auto">
            {s.vectorResultLatex ? (
              <div className="text-[14px] font-bold">
                <KatexMath latex={s.vectorDecimalMode && s.vectorResultDecimalLatex ? s.vectorResultDecimalLatex : s.vectorResultLatex} />
              </div>
            ) : (
              <span className="text-[11px] opacity-40">0</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
