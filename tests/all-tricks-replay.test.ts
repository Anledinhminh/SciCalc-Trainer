import { describe, it, expect, beforeEach } from 'vitest';
import katex from 'katex';
import { CALCULATOR_TRICKS } from '../src/data/tricks';
import {
  buildTrickGuidedProblem,
  PHYSICAL_KEY_SET,
  TRICK_WALKTHROUGH_SPECS,
} from '../src/data/trickWalkthroughs';
import { useCalculatorStore } from '../src/store/calculatorStore';
import { exprToLatex } from '../src/engine';

function getComparableOutput(): string {
  const s = useCalculatorStore.getState();
  switch (s.mode) {
    case 'COMP':
    case 'CMPLX':
      return `${s.result?.decimal ?? ''} ${s.result?.displayLatex ?? ''} ${s.statusMessage ?? ''}`;
    case 'TABLE':
      return `MAX:${s.tableMaxRow?.fx ?? ''}|MIN:${s.tableMinRow?.fx ?? ''}|SIGNS:${s.tableSignChanges.length}`;
    case 'EQN':
      return `${s.eqnResults.join(' | ')} ${s.eqnExtrema.join(' | ')}`;
    case 'INEQ':
      return `${s.ineqResultText} ${s.ineqResultLatex}`;
    case 'MATRIX':
      return `${s.matrixResultLabel} ${s.matrixResultLatex}`;
    case 'VECTOR':
      return `${s.vectorResultLabel} ${s.vectorResultLatex}`;
    case 'DIST':
      return s.distResult !== null ? s.distResult.toFixed(6) : s.distError ?? '';
    case 'BASE_N':
      return `${s.baseNResult.dec} ${s.baseNResult.hex} ${s.baseNResult.bin}`;
    case 'STAT': {
      const calcPart = s.statCalcResult ? `${s.statCalcResult.decimal} ${s.statCalcResult.displayLatex}` : '';
      const statPart = s.statResult ? `n=${s.statResult.n} mean=${s.statResult.meanX}` : '';
      return `${statPart} ${calcPart}`.trim();
    }
    case 'RATIO':
      return s.ratioResultLatex;
    case 'VERIFY':
      return `${s.verifyVerdict === true ? 'TRUE' : s.verifyVerdict === false ? 'FALSE' : ''} ${s.verifyDetail}`;
    case 'SPREADSHEET':
      return Object.entries(s.sheetEvaluated)
        .map(([cell, val]) => `${cell}=${val}`)
        .join(' ');
    default:
      return '';
  }
}

function assertNoCalculatorError(trickId: string, stepNum: number) {
  const s = useCalculatorStore.getState();
  expect(s.errorScreen, `Unexpected errorScreen in ${trickId} step ${stepNum}: ${s.errorScreen?.message}`).toBeNull();
  if (s.mode === 'COMP' || s.mode === 'CMPLX') {
    expect(s.result?.error, `Unexpected result.error in ${trickId} step ${stepNum}`).toBeUndefined();
  }
  if (s.mode === 'DIST') {
    expect(s.distError, `Unexpected distError in ${trickId} step ${stepNum}`).toBeNull();
  }
  if (s.mode === 'BASE_N') {
    expect(s.baseNResult.error, `Unexpected baseN error in ${trickId} step ${stepNum}`).toBeUndefined();
  }
  if (s.mode === 'MATRIX') {
    expect(s.matrixResultLabel, `Matrix error in ${trickId} step ${stepNum}`).not.toBe('Error');
    expect(s.matrixResultLatex, `Matrix ERROR in ${trickId} step ${stepNum}`).not.toMatch(/ERROR/i);
  }
  if (s.mode === 'VECTOR') {
    expect(s.vectorResultLabel, `Vector error in ${trickId} step ${stepNum}`).not.toBe('Error');
    expect(s.vectorResultLatex, `Vector ERROR in ${trickId} step ${stepNum}`).not.toMatch(/ERROR/i);
  }
  if (s.mode === 'EQN') {
    expect(s.eqnResults.join(' '), `EQN ERROR in ${trickId} step ${stepNum}`).not.toMatch(/ERROR/i);
  }
  if (s.mode === 'INEQ') {
    expect(s.ineqResultText, `INEQ ERROR in ${trickId} step ${stepNum}`).not.toMatch(/ERROR/i);
  }
  if (s.mode === 'RATIO') {
    expect(s.ratioResultLatex, `RATIO ERROR in ${trickId} step ${stepNum}`).not.toMatch(/ERROR/i);
  }
  if (s.mode === 'STAT') {
    expect(s.statCalcResult?.error, `STAT Calc error in ${trickId} step ${stepNum}`).toBeUndefined();
  }
  if (s.mode === 'VERIFY') {
    expect(s.verifyDetail, `VERIFY ERROR in ${trickId} step ${stepNum}`).not.toMatch(/ERROR/i);
  }
  if (s.mode === 'SPREADSHEET') {
    for (const [cell, val] of Object.entries(s.sheetEvaluated)) {
      expect(String(val), `SPREADSHEET cell ${cell} error in ${trickId}`).not.toMatch(/ERR|NaN/i);
    }
  }
  if (s.statusMessage) {
    expect(s.statusMessage, `Unexpected statusMessage ERROR in ${trickId} step ${stepNum}`).not.toMatch(/ERROR/i);
  }
}

describe('100% Automated Replay Verification for All 212 Guided Trick Walkthroughs', () => {
  beforeEach(() => {
    useCalculatorStore.getState().resetAll();
  });

  it('covers 100% of 212 tricks with dedicated walkthrough specs, balanced A/B/C/D options, clean KaTeX & zero EN leaks', () => {
    expect(CALCULATOR_TRICKS.length).toBe(212);
    expect(Object.keys(TRICK_WALKTHROUGH_SPECS).length).toBe(212);

    const viDiacritics =
      /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
    const forbiddenBrands = /\b(casio|classwiz|fx-?580|fx-?570|fx-?991|ti-?84|ti-?89|numworks|sharp)\b/i;
    const mathRegex = /\$([^$]+)\$/g;
    const optionDist = { A: 0, B: 0, C: 0, D: 0 };

    for (const trick of CALCULATOR_TRICKS) {
      const prob = buildTrickGuidedProblem(trick);
      expect(prob.id).toBe(trick.id);
      expect(prob.trickMeta?.trickId).toBe(trick.id);
      expect(prob.trickMeta?.code).toBe(trick.code);
      expect(prob.options.length).toBe(4);
      expect(new Set(prob.options.map((o) => o.latex)).size, `Duplicate options in ${trick.id}`).toBe(4);
      optionDist[prob.correctOption]++;

      // Every option latex must compile cleanly and contain zero Vietnamese diacritics
      for (const opt of prob.options) {
        expect(viDiacritics.test(opt.latex), `VI leak in option of ${trick.id}: ${opt.latex}`).toBe(false);
        expect(
          () => katex.renderToString(opt.latex, { throwOnError: true, strict: false, trust: false }),
          `KaTeX error in option ${opt.label} of ${trick.id}: "${opt.latex}"`
        ).not.toThrow();
      }

      // Check bilingual text fields & inline KaTeX
      const enFields = [
        prob.title.en,
        prob.statementLatex.en,
        ...prob.steps.flatMap((st) => [st.title.en, st.explanation.en, st.expectedResultHint.en]),
      ];
      for (const s of enFields) {
        expect(s.trim().length, `Empty EN text in ${trick.id}`).toBeGreaterThan(0);
        expect(viDiacritics.test(s), `VI diacritic in EN of ${trick.id}: "${s}"`).toBe(false);
        expect(forbiddenBrands.test(s), `Forbidden brand in ${trick.id}: "${s}"`).toBe(false);
      }

      const allMixed = [
        prob.statementLatex.vi,
        prob.statementLatex.en,
        ...prob.steps.flatMap((st) => [st.explanation.vi, st.explanation.en]),
      ];
      for (const txt of allMixed) {
        const dollarCount = (txt.match(/\$/g) || []).length;
        expect(dollarCount % 2, `Odd $ count in ${trick.id}: "${txt}"`).toBe(0);
        mathRegex.lastIndex = 0;
        let m: RegExpExecArray | null;
        while ((m = mathRegex.exec(txt)) !== null) {
          expect(
            () => katex.renderToString(m![1], { throwOnError: true, strict: false, trust: false }),
            `KaTeX error in ${trick.id}: "${m[1]}"`
          ).not.toThrow();
        }
      }

      // Final step must verify both mode and LCD output
      const lastStep = prob.steps[prob.steps.length - 1];
      expect(lastStep.verifyMode, `Missing verifyMode on last step of ${trick.id}`).toBeTruthy();
      expect(lastStep.verifyOutputContains, `Missing verifyOutputContains on last step of ${trick.id}`).toBeTruthy();
    }

    // Confirm balanced distribution across A/B/C/D
    expect(optionDist.A).toBeGreaterThanOrEqual(45);
    expect(optionDist.B).toBeGreaterThanOrEqual(45);
    expect(optionDist.C).toBeGreaterThanOrEqual(45);
    expect(optionDist.D).toBeGreaterThanOrEqual(45);
  });

  for (const trick of CALCULATOR_TRICKS) {
    it(`replays #${trick.code} [${trick.modeFocus}] ${trick.id} through real SC-X1 store cleanly`, () => {
      useCalculatorStore.getState().resetAll();
      const prob = buildTrickGuidedProblem(trick);

      for (const step of prob.steps) {
        expect(step.expectedKeys.length).toBeGreaterThan(0);
        for (const keyId of step.expectedKeys) {
          expect(
            PHYSICAL_KEY_SET.has(keyId),
            `Key "${keyId}" in ${trick.id} step ${step.stepNumber} is not a physical Keypad button`
          ).toBe(true);
          useCalculatorStore.getState().pressKey(keyId);

          // Verify intermediate LCD KaTeX renders cleanly
          const cur = useCalculatorStore.getState();
          const activeExpr =
            cur.mode === 'TABLE'
              ? cur.tableStage === 'GX'
                ? cur.tableGx
                : cur.tableFx
              : cur.expression;
          if (activeExpr) {
            const latex = exprToLatex(activeExpr, true);
            expect(
              () => katex.renderToString(latex, { throwOnError: true, strict: false }),
              `Intermediate KaTeX error on "${activeExpr}" -> "${latex}" in ${trick.id}`
            ).not.toThrow();
          }
        }

        assertNoCalculatorError(trick.id, step.stepNumber);

        const state = useCalculatorStore.getState();
        if (step.verifyMode) {
          expect(state.mode, `Wrong mode in ${trick.id} step ${step.stepNumber}`).toBe(step.verifyMode);
        }
        if (step.verifyOutputContains) {
          const actual = getComparableOutput();
          expect(
            actual,
            `LCD output mismatch in ${trick.id} step ${step.stepNumber}. Expected substring "${step.verifyOutputContains}", got "${actual}"`
          ).toContain(step.verifyOutputContains);
        }
      }
    });
  }
});
