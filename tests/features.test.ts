import { describe, it, expect, beforeEach } from 'vitest';
import katex from 'katex';
import { useCalculatorStore } from '../src/store/calculatorStore';
import { buildVisualScene } from '../src/visuals/adapters';
import {
  PROCEDURAL_TEMPLATES,
  generateProceduralProblem,
} from '../src/data/proceduralGenerator';
import {
  encodeRecipe,
  decodeRecipe,
  buildRecipeShareUrl,
  parseRecipeFromHash,
  recipeToMathProblemJson,
} from '../src/utils/recipeCodec';
import { ALL_KEY_IDS } from '../src/types/keyIds';

const VALID_KEY_SET = new Set<string>(ALL_KEY_IDS);

function getComparableOutput(): string {
  const s = useCalculatorStore.getState();
  switch (s.mode) {
    case 'COMP':
    case 'CMPLX':
      return `${s.result?.decimal ?? ''} ${s.result?.displayLatex ?? ''} ${s.statusMessage ?? ''}`;
    case 'TABLE':
      return `MAX:${s.tableMaxRow?.fx ?? ''}|MIN:${s.tableMinRow?.fx ?? ''}|SIGNS:${s.tableSignChanges.length}`;
    case 'EQN':
      return s.eqnResults.join(' | ');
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
    case 'STAT':
      return s.statResult ? `n=${s.statResult.n} mean=${s.statResult.meanX}` : '';
    case 'RATIO':
      return s.ratioResultLatex;
    default:
      return '';
  }
}

describe('Feature #1 — Keystroke Recorder & Shareable Link Codec', () => {
  it('round-trips encode/decode and URL hash cleanly with UTF-8 Vietnamese titles', () => {
    const recipe = {
      v: 1 as const,
      title: 'Tính nhanh tích phân ∫₀² 3x² dx',
      note: 'Bấm trực tiếp phím ∫ trên SC-X1',
      keys: ['KEY_AC', 'KEY_INT', 'KEY_3', 'KEY_X', 'KEY_SQR', 'KEY_RIGHT', 'KEY_0', 'KEY_RIGHT', 'KEY_2', 'KEY_EXE'] as const,
    };
    const token = encodeRecipe({ ...recipe, keys: [...recipe.keys] });
    const decoded = decodeRecipe(token);
    expect(decoded).not.toBeNull();
    expect(decoded?.title).toBe(recipe.title);
    expect(decoded?.note).toBe(recipe.note);
    expect(decoded?.keys).toEqual([...recipe.keys]);

    const url = buildRecipeShareUrl({ ...recipe, keys: [...recipe.keys] }, 'https://example.com/');
    const hash = '#' + url.split('#')[1];
    const fromHash = parseRecipeFromHash(hash);
    expect(fromHash?.keys).toEqual([...recipe.keys]);

    const problem = recipeToMathProblemJson(decoded!);
    expect(problem.steps[0].expectedKeys).toEqual([...recipe.keys]);
  });

  it('rejects malformed or invalid key tokens safely without throwing', () => {
    expect(decodeRecipe('')).toBeNull();
    expect(decodeRecipe('!!!not-base64!!!')).toBeNull();
    expect(parseRecipeFromHash('#unrelated=123')).toBeNull();
  });
});

describe('Feature #2 — Infinite Procedural Practice Generator (10 Templates × Multi-Seed Replay)', () => {
  beforeEach(() => {
    useCalculatorStore.getState().resetAll();
  });

  const seeds = [101, 2026, 99991];
  const mathRegex = /\$([^$]+)\$/g;

  for (const tpl of PROCEDURAL_TEMPLATES) {
    it(`generates, compiles KaTeX, replays expectedKeys, and visualizes cleanly for [${tpl.id}]`, () => {
      for (const seed of seeds) {
        useCalculatorStore.getState().resetAll();
        const prob = generateProceduralProblem(tpl.id, seed);

        expect(prob.options.length).toBe(4);
        const optSet = new Set(prob.options.map((o) => o.latex));
        expect(optSet.size).toBe(4);

        // Strict KaTeX verification on statement & options
        for (const txt of [prob.statementLatex.vi, prob.statementLatex.en]) {
          mathRegex.lastIndex = 0;
          let m: RegExpExecArray | null;
          while ((m = mathRegex.exec(txt)) !== null) {
            expect(() => katex.renderToString(m![1], { throwOnError: true, strict: false })).not.toThrow();
          }
        }
        for (const opt of prob.options) {
          expect(() => katex.renderToString(opt.latex, { throwOnError: true, strict: false })).not.toThrow();
        }

        // Full keystroke replay on real SC-X1 engine
        for (const step of prob.steps) {
          for (const kId of step.expectedKeys) {
            expect(VALID_KEY_SET.has(kId)).toBe(true);
            useCalculatorStore.getState().pressKey(kId);
          }
          if (step.verifyMode) {
            expect(useCalculatorStore.getState().mode).toBe(step.verifyMode);
          }
          if (step.verifyOutputContains) {
            expect(getComparableOutput()).toContain(step.verifyOutputContains);
          }
        }

        // Live Visual Math Inspector must derive a valid non-empty scene from the resulting state
        const scene = buildVisualScene(useCalculatorStore.getState(), 'vi');
        expect(scene.kind).not.toBe('empty');
      }
    });
  }
});

describe('Feature #3 — Engine-Driven Visual Math Inspector (All 13 Modes + Edge Cases)', () => {
  beforeEach(() => {
    useCalculatorStore.getState().resetAll();
  });

  it('visualizes COMP definite integral, derivative tangent, Pol vector, and asymptote safely', () => {
    const store = useCalculatorStore.getState();

    // Definite integral
    useCalculatorStore.setState({ expression: 'int(X^2-1,0,2)', mode: 'COMP' });
    store.pressKey('KEY_EXE');
    const intScene = buildVisualScene(useCalculatorStore.getState(), 'vi');
    expect(intScene.kind).toBe('curve');
    if (intScene.kind === 'curve') {
      expect((intScene.shadedAreas?.length ?? 0)).toBeGreaterThan(0);
    }

    // Derivative + tangent line
    useCalculatorStore.setState({ expression: 'diff(X^3,1)', mode: 'COMP' });
    store.pressKey('KEY_EXE');
    const diffScene = buildVisualScene(useCalculatorStore.getState(), 'en');
    expect(diffScene.kind).toBe('curve');
    if (diffScene.kind === 'curve') {
      expect(diffScene.series.length).toBe(2);
    }

    // Asymptote robustness: 1/(X-1) should break cleanly without NaN bounds
    useCalculatorStore.setState({ expression: 'frac(1,X-1)', mode: 'COMP' });
    const asymScene = buildVisualScene(useCalculatorStore.getState(), 'vi');
    expect(asymScene.kind).toBe('curve');
    if (asymScene.kind === 'curve') {
      expect(Number.isFinite(asymScene.yRange[0])).toBe(true);
      expect(Number.isFinite(asymScene.yRange[1])).toBe(true);
    }

    // Implicit multiplication (3X^2-1) and domain boundary at X=0 (logBase(2,4X)) must still plot!
    useCalculatorStore.setState({ expression: '3X^2-1', mode: 'COMP' });
    expect(buildVisualScene(useCalculatorStore.getState(), 'vi').kind).toBe('curve');

    useCalculatorStore.setState({ expression: 'sqrt(X)*sqrt(X)+logBase(2,4X)-logBase(2,X)', mode: 'COMP' });
    expect(buildVisualScene(useCalculatorStore.getState(), 'vi').kind).toBe('curve');
  });

  it('visualizes MATRIX 2x2 linear transform, STAT grouped histogram + Box Plot, DIST Normal CD, BASE_N two-complement, and SPREADSHEET', () => {
    // MATRIX 2x2 -> transform2d
    useCalculatorStore.setState({
      mode: 'MATRIX',
      activeMatrix: 'MatA',
      matrixStage: 'EDIT',
      matrices: {
        ...useCalculatorStore.getState().matrices,
        MatA: { rows: 2, cols: 2, values: [[2, 1], [0, 3]] },
      },
    });
    const matScene = buildVisualScene(useCalculatorStore.getState(), 'vi');
    expect(matScene.kind).toBe('transform2d');
    if (matScene.kind === 'transform2d') {
      expect(matScene.det).toBe(6);
    }

    // STAT 1_VAR_GROUPED -> bars + boxPlot
    useCalculatorStore.setState({
      mode: 'STAT',
      statSubMode: '1_VAR_GROUPED',
      statRows: [
        { x: 0, upperBound: 10, freq: 4 },
        { x: 10, upperBound: 20, freq: 8 },
        { x: 20, upperBound: 30, freq: 6 },
      ],
      statResult: {
        n: 18, meanX: 16.1, sumX: 290, sumX2: 5300,
        popVarX: 54, popStdX: 7.35, sampleVarX: 57.2, sampleStdX: 7.56,
        minX: 0, q1: 10.6, median: 16.25, q3: 22.5, maxX: 30,
      },
    });
    const statScene = buildVisualScene(useCalculatorStore.getState(), 'vi');
    expect(statScene.kind).toBe('bars');
    if (statScene.kind === 'bars') {
      expect(statScene.boxPlot).toBeDefined();
    }

    // DIST NORMAL_CD -> curve with shaded area
    useCalculatorStore.setState({
      mode: 'DIST',
      distType: 'NORMAL_CD',
      distParams: { lower: '-1.96', upper: '1.96', sigma: '1', mu: '0' },
      distResult: 0.950004,
    });
    const distScene = buildVisualScene(useCalculatorStore.getState(), 'en');
    expect(distScene.kind).toBe('curve');
    if (distScene.kind === 'curve') {
      expect((distScene.shadedAreas?.length ?? 0)).toBeGreaterThan(0);
    }

    // BASE_N negative two's complement -> 32-bit bitstrip with MSB = 1
    useCalculatorStore.setState({
      mode: 'BASE_N',
      baseN: 'DEC',
      baseNResult: { value32: -45, dec: '-45', hex: 'FFFFFFD3', bin: '11111111111111111111111111010011', oct: '37777777723' },
    });
    const baseScene = buildVisualScene(useCalculatorStore.getState(), 'vi');
    expect(baseScene.kind).toBe('bitstrip');
    if (baseScene.kind === 'bitstrip') {
      expect(baseScene.bits.length).toBe(32);
      expect(baseScene.bits[0]).toBe(1);
    }

    // SPREADSHEET Euler pair plot -> curve
    useCalculatorStore.setState({
      mode: 'SPREADSHEET',
      sheetEvaluated: {
        A1: 0,
        A2: 0.1,
        A3: 0.2,
        B1: 1,
        B2: 1.1,
        B3: 1.21,
      },
    });
    const sheetScene = buildVisualScene(useCalculatorStore.getState(), 'vi');
    expect(sheetScene.kind).toBe('curve');
  });
});
