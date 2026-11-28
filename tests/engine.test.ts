import { describe, it, expect } from 'vitest';
import {
  evaluateComp,
  solveExpressionForX,
  evaluateComplex,
  evaluateBaseN,
  matrixDet,
  matrixInverse,
  matrixMul,
  matrixRank,
  evaluateMatrixExpr,
  vectorCross,
  vectorDot,
  vectorAngle,
  vectorNorm,
  evaluateVectorExpr,
  solveLinearSystem,
  solvePolynomial,
  solvePolynomialInequality,
  generateTable,
  computeStatistics,
  computeDistribution,
  evaluateSpreadsheet,
  fillFormulaDown,
  solveRatio,
  evaluateVerify,
  primeFactorize,
  formatNumber,
  DEFAULT_VARIABLES,
  SCIENTIFIC_CONSTANTS,
  UNIT_CONVERSIONS,
} from '../src/engine';

describe('1. COMP Mode (Arithmetic, CALC, SOLVE, d/dx, ∫, ∑, FACT)', () => {
  it('evaluates expressions with exact S⇔D fractions and trig units', () => {
    const res1 = evaluateComp('1/3 + 1/6', DEFAULT_VARIABLES, 'RAD', true);
    expect(Number(res1.raw)).toBeCloseTo(0.5, 10);
    expect(res1.exactLatex).toBe('\\frac{1}{2}');

    const resDeg = evaluateComp('sin(30)', DEFAULT_VARIABLES, 'DEG', true);
    expect(Number(resDeg.raw)).toBeCloseTo(0.5, 10);

    const resLog = evaluateComp('logBase(2, 32) + log(1000) + ln(e^2)', DEFAULT_VARIABLES, 'RAD', true);
    expect(Number(resLog.raw)).toBeCloseTo(10, 10);
  });

  it('supports CALC variable substitution', () => {
    const vars = { ...DEFAULT_VARIABLES, X: 3 };
    const res = evaluateComp('logBase(2, X^2 + 7) - 4', vars, 'RAD');
    expect(Number(res.raw)).toBeCloseTo(0, 10);
  });

  it('solves transcendental equations with SOLVE', () => {
    // 2^X + X = 5  => X ≈ 1.71562073...
    const sol = solveExpressionForX('2^X + X = 5', 1, DEFAULT_VARIABLES, 'RAD');
    expect(sol.error).toBeUndefined();
    const x = Number(sol.raw);
    expect(Math.pow(2, x) + x).toBeCloseTo(5, 8);
  });

  it('computes high-precision definite integrals, derivatives, and summations', () => {
    // ∫_0^1 (3X^2 + 2X) dx = 2
    const integral = evaluateComp('int(3X^2 + 2X, 0, 1)', DEFAULT_VARIABLES, 'RAD');
    expect(Number(integral.raw)).toBeCloseTo(2, 9);

    // d/dx (X^3 + sin(X))|_{x=0} = 1
    const deriv = evaluateComp('diff(X^3 + sin(X), 0)', DEFAULT_VARIABLES, 'RAD');
    expect(Number(deriv.raw)).toBeCloseTo(1, 8);

    // ∑_{X=1}^{10} X = 55
    const sigma = evaluateComp('sum(X, 1, 10)', DEFAULT_VARIABLES, 'RAD');
    expect(Number(sigma.raw)).toBeCloseTo(55, 10);

    expect(primeFactorize(360)).toBe('2^3 × 3^2 × 5');
  });
});

describe('2. CMPLX Mode', () => {
  it('computes complex arithmetic, modulus, conjugate, and polar form', () => {
    const res = evaluateComplex('(1 + 2i)*(3 - i)', DEFAULT_VARIABLES, 'DEG');
    expect(res.decimal).toBe('5 + 5i');

    const mod = evaluateComplex('abs(3 + 4i)', DEFAULT_VARIABLES, 'DEG');
    expect(Number(mod.raw)).toBeCloseTo(5, 10);

    const conj = evaluateComplex('conj(2 - 5i)', DEFAULT_VARIABLES, 'DEG');
    expect(conj.decimal).toBe('2 + 5i');
  });
});

describe('3. BASE-N Mode', () => {
  it('evaluates binary/hex/octal arithmetic and bitwise operations', () => {
    const hex = evaluateBaseN('FF + 1', 'HEX');
    expect(hex.dec).toBe('256');
    expect(hex.hex).toBe('100');
    expect(hex.bin).toBe('100000000');

    const bit = evaluateBaseN('1100 AND 1010', 'BIN');
    expect(bit.bin).toBe('1000');
    expect(bit.dec).toBe('8');
  });
});

describe('4. MATRIX Mode (up to 4x4)', () => {
  it('computes determinant, inverse, multiplication, and rank', () => {
    const A = {
      rows: 3,
      cols: 3,
      values: [
        [1, 2, 3],
        [0, 1, 4],
        [5, 6, 0],
      ],
    };
    expect(matrixDet(A)).toBeCloseTo(1, 9);
    const invA = matrixInverse(A);
    const prod = matrixMul(A, invA);
    expect(prod.values[0][0]).toBeCloseTo(1, 9);
    expect(prod.values[1][1]).toBeCloseTo(1, 9);
    expect(prod.values[0][1]).toBeCloseTo(0, 9);

    const singular = {
      rows: 3,
      cols: 3,
      values: [
        [1, 2, 3],
        [2, 4, 6],
        [1, 1, 1],
      ],
    };
    expect(matrixRank(singular)).toBe(2);

    // Real 580-class Matrix Calculation Screen expression evaluator
    const env = { MatA: A, MatB: A, MatC: singular, MatD: singular, MatAns: A };
    const detRes = evaluateMatrixExpr('Det(MatA)', env, true);
    expect(detRes.kind).toBe('scalar');
    if (detRes.kind === 'scalar') expect(detRes.value).toBeCloseTo(1, 9);

    const invMul = evaluateMatrixExpr('MatA*MatA^(-1)', env, true);
    expect(invMul.kind).toBe('matrix');
    if (invMul.kind === 'matrix') {
      expect(invMul.matrix.values[0][0]).toBeCloseTo(1, 9);
      expect(invMul.matrix.values[0][1]).toBeCloseTo(0, 9);
    }

    const rkRes = evaluateMatrixExpr('Rank(MatC)', env, true);
    expect(rkRes.kind).toBe('scalar');
    if (rkRes.kind === 'scalar') expect(rkRes.value).toBe(2);
  });
});

describe('5. VECTOR Mode (Oxyz 3D)', () => {
  it('computes dot product, cross product, norm, and angle', () => {
    const u = { dim: 3 as const, values: [1, 2, -1] };
    const v = { dim: 3 as const, values: [2, -1, 3] };
    expect(vectorDot(u, v)).toBe(-3);
    expect(vectorCross(u, v).values).toEqual([5, -5, -5]);
    expect(vectorNorm({ dim: 3, values: [3, 4, 12] })).toBeCloseTo(13, 10);
    expect(vectorAngle({ dim: 3, values: [1, 0, 0] }, { dim: 3, values: [0, 1, 0] }, 'DEG')).toBeCloseTo(90, 9);

    // Real 580-class Vector Calculation Screen expression evaluator
    const venv = { VctA: u, VctB: v, VctC: u, VctD: v, VctAns: u };
    const crossExpr = evaluateVectorExpr('VctA×VctB', venv, 'DEG', true);
    expect(crossExpr.kind).toBe('vector');
    if (crossExpr.kind === 'vector') expect(crossExpr.vector.values).toEqual([5, -5, -5]);

    const dotExpr = evaluateVectorExpr('VctA·VctB', venv, 'DEG', true);
    expect(dotExpr.kind).toBe('scalar');
    if (dotExpr.kind === 'scalar') expect(dotExpr.value).toBe(-3);

    const angExpr = evaluateVectorExpr('Angle(VctA,VctB)', { ...venv, VctA: { dim: 3, values: [1, 0, 0] }, VctB: { dim: 3, values: [0, 1, 0] } }, 'DEG', true);
    expect(angExpr.kind).toBe('scalar');
    if (angExpr.kind === 'scalar') expect(angExpr.value).toBeCloseTo(90, 9);
  });
});

describe('6. TABLE Mode', () => {
  it('generates function value table and locates min/max and sign changes', () => {
    const res = generateTable('X^3 - 3X + 1', -2, 2, 0.5);
    expect(res.rows.length).toBe(9);
    expect(res.maxRow?.fx).toBeCloseTo(3, 9);
    expect(res.minRow?.fx).toBeCloseTo(-1, 9);
    expect(res.signChanges.length).toBe(3);
  });
});

describe('7. EQN & INEQ Modes', () => {
  it('solves 3x3 linear systems and polynomial equations up to degree 4', () => {
    const sys = solveLinearSystem(
      [
        [1, 1, 1],
        [2, -1, 1],
        [1, 2, -1],
      ],
      [6, 3, 2]
    );
    expect(sys.status).toBe('unique');
    expect(sys.values?.[0]).toBeCloseTo(1, 8);
    expect(sys.values?.[1]).toBeCloseTo(2, 8);
    expect(sys.values?.[2]).toBeCloseTo(3, 8);

    // (x-1)(x-2)(x+3) = x^3 - 7x + 6
    const poly3 = solvePolynomial([1, 0, -7, 6]);
    const reals = poly3.roots.map((r) => r.re).sort((a, b) => a - b);
    expect(reals[0]).toBeCloseTo(-3, 7);
    expect(reals[1]).toBeCloseTo(1, 7);
    expect(reals[2]).toBeCloseTo(2, 7);

    // x^2 - 5x + 6 <= 0 => [2; 3]
    const ineq = solvePolynomialInequality([1, -5, 6], '<=');
    expect(ineq.text).toBe('[2; 3]');
  });
});

describe('8. STAT & DIST Modes', () => {
  it('computes 1-var grouped stats and linear regression', () => {
    const grouped = computeStatistics(
      [
        { x: 10, upperBound: 20, freq: 4 },
        { x: 20, upperBound: 30, freq: 6 },
        { x: 30, upperBound: 40, freq: 10 },
      ],
      '1_VAR_GROUPED'
    );
    expect(grouped.n).toBe(20);
    expect(grouped.meanX).toBeCloseTo(28, 8);

    const reg = computeStatistics(
      [
        { x: 1, y: 3 },
        { x: 2, y: 5 },
        { x: 3, y: 7 },
      ],
      '2_VAR_LIN'
    );
    expect(reg.regression?.a).toBeCloseTo(1, 8);
    expect(reg.regression?.b).toBeCloseTo(2, 8);
    expect(reg.regression?.r).toBeCloseTo(1, 8);
  });

  it('computes Normal, Binomial, and Poisson probabilities via jStat', () => {
    const pNorm = computeDistribution('NORMAL_CD', { lower: -1.96, upper: 1.96, mu: 0, sigma: 1 });
    expect(pNorm).toBeCloseTo(0.95, 3);

    const invNorm = computeDistribution('INV_NORMAL', { area: 0.975, mu: 0, sigma: 1 });
    expect(invNorm).toBeCloseTo(1.96, 2);

    const binom = computeDistribution('BINOMIAL_PD', { k: 2, n: 4, p: 0.5 });
    expect(binom).toBeCloseTo(0.375, 6);
  });
});

describe('9. SPREADSHEET, RATIO, VERIFY & Constants/Units', () => {
  it('evaluates recursive spreadsheet formulas', () => {
    // u_1 = 2, u_{n+1} = 2*u_n + 1 => 2, 5, 11, 23, 47
    let cells: Record<string, string> = { A1: '2' };
    cells = fillFormulaDown(cells, 'A', 2, 5, '=2*A1+1');
    cells['B1'] = '=SUM(A1:A5)';
    const evaled = evaluateSpreadsheet(cells);
    expect(evaled['A5']).toBe(47);
    expect(evaled['B1']).toBe(88);
  });

  it('solves ratios, verifies inequalities, formats tiny CODATA constants accurately, and includes 47 constants + 40 unit conversions', () => {
    expect(solveRatio('X', 3, 4, 9).value).toBeCloseTo(12, 10);
    expect(evaluateVerify('sqrt(2) + sqrt(3)', '<', 'sqrt(10)').verdict).toBe(true);
    expect(SCIENTIFIC_CONSTANTS.length).toBe(47);
    expect(UNIT_CONVERSIONS.length).toBe(40);

    // Regression check: tiny physical constants must format in scientific notation, NEVER as "0"
    const planck = SCIENTIFIC_CONSTANTS.find((c) => c.code === 'h')!;
    const electronMass = SCIENTIFIC_CONSTANTS.find((c) => c.code === 'me')!;
    expect(formatNumber(planck.value, 6)).toContain('6.62607×10^-34');
    expect(formatNumber(electronMass.value, 6)).toContain('9.10938×10^-31');
  });
});
