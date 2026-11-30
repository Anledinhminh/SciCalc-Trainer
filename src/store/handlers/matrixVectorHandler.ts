import type { KeyId } from '../../types/keyIds';
import type { MatrixName, VectorName } from '../../types/calculator';
import {
  createMatrix,
  evaluateMatrixExpr,
  evaluateVectorExpr,
  formatNumberLatex,
  matrixAdd,
  matrixDet,
  matrixInverse,
  matrixMul,
  matrixRank,
  matrixRref,
  matrixSub,
  matrixToLatex,
  matrixTranspose,
  toExactLatex,
  vectorAdd,
  vectorAngle,
  vectorCross,
  vectorDot,
  vectorNorm,
  vectorSub,
  vectorToLatex,
  vectorUnit,
} from '../../engine';
import type { CalculatorGet, CalculatorSet, KeyHandler } from './types';
import { appendExprBufferKey, CHAIN_OPERATORS, keyToExpressionToken, parseExprInput } from './helpers';

const MAT_TOKENS = ['Identity(', 'MatAns', 'MatA', 'MatB', 'MatC', 'MatD', 'Rref(', 'Rank(', 'Det(', 'Trn(', '^(-1)', 'abs('];
const VEC_TOKENS = ['VctAns', 'VctA', 'VctB', 'VctC', 'VctD', 'Angle(', 'UnitV(', 'Proj(', 'abs(', '^(-1)'];

function mvPrevLen(expr: string, pos: number, toks: string[]): number {
  const left = expr.slice(0, pos);
  const f = toks.find((t) => left.endsWith(t));
  return f ? f.length : 1;
}

function mvNextLen(expr: string, pos: number, toks: string[]): number {
  const right = expr.slice(pos);
  const f = toks.find((t) => right.startsWith(t));
  return f ? f.length : 1;
}

export function createMatrixVectorActions(set: CalculatorSet, get: CalculatorGet) {
  return {
    selectMatrixToDefine: (name: MatrixName) => set({ activeMatrix: name, matrixStage: 'ROWS' }),

    setMatrixDim: (name: MatrixName, rows: number, cols: number) =>
      set((s) => ({
        activeMatrix: name,
        matrices: { ...s.matrices, [name]: createMatrix(rows, cols, 0) },
        matrixStage: 'EDIT',
        matrixEditCell: { row: 0, col: 0 },
        matrixCellBuffer: '',
      })),

    setMatrixCell: (name: MatrixName, r: number, c: number, val: number) =>
      set((s) => {
        const m = s.matrices[name];
        const values = m.values.map((row, ri) =>
          ri === r ? row.map((v, ci) => (ci === c ? val : v)) : [...row]
        );
        return { matrices: { ...s.matrices, [name]: { ...m, values } } };
      }),

    evalMatrixExprNow: () => {
      const s = get();
      if (!s.matrixExpr.trim()) return;
      try {
        const out = evaluateMatrixExpr(
          s.matrixExpr,
          { ...s.matrices, MatAns: s.matAns },
          s.preferExact,
          s.variables,
          s.angleUnit
        );
        const decOut = evaluateMatrixExpr(
          s.matrixExpr,
          { ...s.matrices, MatAns: s.matAns },
          false,
          s.variables,
          s.angleUnit
        );
        if (out.kind === 'scalar') {
          set({
            matrixStage: 'CALC',
            matrixJustEvaluated: true,
            matrixDecimalMode: false,
            matrixResultLabel: s.matrixExpr,
            matrixResultLatex: out.latex,
            matrixResultDecimalLatex: decOut.latex,
            variables: { ...s.variables, Ans: out.value },
          });
        } else {
          set({
            matrixStage: 'CALC',
            matAns: out.matrix,
            matrixJustEvaluated: true,
            matrixDecimalMode: false,
            matrixResultLabel: s.matrixExpr,
            matrixResultLatex: out.latex,
            matrixResultDecimalLatex: decOut.latex,
          });
        }
      } catch (err) {
        set({
          matrixStage: 'CALC',
          matrixJustEvaluated: true,
          matrixDecimalMode: false,
          matrixResultLabel: 'Error',
          matrixResultLatex: `\\text{${err instanceof Error ? err.message : 'Math ERROR'}}`,
          matrixResultDecimalLatex: '',
        });
      }
    },

    runMatrixOp: (op: 'DET' | 'INV' | 'TRN' | 'RANK' | 'RREF' | 'MUL_AB' | 'ADD_AB' | 'SUB_AB') => {
      const s = get();
      const A = s.matrices[s.activeMatrix];
      const B = s.matrices.MatB;
      try {
        if (op === 'DET') {
          const d = matrixDet(A);
          set({ matrixStage: 'CALC', matrixExpr: `Det(${s.activeMatrix})`, matrixResultLabel: `Det(${s.activeMatrix})`, matrixResultLatex: toExactLatex(d) ?? formatNumberLatex(d), variables: { ...s.variables, Ans: d } });
        } else if (op === 'INV') {
          const inv = matrixInverse(A);
          set({ matrixStage: 'CALC', matAns: inv, matrixExpr: `${s.activeMatrix}^(-1)`, matrixResultLabel: `${s.activeMatrix}⁻¹`, matrixResultLatex: matrixToLatex(inv, s.preferExact) });
        } else if (op === 'TRN') {
          const tr = matrixTranspose(A);
          set({ matrixStage: 'CALC', matAns: tr, matrixExpr: `Trn(${s.activeMatrix})`, matrixResultLabel: `Trn(${s.activeMatrix})`, matrixResultLatex: matrixToLatex(tr, s.preferExact) });
        } else if (op === 'RANK') {
          const r = matrixRank(A);
          set({ matrixStage: 'CALC', matrixExpr: `Rank(${s.activeMatrix})`, matrixResultLabel: `Rank(${s.activeMatrix})`, matrixResultLatex: String(r), variables: { ...s.variables, Ans: r } });
        } else if (op === 'RREF') {
          const rr = matrixRref(A);
          set({ matrixStage: 'CALC', matAns: rr, matrixExpr: `Rref(${s.activeMatrix})`, matrixResultLabel: `Rref(${s.activeMatrix})`, matrixResultLatex: matrixToLatex(rr, s.preferExact) });
        } else if (op === 'MUL_AB') {
          const p = matrixMul(s.matrices.MatA, B);
          set({ matrixStage: 'CALC', matAns: p, matrixExpr: 'MatA×MatB', matrixResultLabel: 'MatA×MatB', matrixResultLatex: matrixToLatex(p, s.preferExact) });
        } else if (op === 'ADD_AB') {
          const p = matrixAdd(s.matrices.MatA, B);
          set({ matrixStage: 'CALC', matAns: p, matrixExpr: 'MatA+MatB', matrixResultLabel: 'MatA+MatB', matrixResultLatex: matrixToLatex(p, s.preferExact) });
        } else if (op === 'SUB_AB') {
          const p = matrixSub(s.matrices.MatA, B);
          set({ matrixStage: 'CALC', matAns: p, matrixExpr: 'MatA-MatB', matrixResultLabel: 'MatA-MatB', matrixResultLatex: matrixToLatex(p, s.preferExact) });
        }
      } catch (err) {
        set({ matrixStage: 'CALC', matrixResultLabel: 'Error', matrixResultLatex: `\\text{${err instanceof Error ? err.message : 'Math ERROR'}}` });
      }
    },

    selectVectorToDefine: (name: VectorName) => set({ activeVector: name, vectorStage: 'DIM' }),

    setVectorDim: (name: VectorName, dim: 2 | 3) =>
      set((s) => ({
        activeVector: name,
        vectors: {
          ...s.vectors,
          [name]: { dim, values: Array.from({ length: dim }, () => 0) },
        },
        vectorStage: 'EDIT',
        vectorEditIdx: 0,
        vectorCellBuffer: '',
      })),

    setVectorCell: (name: VectorName, idx: number, val: number) =>
      set((s) => {
        const v = s.vectors[name];
        const nextVals = [...v.values];
        nextVals[idx] = val;
        return { vectors: { ...s.vectors, [name]: { ...v, values: nextVals } } };
      }),

    evalVectorExprNow: () => {
      const s = get();
      if (!s.vectorExpr.trim()) return;
      try {
        const out = evaluateVectorExpr(
          s.vectorExpr,
          { ...s.vectors, VctAns: s.vctAns },
          s.angleUnit,
          s.preferExact,
          s.variables
        );
        const decOut = evaluateVectorExpr(
          s.vectorExpr,
          { ...s.vectors, VctAns: s.vctAns },
          s.angleUnit,
          false,
          s.variables
        );
        if (out.kind === 'scalar') {
          set({
            vectorStage: 'CALC',
            vectorJustEvaluated: true,
            vectorDecimalMode: false,
            vectorResultLabel: s.vectorExpr,
            vectorResultLatex: out.latex,
            vectorResultDecimalLatex: decOut.latex,
            variables: { ...s.variables, Ans: out.value },
          });
        } else {
          set({
            vectorStage: 'CALC',
            vctAns: out.vector,
            vectorJustEvaluated: true,
            vectorDecimalMode: false,
            vectorResultLabel: s.vectorExpr,
            vectorResultLatex: out.latex,
            vectorResultDecimalLatex: decOut.latex,
          });
        }
      } catch (err) {
        set({
          vectorStage: 'CALC',
          vectorJustEvaluated: true,
          vectorDecimalMode: false,
          vectorResultLabel: 'Error',
          vectorResultLatex: `\\text{${err instanceof Error ? err.message : 'Math ERROR'}}`,
          vectorResultDecimalLatex: '',
        });
      }
    },

    runVectorOp: (op: 'CROSS' | 'DOT' | 'ANGLE' | 'NORM_A' | 'UNIT_A' | 'ADD' | 'SUB') => {
      const s = get();
      const A = s.vectors.VctA;
      const B = s.vectors.VctB;
      try {
        if (op === 'CROSS') {
          const c = vectorCross(A, B);
          set({ vectorStage: 'CALC', vctAns: c, vectorExpr: 'VctA×VctB', vectorResultLabel: 'VctA×VctB', vectorResultLatex: vectorToLatex(c, s.preferExact) });
        } else if (op === 'DOT') {
          const d = vectorDot(A, B);
          set({ vectorStage: 'CALC', vectorExpr: 'VctA·VctB', vectorResultLabel: 'VctA·VctB', vectorResultLatex: toExactLatex(d) ?? formatNumberLatex(d), variables: { ...s.variables, Ans: d } });
        } else if (op === 'ANGLE') {
          const ang = vectorAngle(A, B, s.angleUnit);
          const u = s.angleUnit === 'DEG' ? '^\\circ' : s.angleUnit === 'GRAD' ? '^g' : '\\text{ rad}';
          set({ vectorStage: 'CALC', vectorExpr: 'Angle(VctA,VctB)', vectorResultLabel: 'Angle(VctA,VctB)', vectorResultLatex: `${formatNumberLatex(ang, 6)}${u}`, variables: { ...s.variables, Ans: ang } });
        } else if (op === 'NORM_A') {
          const n = vectorNorm(A);
          set({ vectorStage: 'CALC', vectorExpr: 'Abs(VctA)', vectorResultLabel: '|VctA|', vectorResultLatex: toExactLatex(n) ?? formatNumberLatex(n), variables: { ...s.variables, Ans: n } });
        } else if (op === 'UNIT_A') {
          const u = vectorUnit(A);
          set({ vectorStage: 'CALC', vctAns: u, vectorExpr: 'UnitV(VctA)', vectorResultLabel: 'UnitV(VctA)', vectorResultLatex: vectorToLatex(u, s.preferExact) });
        } else if (op === 'ADD') {
          const r = vectorAdd(A, B);
          set({ vectorStage: 'CALC', vctAns: r, vectorExpr: 'VctA+VctB', vectorResultLabel: 'VctA+VctB', vectorResultLatex: vectorToLatex(r, s.preferExact) });
        } else if (op === 'SUB') {
          const r = vectorSub(A, B);
          set({ vectorStage: 'CALC', vctAns: r, vectorExpr: 'VctA-VctB', vectorResultLabel: 'VctA-VctB', vectorResultLatex: vectorToLatex(r, s.preferExact) });
        }
      } catch (err) {
        set({ vectorStage: 'CALC', vectorResultLabel: 'Error', vectorResultLatex: `\\text{${err instanceof Error ? err.message : 'Math ERROR'}}` });
      }
    },
  };
}

export const handleMatrixVectorKey: KeyHandler = (keyId, s, set) => {
  if (s.mode === 'MATRIX') {
    if (s.matrixStage === 'DEFINE') {
      const mMap: Partial<Record<KeyId, MatrixName>> = { KEY_1: 'MatA', KEY_2: 'MatB', KEY_3: 'MatC', KEY_4: 'MatD' };
      if (mMap[keyId]) s.selectMatrixToDefine(mMap[keyId]!);
      else if (keyId === 'KEY_AC') set({ matrixStage: 'CALC' });
      return true;
    }
    if (s.matrixStage === 'ROWS') {
      const rMap: Partial<Record<KeyId, number>> = { KEY_1: 1, KEY_2: 2, KEY_3: 3, KEY_4: 4 };
      if (rMap[keyId]) set({ pendingMatRows: rMap[keyId]!, matrixStage: 'COLS' });
      else if (keyId === 'KEY_AC') set({ matrixStage: 'DEFINE' });
      return true;
    }
    if (s.matrixStage === 'COLS') {
      const cMap: Partial<Record<KeyId, number>> = { KEY_1: 1, KEY_2: 2, KEY_3: 3, KEY_4: 4 };
      if (cMap[keyId]) s.setMatrixDim(s.activeMatrix, s.pendingMatRows, cMap[keyId]!);
      else if (keyId === 'KEY_AC') set({ matrixStage: 'ROWS' });
      return true;
    }
    if (s.matrixStage === 'EDIT') {
      const mat = s.matrices[s.activeMatrix];
      const { row, col } = s.matrixEditCell;
      const commitBuffer = () => {
        if (s.matrixCellBuffer.trim() !== '') {
          try {
            const val = parseExprInput(s.matrixCellBuffer, s.variables, s.angleUnit);
            if (Number.isFinite(val)) s.setMatrixCell(s.activeMatrix, row, col, val);
          } catch {
            set({ statusMessage: 'Syntax ERROR' });
          }
        }
      };
      if (keyId === 'KEY_AC') { commitBuffer(); set({ matrixStage: 'CALC', matrixCellBuffer: '' }); return true; }
      if (keyId === 'KEY_DEL') { set({ matrixCellBuffer: s.matrixCellBuffer.slice(0, -1) }); return true; }
      if (keyId === 'KEY_LEFT') { commitBuffer(); set({ matrixEditCell: { row, col: (col - 1 + mat.cols) % mat.cols }, matrixCellBuffer: '' }); return true; }
      if (keyId === 'KEY_RIGHT') { commitBuffer(); set({ matrixEditCell: { row, col: (col + 1) % mat.cols }, matrixCellBuffer: '' }); return true; }
      if (keyId === 'KEY_UP') { commitBuffer(); set({ matrixEditCell: { row: (row - 1 + mat.rows) % mat.rows, col }, matrixCellBuffer: '' }); return true; }
      if (keyId === 'KEY_DOWN') { commitBuffer(); set({ matrixEditCell: { row: (row + 1) % mat.rows, col }, matrixCellBuffer: '' }); return true; }
      if (keyId === 'KEY_EXE') {
        commitBuffer();
        const nextCol = (col + 1) % mat.cols;
        const nextRow = nextCol === 0 ? row + 1 : row;
        if (nextRow >= mat.rows) set({ matrixEditCell: { row: 0, col: 0 }, matrixCellBuffer: '' });
        else set({ matrixEditCell: { row: nextRow, col: nextCol }, matrixCellBuffer: '' });
        return true;
      }
      const nextBuf = appendExprBufferKey(s.matrixCellBuffer, keyId, s.shiftActive, s.alphaActive);
      if (nextBuf !== null) set({ matrixCellBuffer: nextBuf, shiftActive: false, alphaActive: false });
      return true;
    }
    // CALC screen with MatAns auto-chaining + ◄/► cursor editing!
    if (keyId === 'KEY_AC') {
      set({ matrixExpr: '', matrixCursorPos: 0, matrixJustEvaluated: false, matrixDecimalMode: false, matrixResultLatex: '', matrixResultDecimalLatex: '', matrixResultLabel: '' });
      return true;
    }
    if (keyId === 'KEY_LEFT') {
      if (s.matrixJustEvaluated) {
        set({ matrixCursorPos: s.matrixExpr.length, matrixJustEvaluated: false });
        return true;
      }
      const pos = Math.min(s.matrixCursorPos, s.matrixExpr.length);
      const nextPos = pos === 0 ? s.matrixExpr.length : Math.max(0, pos - mvPrevLen(s.matrixExpr, pos, MAT_TOKENS));
      set({ matrixCursorPos: nextPos });
      return true;
    }
    if (keyId === 'KEY_RIGHT') {
      if (s.matrixJustEvaluated) {
        set({ matrixCursorPos: 0, matrixJustEvaluated: false });
        return true;
      }
      const pos = Math.min(s.matrixCursorPos, s.matrixExpr.length);
      const nextPos = pos >= s.matrixExpr.length ? 0 : Math.min(s.matrixExpr.length, pos + mvNextLen(s.matrixExpr, pos, MAT_TOKENS));
      set({ matrixCursorPos: nextPos });
      return true;
    }
    if (keyId === 'KEY_DEL') {
      const pos = s.matrixJustEvaluated ? s.matrixExpr.length : Math.min(s.matrixCursorPos, s.matrixExpr.length);
      if (pos === 0) return true;
      const step = mvPrevLen(s.matrixExpr, pos, MAT_TOKENS);
      set({
        matrixExpr: s.matrixExpr.slice(0, pos - step) + s.matrixExpr.slice(pos),
        matrixCursorPos: pos - step,
        matrixJustEvaluated: false,
      });
      return true;
    }
    if (keyId === 'KEY_EXE') { s.evalMatrixExprNow(); return true; }
    const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
    if (tok) {
      let baseExpr = s.matrixExpr;
      let basePos = Math.min(s.matrixCursorPos, baseExpr.length);
      if (s.matrixJustEvaluated) {
        if ((CHAIN_OPERATORS.has(keyId) && !s.shiftActive && !s.alphaActive) || tok === '^3' || tok === '^(-1)') {
          baseExpr = 'MatAns';
          basePos = baseExpr.length;
        } else {
          baseExpr = '';
          basePos = 0;
        }
      }
      const nextExpr = baseExpr.slice(0, basePos) + tok + baseExpr.slice(basePos);
      set({
        matrixExpr: nextExpr,
        matrixCursorPos: basePos + tok.length,
        matrixJustEvaluated: false,
        shiftActive: false,
        alphaActive: false,
      });
    }
    return true;
  }

  if (s.mode === 'VECTOR') {
    if (s.vectorStage === 'DEFINE') {
      const vMap: Partial<Record<KeyId, VectorName>> = { KEY_1: 'VctA', KEY_2: 'VctB', KEY_3: 'VctC', KEY_4: 'VctD' };
      if (vMap[keyId]) s.selectVectorToDefine(vMap[keyId]!);
      else if (keyId === 'KEY_AC') set({ vectorStage: 'CALC' });
      return true;
    }
    if (s.vectorStage === 'DIM') {
      if (keyId === 'KEY_2') s.setVectorDim(s.activeVector, 2);
      else if (keyId === 'KEY_3') s.setVectorDim(s.activeVector, 3);
      else if (keyId === 'KEY_AC') set({ vectorStage: 'DEFINE' });
      return true;
    }
    if (s.vectorStage === 'EDIT') {
      const v = s.vectors[s.activeVector];
      const commitVecBuffer = () => {
        if (s.vectorCellBuffer.trim() !== '') {
          try {
            const val = parseExprInput(s.vectorCellBuffer, s.variables, s.angleUnit);
            if (Number.isFinite(val)) s.setVectorCell(s.activeVector, s.vectorEditIdx, val);
          } catch {
            set({ statusMessage: 'Syntax ERROR' });
          }
        }
      };
      if (keyId === 'KEY_AC') { commitVecBuffer(); set({ vectorStage: 'CALC', vectorCellBuffer: '' }); return true; }
      if (keyId === 'KEY_DEL') { set({ vectorCellBuffer: s.vectorCellBuffer.slice(0, -1) }); return true; }
      if (keyId === 'KEY_UP' || keyId === 'KEY_LEFT') { commitVecBuffer(); set({ vectorEditIdx: (s.vectorEditIdx - 1 + v.dim) % v.dim, vectorCellBuffer: '' }); return true; }
      if (keyId === 'KEY_DOWN' || keyId === 'KEY_RIGHT') { commitVecBuffer(); set({ vectorEditIdx: (s.vectorEditIdx + 1) % v.dim, vectorCellBuffer: '' }); return true; }
      if (keyId === 'KEY_EXE') {
        commitVecBuffer();
        const nextIdx = (s.vectorEditIdx + 1) % v.dim;
        set({ vectorEditIdx: nextIdx, vectorCellBuffer: '' });
        return true;
      }
      const nextBuf = appendExprBufferKey(s.vectorCellBuffer, keyId, s.shiftActive, s.alphaActive);
      if (nextBuf !== null) set({ vectorCellBuffer: nextBuf, shiftActive: false, alphaActive: false });
      return true;
    }
    // CALC screen with VctAns auto-chaining + ◄/► cursor editing!
    if (keyId === 'KEY_AC') {
      set({ vectorExpr: '', vectorCursorPos: 0, vectorJustEvaluated: false, vectorDecimalMode: false, vectorResultLatex: '', vectorResultDecimalLatex: '', vectorResultLabel: '' });
      return true;
    }
    if (keyId === 'KEY_LEFT') {
      if (s.vectorJustEvaluated) {
        set({ vectorCursorPos: s.vectorExpr.length, vectorJustEvaluated: false });
        return true;
      }
      const pos = Math.min(s.vectorCursorPos, s.vectorExpr.length);
      const nextPos = pos === 0 ? s.vectorExpr.length : Math.max(0, pos - mvPrevLen(s.vectorExpr, pos, VEC_TOKENS));
      set({ vectorCursorPos: nextPos });
      return true;
    }
    if (keyId === 'KEY_RIGHT') {
      if (s.vectorJustEvaluated) {
        set({ vectorCursorPos: 0, vectorJustEvaluated: false });
        return true;
      }
      const pos = Math.min(s.vectorCursorPos, s.vectorExpr.length);
      const nextPos = pos >= s.vectorExpr.length ? 0 : Math.min(s.vectorExpr.length, pos + mvNextLen(s.vectorExpr, pos, VEC_TOKENS));
      set({ vectorCursorPos: nextPos });
      return true;
    }
    if (keyId === 'KEY_DEL') {
      const pos = s.vectorJustEvaluated ? s.vectorExpr.length : Math.min(s.vectorCursorPos, s.vectorExpr.length);
      if (pos === 0) return true;
      const step = mvPrevLen(s.vectorExpr, pos, VEC_TOKENS);
      set({
        vectorExpr: s.vectorExpr.slice(0, pos - step) + s.vectorExpr.slice(pos),
        vectorCursorPos: pos - step,
        vectorJustEvaluated: false,
      });
      return true;
    }
    if (keyId === 'KEY_EXE') { s.evalVectorExprNow(); return true; }
    const tok =
      keyId === 'KEY_MUL' && !s.shiftActive && !s.alphaActive
        ? '×'
        : keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
    if (tok) {
      let baseExpr = s.vectorExpr;
      let basePos = Math.min(s.vectorCursorPos, baseExpr.length);
      if (s.vectorJustEvaluated) {
        if ((CHAIN_OPERATORS.has(keyId) && !s.shiftActive && !s.alphaActive) || tok === '×') {
          baseExpr = 'VctAns';
          basePos = baseExpr.length;
        } else {
          baseExpr = '';
          basePos = 0;
        }
      }
      const nextExpr = baseExpr.slice(0, basePos) + tok + baseExpr.slice(basePos);
      set({
        vectorExpr: nextExpr,
        vectorCursorPos: basePos + tok.length,
        vectorJustEvaluated: false,
        shiftActive: false,
        alphaActive: false,
      });
    }
    return true;
  }

  return false;
};
