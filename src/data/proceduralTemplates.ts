import type { EducationLevel, MathProblem } from '../types/problem';

export interface ProceduralTemplateMeta {
  id: string;
  level: EducationLevel;
  modeFocus: MathProblem['modeFocus'];
  label: { vi: string; en: string };
}

export const PROCEDURAL_TEMPLATES: readonly ProceduralTemplateMeta[] = [
  { id: 'hs-cubic-extrema', level: 'high_school', modeFocus: 'EQN', label: { vi: 'Cực trị bậc 3 (EQN)', en: 'Cubic Extrema (EQN)' } },
  { id: 'hs-ineq-quad', level: 'high_school', modeFocus: 'INEQ', label: { vi: 'BPT bậc 2 (INEQ)', en: 'Quadratic Ineq (INEQ)' } },
  { id: 'hs-complex-mul', level: 'high_school', modeFocus: 'CMPLX', label: { vi: 'Tích số phức (CMPLX)', en: 'Complex Product (CMPLX)' } },
  { id: 'hs-vector-cross', level: 'high_school', modeFocus: 'VECTOR', label: { vi: 'Tích có hướng Oxyz (VECTOR)', en: '3D Cross Product (VECTOR)' } },
  { id: 'hs-integral-poly', level: 'high_school', modeFocus: 'COMP', label: { vi: 'Tích phân xác định (∫)', en: 'Definite Integral (∫)' } },
  { id: 'uni-matrix-det', level: 'university', modeFocus: 'MATRIX', label: { vi: 'Định thức 3×3 (MATRIX)', en: '3×3 Determinant (MATRIX)' } },
  { id: 'uni-eqn-sys3', level: 'university', modeFocus: 'EQN', label: { vi: 'Hệ PT 3 ẩn (EQN)', en: '3×3 Linear System (EQN)' } },
  { id: 'uni-dist-binom', level: 'university', modeFocus: 'DIST', label: { vi: 'Phân phối Nhị thức (DIST)', en: 'Binomial Dist (DIST)' } },
  { id: 'uni-limit-00', level: 'university', modeFocus: 'COMP', label: { vi: 'Giới hạn 0/0 (CALC)', en: '0/0 Limit (CALC)' } },
  { id: 'uni-basen-bitwise', level: 'university', modeFocus: 'BASE_N', label: { vi: 'Bitwise HEX (BASE-N)', en: 'HEX Bitwise (BASE-N)' } },
] as const;
