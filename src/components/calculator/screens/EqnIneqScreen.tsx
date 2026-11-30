import React from 'react';
import { useCalculatorStore } from '../../../store/calculatorStore';
import { useTrainerStore } from '../../../store/trainerStore';
import { vi } from '../../../i18n/vi';
import { en } from '../../../i18n/en';
import type { IneqOperator } from '../../../types/calculator';
import { KatexMath } from '../../common/KatexMath';

const SIMUL_VARS = ['x', 'y', 'z', 't'];
const POLY_TERMS: Record<number, string[]> = {
  2: ['x²+', 'x+', ''],
  3: ['x³+', 'x²+', 'x+', ''],
  4: ['x⁴+', 'x³+', 'x²+', 'x+', ''],
};

function formatInEquationPoly(deg: 2 | 3 | 4, op: IneqOperator): string {
  const sym = op === '>=' ? '≥' : op === '<=' ? '≤' : op;
  if (deg === 2) return `ax²+bx+c ${sym} 0`;
  if (deg === 3) return `ax³+bx²+cx+d ${sym} 0`;
  return `ax⁴+bx³+cx²+dx+e ${sym} 0`;
}

function localizeEqnLatex(latex: string, locale: 'vi' | 'en'): string {
  if (locale !== 'vi') return latex;
  return latex
    .replace('\\text{No Solution}', '\\text{Vô nghiệm}')
    .replace('\\text{Infinite Solutions}', '\\text{Vô số nghiệm}')
    .replace('\\text{Invalid Equation}', '\\text{PT không hợp lệ}')
    .replace('\\text{Local Max of }', '\\text{CĐ: }')
    .replace('\\text{Local Min of }', '\\text{CT: }')
    .replace('\\text{Max of }', '\\text{Max: }')
    .replace('\\text{Min of }', '\\text{Min: }')
    .replace('\\text{Local Max}', '\\text{Cực đại}')
    .replace('\\text{Local Min}', '\\text{Cực tiểu}');
}

export const EqnIneqScreen: React.FC = () => {
  const s = useCalculatorStore();
  const locale = useTrainerStore((t) => t.locale);
  const dict = locale === 'vi' ? vi : en;

  if (s.mode === 'EQN') {
    const baseLines = s.eqnDecimalMode && s.eqnDecimalResults.length > 0 ? s.eqnDecimalResults : s.eqnResults;
    const extLines = s.eqnDecimalMode && s.eqnExtremaDecimal.length > 0 ? s.eqnExtremaDecimal : s.eqnExtrema;
    const allEqnLines = [...baseLines, ...extLines];
    const currentEqnLine = allEqnLines[s.eqnResultIdx] ?? allEqnLines[0] ?? '';

    return (
      <div className="flex-1 flex flex-col justify-between text-[10px] font-mono-tech min-h-0 overflow-hidden">
        {s.eqnStage === 'TYPE' && (
          <div className="flex-1 flex flex-col justify-between">
            <div className="lcd-inv px-1.5 py-0.5 text-[9px] font-bold">
              {locale === 'vi' ? 'Phương trình / Hệ PT' : 'Equation / Func'}
            </div>
            <div className="space-y-1 flex-1 flex flex-col justify-center">
              <button
                type="button"
                onClick={() => s.setEqnKind('SIMUL')}
                className="w-full px-2 py-1.5 border border-[#131d16]/50 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold"
              >
                1: {locale === 'vi' ? 'Hệ phương trình (Simul)' : 'Simul Equation'}
              </button>
              <button
                type="button"
                onClick={() => s.setEqnKind('POLY')}
                className="w-full px-2 py-1.5 border border-[#131d16]/50 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold"
              >
                2: {locale === 'vi' ? 'Phương trình đa thức (Poly)' : 'Polynomial'}
              </button>
            </div>
          </div>
        )}

        {s.eqnStage === 'SIZE' && (
          <div className="flex-1 flex flex-col justify-between">
            <div className="lcd-inv px-1.5 py-0.5 text-[9px] font-bold">
              {s.eqnKind === 'SIMUL'
                ? (locale === 'vi' ? 'Hệ phương trình' : 'Simul Equation')
                : (locale === 'vi' ? 'Phương trình đa thức' : 'Polynomial')}
            </div>
            <div className="space-y-1.5 flex-1 flex flex-col justify-center">
              <div className="text-[10.5px] font-bold">
                {s.eqnKind === 'SIMUL'
                  ? (locale === 'vi' ? 'Chọn số ẩn?  2~4' : 'Number of unknowns?  2~4')
                  : (locale === 'vi' ? 'Chọn bậc phương trình?  2~4' : 'Polynomial Degree?  2~4')}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {([2, 3, 4] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => s.setEqnSubMode((s.eqnKind === 'SIMUL' ? `SIMUL_${n}` : `POLY_${n}`) as typeof s.eqnSubMode)}
                    className="py-1.5 border border-[#131d16]/55 text-center font-bold hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer"
                  >
                    {n} {s.eqnKind === 'SIMUL' ? (locale === 'vi' ? 'ẩn' : 'var') : (locale === 'vi' ? 'bậc' : 'deg')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {s.eqnStage === 'INPUT' && (
          <div className="flex-1 flex flex-col justify-between min-h-0">
            <div className="overflow-y-auto flex-1 space-y-0.5 pr-0.5">
              {s.eqnSubMode.startsWith('SIMUL_') ? (
                (() => {
                  const n = s.eqnSubMode === 'SIMUL_2' ? 2 : s.eqnSubMode === 'SIMUL_3' ? 3 : 4;
                  const cols = n + 1;
                  return Array.from({ length: n }).map((_, r) => (
                    <div key={r} className="flex items-center gap-0.5 text-[9.5px] flex-nowrap">
                      {Array.from({ length: cols }).map((__, c) => {
                        const idx = r * cols + c;
                        const active = idx === s.eqnActiveIdx;
                        const val = s.eqnCoeffs[idx] || '0';
                        const suffix = c < n - 1 ? `${SIMUL_VARS[c]}+` : c === n - 1 ? `${SIMUL_VARS[c]}=` : '';
                        return (
                          <React.Fragment key={idx}>
                            <button
                              type="button"
                              onClick={() => useCalculatorStore.setState({ eqnActiveIdx: idx })}
                              className={`min-w-[26px] px-1 py-0.5 border text-center font-bold cursor-pointer truncate ${
                                active ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/35'
                              }`}
                            >
                              {val}
                            </button>
                            {suffix && <span className="text-[8.5px] opacity-85 shrink-0">{suffix}</span>}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  ));
                })()
              ) : (
                (() => {
                  const deg = s.eqnSubMode === 'POLY_2' ? 2 : s.eqnSubMode === 'POLY_3' ? 3 : 4;
                  const terms = POLY_TERMS[deg];
                  return (
                    <div className="pt-2 space-y-1.5">
                      <div className="text-[8.5px] opacity-75">
                        {deg === 2 ? 'ax² + bx + c = 0' : deg === 3 ? 'ax³ + bx² + cx + d = 0' : 'ax⁴ + bx³ + cx² + dx + e = 0'}
                      </div>
                      <div className="flex items-center gap-0.5 flex-wrap">
                        {s.eqnCoeffs.map((c, idx) => {
                          const active = idx === s.eqnActiveIdx;
                          return (
                            <React.Fragment key={idx}>
                              <button
                                type="button"
                                onClick={() => useCalculatorStore.setState({ eqnActiveIdx: idx })}
                                className={`min-w-[30px] px-1 py-0.5 border text-center font-bold cursor-pointer ${
                                  active ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/40'
                                }`}
                              >
                                {c || '0'}
                              </button>
                              {terms[idx] && <span className="text-[9px]">{terms[idx]}</span>}
                            </React.Fragment>
                          );
                        })}
                        <span className="text-[9px]">= 0</span>
                      </div>
                    </div>
                  );
                })()
              )}
            </div>

            <div className="pt-0.5 border-t border-[#131d16]/40 flex items-center justify-between text-[9.5px] font-bold shrink-0">
              <span className="opacity-75">
                [{s.eqnActiveIdx + 1}/{s.eqnCoeffs.length}]
              </span>
              <div className="flex items-center gap-1.5">
                <span>= {s.eqnCoeffs[s.eqnActiveIdx] || '0'}</span>
                <button type="button" onClick={s.solveEqnNow} className="px-1.5 py-0.5 lcd-inv text-[8.5px] cursor-pointer">
                  [=] {dict.calc.solveBtn}
                </button>
              </div>
            </div>
          </div>
        )}

        {s.eqnStage === 'RESULT' && (
          <div className="flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[9px] font-bold border-b border-[#131d16]/30 pb-0.5">
              <span>
                {dict.calc.eqnSolution} ({s.eqnResultIdx + 1}/{Math.max(1, allEqnLines.length)})
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => s.pressKey('KEY_UP')}
                  className="px-1 border border-[#131d16]/45 cursor-pointer hover:bg-[#131d16] hover:text-[#d4dfd0]"
                  aria-label="Previous root"
                >
                  ▲
                </button>
                <button
                  type="button"
                  onClick={() => s.pressKey('KEY_DOWN')}
                  className="px-1 border border-[#131d16]/45 cursor-pointer hover:bg-[#131d16] hover:text-[#d4dfd0]"
                  aria-label="Next root"
                >
                  ▼
                </button>
              </div>
            </div>

            <div className="flex-1 flex items-center justify-end px-1 overflow-x-auto">
              <div className="text-[19px] font-bold">
                <KatexMath latex={localizeEqnLatex(currentEqnLine, locale)} />
              </div>
            </div>

            <div className="text-[8.5px] opacity-75 flex justify-between border-t border-[#131d16]/25 pt-0.5">
              <span>{locale === 'vi' ? 'Bấm [=] hoặc ▼ xem tiếp' : 'Press [=] or ▼ for next'}</span>
              <span>[AC] {locale === 'vi' ? 'Chọn lại' : 'Reset'}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  // INEQ MODE
  return (
    <div className="flex-1 flex flex-col justify-between text-[10px] font-mono-tech">
      {s.ineqStage === 'DEGREE' && (
        <div className="flex-1 flex flex-col justify-between">
          <div className="lcd-inv px-1.5 py-0.5 text-[9px] font-bold">
            {locale === 'vi' ? 'Bất phương trình đa thức' : 'Polynomial Inequality'}
          </div>
          <div className="space-y-1.5 flex-1 flex flex-col justify-center">
            <div className="text-[10px] font-bold">{dict.calc.selectPolyDeg} (2~4)</div>
            <div className="grid grid-cols-3 gap-1.5">
              {([2, 3, 4] as const).map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => useCalculatorStore.setState({ ineqDegree: deg, ineqStage: 'OP' })}
                  className="p-1.5 border border-[#131d16]/50 hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold"
                >
                  {deg}: x^{deg}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      {s.ineqStage === 'OP' && (
        <div className="flex-1 flex flex-col justify-between">
          <div className="lcd-inv px-1.5 py-0.5 text-[9px] font-bold">
            {locale === 'vi' ? `Chọn dạng dấu (Bậc ${s.ineqDegree})` : `Select Form (Deg ${s.ineqDegree})`}
          </div>
          <div className="space-y-0.5 flex-1 flex flex-col justify-center">
            {([['1', '>'], ['2', '<'], ['3', '>='], ['4', '<=']] as Array<[string, IneqOperator]>).map(([k, op]) => (
              <button
                key={op}
                type="button"
                onClick={() => s.setIneqConfig(s.ineqDegree, op)}
                className="px-1.5 py-0.5 border border-[#131d16]/45 text-left hover:bg-[#131d16] hover:text-[#d4dfd0] cursor-pointer font-bold"
              >
                {k}: {formatInEquationPoly(s.ineqDegree, op)}
              </button>
            ))}
          </div>
        </div>
      )}
      {s.ineqStage === 'INPUT' && (
        <div className="flex-1 flex flex-col justify-between">
          <div className="flex justify-between items-center text-[9px] font-bold">
            <span>{formatInEquationPoly(s.ineqDegree, s.ineqOp)}</span>
            <button type="button" onClick={s.solveIneqNow} className="px-1.5 py-0.5 lcd-inv cursor-pointer">{dict.calc.solveBtn}</button>
          </div>
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${s.ineqCoeffs.length}, minmax(0, 1fr))` }}>
            {s.ineqCoeffs.map((c, idx) => (
              <input
                key={idx}
                value={c}
                onChange={(e) => s.setIneqCoeff(idx, e.target.value)}
                placeholder="0"
                className={`w-full min-w-0 px-1 py-0.5 border text-center font-bold outline-none ${idx === s.ineqActiveIdx ? 'lcd-inv border-[#131d16]' : 'border-[#131d16]/45 bg-transparent'}`}
              />
            ))}
          </div>
          <div className="text-[9px] font-bold border-t border-[#131d16]/30 pt-0.5 flex justify-between">
            <span>[{s.ineqActiveIdx + 1}/{s.ineqCoeffs.length}]</span>
            <span>= {s.ineqCoeffs[s.ineqActiveIdx] || '0'}</span>
          </div>
        </div>
      )}
      {s.ineqStage === 'RESULT' && (
        <div className="flex-1 flex flex-col justify-between">
          <div className="text-[9px] font-bold opacity-75">{dict.calc.ineqSolution}</div>
          <div className="flex-1 flex items-center justify-center text-sm font-bold overflow-x-auto">
            <KatexMath latex={s.ineqResultLatex} />
          </div>
          <div className="text-[8.5px] opacity-75 text-right">[=] {locale === 'vi' ? 'Sửa hệ số' : 'Edit'}</div>
        </div>
      )}
    </div>
  );
};
