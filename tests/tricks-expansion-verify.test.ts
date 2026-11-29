import { describe, it, expect, beforeEach } from 'vitest';
import katex from 'katex';
import { CALCULATOR_TRICKS } from '../src/data/tricks';
import { PROBLEMS } from '../src/data/problems';
import { ALL_KEY_IDS, type KeyId } from '../src/types/keyIds';
import { useCalculatorStore } from '../src/store/calculatorStore';
import { SCIENTIFIC_CONSTANTS, UNIT_CONVERSIONS } from '../src/engine';

const VALID_KEY_SET = new Set<string>(ALL_KEY_IDS);

function pressAll(keys: KeyId[]) {
  const press = useCalculatorStore.getState().pressKey;
  for (const k of keys) press(k);
}

describe('Tricks Expansion (133–212): Full Structural, KaTeX, KeyId & Clean-Room Audit', () => {
  it('verifies all 212 tricks have sequential codes, unique IDs, valid KeyIds, even $ parity, clean KaTeX (trust:false), and zero trademarked names', () => {
    expect(CALCULATOR_TRICKS.length).toBe(212);

    const problemIds = new Set(PROBLEMS.map((p) => p.id));
    const seenIds = new Set<string>();
    const forbiddenBrands = /\b(casio|classwiz|fx-?580|fx-?570|fx-?991|ti-?84|ti-?89|numworks|hewlett|packard|sharp)\b/i;
    const mathRegex = /\$([^$]+)\$/g;

    CALCULATOR_TRICKS.forEach((tr, idx) => {
      const expectedCode = String(idx + 1).padStart(2, '0');
      expect(tr.code, `Unexpected code at index ${idx} (${tr.id})`).toBe(expectedCode);
      expect(seenIds.has(tr.id), `Duplicate ID ${tr.id}`).toBe(false);
      seenIds.add(tr.id);

      expect(tr.keySequence.length, `Empty keySequence in ${tr.id}`).toBeGreaterThan(0);
      for (const k of tr.keySequence) {
        expect(VALID_KEY_SET.has(k), `Invalid KeyId ${k} in ${tr.id}`).toBe(true);
      }

      if (tr.linkedProblemId) {
        expect(problemIds.has(tr.linkedProblemId), `Unknown linkedProblemId ${tr.linkedProblemId} in ${tr.id}`).toBe(true);
      }

      const fields = [
        tr.title.vi, tr.title.en,
        tr.trigger.vi, tr.trigger.en,
        tr.procedure.vi, tr.procedure.en,
        tr.trapWarning.vi, tr.trapWarning.en,
        tr.category.vi, tr.category.en,
        ...tr.magicNumbers.vi,
        ...tr.magicNumbers.en,
      ];

      expect(tr.magicNumbers.vi.length, `Empty magicNumbers.vi in ${tr.id}`).toBeGreaterThan(0);
      expect(tr.magicNumbers.en.length, `magicNumbers length mismatch in ${tr.id}`).toBe(tr.magicNumbers.vi.length);

      for (const txt of fields) {
        expect(txt.trim().length, `Empty text field in ${tr.id}`).toBeGreaterThan(0);

        // Even $ count prevents unpaired-$ rendering bugs across MixedLatexText & tests
        const dollarCount = (txt.match(/\$/g) || []).length;
        expect(dollarCount % 2, `Odd $ count in ${tr.id}: "${txt}"`).toBe(0);

        // Strict KaTeX compile (trust: false)
        mathRegex.lastIndex = 0;
        let m: RegExpExecArray | null;
        while ((m = mathRegex.exec(txt)) !== null) {
          expect(
            () => katex.renderToString(m![1], { throwOnError: true, strict: false, trust: false }),
            `KaTeX error in ${tr.id}: "${m[1]}"`
          ).not.toThrow();
        }

        // Clean-room legal check on all new tricks (133..212)
        if (idx >= 132) {
          expect(forbiddenBrands.test(txt), `Forbidden brand term in ${tr.id}: "${txt}"`).toBe(false);
        }
      }
    });

    // Verify TrickVault category dropdown mapping produces clean labels per level
    for (const lvl of ['high_school', 'university'] as const) {
      const catMap = new Map<string, { vi: string; en: string }>();
      for (const tr of CALCULATOR_TRICKS) {
        if (tr.level !== lvl) continue;
        catMap.set(tr.categoryKey, tr.category);
      }
      expect(catMap.size).toBeGreaterThanOrEqual(5);
      for (const [key, lbl] of catMap.entries()) {
        expect(lbl.vi.trim().length, `Empty vi label for ${lvl}/${key}`).toBeGreaterThan(0);
        expect(lbl.en.trim().length, `Empty en label for ${lvl}/${key}`).toBeGreaterThan(0);
      }
    }
  });

  it('enforces zero Vietnamese leaks in all EN fields (tricks, magicNumbers.en, and problems)', () => {
    const viDiacritics =
      /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
    const nonAccentViLeak =
      /\b(So CT|Trang \d|neo |Elip:|Hypebol:|Cột |Dòng |Hệ |Bậc )\b/i;

    for (const tr of CALCULATOR_TRICKS) {
      const enFields = [
        tr.title.en,
        tr.trigger.en,
        tr.procedure.en,
        tr.trapWarning.en,
        tr.category.en,
        ...tr.magicNumbers.en,
      ];
      for (const s of enFields) {
        expect(viDiacritics.test(s), `Vietnamese diacritic leaked in EN field of ${tr.id}: "${s}"`).toBe(false);
        expect(nonAccentViLeak.test(s), `Vietnamese token leaked in EN field of ${tr.id}: "${s}"`).toBe(false);
      }
    }

    for (const p of PROBLEMS) {
      expect(viDiacritics.test(p.title.en), `Leak in problem ${p.id}.title.en`).toBe(false);
      expect(viDiacritics.test(p.topic.en), `Leak in problem ${p.id}.topic.en`).toBe(false);
      expect(viDiacritics.test(p.statementLatex.en), `Leak in problem ${p.id}.statementLatex.en`).toBe(false);
      expect(viDiacritics.test(p.trickSummary.en), `Leak in problem ${p.id}.trickSummary.en`).toBe(false);
      for (const opt of p.options) {
        expect(viDiacritics.test(opt.latex), `Leak in problem ${p.id} option ${opt.label}: "${opt.latex}"`).toBe(false);
      }
      for (const st of p.steps) {
        expect(viDiacritics.test(st.title.en), `Leak in problem ${p.id} step ${st.stepNumber} title.en`).toBe(false);
        expect(viDiacritics.test(st.explanation.en), `Leak in problem ${p.id} step ${st.stepNumber} explanation.en`).toBe(false);
        expect(viDiacritics.test(st.expectedResultHint.en), `Leak in problem ${p.id} step ${st.stepNumber} hint.en`).toBe(false);
      }
    }
  });
});

describe('Virtual Calculator SC-X1 Execution Verification — Tricks 133 to 212', () => {
  beforeEach(() => {
    useCalculatorStore.getState().resetAll();
  });

  // =========================================================================
  // PART 9: GEN-2 HIGH SCHOOL CT 2018 (133 - 147)
  // =========================================================================
  it('trick-133: MATRIX 2x4 Rref finds intersection line of two 3D planes', () => {
    const s = useCalculatorStore.getState();
    s.setMode('MATRIX');
    s.setMatrixDim('MatA', 2, 4);
    [[1, 1, 1, 3], [1, -1, 2, 2]].forEach((row, r) =>
      row.forEach((v, c) => useCalculatorStore.getState().setMatrixCell('MatA', r, c, v))
    );
    useCalculatorStore.getState().runMatrixOp('RREF');
    const st = useCalculatorStore.getState();
    expect(st.matAns.values).toEqual([[1, 0, 1.5, 2.5], [0, 1, -0.5, 0.5]]);
    expect(st.matrixResultLatex).toContain('\\frac{3}{2}');
    expect(st.matrixResultLatex).toContain('\\frac{5}{2}');
  });

  it('trick-134: MATRIX 3x4 Rref balances FeS2 + O2 -> Fe2O3 + SO2', () => {
    const s = useCalculatorStore.getState();
    s.setMode('MATRIX');
    s.setMatrixDim('MatA', 3, 4);
    [[1, 0, -2, 0], [2, 0, 0, -1], [0, 2, -3, -2]].forEach((row, r) =>
      row.forEach((v, c) => useCalculatorStore.getState().setMatrixCell('MatA', r, c, v))
    );
    useCalculatorStore.getState().runMatrixOp('RREF');
    const col4 = useCalculatorStore.getState().matAns.values.map((r) => r[3]);
    expect(col4[0]).toBeCloseTo(-0.5, 10);
    expect(col4[1]).toBeCloseTo(-11 / 8, 10);
    expect(col4[2]).toBeCloseTo(-0.25, 10);
  });

  it('trick-135: VECTOR Proj(VctA,VctB) computes orthogonal foot H & normal component', () => {
    const s = useCalculatorStore.getState();
    s.setMode('VECTOR');
    s.setVectorDim('VctA', 3);
    [3, 4, 5].forEach((v, i) => useCalculatorStore.getState().setVectorCell('VctA', i, v));
    s.setVectorDim('VctB', 3);
    [1, 2, 2].forEach((v, i) => useCalculatorStore.getState().setVectorCell('VctB', i, v));
    s.setVectorDim('VctC', 3);
    [1, 0, -1].forEach((v, i) => useCalculatorStore.getState().setVectorCell('VctC', i, v));

    useCalculatorStore.setState({ vectorStage: 'CALC', vectorExpr: 'VctC+Proj(VctA,VctB)' });
    useCalculatorStore.getState().evalVectorExprNow();
    expect(useCalculatorStore.getState().vctAns.values.map((v) => Number(v.toFixed(6)))).toEqual([
      Number((10 / 3).toFixed(6)),
      Number((14 / 3).toFixed(6)),
      Number((11 / 3).toFixed(6)),
    ]);

    useCalculatorStore.setState({ vectorExpr: 'VctA-Proj(VctA,VctB)' });
    useCalculatorStore.getState().evalVectorExprNow();
    expect(useCalculatorStore.getState().vctAns.values.map((v) => Number(v.toFixed(6)))).toEqual([
      Number((2 / 3).toFixed(6)),
      Number((-2 / 3).toFixed(6)),
      Number((1 / 3).toFixed(6)),
    ]);
  });

  it('trick-136: VECTOR UnitV(VctA)+UnitV(VctB) gives 3D angle bisector verified at 45 deg', () => {
    const s = useCalculatorStore.getState();
    s.setMode('VECTOR');
    s.setAngleUnit('DEG');
    s.setVectorDim('VctA', 3);
    [3, 4, 0].forEach((v, i) => useCalculatorStore.getState().setVectorCell('VctA', i, v));
    s.setVectorDim('VctB', 3);
    [0, 0, 5].forEach((v, i) => useCalculatorStore.getState().setVectorCell('VctB', i, v));

    useCalculatorStore.setState({ vectorStage: 'CALC', vectorExpr: 'UnitV(VctA)+UnitV(VctB)' });
    useCalculatorStore.getState().evalVectorExprNow();
    expect(useCalculatorStore.getState().vctAns.values).toEqual([0.6, 0.8, 1]);

    useCalculatorStore.setState({ vectorExpr: 'Angle(VctA,VctAns)' });
    useCalculatorStore.getState().evalVectorExprNow();
    expect(useCalculatorStore.getState().variables.Ans).toBeCloseTo(45, 8);
  });

  it('trick-137: SPREADSHEET declining-balance loan schedule using $E$1, $E$2 & Fill Formula', () => {
    const s = useCalculatorStore.getState();
    s.setMode('SPREADSHEET');
    s.setSheetCell('E1', '0.01');
    s.setSheetCell('E2', '10');
    s.setSheetCell('A1', '120');
    s.setSheetCell('B1', '=A1*$E$1');
    s.setSheetCell('C1', '=$E$2+B1');
    s.fillSheetFormulaRangeNow('A2:A12', '=A1-$E$2');
    s.fillSheetFormulaRangeNow('B2:B12', '=A2*$E$1');
    s.fillSheetFormulaRangeNow('C2:C12', '=$E$2+B2');
    s.setSheetCell('B13', '=SUM(B1:B12)');
    s.setSheetCell('C13', '=SUM(C1:C12)');
    const ev = useCalculatorStore.getState().sheetEvaluated;
    expect(ev.B1).toBeCloseTo(1.2, 8);
    expect(ev.A12).toBeCloseTo(10, 8);
    expect(ev.B13).toBeCloseTo(7.8, 8);
    expect(ev.C13).toBeCloseTo(127.8, 8);
  });

  it('trick-138: SPREADSHEET 3-branch total probability and Bayes posteriors via $C$4', () => {
    const s = useCalculatorStore.getState();
    s.setMode('SPREADSHEET');
    ['0.3', '0.5', '0.2'].forEach((v, i) => useCalculatorStore.getState().setSheetCell(`A${i + 1}`, v));
    ['0.02', '0.03', '0.05'].forEach((v, i) => useCalculatorStore.getState().setSheetCell(`B${i + 1}`, v));
    s.fillSheetFormulaRangeNow('C1:C3', '=A1*B1');
    s.setSheetCell('C4', '=SUM(C1:C3)');
    s.fillSheetFormulaRangeNow('D1:D3', '=C1/$C$4');
    const ev = useCalculatorStore.getState().sheetEvaluated;
    expect(ev.C4).toBeCloseTo(0.031, 8);
    expect(Number(ev.D1)).toBeCloseTo(0.006 / 0.031, 6);
    expect(Number(ev.D2)).toBeCloseTo(0.015 / 0.031, 6);
    expect(Number(ev.D3)).toBeCloseTo(0.01 / 0.031, 6);
  });

  it('trick-139: DIST Inv Normal Tail RIGHT and CENTER bounds for N(700, 80^2)', () => {
    const s = useCalculatorStore.getState();
    s.setMode('DIST');
    s.selectDistType('INV_NORMAL');
    s.setDistTail('RIGHT');
    s.setDistParam('area', '0.1');
    s.setDistParam('sigma', '80');
    s.setDistParam('mu', '700');
    s.computeDistNow();
    expect(useCalculatorStore.getState().distResult).toBeCloseTo(802.5241, 3);

    s.setDistTail('CENTER');
    s.setDistParam('area', '0.9');
    s.computeDistNow();
    expect(useCalculatorStore.getState().distBounds?.lower).toBeCloseTo(568.4117, 3);
    expect(useCalculatorStore.getState().distBounds?.upper).toBeCloseTo(831.5883, 3);
  });

  it('trick-140: STAT predictStatY and predictStatX on exponential ab^x model', () => {
    const s = useCalculatorStore.getState();
    s.setMode('STAT');
    s.setStatSubMode('2_VAR_ABEXP');
    s.setStatRows([
      { x: 0, y: 100, freq: 1 },
      { x: 1, y: 120, freq: 1 },
      { x: 2, y: 144, freq: 1 },
      { x: 3, y: 172.8, freq: 1 },
    ]);
    s.computeStatNow();
    s.predictStatNow('Y_HAT', 5);
    expect(useCalculatorStore.getState().variables.Ans).toBeCloseTo(248.832, 6);
    s.predictStatNow('X_HAT', 300);
    expect(useCalculatorStore.getState().variables.Ans).toBeCloseTo(6.025685, 5);
  });

  it('trick-141: STAT 1-Var Tukey quartiles & Freq OFF toggle detect outlier 35', () => {
    const s = useCalculatorStore.getState();
    s.setMode('STAT');
    s.setStatSubMode('1_VAR');
    pressAll(['KEY_OPTN', 'KEY_4']); // toggle Freq OFF
    expect(useCalculatorStore.getState().statFreqEnabled).toBe(false);
    useCalculatorStore.getState().setStatRows([12, 14, 15, 16, 17, 18, 20, 35].map((x) => ({ x, freq: 99 })));
    useCalculatorStore.getState().computeStatNow();
    const res = useCalculatorStore.getState().statResult!;
    expect(res.n).toBe(8);
    expect(res.q1).toBe(14.5);
    expect(res.median).toBe(16.5);
    expect(res.q3).toBe(19);
    expect(35 > res.q3 + 1.5 * (res.q3 - res.q1)).toBe(true);
  });

  it('trick-142: CMPLX STO A, B rotation & homothety around arbitrary center', () => {
    const s = useCalculatorStore.getState();
    s.setMode('CMPLX');
    s.setAngleUnit('DEG');
    // 1+i -> STO A
    pressAll(['KEY_1', 'KEY_ADD', 'KEY_I', 'KEY_EXE', 'KEY_STO', 'KEY_NEG']);
    // 3+2i -> STO B
    pressAll(['KEY_3', 'KEY_ADD', 'KEY_2', 'KEY_I', 'KEY_EXE', 'KEY_STO', 'KEY_ABS']);
    // A+(B-A)*(2∠90)
    pressAll([
      'KEY_ALPHA', 'KEY_NEG', 'KEY_ADD', 'KEY_LPAREN', 'KEY_ALPHA', 'KEY_ABS', 'KEY_SUB',
      'KEY_ALPHA', 'KEY_NEG', 'KEY_RPAREN', 'KEY_MUL', 'KEY_2', 'KEY_SHIFT', 'KEY_I',
      'KEY_9', 'KEY_0', 'KEY_EXE',
    ]);
    expect(useCalculatorStore.getState().result?.complexValue).toEqual({ re: -1, im: 5 });
  });

  it('trick-143: VERIFY chained 2-operator check 1.5 < ln(5) < 1.7 returns TRUE', () => {
    const s = useCalculatorStore.getState();
    s.setMode('VERIFY');
    s.setVerifyFields({ left: '1.5', op: '<', right: 'ln(5)', op2: '<', third: '1.7' });
    s.runVerifyNow();
    expect(useCalculatorStore.getState().verifyVerdict).toBe(true);
  });

  it('trick-144: TABLE live-edit x updates row, MIN/MAX, and sign-change bracket in VIEW', () => {
    const s = useCalculatorStore.getState();
    s.setMode('TABLE');
    s.setTableFields({ fx: 'X^3-2*X-5', gx: '', start: '2', end: '3', step: '0.25' });
    s.runTableNow();
    expect(useCalculatorStore.getState().tableSignChanges.length).toBe(1);
    useCalculatorStore.getState().updateTableRowX(1, '2.09455');
    const row = useCalculatorStore.getState().tableRows[1];
    expect(row.x).toBe(2.09455);
    expect(Math.abs(row.fx!)).toBeLessThan(1e-4);
  });

  it('trick-145: Linear programming 2-var CALC over EQN feasible vertices', () => {
    const s = useCalculatorStore.getState();
    s.setMode('COMP');
    useCalculatorStore.setState({ expression: '3*X+5*Y' });
    // First CALC at (0, 4)
    pressAll(['KEY_CALC', 'KEY_0', 'KEY_EXE', 'KEY_4', 'KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBe(20);
    // Repeat via EXE -> (2, 3)
    pressAll(['KEY_EXE', 'KEY_2', 'KEY_EXE', 'KEY_3', 'KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBe(21);
    // Repeat via EXE -> (4, 0)
    pressAll(['KEY_EXE', 'KEY_4', 'KEY_EXE', 'KEY_0', 'KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBe(12);
  });

  it('trick-146: Logistic growth threshold via SOLVE and peak growth rate via d/dx', () => {
    useCalculatorStore.setState({ mode: 'COMP', expression: '1000/(1+9*e^(-0.5*X))=800' });
    pressAll(['KEY_SHIFT', 'KEY_CALC', 'KEY_5', 'KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(7.167038, 4);

    pressAll(['KEY_AC']);
    useCalculatorStore.setState({ mode: 'COMP', expression: 'diff(1000/(1+9*e^(-0.5*X)), ln(9)/0.5)' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(125, 6);
  });

  it('trick-147: COMP finite product prod( for telescoping product and Birthday Paradox', () => {
    useCalculatorStore.setState({ mode: 'COMP', expression: 'prod(1-1/X^2,2,10)' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().result?.displayLatex).toBe('\\frac{11}{20}');

    useCalculatorStore.setState({ mode: 'COMP', expression: '1-prod(1-X/365,0,22)' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(0.507297, 5);
  });

  // =========================================================================
  // PART 10: GEN-2 UNIVERSITY STEM (148 - 162)
  // =========================================================================
  it('trick-148: MATRIX 3x4 Rref solves infinite system & reveals nullspace basis', () => {
    const s = useCalculatorStore.getState();
    s.setMode('MATRIX');
    s.setMatrixDim('MatA', 3, 4);
    [[1, 2, -1, 1], [2, 4, -1, 3], [1, 2, 1, 3]].forEach((row, r) =>
      row.forEach((v, c) => useCalculatorStore.getState().setMatrixCell('MatA', r, c, v))
    );
    s.runMatrixOp('RREF');
    expect(useCalculatorStore.getState().matAns.values).toEqual([[1, 2, 0, 2], [0, 0, 1, 1], [0, 0, 0, 0]]);
  });

  it('trick-149: MATRIX Normal Equations (Trn(MatA)*MatA)^(-1)*Trn(MatA)*MatB & Identity(2)', () => {
    const s = useCalculatorStore.getState();
    s.setMode('MATRIX');
    s.setMatrixDim('MatA', 4, 2);
    [[1, 1], [1, 2], [1, 3], [1, 4]].forEach((row, r) =>
      row.forEach((v, c) => useCalculatorStore.getState().setMatrixCell('MatA', r, c, v))
    );
    s.setMatrixDim('MatB', 4, 1);
    [[2], [3], [5], [6]].forEach((row, r) => useCalculatorStore.getState().setMatrixCell('MatB', r, 0, row[0]));
    useCalculatorStore.setState({ matrixStage: 'CALC', matrixExpr: '(Trn(MatA)*MatA)^(-1)*Trn(MatA)*MatB' });
    s.evalMatrixExprNow();
    expect(useCalculatorStore.getState().matAns.values[0][0]).toBeCloseTo(0.5, 8);
    expect(useCalculatorStore.getState().matAns.values[1][0]).toBeCloseTo(1.4, 8);

    s.setMatrixDim('MatA', 2, 2);
    [[2, 1], [0, 3]].forEach((row, r) =>
      row.forEach((v, c) => useCalculatorStore.getState().setMatrixCell('MatA', r, c, v))
    );
    useCalculatorStore.setState({ matrixStage: 'CALC', matrixExpr: 'MatA^2-5*MatA+6*Identity(2)' });
    s.evalMatrixExprNow();
    expect(useCalculatorStore.getState().matAns.values).toEqual([[0, 0], [0, 0]]);
  });

  it('trick-150: VECTOR 3D statics force decomposition & moment about axis', () => {
    const s = useCalculatorStore.getState();
    s.setMode('VECTOR');
    s.setVectorDim('VctA', 3);
    [10, 20, -10].forEach((v, i) => useCalculatorStore.getState().setVectorCell('VctA', i, v));
    s.setVectorDim('VctB', 3);
    [2, 1, -2].forEach((v, i) => useCalculatorStore.getState().setVectorCell('VctB', i, v));
    s.setVectorDim('VctC', 3);
    [0, 2, 1].forEach((v, i) => useCalculatorStore.getState().setVectorCell('VctC', i, v));

    useCalculatorStore.setState({ vectorStage: 'CALC', vectorExpr: '(VctC×VctA)·UnitV(VctB)' });
    s.evalVectorExprNow();
    expect(useCalculatorStore.getState().variables.Ans).toBeCloseTo(-10, 8);
  });

  it('trick-151: SPREADSHEET Markov chain converges to stationary distribution (0.6, 0.4)', () => {
    const s = useCalculatorStore.getState();
    s.setMode('SPREADSHEET');
    s.setSheetCell('A1', '1');
    s.setSheetCell('B1', '0');
    s.fillSheetFormulaRangeNow('A2:A30', '=0.8*A1+0.3*B1');
    s.fillSheetFormulaRangeNow('B2:B30', '=0.2*A1+0.7*B1');
    const ev = useCalculatorStore.getState().sheetEvaluated;
    expect(Number(ev.A30)).toBeCloseTo(0.6, 6);
    expect(Number(ev.B30)).toBeCloseTo(0.4, 6);
  });

  it('trick-152: SPREADSHEET RK2 (Heun) ODE solver using $E$1 anchor', () => {
    const s = useCalculatorStore.getState();
    s.setMode('SPREADSHEET');
    s.setSheetCell('E1', '0.1');
    s.setSheetCell('A1', '0');
    s.setSheetCell('B1', '1');
    s.setSheetCell('C1', '=A1+B1');
    s.setSheetCell('D1', '=(A1+$E$1)+(B1+$E$1*C1)');
    s.fillSheetFormulaRangeNow('A2:A6', '=A1+$E$1');
    s.fillSheetFormulaRangeNow('B2:B6', '=B1+0.5*$E$1*(C1+D1)');
    s.fillSheetFormulaRangeNow('C2:C6', '=A2+B2');
    s.fillSheetFormulaRangeNow('D2:D6', '=(A2+$E$1)+(B2+$E$1*C2)');
    const ev = useCalculatorStore.getState().sheetEvaluated;
    expect(Number(ev.A6)).toBeCloseTo(0.5, 8);
    expect(Number(ev.B6)).toBeCloseTo(1.7948935, 5);
  });

  it('trick-153: SPREADSHEET Secant method converges on x^3 - x - 2 = 0', () => {
    const s = useCalculatorStore.getState();
    s.setMode('SPREADSHEET');
    s.setSheetCell('A1', '1');
    s.setSheetCell('A2', '2');
    s.setSheetCell('B1', '=A1^3-A1-2');
    s.setSheetCell('B2', '=A2^3-A2-2');
    s.fillSheetFormulaRangeNow('A3:A9', '=A2-B2*(A2-A1)/(B2-B1)');
    s.fillSheetFormulaRangeNow('B3:B9', '=A3^3-A3-2');
    const ev = useCalculatorStore.getState().sheetEvaluated;
    expect(Number(ev.A8)).toBeCloseTo(1.5213797, 6);
    expect(Math.abs(Number(ev.B8))).toBeLessThan(1e-7);
  });

  it('trick-154: DIST Page 3 Student-t Inv with Tail CENTER and RIGHT', () => {
    pressAll(['KEY_MODE', 'KEY_7', 'KEY_DOWN', 'KEY_DOWN', 'KEY_1']);
    expect(useCalculatorStore.getState().distType).toBe('STUDENT_T_INV');
    const s = useCalculatorStore.getState();
    s.setDistTail('CENTER');
    s.setDistParam('area', '0.95');
    s.setDistParam('df', '15');
    s.computeDistNow();
    expect(useCalculatorStore.getState().distBounds?.lower).toBeCloseTo(-2.13145, 4);
    expect(useCalculatorStore.getState().distBounds?.upper).toBeCloseTo(2.13145, 4);

    s.setDistTail('RIGHT');
    s.setDistParam('area', '0.05');
    s.computeDistNow();
    expect(useCalculatorStore.getState().distResult).toBeCloseTo(1.75305, 4);
  });

  it('trick-155: STAT switching regression model (LIN -> ABEXP -> PWR) preserves data and finds |r| max', () => {
    const s = useCalculatorStore.getState();
    s.setMode('STAT');
    s.setStatSubMode('2_VAR_LIN');
    s.setStatRows([
      { x: 1, y: 2, freq: 1 },
      { x: 2, y: 8.1, freq: 1 },
      { x: 3, y: 17.9, freq: 1 },
      { x: 4, y: 32.2, freq: 1 },
    ]);
    s.computeStatNow();
    const rLin = useCalculatorStore.getState().statResult!.regression!.r!;

    s.setStatSubMode('2_VAR_PWR'); // keeps statRows intact!
    s.computeStatNow();
    const pwr = useCalculatorStore.getState().statResult!.regression!;
    expect(pwr.r!).toBeGreaterThan(rLin);
    expect(pwr.r!).toBeGreaterThan(0.9999);
    expect(pwr.a).toBeCloseTo(2.005, 2);
    expect(pwr.b).toBeCloseTo(2.001, 2);
  });

  it('trick-156: CMPLX chained n-th roots of z^3 = 8i via polar r∠θ', () => {
    const s = useCalculatorStore.getState();
    s.setMode('CMPLX');
    s.setAngleUnit('DEG');
    pressAll(['KEY_2', 'KEY_SHIFT', 'KEY_I', 'KEY_3', 'KEY_0', 'KEY_EXE']);
    expect(useCalculatorStore.getState().result?.exactLatex).toBe('\\sqrt{3} + i');
    pressAll(['KEY_ANS', 'KEY_MUL', 'KEY_LPAREN', 'KEY_1', 'KEY_SHIFT', 'KEY_I', 'KEY_1', 'KEY_2', 'KEY_0', 'KEY_RPAREN', 'KEY_EXE']);
    expect(useCalculatorStore.getState().result?.exactLatex).toBe('-\\sqrt{3} + i');
    pressAll(['KEY_ANS', 'KEY_MUL', 'KEY_LPAREN', 'KEY_1', 'KEY_SHIFT', 'KEY_I', 'KEY_1', 'KEY_2', 'KEY_0', 'KEY_RPAREN', 'KEY_EXE']);
    expect(useCalculatorStore.getState().result?.exactLatex).toBe('-2i');
  });

  it('trick-157: CMPLX parallel-series AC impedance & power factor cos(arg(Ans))', () => {
    const s = useCalculatorStore.getState();
    s.setMode('CMPLX');
    s.setAngleUnit('DEG');
    pressAll(['KEY_6', 'KEY_ADD', 'KEY_8', 'KEY_I', 'KEY_EXE', 'KEY_STO', 'KEY_NEG']); // A = 6+8i
    pressAll(['KEY_1', 'KEY_0', 'KEY_SUB', 'KEY_1', 'KEY_0', 'KEY_I', 'KEY_EXE', 'KEY_STO', 'KEY_ABS']); // B = 10-10i
    pressAll(['KEY_4', 'KEY_EXE', 'KEY_STO', 'KEY_LOG']); // C = 4
    useCalculatorStore.setState({ expression: '(A^(-1)+B^(-1))^(-1)+C' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().result?.complexValue?.re).toBeCloseTo(12.461538, 4);
    expect(useCalculatorStore.getState().result?.complexValue?.im).toBeCloseTo(2.307692, 4);
    useCalculatorStore.setState({ expression: 'cos(arg(Ans))' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().result?.complexValue?.re).toBeCloseTo(0.983282, 5);
  });

  it('trick-158: BASE-N IPv4 subnetting with mixed d/b/h prefixes', () => {
    const s = useCalculatorStore.getState();
    s.setMode('BASE_N');
    useCalculatorStore.setState({ baseN: 'DEC', baseNExpr: 'd195 AND b11100000' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().baseNResult.dec).toBe('192');

    useCalculatorStore.setState({ baseNExpr: 'd195 OR (NOT b11100000 AND hFF)' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().baseNResult.dec).toBe('223');
  });

  it('trick-159: BASE-N XNOR byte match and lowbit via x AND NEG x', () => {
    useCalculatorStore.setState({ mode: 'BASE_N', baseN: 'BIN', baseNExpr: 'b10110100 AND NEG b10110100' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().baseNResult.bin).toBe('100');
    expect(useCalculatorStore.getState().baseNResult.dec).toBe('4');

    useCalculatorStore.setState({ baseN: 'HEX', baseNExpr: '(hA5 XNOR hA5) AND hFF' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().baseNResult.hex).toBe('FF');
  });

  it('trick-160: COMP Tanh-Sinh endpoint-singular improper integrals at exact bounds', () => {
    useCalculatorStore.setState({ mode: 'COMP', expression: 'int(1/sqrt(X),0,1)' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(2, 6);

    useCalculatorStore.setState({ mode: 'COMP', expression: 'int(ln(X),0,1)' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(-1, 6);

    useCalculatorStore.setState({ mode: 'COMP', expression: 'int(1/sqrt(1-X^2),0,1)' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(Math.PI / 2, 6);
  });

  it('trick-161: Microeconomics point elasticity Ed and profit maximization MR=MC via SOLVE(diff)', () => {
    useCalculatorStore.setState({ mode: 'COMP', expression: '(5/(100-2*5^2))*diff(100-2*X^2,5)' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(-2, 6);

    useCalculatorStore.setState({ mode: 'COMP', expression: 'diff((80-0.5*X)*X-(200+20*X+0.1*X^2),X)=0' });
    pressAll(['KEY_SHIFT', 'KEY_CALC', 'KEY_1', 'KEY_0', 'KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(50, 5);
  });

  it('trick-162: COMP ENG / SHIFT+ENG with CODATA constants and unit conversions', () => {
    const h = SCIENTIFIC_CONSTANTS.find((c) => c.code === 'h')!.value;
    const c0 = SCIENTIFIC_CONSTANTS.find((c) => c.code === 'c0')!.value;
    const eV = SCIENTIFIC_CONSTANTS.find((c) => c.code === 'eV')!.value;
    useCalculatorStore.setState({ mode: 'COMP', expression: `${h}*${c0}/(2.5*${eV})` });
    pressAll(['KEY_EXE', 'KEY_I']); // ENG -> nm
    expect(useCalculatorStore.getState().result?.displayLatex).toContain('10^{-9}');
    pressAll(['KEY_SHIFT', 'KEY_I']); // SHIFT+ENG -> um
    expect(useCalculatorStore.getState().result?.displayLatex).toContain('10^{-6}');

    const pa = UNIT_CONVERSIONS.find((u) => u.id === 'atm_Pa')!.convert(2.5);
    useCalculatorStore.setState({ mode: 'COMP', expression: String(pa) });
    pressAll(['KEY_EXE', 'KEY_I']);
    expect(useCalculatorStore.getState().result?.displayLatex).toContain('253.3125 \\times 10^{3}');
  });

  // =========================================================================
  // PART 11: CT 2018 TOOLKIT (163 - 174)
  // =========================================================================
  it('trick-163: Hyperbolic cosh & catenary arc length via sinh', () => {
    useCalculatorStore.setState({ mode: 'COMP', expression: 'int(sqrt(1+sinh(X/10)^2),-10,10)' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(20 * Math.sinh(1), 6);
  });

  it('trick-164: INEQ degree-3 and degree-4 domains for log and sqrt functions', () => {
    pressAll(['KEY_MODE', 'KEY_NEG', 'KEY_3', 'KEY_1']);
    useCalculatorStore.getState().setIneqCoeff(0, '1');
    useCalculatorStore.getState().setIneqCoeff(1, '-6');
    useCalculatorStore.getState().setIneqCoeff(2, '11');
    useCalculatorStore.getState().setIneqCoeff(3, '-6');
    useCalculatorStore.getState().solveIneqNow();
    expect(useCalculatorStore.getState().ineqResultText).toBe('(1; 2) ∪ (3; +∞)');

    pressAll(['KEY_AC', 'KEY_4', 'KEY_3']);
    ['-1', '0', '5', '0', '-4'].forEach((c, i) => useCalculatorStore.getState().setIneqCoeff(i, c));
    useCalculatorStore.getState().solveIneqNow();
    expect(useCalculatorStore.getState().ineqResultText).toBe('[-2; -1] ∪ [1; 2]');
  });

  it('trick-165: INEQ parameter condition m^2 - 3m - 4 <= 0', () => {
    pressAll(['KEY_MODE', 'KEY_NEG', 'KEY_2', 'KEY_4', 'KEY_1', 'KEY_EXE', 'KEY_NEG', 'KEY_3', 'KEY_EXE', 'KEY_NEG', 'KEY_4', 'KEY_EXE']);
    expect(useCalculatorStore.getState().ineqResultText).toBe('[-1; 4]');
  });

  it('trick-166: Conics eccentricity e & focal radius MF1', () => {
    useCalculatorStore.setState({ mode: 'COMP', expression: 'sqrt(25-9)/5' });
    pressAll(['KEY_EXE', 'KEY_STO', 'KEY_NEG']);
    expect(useCalculatorStore.getState().result?.displayLatex).toBe('\\frac{4}{5}');
    useCalculatorStore.setState({ expression: '5+A*2.5' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBe(7);
  });

  it('trick-167: Heron area, circumradius R, inradius r, and angle A', () => {
    useCalculatorStore.setState({ mode: 'COMP', angleUnit: 'DEG', expression: '(5+6+7)/2' });
    pressAll(['KEY_EXE', 'KEY_STO', 'KEY_NEG']);
    useCalculatorStore.setState({ expression: 'sqrt(A*(A-5)*(A-6)*(A-7))' });
    pressAll(['KEY_EXE', 'KEY_STO', 'KEY_ABS']);
    expect(useCalculatorStore.getState().result?.displayLatex).toBe('6\\sqrt{6}');
    useCalculatorStore.setState({ expression: 'acos((6^2+7^2-5^2)/(2*6*7))' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(44.415309, 4);
  });

  it('trick-168: VECTOR 2D (dim = 2) angle and projection in Oxy', () => {
    const s = useCalculatorStore.getState();
    s.setMode('VECTOR');
    s.setAngleUnit('DEG');
    s.setVectorDim('VctA', 2);
    [3, 4].forEach((v, i) => useCalculatorStore.getState().setVectorCell('VctA', i, v));
    s.setVectorDim('VctB', 2);
    [1, -2].forEach((v, i) => useCalculatorStore.getState().setVectorCell('VctB', i, v));

    useCalculatorStore.setState({ vectorStage: 'CALC', vectorExpr: 'Angle(VctA,VctB)' });
    s.evalVectorExprNow();
    expect(useCalculatorStore.getState().variables.Ans).toBeCloseTo(116.56505, 4);

    useCalculatorStore.setState({ vectorExpr: 'Proj(VctA,VctB)' });
    s.evalVectorExprNow();
    expect(useCalculatorStore.getState().vctAns.values).toEqual([-1, 2]);
  });

  it('trick-169: Geometric progression ratio q via SOLVE and sum verification', () => {
    useCalculatorStore.setState({ mode: 'COMP', expression: '3*(X^5-1)/(X-1)=93' });
    pressAll(['KEY_SHIFT', 'KEY_CALC', 'KEY_1', 'KEY_DOT', 'KEY_5', 'KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(2, 6);
    pressAll(['KEY_AC']);
    useCalculatorStore.setState({ expression: 'sum(3*2^(X-1),1,5)' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBe(93);
  });

  it('trick-170: Newton cooling parameter k -> STO A and target cooling time via SOLVE', () => {
    useCalculatorStore.setState({ mode: 'COMP', expression: '25+65*e^(-X*10)=60' });
    pressAll(['KEY_SHIFT', 'KEY_CALC', 'KEY_0', 'KEY_DOT', 'KEY_0', 'KEY_5', 'KEY_EXE', 'KEY_STO', 'KEY_NEG', 'KEY_AC']);
    expect(useCalculatorStore.getState().variables.A).toBeCloseTo(0.0619039, 5);
    useCalculatorStore.setState({ expression: '25+65*e^(-A*X)=40' });
    // SOLVE prompts A? first (press EXE to keep A), then X? (enter 20 and EXE)
    pressAll(['KEY_SHIFT', 'KEY_CALC', 'KEY_EXE', 'KEY_2', 'KEY_0', 'KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(23.687305, 4);
  });

  it('trick-171: Hypergeometric probability via sum( with nCr', () => {
    useCalculatorStore.setState({ mode: 'COMP', expression: 'sum((5𝐂X)*(7𝐂(4-X)),2,4)/(12𝐂4)' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().result?.displayLatex).toBe('\\frac{19}{33}');
  });

  it('trick-172: DMS keystroke input and DMS display formatting', () => {
    useCalculatorStore.getState().setAngleUnit('DEG');
    pressAll([
      'KEY_3', 'KEY_5', 'KEY_SHIFT', 'KEY_SD',
      'KEY_2', 'KEY_4', 'KEY_SHIFT', 'KEY_SD',
      'KEY_1', 'KEY_8', 'KEY_SHIFT', 'KEY_SD',
      'KEY_ADD',
      'KEY_1', 'KEY_8', 'KEY_SHIFT', 'KEY_SD',
      'KEY_4', 'KEY_7', 'KEY_SHIFT', 'KEY_SD',
      'KEY_5', 'KEY_2', 'KEY_SHIFT', 'KEY_SD',
      'KEY_EXE',
    ]);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(54.2027778, 5);
    pressAll(['KEY_SHIFT', 'KEY_SD']);
    expect(useCalculatorStore.getState().result?.displayLatex).toContain("54^\\circ\\, 12'\\, 10''");
  });

  it('trick-173: TABLE dual f(x) & g(x) live-edit checks piecewise continuity at x0=2', () => {
    const s = useCalculatorStore.getState();
    s.setMode('TABLE');
    s.setTableFields({ fx: '(X^2-4)/(X-2)', gx: '3*X-2', start: '1', end: '3', step: '1' });
    s.runTableNow();
    s.updateTableRowX(0, '1.9999');
    s.updateTableRowX(2, '2.0001');
    const rows = useCalculatorStore.getState().tableRows;
    expect(rows[0].fx).toBeCloseTo(3.9999, 4);
    expect(rows[0].gx).toBeCloseTo(3.9997, 4);
    expect(rows[2].fx).toBeCloseTo(4.0001, 4);
    expect(rows[2].gx).toBeCloseTo(4.0003, 4);
  });

  it('trick-174: RATIO chained proportion stores result in Ans', () => {
    pressAll(['KEY_MODE', 'KEY_LOG', 'KEY_2', 'KEY_2', 'KEY_5', 'KEY_0', 'KEY_EXE', 'KEY_1', 'KEY_5', 'KEY_EXE', 'KEY_6', 'KEY_0', 'KEY_0', 'KEY_EXE']);
    expect(useCalculatorStore.getState().ratioResultLatex).toBe('X = 36');
    expect(useCalculatorStore.getState().variables.Ans).toBe(36);
  });

  // =========================================================================
  // PART 12: UNIVERSITY LINEAR ALGEBRA & CALCULUS (175 - 193)
  // =========================================================================
  it('trick-175: MATRIX orthogonal check Trn(MatA)*MatA = I', () => {
    const s = useCalculatorStore.getState();
    s.setMode('MATRIX');
    s.setMatrixDim('MatA', 2, 2);
    const s60 = Math.sqrt(3) / 2;
    [[0.5, -s60], [s60, 0.5]].forEach((row, r) =>
      row.forEach((v, c) => useCalculatorStore.getState().setMatrixCell('MatA', r, c, v))
    );
    useCalculatorStore.setState({ matrixStage: 'CALC', matrixExpr: 'Trn(MatA)*MatA' });
    s.evalMatrixExprNow();
    const res = useCalculatorStore.getState().matAns.values;
    expect(res[0][0]).toBeCloseTo(1, 8);
    expect(res[0][1]).toBeCloseTo(0, 8);
    expect(res[1][0]).toBeCloseTo(0, 8);
    expect(res[1][1]).toBeCloseTo(1, 8);
  });

  it('trick-176: MATRIX diagonalization P*D*P^(-1) and A^5', () => {
    const s = useCalculatorStore.getState();
    s.setMode('MATRIX');
    s.setMatrixDim('MatA', 2, 2);
    [[1, 1], [1, -1]].forEach((row, r) => row.forEach((v, c) => useCalculatorStore.getState().setMatrixCell('MatA', r, c, v)));
    s.setMatrixDim('MatB', 2, 2);
    [[3, 0], [0, 1]].forEach((row, r) => row.forEach((v, c) => useCalculatorStore.getState().setMatrixCell('MatB', r, c, v)));
    s.setMatrixDim('MatC', 2, 2);
    [[243, 0], [0, 1]].forEach((row, r) => row.forEach((v, c) => useCalculatorStore.getState().setMatrixCell('MatC', r, c, v)));

    useCalculatorStore.setState({ matrixStage: 'CALC', matrixExpr: 'MatA*MatB*MatA^(-1)' });
    s.evalMatrixExprNow();
    expect(useCalculatorStore.getState().matAns.values).toEqual([[2, 1], [1, 2]]);

    useCalculatorStore.setState({ matrixExpr: 'MatA*MatC*MatA^(-1)' });
    s.evalMatrixExprNow();
    expect(useCalculatorStore.getState().matAns.values).toEqual([[122, 121], [121, 122]]);
  });

  it('trick-177: MATRIX adjugate Det(MatA)*MatA^(-1)', () => {
    const s = useCalculatorStore.getState();
    s.setMode('MATRIX');
    s.setMatrixDim('MatA', 3, 3);
    [[1, 2, 0], [0, 1, 3], [2, 0, 1]].forEach((row, r) =>
      row.forEach((v, c) => useCalculatorStore.getState().setMatrixCell('MatA', r, c, v))
    );
    useCalculatorStore.setState({ matrixStage: 'CALC', matrixExpr: 'Det(MatA)*MatA^(-1)' });
    s.evalMatrixExprNow();
    expect(useCalculatorStore.getState().matAns.values).toEqual([[1, -2, 6], [6, 1, -3], [-2, 4, 1]]);
  });

  it('trick-178: MATRIX projection matrix onto Col(A)', () => {
    const s = useCalculatorStore.getState();
    s.setMode('MATRIX');
    s.setMatrixDim('MatA', 3, 2);
    [[1, 0], [1, 1], [0, 1]].forEach((row, r) =>
      row.forEach((v, c) => useCalculatorStore.getState().setMatrixCell('MatA', r, c, v))
    );
    useCalculatorStore.setState({ matrixStage: 'CALC', matrixExpr: 'MatA*(Trn(MatA)*MatA)^(-1)*Trn(MatA)' });
    s.evalMatrixExprNow();
    const p = useCalculatorStore.getState().matAns.values;
    expect(p[0][0]).toBeCloseTo(2 / 3, 8);
    expect(p[0][2]).toBeCloseTo(-1 / 3, 8);
    expect(p[1][1]).toBeCloseTo(2 / 3, 8);
  });

  it('trick-179: MATRIX absorbing Markov N=(I-Q)^(-1) and B=N*R', () => {
    const s = useCalculatorStore.getState();
    s.setMode('MATRIX');
    s.setMatrixDim('MatA', 2, 2);
    [[0.5, 0.25], [0.25, 0.5]].forEach((row, r) => row.forEach((v, c) => useCalculatorStore.getState().setMatrixCell('MatA', r, c, v)));
    s.setMatrixDim('MatB', 2, 2);
    [[0.25, 0], [0, 0.25]].forEach((row, r) => row.forEach((v, c) => useCalculatorStore.getState().setMatrixCell('MatB', r, c, v)));
    useCalculatorStore.setState({ matrixStage: 'CALC', matrixExpr: '(Identity(2)-MatA)^(-1)' });
    s.evalMatrixExprNow();
    expect(useCalculatorStore.getState().matAns.values[0][0]).toBeCloseTo(8 / 3, 8);
    useCalculatorStore.setState({ matrixExpr: 'MatAns*MatB' });
    s.evalMatrixExprNow();
    expect(useCalculatorStore.getState().matAns.values[0][0]).toBeCloseTo(2 / 3, 8);
    expect(useCalculatorStore.getState().matAns.values[0][1]).toBeCloseTo(1 / 3, 8);
  });

  it('trick-180: MATRIX Leontief output vector X=(I-A)^(-1)*D', () => {
    const s = useCalculatorStore.getState();
    s.setMode('MATRIX');
    s.setMatrixDim('MatA', 3, 3);
    [[0.2, 0.1, 0.1], [0.2, 0.3, 0.1], [0.1, 0.2, 0.2]].forEach((row, r) =>
      row.forEach((v, c) => useCalculatorStore.getState().setMatrixCell('MatA', r, c, v))
    );
    s.setMatrixDim('MatB', 3, 1);
    [[100], [120], [80]].forEach((row, r) => useCalculatorStore.getState().setMatrixCell('MatB', r, 0, row[0]));
    useCalculatorStore.setState({ matrixStage: 'CALC', matrixExpr: '(Identity(3)-MatA)^(-1)*MatB' });
    s.evalMatrixExprNow();
    const x = useCalculatorStore.getState().matAns.values.map((r) => r[0]);
    expect(x[0]).toBeCloseTo(179.208, 2);
    expect(x[1]).toBeCloseTo(249.010, 2);
    expect(x[2]).toBeCloseTo(184.653, 2);
  });

  it('trick-181: MATRIX Rref identifies Col(A) pivot columns and Row(A) basis', () => {
    const s = useCalculatorStore.getState();
    s.setMode('MATRIX');
    s.setMatrixDim('MatA', 3, 4);
    [[1, 2, 1, 3], [2, 4, 3, 7], [1, 2, 2, 4]].forEach((row, r) =>
      row.forEach((v, c) => useCalculatorStore.getState().setMatrixCell('MatA', r, c, v))
    );
    s.runMatrixOp('RREF');
    expect(useCalculatorStore.getState().matAns.values).toEqual([[1, 2, 0, 2], [0, 0, 1, 1], [0, 0, 0, 0]]);
  });

  it('trick-182: MATRIX 4x4 block embedding inverts 2x2 complex matrix', () => {
    const s = useCalculatorStore.getState();
    s.setMode('MATRIX');
    s.setMatrixDim('MatA', 4, 4);
    [[1, -1, 1, 0], [1, 1, 0, 1], [0, 0, 1, 1], [0, 0, -1, 1]].forEach((row, r) =>
      row.forEach((v, c) => useCalculatorStore.getState().setMatrixCell('MatA', r, c, v))
    );
    s.runMatrixOp('DET');
    expect(useCalculatorStore.getState().variables.Ans).toBeCloseTo(4, 8);
    s.runMatrixOp('INV');
    expect(useCalculatorStore.getState().matAns.values[0]).toEqual([0.5, 0.5, -0.5, 0]);
  });

  it('trick-183: MATRIX Gram determinant computes area in R^4', () => {
    const s = useCalculatorStore.getState();
    s.setMode('MATRIX');
    s.setMatrixDim('MatA', 4, 2);
    [[1, 0], [1, 1], [0, 1], [1, 1]].forEach((row, r) =>
      row.forEach((v, c) => useCalculatorStore.getState().setMatrixCell('MatA', r, c, v))
    );
    useCalculatorStore.setState({ matrixStage: 'CALC', matrixExpr: 'Det(Trn(MatA)*MatA)' });
    s.evalMatrixExprNow();
    expect(useCalculatorStore.getState().variables.Ans).toBeCloseTo(5, 8);
  });

  it('trick-184: COMP polar curve area & arc length for cardioid r = 1 + cos(theta)', () => {
    useCalculatorStore.setState({ mode: 'COMP', angleUnit: 'RAD', expression: '0.5*int((1+cos(X))^2,0,2*pi)' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(1.5 * Math.PI, 6);

    useCalculatorStore.setState({ expression: 'int(sqrt((1+cos(X))^2+(-sin(X))^2),0,2*pi)' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(8, 6);
  });

  it('trick-185: COMP surface area of revolution and centroid x_bar', () => {
    useCalculatorStore.setState({ mode: 'COMP', expression: '2*pi*int(X^2*sqrt(1+(2*X)^2),0,1)' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(3.8097297, 5);

    useCalculatorStore.setState({ expression: 'int(X*X^2,0,1)/int(X^2,0,1)' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().result?.displayLatex).toBe('\\frac{3}{4}');
  });

  it('trick-186: COMP curvature and radius of curvature for y = e^x at x = 0', () => {
    useCalculatorStore.setState({ mode: 'COMP', expression: 'diff(e^X,0)' });
    pressAll(['KEY_EXE', 'KEY_STO', 'KEY_NEG']);
    useCalculatorStore.setState({ expression: '(e^(0.001)-2*e^0+e^(-0.001))/(0.001^2)' });
    pressAll(['KEY_EXE', 'KEY_STO', 'KEY_ABS']);
    useCalculatorStore.setState({ expression: '(1+A^2)^1.5/abs(B)' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(2 * Math.SQRT2, 4);
  });

  it('trick-187: COMP implicit differentiation y\' = -Fx/Fy for folium of Descartes', () => {
    useCalculatorStore.setState({ mode: 'COMP', expression: 'diff(X^3+1.5^3-3*X*1.5,1.5)' });
    pressAll(['KEY_EXE', 'KEY_STO', 'KEY_NEG']);
    useCalculatorStore.setState({ expression: 'diff(1.5^3+X^3-3*1.5*X,1.5)' });
    pressAll(['KEY_EXE', 'KEY_STO', 'KEY_ABS']);
    useCalculatorStore.setState({ expression: '-A/B' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(-1, 6);
  });

  it('trick-188: COMP Lagrange multiplier ratio verification', () => {
    useCalculatorStore.setState({ mode: 'COMP', expression: 'diff(X*1,2)/diff(X^2+4*1^2-8,2)' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().result?.displayLatex).toBe('\\frac{1}{4}');
    useCalculatorStore.setState({ expression: 'diff(2*X,1)/diff(2^2+4*X^2-8,1)' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().result?.displayLatex).toBe('\\frac{1}{4}');
  });

  it('trick-189: COMP exact ODE test My = Nx at probe point', () => {
    useCalculatorStore.setState({ mode: 'COMP', expression: 'diff(2*1.3*X+3,2.1)' });
    pressAll(['KEY_EXE']);
    const my = Number(useCalculatorStore.getState().result?.raw);
    useCalculatorStore.setState({ expression: 'diff(X^2-1,1.3)' });
    pressAll(['KEY_EXE']);
    const nx = Number(useCalculatorStore.getState().result?.raw);
    expect(my).toBeCloseTo(2.6, 6);
    expect(nx).toBeCloseTo(2.6, 6);
  });

  it('trick-190: SPREADSHEET 3x3 Gauss-Seidel iterative solver', () => {
    const s = useCalculatorStore.getState();
    s.setMode('SPREADSHEET');
    s.setSheetCell('A1', '0');
    s.setSheetCell('B1', '0');
    s.setSheetCell('C1', '0');
    s.fillSheetFormulaRangeNow('A2:A12', '=(7+B1-C1)/4');
    s.fillSheetFormulaRangeNow('B2:B12', '=(21+4*A2+C1)/8');
    s.fillSheetFormulaRangeNow('C2:C12', '=(15+2*A2-B2)/5');
    const ev = useCalculatorStore.getState().sheetEvaluated;
    expect(Number(ev.A12)).toBeCloseTo(2, 6);
    expect(Number(ev.B12)).toBeCloseTo(4, 6);
    expect(Number(ev.C12)).toBeCloseTo(3, 6);
  });

  it('trick-191: SPREADSHEET Newton forward-difference table identifies degree 3', () => {
    const s = useCalculatorStore.getState();
    s.setMode('SPREADSHEET');
    ['1', '0', '5', '22', '57', '116'].forEach((v, i) => useCalculatorStore.getState().setSheetCell(`A${i + 1}`, v));
    s.fillSheetFormulaRangeNow('B1:B5', '=A2-A1');
    s.fillSheetFormulaRangeNow('C1:C4', '=B2-B1');
    s.fillSheetFormulaRangeNow('D1:D3', '=C2-C1');
    const ev = useCalculatorStore.getState().sheetEvaluated;
    expect(ev.B1).toBe(-1);
    expect(ev.C1).toBe(6);
    expect(ev.D1).toBe(6);
    expect(ev.D2).toBe(6);
    expect(ev.D3).toBe(6);
  });

  it('trick-192: SPREADSHEET Romberg extrapolation converges on int_0^1 e^x dx', () => {
    const s = useCalculatorStore.getState();
    s.setMode('SPREADSHEET');
    s.setSheetCell('A1', '1.859140914');
    s.setSheetCell('A2', '1.753931092');
    s.setSheetCell('A3', '1.727221905');
    s.fillSheetFormulaRangeNow('B1:B2', '=(4*A2-A1)/3');
    s.setSheetCell('C1', '=(16*B2-B1)/15');
    const ev = useCalculatorStore.getState().sheetEvaluated;
    expect(Number(ev.C1)).toBeCloseTo(Math.E - 1, 5);
  });

  it('trick-193: COMP Tanh-Sinh evaluates Euler Beta B(0.5,0.5) and Gamma(0.5)', () => {
    useCalculatorStore.setState({ mode: 'COMP', expression: 'int(X^(-0.5)*(1-X)^(-0.5),0,1)' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(Math.PI, 6);

    useCalculatorStore.setState({ expression: 'int(X^(-0.5)*e^(-X),0,20)' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(Math.sqrt(Math.PI), 6);
  });

  // =========================================================================
  // PART 13: UNIVERSITY STATS, FINANCE, CS, EE, PHYS, CHEM (194 - 212)
  // =========================================================================
  it('trick-194: STAT CAPM Beta from paired asset & market returns', () => {
    const s = useCalculatorStore.getState();
    s.setMode('STAT');
    s.setStatSubMode('2_VAR_LIN');
    s.setStatRows([
      { x: 0.02, y: 0.03, freq: 1 },
      { x: -0.01, y: -0.02, freq: 1 },
      { x: 0.04, y: 0.05, freq: 1 },
      { x: 0.01, y: 0.015, freq: 1 },
      { x: 0.03, y: 0.04, freq: 1 },
    ]);
    s.computeStatNow();
    const reg = useCalculatorStore.getState().statResult!.regression!;
    expect(reg.b).toBeCloseTo(1.405405, 4);
    expect(reg.r).toBeCloseTo(0.990431, 4);
  });

  it('trick-195: STAT weighted 2-variable regression with Freq ON', () => {
    const s = useCalculatorStore.getState();
    s.setMode('STAT');
    s.setStatSubMode('2_VAR_LIN');
    useCalculatorStore.setState({ statFreqEnabled: true });
    s.setStatRows([
      { x: 1, y: 3, freq: 2 },
      { x: 2, y: 5, freq: 5 },
      { x: 3, y: 8, freq: 3 },
    ]);
    s.computeStatNow();
    const st = useCalculatorStore.getState().statResult!;
    expect(st.n).toBe(10);
    expect(st.regression!.b).toBeCloseTo(2.55102, 4);
    expect(st.regression!.r).toBeCloseTo(0.990536, 4);
  });

  it('trick-196: STAT quadratic regression y=a+bx+cx^2 finds vertex and ŷ(3.5)', () => {
    const s = useCalculatorStore.getState();
    s.setMode('STAT');
    s.setStatSubMode('2_VAR_QUAD');
    s.setStatRows([
      { x: 1, y: 8, freq: 1 },
      { x: 2, y: 14, freq: 1 },
      { x: 3, y: 16, freq: 1 },
      { x: 4, y: 14, freq: 1 },
      { x: 5, y: 8, freq: 1 },
    ]);
    s.computeStatNow();
    const reg = useCalculatorStore.getState().statResult!.regression!;
    expect(reg.a).toBeCloseTo(-2, 6);
    expect(reg.b).toBeCloseTo(12, 6);
    expect(reg.c).toBeCloseTo(-2, 6);
    expect(-reg.b / (2 * reg.c!)).toBeCloseTo(3, 6);
    s.predictStatNow('Y_HAT', 3.5);
    expect(useCalculatorStore.getState().variables.Ans).toBeCloseTo(15.5, 6);
  });

  it('trick-197: DIST Inv Normal CENTER -> Ans computes minimum sample size n=62', () => {
    const s = useCalculatorStore.getState();
    s.setMode('DIST');
    s.selectDistType('INV_NORMAL');
    s.setDistTail('CENTER');
    s.setDistParam('area', '0.95');
    s.setDistParam('sigma', '1');
    s.setDistParam('mu', '0');
    s.computeDistNow();
    s.setMode('COMP');
    useCalculatorStore.setState({ expression: '(Ans*12/3)^2' });
    pressAll(['KEY_EXE']);
    expect(Math.ceil(Number(useCalculatorStore.getState().result?.raw))).toBe(62);
  });

  it('trick-198: DIST Poisson rare-event approximation matches Binomial CD', () => {
    const s = useCalculatorStore.getState();
    s.setMode('DIST');
    s.selectDistType('BINOMIAL_CD');
    s.setDistParam('k', '3');
    s.setDistParam('n', '500');
    s.setDistParam('p', '0.004');
    s.computeDistNow();
    const bin = useCalculatorStore.getState().distResult!;

    s.selectDistType('POISSON_CD');
    s.setDistParam('k', '3');
    s.setDistParam('lambda', '2');
    s.computeDistNow();
    const pois = useCalculatorStore.getState().distResult!;
    expect(Math.abs(bin - pois)).toBeLessThan(0.001);
  });

  it('trick-199: DIST Normal continuity correction ±0.5 matches Binomial CD', () => {
    const s = useCalculatorStore.getState();
    s.setMode('DIST');
    s.selectDistType('NORMAL_CD');
    s.setDistParam('lower', '34.5');
    s.setDistParam('upper', '45.5');
    s.setDistParam('sigma', 'sqrt(24)');
    s.setDistParam('mu', '40');
    s.computeDistNow();
    expect(useCalculatorStore.getState().distResult).toBeCloseTo(0.73843, 4);
  });

  it('trick-200: COMP EAR vs continuous compounding and VERIFY check', () => {
    useCalculatorStore.setState({ mode: 'COMP', expression: '(1+0.12/12)^12-1' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(0.126825, 5);
    const s = useCalculatorStore.getState();
    s.setMode('VERIFY');
    s.setVerifyFields({ left: '(1+0.12/12)^12-1', op: '>', right: '0.126' });
    s.runVerifyNow();
    expect(useCalculatorStore.getState().verifyVerdict).toBe(true);
  });

  it('trick-201: COMP bond YTM via SOLVE and Modified Duration via d/dx', () => {
    useCalculatorStore.setState({ mode: 'COMP', expression: '60*(1-(1+X)^(-5))/X+1000/(1+X)^5=958' });
    pressAll(['KEY_SHIFT', 'KEY_CALC', 'KEY_0', 'KEY_DOT', 'KEY_0', 'KEY_7', 'KEY_EXE', 'KEY_STO', 'KEY_NEG', 'KEY_AC']);
    expect(useCalculatorStore.getState().variables.A).toBeCloseTo(0.0702503, 5);
    useCalculatorStore.setState({ expression: '-(1/958)*diff(60*(1-(1+X)^(-5))/X+1000/(1+X)^5, A)' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(4.159749, 4);
  });

  it('trick-202: COMP market equilibrium & Consumer/Producer Surplus integrals', () => {
    useCalculatorStore.setState({ mode: 'COMP', expression: '100-2*X=10+X' });
    pressAll(['KEY_SHIFT', 'KEY_CALC', 'KEY_2', 'KEY_0', 'KEY_EXE', 'KEY_STO', 'KEY_NEG', 'KEY_AC']);
    useCalculatorStore.setState({ expression: '10+A' });
    pressAll(['KEY_EXE', 'KEY_STO', 'KEY_ABS', 'KEY_AC']);
    useCalculatorStore.setState({ expression: 'int(100-2*X-B,0,A)' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(900, 6);
    useCalculatorStore.setState({ expression: 'int(B-(10+X),0,A)' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(450, 6);
  });

  it('trick-203: SPREADSHEET Chi-square goodness-of-fit statistic', () => {
    const s = useCalculatorStore.getState();
    s.setMode('SPREADSHEET');
    ['15', '22', '18', '25', '19', '21'].forEach((v, i) => useCalculatorStore.getState().setSheetCell(`A${i + 1}`, v));
    s.fillSheetValueRangeNow('B1:B6', '20');
    s.fillSheetFormulaRangeNow('C1:C6', '=(A1-B1)^2/B1');
    s.setSheetCell('C7', '=SUM(C1:C6)');
    expect(useCalculatorStore.getState().sheetEvaluated.C7).toBeCloseTo(3, 8);
  });

  it('trick-204: BASE-N unpacks 24-bit RGB channels via integer division and AND hFF', () => {
    useCalculatorStore.setState({ mode: 'BASE_N', baseN: 'DEC', baseNExpr: '(h3A7FD2 / h10000) AND hFF' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().baseNResult.dec).toBe('58');
    useCalculatorStore.setState({ baseNExpr: '(h3A7FD2 / h100) AND hFF' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().baseNResult.dec).toBe('127');
    useCalculatorStore.setState({ baseNExpr: 'h3A7FD2 AND hFF' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().baseNResult.dec).toBe('210');
  });

  it('trick-205: BASE-N XOR checksum and frame verification', () => {
    useCalculatorStore.setState({ mode: 'BASE_N', baseN: 'HEX', baseNExpr: '4A XOR 3C XOR 1F XOR 80' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().baseNResult.hex).toBe('E9');
    useCalculatorStore.setState({ baseNExpr: '4A XOR 3C XOR 1F XOR 80 XOR E9' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().baseNResult.hex).toBe('0');
  });

  it('trick-206: CMPLX RC filter Bode magnitude (dB) and phase at cutoff', () => {
    const s = useCalculatorStore.getState();
    s.setMode('CMPLX');
    s.setAngleUnit('DEG');
    useCalculatorStore.setState({ expression: '1/(1+i)' });
    pressAll(['KEY_EXE', 'KEY_OPTN', 'KEY_5']);
    expect(useCalculatorStore.getState().result?.displayLatex).toContain('\\frac{\\sqrt{2}}{2}');
    expect(useCalculatorStore.getState().result?.displayLatex).toContain('-45^\\circ');
    s.setMode('COMP');
    useCalculatorStore.setState({ expression: '20*log(sqrt(0.5))' });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(-3.0103, 3);
  });

  it('trick-207: CMPLX RF reflection coefficient Gamma and VSWR', () => {
    const s = useCalculatorStore.getState();
    s.setMode('CMPLX');
    s.setAngleUnit('DEG');
    pressAll(['KEY_7', 'KEY_5', 'KEY_ADD', 'KEY_2', 'KEY_5', 'KEY_I', 'KEY_EXE', 'KEY_STO', 'KEY_NEG']); // A = 75+25i
    pressAll(['KEY_5', 'KEY_0', 'KEY_EXE', 'KEY_STO', 'KEY_ABS']); // B = 50
    useCalculatorStore.setState({ expression: '(A-B)/(A+B)' });
    pressAll(['KEY_EXE', 'KEY_STO', 'KEY_LOG']); // C = Gamma
    expect(useCalculatorStore.getState().result?.complexPolar).toContain('\\frac{\\sqrt{13}}{13}');
    expect(useCalculatorStore.getState().result?.complexPolar).toContain('33.69006753^\\circ');
    useCalculatorStore.setState({ expression: '(1+Abs(C))/(1-Abs(C))' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().result?.complexValue?.re).toBeCloseTo(1.76759, 4);
  });

  it('trick-208: CMPLX principal values of i^i, ln(-1), sin(1+i) in RAD', () => {
    useCalculatorStore.setState({ mode: 'CMPLX', angleUnit: 'RAD', expression: 'i^i' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().result?.complexValue?.re).toBeCloseTo(Math.exp(-Math.PI / 2), 6);

    useCalculatorStore.setState({ expression: 'ln(-1)' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().result?.complexValue?.im).toBeCloseTo(Math.PI, 6);

    useCalculatorStore.setState({ expression: 'sin(1+i)' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().result?.complexValue?.re).toBeCloseTo(1.2984576, 5);
    expect(useCalculatorStore.getState().result?.complexValue?.im).toBeCloseTo(0.6349639, 5);
  });

  it('trick-209: COMP reciprocal ^(-1) for thin lens and parallel resistors', () => {
    useCalculatorStore.setState({ mode: 'COMP', expression: '(20^(-1)+30^(-1))^(-1)' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().result?.displayLatex).toBe('12');

    useCalculatorStore.setState({ expression: '(100^(-1)+150^(-1)+300^(-1))^(-1)' });
    pressAll(['KEY_EXE']);
    expect(useCalculatorStore.getState().result?.displayLatex).toBe('50');
  });

  it('trick-210: COMP relativistic Lorentz factor gamma & kinetic energy MeV', () => {
    useCalculatorStore.setState({ mode: 'COMP', expression: '1/sqrt(1-0.8^2)' });
    pressAll(['KEY_EXE', 'KEY_STO', 'KEY_NEG']);
    expect(useCalculatorStore.getState().result?.displayLatex).toBe('\\frac{5}{3}');
    const me = SCIENTIFIC_CONSTANTS.find((c) => c.code === 'me')!.value;
    const c0 = SCIENTIFIC_CONSTANTS.find((c) => c.code === 'c0')!.value;
    const eV = SCIENTIFIC_CONSTANTS.find((c) => c.code === 'eV')!.value;
    useCalculatorStore.setState({ expression: `(A-1)*${me}*${c0}^2/(10^6*${eV})` });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(0.340666, 3);
  });

  it('trick-211: COMP Nernst equation at T=310K with CODATA R, F', () => {
    const R = SCIENTIFIC_CONSTANTS.find((c) => c.code === 'R')!.value;
    const F = SCIENTIFIC_CONSTANTS.find((c) => c.code === 'F')!.value;
    useCalculatorStore.setState({ mode: 'COMP', expression: `1.10-(${R}*310/(2*${F}))*ln(10)` });
    pressAll(['KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(1.06923, 4);
  });

  it('trick-212: TABLE + SOLVE finds asymptotic Big-O crossover n0=996 (avoiding trivial root 1.007)', () => {
    const s = useCalculatorStore.getState();
    s.setMode('TABLE');
    s.setTableFields({ fx: '100*X*logBase(2,X)', gx: 'X^2', start: '900', end: '1100', step: '100' });
    s.runTableNow();
    const row1000 = useCalculatorStore.getState().tableRows[1];
    expect(row1000.x).toBe(1000);
    expect(row1000.fx!).toBeLessThan(row1000.gx!);

    s.setMode('COMP');
    useCalculatorStore.setState({ expression: '100*X*logBase(2,X)=X^2' });
    pressAll(['KEY_SHIFT', 'KEY_CALC', 'KEY_1', 'KEY_0', 'KEY_0', 'KEY_0', 'KEY_EXE']);
    expect(Number(useCalculatorStore.getState().result?.raw)).toBeCloseTo(996.0002, 3);
  });
});
