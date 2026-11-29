import { describe, it, expect, beforeEach } from 'vitest';
import katex from 'katex';
import { useCalculatorStore } from '../src/store/calculatorStore';
import {
  evaluateComp,
  evaluateNumeric,
  solveExpressionForX,
  evaluateComplex,
  evaluateBaseN,
  evaluateMatrixExpr,
  matrixRref,
  evaluateVectorExpr,
  vectorProj,
  solvePolynomial,
  solvePolynomialInequality,
  computeStatistics,
  predictStatY,
  predictStatX,
  computeDistribution,
  computeInverseDistributionBounds,
  evaluateSpreadsheet,
  fillFormulaRange,
  fillValueRange,
  evaluateVerify,
  formatNumber,
  formatEng,
  exprToLatex,
  DEFAULT_VARIABLES,
} from '../src/engine';
import type { KeyId } from '../src/types/keyIds';

const pressSeq = (...keys: KeyId[]) => {
  const press = useCalculatorStore.getState().pressKey;
  for (const k of keys) press(k);
};

describe('Golden Fidelity Suite — Axis 1: 2D Cursor, Slot Traversal, INS, OFF, Error Goto', () => {
  beforeEach(() => {
    useCalculatorStore.getState().resetAll();
  });

  it('navigates nested fractions frac(1, 1+frac(1, X)) with ◄/► and edits inner denominator', () => {
    useCalculatorStore.setState({ expression: 'frac(1,1+frac(1,X))', cursorPos: 19, justEvaluated: false });
    // Move left past ')', ')', and 'X' -> cursor right before 'X', or move left 2 to after 'X' and DEL 'X'
    pressSeq('KEY_LEFT', 'KEY_LEFT', 'KEY_DEL', 'KEY_2', 'KEY_EXE');
    const st = useCalculatorStore.getState();
    expect(st.expression).toBe('frac(1,1+frac(1,2))');
    expect(Number(st.result?.raw)).toBeCloseTo(2 / 3, 10);
    expect(st.result?.exactLatex).toBe('\\frac{2}{3}');
  });

  it('jumps vertically with ▲/▼ between numerator and denominator of frac(2,3)', () => {
    useCalculatorStore.setState({ expression: 'frac(2,3)', cursorPos: 9, justEvaluated: false });
    pressSeq('KEY_LEFT', 'KEY_UP', 'KEY_DEL', 'KEY_5', 'KEY_EXE');
    const st = useCalculatorStore.getState();
    expect(st.expression).toBe('frac(5,3)');
    expect(st.result?.exactLatex).toBe('\\frac{5}{3}');
  });

  it('unwraps empty denominator on DEL at denominator start and supports INS overwrite mode', () => {
    useCalculatorStore.setState({ expression: 'frac(2,)', cursorPos: 7, justEvaluated: false });
    pressSeq('KEY_DEL');
    expect(useCalculatorStore.getState().expression).toBe('2');

    // Overwrite mode: 123 -> move left twice -> SHIFT+DEL (OVR) -> type 9 -> 193
    useCalculatorStore.getState().resetAll();
    pressSeq('KEY_1', 'KEY_2', 'KEY_3', 'KEY_LEFT', 'KEY_LEFT', 'KEY_SHIFT', 'KEY_DEL', 'KEY_9');
    expect(useCalculatorStore.getState().overwriteMode).toBe(true);
    expect(useCalculatorStore.getState().expression).toBe('193');
  });

  it('enforces real SHIFT+AC (OFF) lockout until KEY_ON while preserving memory', () => {
    pressSeq('KEY_7', 'KEY_EXE', 'KEY_STO', 'KEY_A');
    expect(useCalculatorStore.getState().variables.A).toBe(7);

    pressSeq('KEY_SHIFT', 'KEY_AC');
    expect(useCalculatorStore.getState().isPoweredOff).toBe(true);

    // Keys must be ignored while OFF
    pressSeq('KEY_1', 'KEY_2', 'KEY_EXE');
    expect(useCalculatorStore.getState().expression).toBe('');
    expect(useCalculatorStore.getState().isPoweredOff).toBe(true);

    // Wake up with ON -> memory preserved!
    pressSeq('KEY_ON');
    expect(useCalculatorStore.getState().isPoweredOff).toBe(false);
    expect(useCalculatorStore.getState().variables.A).toBe(7);
  });

  it('shows Syntax ERROR screen and jumps cursor directly to error position on ◄/► (Goto)', () => {
    useCalculatorStore.setState({ expression: '2+*3', cursorPos: 4, justEvaluated: false });
    pressSeq('KEY_EXE');
    const errSt = useCalculatorStore.getState();
    expect(errSt.errorScreen?.message).toBe('Syntax ERROR');
    expect(errSt.errorScreen?.gotoPos).toBe(2);

    pressSeq('KEY_LEFT');
    const afterGoto = useCalculatorStore.getState();
    expect(afterGoto.errorScreen).toBeNull();
    expect(afterGoto.cursorPos).toBe(2);
  });
  it('supports authentic smart KEY_FRAC lifting (2 -> □/□ -> 3 -> 2/3) and SETUP Fix 0~9 / Sci 0~9', () => {
    pressSeq('KEY_2', 'KEY_FRAC', 'KEY_3', 'KEY_EXE');
    expect(useCalculatorStore.getState().expression).toBe('frac(2,3)');
    expect(useCalculatorStore.getState().result?.exactLatex).toBe('\\frac{2}{3}');

    // SETUP -> Page 1 -> Fix -> 5
    pressSeq('KEY_SHIFT', 'KEY_MODE', 'KEY_DOWN', 'KEY_1', 'KEY_5');
    expect(useCalculatorStore.getState().numberFormat.mode).toBe('FIX');
    expect(useCalculatorStore.getState().numberFormat.digits).toBe(5);
  });
});

describe('Golden Fidelity Suite — Axis 2: 10-Level Precedence, Implicit Mult, ×10^x, DMS, %, ENG', () => {
  beforeEach(() => {
    useCalculatorStore.getState().resetAll();
  });

  it('evaluates implicit multiplication higher than ÷ (1÷2π, 6÷2(1+2), 1÷2X, 1÷2√3)', () => {
    expect(evaluateNumeric('1÷2π')).toBeCloseTo(1 / (2 * Math.PI), 10);
    expect(evaluateNumeric('1÷2×π')).toBeCloseTo(Math.PI / 2, 10);
    expect(evaluateNumeric('6÷2(1+2)')).toBe(1);
    expect(evaluateNumeric('1÷2X', { ...DEFAULT_VARIABLES, X: 3 })).toBeCloseTo(1 / 6, 10);
    expect(evaluateNumeric('1÷2√3')).toBeCloseTo(1 / (2 * Math.sqrt(3)), 10);
  });

  it('binds ×10^x tighter than ÷ (6÷2×10^3 = 0.003 vs 6÷2*10^3 = 3000)', () => {
    expect(evaluateNumeric('6÷2×10^3')).toBeCloseTo(0.003, 12);
    expect(evaluateNumeric('6/2*10^3')).toBe(3000);

    // Via physical KEY_EXP
    pressSeq('KEY_6', 'KEY_DIV', 'KEY_2', 'KEY_EXP', 'KEY_3', 'KEY_EXE');
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(0.003, 12);
  });

  it('handles -2^2, (-2)^2, right-associative 2^3^2 (both value & KaTeX display)', () => {
    expect(evaluateNumeric('-2^2')).toBe(-4);
    expect(evaluateNumeric('(-2)^2')).toBe(4);
    expect(evaluateNumeric('2^3^2')).toBe(512);
    const latex = exprToLatex('2^3^2', false);
    expect(latex).toBe('2^{3^{2}}');
    expect(() => katex.renderToString(latex, { throwOnError: true, strict: false })).not.toThrow();
  });

  it('handles nested factorials, nCr/nPr precedence, trig powers, prefix trig, %, DMS, odd roots, and Stack ERROR', () => {
    expect(evaluateNumeric('(2+(1+1))!')).toBe(24);
    expect(evaluateNumeric('3!!')).toBe(720);
    expect(evaluateNumeric('2^3!')).toBe(64);
    expect(evaluateNumeric('-3!')).toBe(-6);
    expect(evaluateNumeric('2^3𝐂2')).toBe(28);
    expect(evaluateNumeric('(2+(1+2))𝐂2')).toBe(10);
    expect(evaluateNumeric('5nCr2')).toBe(10);
    expect(evaluateNumeric('5nPr2')).toBe(20);
    expect(evaluateNumeric('10/5𝐂2')).toBe(1);

    expect(evaluateNumeric('sin 2X', { ...DEFAULT_VARIABLES, X: 15 }, 'DEG')).toBeCloseTo(0.5, 12);
    expect(evaluateNumeric('sin 30 cos 60', DEFAULT_VARIABLES, 'DEG')).toBeCloseTo(0.25, 12);
    expect(evaluateNumeric('sin(30)X', { ...DEFAULT_VARIABLES, X: 4 }, 'DEG')).toBeCloseTo(2, 12);
    expect(evaluateNumeric('sin²(30)', DEFAULT_VARIABLES, 'DEG')).toBeCloseTo(0.25, 12);
    expect(evaluateNumeric('sin^2(30)+cos^2(30)', DEFAULT_VARIABLES, 'DEG')).toBe(1);
    expect(evaluateComp('0^0').error).toBe('Math ERROR');

    expect(evaluateNumeric('50%')).toBe(0.5);
    expect(evaluateNumeric('200×15%')).toBe(30);

    expect(evaluateNumeric("sin(30°15'20\")", DEFAULT_VARIABLES, 'DEG')).toBeCloseTo(
      Math.sin(((30 + 15 / 60 + 20 / 3600) * Math.PI) / 180),
      10
    );
    expect(evaluateNumeric("1°30' + 2°45'")).toBeCloseTo(4.25, 12);

    expect(evaluateNumeric('(-8)^(1/3)')).toBeCloseTo(-2, 12);
    expect(evaluateNumeric('nthRoot(3, -27)')).toBeCloseTo(-3, 12);

    // 70! overflows 10^100 -> Math ERROR
    expect(evaluateComp('70!').error).toBe('Math ERROR');
    expect(evaluateComp('69!').error).toBeUndefined();

    // 26 nested parens -> Stack ERROR
    const deep = '('.repeat(26) + '1' + ')'.repeat(26);
    expect(evaluateComp(deep).error).toBe('Stack ERROR');
  });

  it('supports authentic ENG / SHIFT+ENG (←ENG) on numeric results in COMP mode', () => {
    pressSeq('KEY_1', 'KEY_2', 'KEY_3', 'KEY_4', 'KEY_5', 'KEY_EXE');
    pressSeq('KEY_I'); // ENG
    expect(useCalculatorStore.getState().result?.displayLatex).toBe('12.345 \\times 10^{3}');
    pressSeq('KEY_I'); // ENG again -> 10^0
    expect(useCalculatorStore.getState().result?.displayLatex).toBe('12345 \\times 10^{0}');
    pressSeq('KEY_SHIFT', 'KEY_I'); // ←ENG -> back to 10^3
    expect(useCalculatorStore.getState().result?.displayLatex).toBe('12.345 \\times 10^{3}');
  });
});

describe('Golden Fidelity Suite — Axis 3: 15-Digit Decimal, Exact Radicals & Number Formats', () => {
  it('eliminates IEEE-754 drift in decimal arithmetic and trig multiples of 90°', () => {
    expect(evaluateNumeric('(0.1 + 0.2) - 0.3')).toBe(0);
    expect(evaluateComp('sin(180)', DEFAULT_VARIABLES, 'DEG', false).decimal).toBe('0');
    expect(evaluateComp('cos(90)', DEFAULT_VARIABLES, 'DEG', false).decimal).toBe('0');
    expect(evaluateComp('tan(90)', DEFAULT_VARIABLES, 'DEG', false).error).toBe('Math ERROR');
    expect(evaluateComp('sin(pi)', DEFAULT_VARIABLES, 'RAD', false).decimal).toBe('0');
    expect(evaluateComp('10^100').error).toBe('Math ERROR');
  });

  it('computes exact symbolic radical & inverse trig expressions including sin(15°), cos(15°), tan(15°), 1/(√2+1), atan(2-√3)', () => {
    expect(evaluateComp('sin(15)', DEFAULT_VARIABLES, 'DEG', true).exactLatex).toBe('\\frac{\\sqrt{6} - \\sqrt{2}}{4}');
    expect(evaluateComp('cos(15)', DEFAULT_VARIABLES, 'DEG', true).exactLatex).toBe('\\frac{\\sqrt{6} + \\sqrt{2}}{4}');
    expect(evaluateComp('tan(15)', DEFAULT_VARIABLES, 'DEG', true).exactLatex).toBe('2 - \\sqrt{3}');
    expect(evaluateComp('frac(1, sqrt(2)+1)', DEFAULT_VARIABLES, 'RAD', true).exactLatex).toBe('\\sqrt{2} - 1');
    expect(evaluateComp('sqrt(12)+sqrt(27)', DEFAULT_VARIABLES, 'RAD', true).exactLatex).toBe('5\\sqrt{3}');
    expect(evaluateComp('sqrt(17)', DEFAULT_VARIABLES, 'RAD', true).exactLatex).toBe('\\sqrt{17}');
    expect(evaluateComp('asin(1/2)', DEFAULT_VARIABLES, 'RAD', true).exactLatex).toBe('\\frac{\\pi}{6}');
    expect(evaluateComp('atan(2-sqrt(3))', DEFAULT_VARIABLES, 'RAD', true).exactLatex).toBe('\\frac{\\pi}{12}');
    expect(evaluateComp('acos(-sqrt(3)/2)', DEFAULT_VARIABLES, 'RAD', true).exactLatex).toBe('\\frac{5\\pi}{6}');
  });

  it('formats Fix, Sci, Norm 1, Norm 2, and ENG accurately and keeps S⇔D local to current result', () => {
    expect(formatNumber(Math.PI, 10, { mode: 'FIX', digits: 3 })).toBe('3.142');
    expect(formatNumber(12345, 10, { mode: 'SCI', digits: 4 })).toBe('1.235×10^4');
    expect(formatNumber(0.005, 10, { mode: 'NORM_1', digits: 3 })).toBe('5×10^-3');
    expect(formatNumber(0.005, 10, { mode: 'NORM_2', digits: 3 })).toBe('0.005');
    expect(formatNumber(0.0000001, 10, { mode: 'NORM_2', digits: 3 })).toBe('0.0000001');
    expect(formatEng(0.0045, 0, false)).toBe('4.5×10^-3');

    useCalculatorStore.getState().resetAll();
    pressSeq('KEY_7', 'KEY_DIV', 'KEY_2', 'KEY_EXE');
    expect(useCalculatorStore.getState().result?.displayLatex).toBe('\\frac{7}{2}');
    pressSeq('KEY_SD');
    expect(useCalculatorStore.getState().result?.displayLatex).toBe('3.5');
    // Global preferExact (MathIO) must remain true!
    expect(useCalculatorStore.getState().preferExact).toBe(true);
  });
});

describe('Golden Fidelity Suite — Axis 4: Calculus (G7-K15 + Tanh-Sinh, Brent-Newton, Multi-Var CALC, Nested Ops)', () => {
  beforeEach(() => {
    useCalculatorStore.getState().resetAll();
  });

  it('integrates endpoint singularities (1/sqrt(x), ln(x)), kinks (|x-0.3|), and nested sum(int(...))', () => {
    expect(evaluateNumeric('int(1/sqrt(X), 0, 1)')).toBeCloseTo(2, 5);
    expect(evaluateNumeric('int(ln(X), 0, 1)')).toBeCloseTo(-1, 5);
    expect(evaluateNumeric('int(abs(X-0.3), 0, 1)')).toBeCloseTo(0.29, 7);
    expect(evaluateNumeric('int(X^2, 0, 1, 1e-6)')).toBeCloseTo(1 / 3, 6);
    expect(evaluateNumeric('sum(int(X^2, 0, X), 1, 3)')).toBeCloseTo(12, 8);
    expect(evaluateNumeric('diff(e^(X^2), 1)')).toBeCloseTo(2 * Math.E, 9);
  });

  it('solves domain-restricted and even-multiplicity equations via Hybrid Brent-Newton SOLVE', () => {
    const lnSol = solveExpressionForX('ln(X) = 1', 0.1, DEFAULT_VARIABLES, 'RAD');
    expect(lnSol.error).toBeUndefined();
    expect(Number(lnSol.raw)).toBeCloseTo(Math.E, 7);

    const sqSol = solveExpressionForX('(X - 2)^2 = 0', 5, DEFAULT_VARIABLES, 'RAD');
    expect(sqSol.error).toBeUndefined();
    expect(Number(sqSol.raw)).toBeCloseTo(2, 5);

    // Pole directly at initial guess X0 = 2 must recover cleanly and find X = 3!
    const poleSol = solveExpressionForX('frac(1, X - 2) = 1', 2, DEFAULT_VARIABLES, 'RAD');
    expect(poleSol.error).toBeUndefined();
    expect(Number(poleSol.raw)).toBeCloseTo(3, 8);
  });

  it('runs multi-variable CALC with expression prompts (A*X^2 + B*X + C) and recognizes quadratic radical result', () => {
    useCalculatorStore.setState({ expression: 'A*X^2+B*X+C', cursorPos: 11 });
    pressSeq('KEY_CALC');
    expect(useCalculatorStore.getState().promptVar).toBe('A');
    pressSeq('KEY_1', 'KEY_EXE'); // A = 1
    expect(useCalculatorStore.getState().promptVar).toBe('X');
    pressSeq('KEY_SQRT', 'KEY_2', 'KEY_RPAREN', 'KEY_EXE'); // X = sqrt(2)
    expect(useCalculatorStore.getState().promptVar).toBe('B');
    pressSeq('KEY_2', 'KEY_EXE'); // B = 2
    expect(useCalculatorStore.getState().promptVar).toBe('C');
    pressSeq('KEY_1', 'KEY_EXE'); // C = 1 -> 1*2 + 2*sqrt(2) + 1 = 3 + 2*sqrt(2)
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(3 + 2 * Math.SQRT2, 10);
    expect(useCalculatorStore.getState().result?.exactLatex).toBe('3 + 2\\sqrt{2}');
  });
});

describe('Golden Fidelity Suite — Axis 5: All 12 Specialized Modes Deep Fidelity', () => {
  beforeEach(() => {
    useCalculatorStore.getState().resetAll();
  });

  it('CMPLX: supports polar r∠θ with expressions and stores complex values in A–F & Ans', () => {
    const p = evaluateComplex('sqrt(2)∠45', DEFAULT_VARIABLES, 'DEG', true);
    expect(p.decimal).toBe('1 + i');

    pressSeq('KEY_MODE', 'KEY_2'); // CMPLX
    pressSeq('KEY_1', 'KEY_ADD', 'KEY_I', 'KEY_EXE', 'KEY_STO', 'KEY_A');
    expect(useCalculatorStore.getState().complexVariables.A).toEqual({ re: 1, im: 1 });
    pressSeq('KEY_A', 'KEY_POW', 'KEY_4', 'KEY_EXE');
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(-4, 10);
  });

  it('BASE-N: supports mixed prefixes (hFF + b1010 + d5), HEX vs binary prefix disambiguation, XNOR, NEG, Ans, and 32-bit signed overflow', () => {
    expect(evaluateBaseN('hFF + b1010 + d5', 'DEC').dec).toBe('270');
    expect(evaluateBaseN('B10', 'HEX').dec).toBe(String(0xb10));
    expect(evaluateBaseN('b10', 'HEX').dec).toBe('2');
    expect(evaluateBaseN('5 XNOR 3', 'DEC').dec).toBe('-7');
    expect(evaluateBaseN('NEG 5', 'DEC').dec).toBe('-5');
    expect(evaluateBaseN('Ans + 10', 'DEC', 32).dec).toBe('42');
    expect(evaluateBaseN('2147483647 + 1', 'DEC').error).toBe('Math ERROR');
  });

  it('MATRIX & VECTOR: supports Rref, mixed scalar-matrix/vector expressions, parens, and Proj', () => {
    const A = { rows: 2, cols: 3, values: [[1, 2, 3], [2, 4, 6]] };
    const rref = matrixRref(A);
    expect(rref.values).toEqual([[1, 2, 3], [0, 0, 0]]);

    const M = { rows: 2, cols: 2, values: [[1, 2], [3, 4]] };
    const detMix = evaluateMatrixExpr('2*Det(MatA)+1', { MatA: M }, true);
    expect(detMix.kind).toBe('scalar');
    if (detMix.kind === 'scalar') expect(detMix.value).toBe(-3);

    const inv2 = evaluateMatrixExpr('MatA^-2', { MatA: { rows: 2, cols: 2, values: [[2, 0], [0, 2]] } }, true);
    expect(inv2.kind).toBe('matrix');
    if (inv2.kind === 'matrix') expect(inv2.matrix.values[0][0]).toBeCloseTo(0.25, 10);

    const u = { dim: 3 as const, values: [1, 2, 0] };
    const v = { dim: 3 as const, values: [2, 0, 0] };
    const venv = { VctA: u, VctB: v, VctC: u, VctD: v };
    const sumParen = evaluateVectorExpr('(VctA+VctB)+(VctC+VctD)', venv);
    expect(sumParen.kind).toBe('vector');
    if (sumParen.kind === 'vector') expect(sumParen.vector.values).toEqual([6, 4, 0]);

    const proj = vectorProj(u, v);
    expect(proj.values).toEqual([1, 0, 0]);
    const mixVec = evaluateVectorExpr('(VctA·VctB)*VctB', venv);
    expect(mixVec.kind).toBe('vector');
    if (mixVec.kind === 'vector') expect(mixVec.vector.values).toEqual([4, 0, 0]);
  });

  it('EQN & INEQ: formats exact quadratic radicals (1±√2), merges double roots, and solves multiple-root cubics/quartics cleanly', () => {
    const q = solvePolynomial([1, -2, -1]);
    expect(q.latexLines[0]).toBe('x_1 = 1 + \\sqrt{2}');
    expect(q.latexLines[1]).toBe('x_2 = 1 - \\sqrt{2}');

    const dbl = solvePolynomial([1, -2, 1]);
    expect(dbl.latexLines).toEqual(['x = 1']);

    const triple = solvePolynomial([1, -3, 3, -1]); // (x-1)^3 = 0
    expect(triple.latexLines).toEqual(['x = 1']);

    const ineq4 = solvePolynomialInequality([1, -4, 6, -4, 1], '<='); // (x-1)^4 <= 0
    expect(ineq4.text).toBe('{1}');
  });

  it('STAT & DIST: Tukey quartiles, 2-Var Σy/Σxy + Freq + ŷ/x̂, Tail (Center/Right), Student-t Inv', () => {
    const s1 = computeStatistics([{ x: 1 }, { x: 2 }, { x: 3 }, { x: 4 }], '1_VAR');
    expect(s1.q1).toBe(1.5);
    expect(s1.median).toBe(2.5);
    expect(s1.q3).toBe(3.5);

    const s2 = computeStatistics(
      [{ x: 1, y: 3, freq: 2 }, { x: 2, y: 5, freq: 1 }, { x: 3, y: 7, freq: 1 }],
      '2_VAR_LIN',
      true
    );
    expect(s2.n).toBe(4);
    expect(s2.sumY).toBe(18);
    expect(predictStatY(s2.regression!, 5)).toBeCloseTo(11, 8);
    expect(predictStatX(s2.regression!, 11)).toBeCloseTo(5, 8);

    const invC = computeInverseDistributionBounds('INV_NORMAL', { area: 0.95, mu: 0, sigma: 1 }, 'CENTER');
    expect(invC.lower).toBeCloseTo(-1.959964, 4);
    expect(invC.upper).toBeCloseTo(1.959964, 4);

    expect(computeDistribution('NORMAL_CD', { lower: 2, upper: 1, mu: 0, sigma: 1 })).toBe(0);
    expect(computeDistribution('STUDENT_T_INV', { area: 0.95, df: 10 }, 'CENTER')).toBeCloseTo(2.2281, 3);
  });

  it('SPREADSHEET, TABLE live x-edit, and VERIFY chained comparisons', () => {
    let cells: Record<string, string> = { A1: '10', B1: '2', B2: '3', B3: '4' };
    cells = fillFormulaRange(cells, 'C1:C3', '=$A$1*B1');
    expect(cells['C1']).toBe('=$A$1*B1');
    expect(cells['C3']).toBe('=$A$1*B3');
    cells['D1'] = '=MEAN(B1:B5)'; // B4:B5 empty -> must average only B1:B3 = 3!
    cells['E1'] = '=SIN(30)';
    const evaled = evaluateSpreadsheet(cells, 'DEG');
    expect(evaled['C3']).toBe(40);
    expect(evaled['D1']).toBe(3);
    expect(evaled['E1']).toBeCloseTo(0.5, 10);

    // Fill Value + Circular ERROR
    const filled = fillValueRange({}, 'A1:A3', '2+3');
    expect(filled['A2']).toBe('5');
    const circ = evaluateSpreadsheet({ A1: '=B1', B1: '=A1' });
    expect(circ['A1']).toBe('Circular ERROR');

    // TABLE live custom x edit
    useCalculatorStore.getState().setMode('TABLE');
    useCalculatorStore.getState().setTableFields({ fx: 'X^2', start: '0', end: '2', step: '1' });
    useCalculatorStore.getState().runTableNow();
    useCalculatorStore.getState().updateTableRowX(1, '1.5');
    expect(useCalculatorStore.getState().tableRows[1].x).toBe(1.5);
    expect(useCalculatorStore.getState().tableRows[1].fx).toBeCloseTo(2.25, 10);

    // VERIFY chained comparison
    expect(evaluateVerify('1', '<', 'sqrt(2)', DEFAULT_VARIABLES, 'RAD', '<', '2').verdict).toBe(true);
    expect(evaluateVerify('1', '<', 'sqrt(2)', DEFAULT_VARIABLES, 'RAD', '<', '1.2').verdict).toBe(false);
  });
});
