import jStat from 'jstat';
import type { KeyId } from '../types/keyIds';
import type { EducationLevel, MathProblem, ProblemOption } from '../types/problem';
import { formatNumber } from '../engine';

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

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

const DIGIT_KEYS: Record<string, KeyId> = {
  '0': 'KEY_0', '1': 'KEY_1', '2': 'KEY_2', '3': 'KEY_3', '4': 'KEY_4',
  '5': 'KEY_5', '6': 'KEY_6', '7': 'KEY_7', '8': 'KEY_8', '9': 'KEY_9',
  '.': 'KEY_DOT',
};

const HEX_KEYS: Record<string, KeyId> = {
  ...DIGIT_KEYS,
  A: 'KEY_NEG',
  B: 'KEY_ABS',
  C: 'KEY_LOGBASE',
  D: 'KEY_SIN',
  E: 'KEY_COS',
  F: 'KEY_TAN',
};

function numToKeys(val: number): KeyId[] {
  const keys: KeyId[] = [];
  if (val < 0) keys.push('KEY_NEG');
  const absStr = String(Math.abs(val));
  for (const ch of absStr) {
    const k = DIGIT_KEYS[ch];
    if (k) keys.push(k);
  }
  return keys;
}

function hexToKeys(val: number): KeyId[] {
  const hex = (val & 0xff).toString(16).toUpperCase().padStart(2, '0');
  const keys: KeyId[] = [];
  for (const ch of hex) {
    const k = HEX_KEYS[ch];
    if (k) keys.push(k);
  }
  return keys;
}

function signedTerm(coef: number, sym: string, isFirst = false): string {
  if (coef === 0) return '';
  const sign = coef < 0 ? (isFirst ? '-' : ' - ') : isFirst ? '' : ' + ';
  const abs = Math.abs(coef);
  if (!sym) return `${sign}${abs}`;
  return abs === 1 ? `${sign}${sym}` : `${sign}${abs}${sym}`;
}

function buildOptions(
  correctLatex: string,
  distractors: string[],
  rng: () => number
): { options: ProblemOption[]; correctOption: 'A' | 'B' | 'C' | 'D' } {
  const unique = [correctLatex];
  for (const d of distractors) {
    if (!unique.includes(d)) unique.push(d);
    if (unique.length === 4) break;
  }
  let pad = 1;
  while (unique.length < 4) {
    const candidate = `${correctLatex} + ${pad++}`;
    if (!unique.includes(candidate)) unique.push(candidate);
  }
  // Fisher-Yates shuffle
  const items = unique.map((latex, idx) => ({ latex, isCorrect: idx === 0 }));
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  const labels: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];
  let correctOption: 'A' | 'B' | 'C' | 'D' = 'A';
  const options: ProblemOption[] = items.map((it, i) => {
    if (it.isCorrect) correctOption = labels[i];
    return { label: labels[i], latex: it.latex };
  });
  return { options, correctOption };
}

function genHsCubicExtrema(rng: () => number, seed: number): MathProblem {
  // Choose integer critical points r1 < r2 with same parity so b = -3(r1+r2)/2 is integer!
  const r1 = randInt(rng, -2, 1);
  const delta = pick(rng, [2, 4]);
  const r2 = r1 + delta;
  const b = (-3 * (r1 + r2)) / 2;
  const c = 3 * r1 * r2;
  const d = randInt(rng, -4, 4);
  const evalY = (x: number) => x * x * x + b * x * x + c * x + d;
  const yMax = evalY(r1);
  const yMin = evalY(r2);

  const polyStr = `x^3${signedTerm(b, 'x^2')}${signedTerm(c, 'x')}${signedTerm(d, '')}`;
  const correct = `(${r1};\\; ${yMax}) \\text{, } (${r2};\\; ${yMin})`;
  const { options, correctOption } = buildOptions(
    correct,
    [
      `(${r2};\\; ${yMin}) \\text{, } (${r1};\\; ${yMax})`,
      `(${r1};\\; ${yMax + 2}) \\text{, } (${r2};\\; ${yMin - 2})`,
      `(${-r1};\\; ${yMax}) \\text{, } (${-r2};\\; ${yMin})`,
    ],
    rng
  );

  return {
    id: `proc-hs-cubic-${seed}`,
    level: 'high_school',
    topicKey: 'functions',
    topic: { vi: 'Hàm số (Đề vô hạn)', en: 'Functions (Procedural)' },
    modeFocus: 'EQN',
    title: {
      vi: `[Random #${seed % 1000}] Cực đại – Cực tiểu hàm bậc 3 bằng EQN`,
      en: `[Random #${seed % 1000}] Cubic Local Extrema in EQN Mode`,
    },
    sourceTag: { vi: 'Sinh tự động — Clean-Room', en: 'Procedurally Generated' },
    difficulty: 'basic',
    statementLatex: {
      vi: `Cho hàm số $y = ${polyStr}$. Tọa độ điểm cực đại và cực tiểu lần lượt là:`,
      en: `For $y = ${polyStr}$, find the local maximum and local minimum coordinates:`,
    },
    options,
    correctOption,
    trickSummary: {
      vi: 'Vào `MENU → 9 → 2 → 3` nhập 4 hệ số `(a, b, c, d)` để đọc ngay tọa độ Cực đại & Cực tiểu (đồng thời xem đồ thị trực tiếp trên Visual Inspector!).',
      en: 'Enter `(a, b, c, d)` in cubic `EQN` (`MENU → 9 → 2 → 3`) to read Local Max & Min directly while inspecting the live graph.',
    },
    steps: [
      {
        stepNumber: 1,
        title: { vi: 'Mở EQN bậc 3 (MENU → 9 → 2 → 3)', en: 'Open Cubic EQN (MENU → 9 → 2 → 3)' },
        explanation: { vi: 'Chọn giải phương trình đa thức bậc 3.', en: 'Select degree-3 polynomial solver.' },
        expectedKeys: ['KEY_MODE', 'KEY_9', 'KEY_2', 'KEY_3'],
        expectedResultHint: { vi: 'Khung nhập ax³ + bx² + cx + d = 0', en: 'Cubic coefficient entry screen' },
        verifyMode: 'EQN',
      },
      {
        stepNumber: 2,
        title: { vi: `Nhập hệ số (1, ${b}, ${c}, ${d}) và bấm '='`, en: `Enter (1, ${b}, ${c}, ${d}) and press '='` },
        explanation: {
          vi: `Nhập 1 (=), ${b} (=), ${c} (=), ${d} (=) rồi bấm '=' duyệt qua các nghiệm để xem Cực đại (${r1}; ${yMax}) và Cực tiểu (${r2}; ${yMin}).`,
          en: `Enter 1 (=), ${b} (=), ${c} (=), ${d} (=) and step with '=' to Local Max (${r1}; ${yMax}) & Local Min (${r2}; ${yMin}).`,
        },
        expectedKeys: [
          ...numToKeys(1), 'KEY_EXE',
          ...numToKeys(b), 'KEY_EXE',
          ...numToKeys(c), 'KEY_EXE',
          ...numToKeys(d), 'KEY_EXE',
        ],
        expectedResultHint: {
          vi: `Local Max: (${r1}; ${yMax}), Local Min: (${r2}; ${yMin}) (Đáp án ${correctOption})`,
          en: `Local Max: (${r1}; ${yMax}), Local Min: (${r2}; ${yMin}) (Option ${correctOption})`,
        },
      },
    ],
  };
}

function genHsIneqQuad(rng: () => number, seed: number): MathProblem {
  const r1 = randInt(rng, -4, 1);
  const r2 = r1 + randInt(rng, 2, 4);
  const b = -(r1 + r2);
  const c = r1 * r2;
  const isGe = rng() > 0.5;
  const opKey: KeyId = isGe ? 'KEY_3' : 'KEY_4';
  const opLatex = isGe ? '\\ge' : '\\le';
  const poly = `x^2${signedTerm(b, 'x')}${signedTerm(c, '')}`;
  const correct = isGe ? `(-\\infty; ${r1}] \\cup [${r2}; +\\infty)` : `[${r1}; ${r2}]`;
  const alt1 = isGe ? `[${r1}; ${r2}]` : `(-\\infty; ${r1}] \\cup [${r2}; +\\infty)`;
  const alt2 = `(${r1}; ${r2})`;
  const alt3 = `(-\\infty; ${-r2}] \\cup [${-r1}; +\\infty)`;
  const { options, correctOption } = buildOptions(correct, [alt1, alt2, alt3], rng);

  return {
    id: `proc-hs-ineq-${seed}`,
    level: 'high_school',
    topicKey: 'functions',
    topic: { vi: 'Bất phương trình (Đề vô hạn)', en: 'Inequalities (Procedural)' },
    modeFocus: 'INEQ',
    title: {
      vi: `[Random #${seed % 1000}] Giải BPT bậc 2 bằng INEQ`,
      en: `[Random #${seed % 1000}] Quadratic Inequality in INEQ Mode`,
    },
    sourceTag: { vi: 'Sinh tự động — Clean-Room', en: 'Procedurally Generated' },
    difficulty: 'basic',
    statementLatex: {
      vi: `Tìm tập nghiệm của bất phương trình $${poly} ${opLatex} 0$.`,
      en: `Find the solution set of the inequality $${poly} ${opLatex} 0$.`,
    },
    options,
    correctOption,
    trickSummary: {
      vi: 'Dùng `MENU → A (INEQ)` chọn bậc 2 và đúng chiều dấu để xem ngay tập nghiệm + trục xét dấu trực quan.',
      en: 'Use `MENU → A (INEQ)` for degree 2 to print interval notation and view the live sign chart.',
    },
    steps: [
      {
        stepNumber: 1,
        title: { vi: `Mở INEQ → Bậc 2 → chọn dạng ${isGe ? '≥ 0' : '≤ 0'}`, en: `Open INEQ → Degree 2 → ${isGe ? '≥ 0' : '≤ 0'}` },
        explanation: { vi: `Bấm MENU → (-) (A) → 2 → ${isGe ? '3 (≥ 0)' : '4 (≤ 0)'}.`, en: `Press MENU → (-) → 2 → ${isGe ? '3 (≥ 0)' : '4 (≤ 0)'}.` },
        expectedKeys: ['KEY_MODE', 'KEY_NEG', 'KEY_2', opKey],
        expectedResultHint: { vi: 'Khung nhập hệ số a, b, c', en: 'Quadratic inequality coefficients' },
        verifyMode: 'INEQ',
      },
      {
        stepNumber: 2,
        title: { vi: `Nhập (1, ${b}, ${c}) để xem tập nghiệm`, en: `Enter (1, ${b}, ${c}) for solution set` },
        explanation: { vi: `Nhập 1 (=), ${b} (=), ${c} (=).`, en: `Enter 1 (=), ${b} (=), ${c} (=).` },
        expectedKeys: [
          ...numToKeys(1), 'KEY_EXE',
          ...numToKeys(b), 'KEY_EXE',
          ...numToKeys(c), 'KEY_EXE',
        ],
        expectedResultHint: { vi: `Đáp án ${correctOption}`, en: `Option ${correctOption}` },
        verifyOutputContains: String(r1),
      },
    ],
  };
}

function genHsComplexMul(rng: () => number, seed: number): MathProblem {
  const a = randInt(rng, 1, 5);
  const b = pick(rng, [-4, -3, -2, -1, 1, 2, 3, 4]);
  const c = randInt(rng, 1, 4);
  const d = pick(rng, [-3, -2, -1, 1, 2, 3]);
  const re = a * c - b * d;
  const im = a * d + b * c;
  const fmtZ = (r: number, i: number) =>
    i === 0 ? `${r}` : r === 0 ? `${i}i` : `${r} ${i > 0 ? '+' : '-'} ${Math.abs(i) === 1 ? '' : Math.abs(i)}i`;

  const correct = fmtZ(re, im);
  const { options, correctOption } = buildOptions(
    correct,
    [fmtZ(re, -im), fmtZ(a * c + b * d, im), fmtZ(re + 2, im - 1)],
    rng
  );

  const z1Keys: KeyId[] = [
    'KEY_LPAREN', ...numToKeys(a), b > 0 ? 'KEY_ADD' : 'KEY_SUB',
    ...(Math.abs(b) > 1 ? numToKeys(Math.abs(b)) : []), 'KEY_I', 'KEY_RPAREN',
  ];
  const z2Keys: KeyId[] = [
    'KEY_LPAREN', ...numToKeys(c), d > 0 ? 'KEY_ADD' : 'KEY_SUB',
    ...(Math.abs(d) > 1 ? numToKeys(Math.abs(d)) : []), 'KEY_I', 'KEY_RPAREN',
  ];

  return {
    id: `proc-hs-cmplx-${seed}`,
    level: 'high_school',
    topicKey: 'complex',
    topic: { vi: 'Số phức (Đề vô hạn)', en: 'Complex Numbers (Procedural)' },
    modeFocus: 'CMPLX',
    title: {
      vi: `[Random #${seed % 1000}] Phép nhân số phức trong CMPLX`,
      en: `[Random #${seed % 1000}] Complex Product in CMPLX Mode`,
    },
    sourceTag: { vi: 'Sinh tự động — Clean-Room', en: 'Procedurally Generated' },
    difficulty: 'basic',
    statementLatex: {
      vi: `Tính dạng đại số của số phức $z = (${fmtZ(a, b)})(${fmtZ(c, d)})$.`,
      en: `Compute the algebraic form of $z = (${fmtZ(a, b)})(${fmtZ(c, d)})$.`,
    },
    options,
    correctOption,
    trickSummary: {
      vi: 'Vào `MENU → 2 (CMPLX)` gõ thẳng tích 2 số phức với phím `i` (ENG) và xem véc-tơ trên mặt phẳng Argand!',
      en: 'Enter the product directly in `CMPLX` (`MENU → 2`) and inspect the vector on the Argand plane.',
    },
    steps: [
      {
        stepNumber: 1,
        title: { vi: 'Mở CMPLX và tính trực tiếp z', en: 'Open CMPLX and evaluate z' },
        explanation: {
          vi: `Bấm MENU → 2 → AC rồi nhập (${fmtZ(a, b)})×(${fmtZ(c, d)}) =.`,
          en: `Press MENU → 2 → AC and evaluate (${fmtZ(a, b)})×(${fmtZ(c, d)}).`,
        },
        expectedKeys: ['KEY_MODE', 'KEY_2', 'KEY_AC', ...z1Keys, 'KEY_MUL', ...z2Keys, 'KEY_EXE'],
        expectedResultHint: { vi: `z = ${correct} (Đáp án ${correctOption})`, en: `z = ${correct} (Option ${correctOption})` },
        verifyMode: 'CMPLX',
        verifyOutputContains: String(re),
      },
    ],
  };
}

function genHsVectorCross(rng: () => number, seed: number): MathProblem {
  const u = [randInt(rng, -2, 3), randInt(rng, 1, 3), randInt(rng, -2, 2)];
  const v = [randInt(rng, 1, 3), randInt(rng, -2, 2), randInt(rng, 1, 3)];
  const cx = u[1] * v[2] - u[2] * v[1];
  const cy = u[2] * v[0] - u[0] * v[2];
  const cz = u[0] * v[1] - u[1] * v[0];
  const fmtV = (a: number, b: number, c: number) => `(${a};\\; ${b};\\; ${c})`;
  const correct = fmtV(cx, cy, cz);
  const { options, correctOption } = buildOptions(
    correct,
    [fmtV(-cx, -cy, -cz), fmtV(cx, -cy, cz), fmtV(cx + 1, cy, cz - 1)],
    rng
  );

  return {
    id: `proc-hs-vct-${seed}`,
    level: 'high_school',
    topicKey: 'oxyz',
    topic: { vi: 'Hình học Oxyz (Đề vô hạn)', en: '3D Vectors (Procedural)' },
    modeFocus: 'VECTOR',
    title: {
      vi: `[Random #${seed % 1000}] Tích có hướng 2 véc-tơ Oxyz`,
      en: `[Random #${seed % 1000}] 3D Cross Product in VECTOR Mode`,
    },
    sourceTag: { vi: 'Sinh tự động — Clean-Room', en: 'Procedurally Generated' },
    difficulty: 'basic',
    statementLatex: {
      vi: `Cho $\\vec{u} = (${u.join('; ')})$ và $\\vec{v} = (${v.join('; ')})$. Tọa độ $[\\vec{u}, \\vec{v}]$ là:`,
      en: `Given $\\vec{u} = (${u.join(', ')})$ and $\\vec{v} = (${v.join(', ')})$, compute $\\vec{u} \\times \\vec{v}$:`,
    },
    options,
    correctOption,
    trickSummary: {
      vi: 'Nhập `VctA`, `VctB` (3D) trong `VECTOR` rồi bấm `VctA × VctB` — mở Visual Inspector để xoay hình 3D Oxyz!',
      en: 'Store 3D `VctA` and `VctB` in `VECTOR` mode and compute `VctA × VctB`, then rotate the live 3D view.',
    },
    steps: [
      {
        stepNumber: 1,
        title: { vi: `Tạo VctA = (${u.join('; ')})`, en: `Define VctA = (${u.join(', ')})` },
        explanation: { vi: `MENU → 5 → 1 → 3 rồi nhập ${u.join(', ')}.`, en: `MENU → 5 → 1 → 3 and enter ${u.join(', ')}.` },
        expectedKeys: [
          'KEY_MODE', 'KEY_5', 'KEY_1', 'KEY_3',
          ...numToKeys(u[0]), 'KEY_EXE',
          ...numToKeys(u[1]), 'KEY_EXE',
          ...numToKeys(u[2]), 'KEY_EXE',
        ],
        expectedResultHint: { vi: 'Đã lưu VctA', en: 'Saved VctA' },
        verifyMode: 'VECTOR',
      },
      {
        stepNumber: 2,
        title: { vi: `Tạo VctB = (${v.join('; ')}) & tính VctA × VctB`, en: `Define VctB & compute VctA × VctB` },
        explanation: { vi: 'OPTN → 1 → 2 → 3 nhập VctB, bấm AC rồi OPTN → 3 × OPTN → 4 =.', en: 'Define VctB via OPTN, press AC, then compute VctA × VctB.' },
        expectedKeys: [
          'KEY_OPTN', 'KEY_1', 'KEY_2', 'KEY_3',
          ...numToKeys(v[0]), 'KEY_EXE',
          ...numToKeys(v[1]), 'KEY_EXE',
          ...numToKeys(v[2]), 'KEY_EXE',
          'KEY_AC', 'KEY_OPTN', 'KEY_3', 'KEY_MUL', 'KEY_OPTN', 'KEY_4', 'KEY_EXE',
        ],
        expectedResultHint: { vi: `(${cx}; ${cy}; ${cz}) (Đáp án ${correctOption})`, en: `(${cx}, ${cy}, ${cz}) (Option ${correctOption})` },
        verifyOutputContains: `${cx};\\; ${cy};\\; ${cz}`,
      },
    ],
  };
}

function genHsIntegralPoly(rng: () => number, seed: number): MathProblem {
  // Integral of 3*a*x^2 + 2*b*x + c from 0 to hi => exact integer a*hi^3 + b*hi^2 + c*hi!
  const a = randInt(rng, 1, 3);
  const b = randInt(rng, 1, 4);
  const c = randInt(rng, 1, 5);
  const hi = randInt(rng, 2, 4);
  const ans = a * hi * hi * hi + b * hi * hi + c * hi;
  const p = 3 * a;
  const q = 2 * b;
  const correct = String(ans);
  const { options, correctOption } = buildOptions(
    correct,
    [String(ans + hi), String(Math.max(1, ans - hi * 2)), String(ans + 2 * a)],
    rng
  );

  return {
    id: `proc-hs-int-${seed}`,
    level: 'high_school',
    topicKey: 'integrals',
    topic: { vi: 'Tích phân (Đề vô hạn)', en: 'Integrals (Procedural)' },
    modeFocus: 'COMP',
    title: {
      vi: `[Random #${seed % 1000}] Tính tích phân xác định bằng phím ∫`,
      en: `[Random #${seed % 1000}] Definite Integral with ∫ Key`,
    },
    sourceTag: { vi: 'Sinh tự động — Clean-Room', en: 'Procedurally Generated' },
    difficulty: 'basic',
    statementLatex: {
      vi: `Tính giá trị tích phân $I = \\int_0^{${hi}} (${p}x^2 + ${q}x + ${c})\\,dx$.`,
      en: `Evaluate the definite integral $I = \\int_0^{${hi}} (${p}x^2 + ${q}x + ${c})\\,dx$.`,
    },
    options,
    correctOption,
    trickSummary: {
      vi: 'Bấm trực tiếp phím `∫` trong `COMP` (mở Visual Inspector để thấy ngay miền diện tích được tô màu!).',
      en: 'Use the `∫` key directly in `COMP` mode and view the live shaded area in Visual Inspector.',
    },
    steps: [
      {
        stepNumber: 1,
        title: { vi: `Nhập ∫₀^${hi} (${p}X² + ${q}X + ${c}) dX`, en: `Enter ∫₀^${hi} (${p}X² + ${q}X + ${c}) dX` },
        explanation: { vi: 'Nhấn ∫, nhập hàm số, dùng mũi tên → để điền cận 0 và cận trên rồi bấm =.', en: 'Press ∫, enter integrand, use → for bounds 0 to upper limit, then press =.' },
        expectedKeys: [
          'KEY_AC', 'KEY_INT',
          ...numToKeys(p), 'KEY_X', 'KEY_SQR', 'KEY_ADD',
          ...numToKeys(q), 'KEY_X', 'KEY_ADD', ...numToKeys(c),
          'KEY_RIGHT', 'KEY_0', 'KEY_RIGHT', ...numToKeys(hi), 'KEY_EXE',
        ],
        expectedResultHint: { vi: `I = ${ans} (Đáp án ${correctOption})`, en: `I = ${ans} (Option ${correctOption})` },
        verifyMode: 'COMP',
        verifyOutputContains: String(ans),
      },
    ],
  };
}

function genUniMatrixDet(rng: () => number, seed: number): MathProblem {
  const m = [
    [randInt(rng, 1, 3), randInt(rng, -2, 3), randInt(rng, 0, 3)],
    [randInt(rng, 0, 2), randInt(rng, 1, 4), randInt(rng, -2, 3)],
    [randInt(rng, -1, 3), randInt(rng, 0, 3), randInt(rng, 1, 4)],
  ];
  const det =
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);

  const correct = String(det);
  const { options, correctOption } = buildOptions(
    correct,
    [String(-det === det ? det + 3 : -det), String(det + 4), String(det - 3)],
    rng
  );

  const flatKeys: KeyId[] = [];
  for (const row of m) {
    for (const v of row) {
      flatKeys.push(...numToKeys(v), 'KEY_EXE');
    }
  }

  return {
    id: `proc-uni-det-${seed}`,
    level: 'university',
    topicKey: 'linear_algebra',
    topic: { vi: 'Đại số tuyến tính (Đề vô hạn)', en: 'Linear Algebra (Procedural)' },
    modeFocus: 'MATRIX',
    title: {
      vi: `[Random #${seed % 1000}] Tính định thức ma trận 3×3 (MATRIX)`,
      en: `[Random #${seed % 1000}] 3×3 Matrix Determinant (MATRIX)`,
    },
    sourceTag: { vi: 'Sinh tự động — Đại học', en: 'Procedurally Generated (Uni)' },
    difficulty: 'basic',
    statementLatex: {
      vi: `Tính $\\det(A)$ với $A = \\begin{pmatrix} ${m[0].join(' & ')} \\\\ ${m[1].join(' & ')} \\\\ ${m[2].join(' & ')} \\end{pmatrix}$.`,
      en: `Compute $\\det(A)$ for $A = \\begin{pmatrix} ${m[0].join(' & ')} \\\\ ${m[1].join(' & ')} \\\\ ${m[2].join(' & ')} \\end{pmatrix}$.`,
    },
    options,
    correctOption,
    trickSummary: {
      vi: 'Lưu 9 phần tử vào `MatA` (3×3), bấm `AC` → `OPTN → ▼ → 2 (Det)` → `OPTN → 3 (MatA)` → `)` → `=`.',
      en: 'Store 3×3 `MatA`, press `AC`, then `OPTN → ▼ → 2 (Det)` → `OPTN → 3 (MatA)` → `)` → `=`.',
    },
    steps: [
      {
        stepNumber: 1,
        title: { vi: 'Tạo MatA (3×3) và nhập 9 phần tử', en: 'Define 3×3 MatA and enter 9 entries' },
        explanation: { vi: 'MENU → 4 → 1 → 3 → 3 rồi nhập từng hàng kèm phím =.', en: 'MENU → 4 → 1 → 3 → 3 and enter row by row.' },
        expectedKeys: ['KEY_MODE', 'KEY_4', 'KEY_1', 'KEY_3', 'KEY_3', ...flatKeys],
        expectedResultHint: { vi: 'Đã lưu MatA 3×3', en: 'Saved 3×3 MatA' },
        verifyMode: 'MATRIX',
      },
      {
        stepNumber: 2,
        title: { vi: 'Tính Det(MatA)', en: 'Compute Det(MatA)' },
        explanation: { vi: 'Bấm AC → OPTN → ▼ → 2 → OPTN → 3 → ) → =.', en: 'Press AC → OPTN → ▼ → 2 → OPTN → 3 → ) → =.' },
        expectedKeys: ['KEY_AC', 'KEY_OPTN', 'KEY_DOWN', 'KEY_2', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_EXE'],
        expectedResultHint: { vi: `Det(MatA) = ${det} (Đáp án ${correctOption})`, en: `Det(MatA) = ${det} (Option ${correctOption})` },
        verifyOutputContains: `Det(MatA) ${det}`,
      },
    ],
  };
}

function genUniEqnSys3(rng: () => number, seed: number): MathProblem {
  const x = randInt(rng, -2, 3);
  const y = randInt(rng, -2, 3);
  const z = randInt(rng, 1, 4);
  // Fixed unimodular matrix with det = -5 (always invertible!)
  const A = [
    [1, 1, 1],
    [2, -1, 1],
    [1, 2, -1],
  ];
  const rhs = A.map((row) => row[0] * x + row[1] * y + row[2] * z);
  const pVal = x + 2 * y + 3 * z;
  const correct = String(pVal);
  const { options, correctOption } = buildOptions(
    correct,
    [String(pVal + 2), String(pVal - 2), String(pVal + 4)],
    rng
  );

  const coeffKeys: KeyId[] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) coeffKeys.push(...numToKeys(A[r][c]), 'KEY_EXE');
    coeffKeys.push(...numToKeys(rhs[r]), 'KEY_EXE');
  }

  return {
    id: `proc-uni-sys3-${seed}`,
    level: 'university',
    topicKey: 'linear_algebra',
    topic: { vi: 'Hệ PT tuyến tính (Đề vô hạn)', en: 'Linear Systems (Procedural)' },
    modeFocus: 'EQN',
    title: {
      vi: `[Random #${seed % 1000}] Giải hệ tuyến tính 3 ẩn bằng EQN`,
      en: `[Random #${seed % 1000}] Solve 3-Unknown Linear System in EQN`,
    },
    sourceTag: { vi: 'Sinh tự động — Đại học', en: 'Procedurally Generated (Uni)' },
    difficulty: 'basic',
    statementLatex: {
      vi: `Giải hệ $\\begin{cases} x + y + z = ${rhs[0]} \\\\ 2x - y + z = ${rhs[1]} \\\\ x + 2y - z = ${rhs[2]} \\end{cases}$. Tính $P = x + 2y + 3z$.`,
      en: `Solve $\\begin{cases} x + y + z = ${rhs[0]} \\\\ 2x - y + z = ${rhs[1]} \\\\ x + 2y - z = ${rhs[2]} \\end{cases}$ and compute $P = x + 2y + 3z$.`,
    },
    options,
    correctOption,
    trickSummary: {
      vi: 'Vào `MENU → 9 → 1 → 3` nhập 12 hệ số theo từng hàng để đọc trực tiếp $(x, y, z)$.',
      en: 'Enter all 12 coefficients row-by-row in `MENU → 9 → 1 → 3`.',
    },
    steps: [
      {
        stepNumber: 1,
        title: { vi: 'Mở EQN → Hệ 3 ẩn', en: 'Open EQN → 3 Unknowns' },
        explanation: { vi: 'Bấm MENU → 9 → 1 → 3.', en: 'Press MENU → 9 → 1 → 3.' },
        expectedKeys: ['KEY_MODE', 'KEY_9', 'KEY_1', 'KEY_3'],
        expectedResultHint: { vi: 'Khung nhập hệ 3 phương trình', en: '3-equation system template' },
        verifyMode: 'EQN',
      },
      {
        stepNumber: 2,
        title: { vi: 'Nhập 12 hệ số và đọc nghiệm', en: 'Enter 12 coefficients to solve' },
        explanation: { vi: `Nghiệm là x=${x}, y=${y}, z=${z} ⇒ P = ${pVal}.`, en: `Solution is x=${x}, y=${y}, z=${z} ⇒ P = ${pVal}.` },
        expectedKeys: coeffKeys,
        expectedResultHint: { vi: `x=${x}, y=${y}, z=${z} ⇒ P=${pVal} (Đáp án ${correctOption})`, en: `x=${x}, y=${y}, z=${z} ⇒ P=${pVal} (Option ${correctOption})` },
        verifyOutputContains: `x = ${x} | y = ${y} | z = ${z}`,
      },
    ],
  };
}

function genUniDistBinom(rng: () => number, seed: number): MathProblem {
  const n = randInt(rng, 6, 10);
  const k = randInt(rng, 2, n - 2);
  const p = pick(rng, [0.2, 0.3, 0.4, 0.5]);
  const probVal = jStat.binomial.pdf(k, n, p);
  const rounded = probVal.toFixed(4);
  const { options, correctOption } = buildOptions(
    rounded,
    [
      Math.min(0.9999, probVal + 0.0812).toFixed(4),
      Math.max(0.0011, probVal - 0.0645).toFixed(4),
      jStat.binomial.cdf(k, n, p).toFixed(4),
    ],
    rng
  );

  return {
    id: `proc-uni-binom-${seed}`,
    level: 'university',
    topicKey: 'probability_stats',
    topic: { vi: 'Xác suất Thống kê (Đề vô hạn)', en: 'Probability & Stats (Procedural)' },
    modeFocus: 'DIST',
    title: {
      vi: `[Random #${seed % 1000}] Xác suất Nhị thức B(${n}, ${p}) trong DIST`,
      en: `[Random #${seed % 1000}] Binomial B(${n}, ${p}) Probability in DIST`,
    },
    sourceTag: { vi: 'Sinh tự động — XSTK ĐH', en: 'Procedurally Generated (Stats)' },
    difficulty: 'basic',
    statementLatex: {
      vi: `Cho biến ngẫu nhiên $X \\sim B(${n};\\; ${p})$. Tính xác suất $P(X = ${k})$ (làm tròn 4 chữ số thập phân):`,
      en: `Let $X \\sim B(${n}, ${p})$. Compute $P(X = ${k})$ (rounded to 4 decimal places):`,
    },
    options,
    correctOption,
    trickSummary: {
      vi: 'Vào `MENU → 7 (DIST) → 4 (Binomial PD)` nhập `k, n, p` và xem ngay biểu đồ cột PMF trên Visual Inspector!',
      en: 'Use `MENU → 7 (DIST) → 4 (Binomial PD)` with `k, n, p` and see the highlighted PMF bar chart.',
    },
    steps: [
      {
        stepNumber: 1,
        title: { vi: 'Mở DIST → chọn 4: Binomial PD', en: 'Open DIST → choose 4: Binomial PD' },
        explanation: { vi: 'Bấm MENU → 7 → 4.', en: 'Press MENU → 7 → 4.' },
        expectedKeys: ['KEY_MODE', 'KEY_7', 'KEY_4'],
        expectedResultHint: { vi: 'Bảng nhập tham số k, n, p', en: 'Binomial PD parameters k, n, p' },
        verifyMode: 'DIST',
      },
      {
        stepNumber: 2,
        title: { vi: `Xóa mặc định & nhập k=${k}, n=${n}, p=${p}`, en: `Clear defaults & enter k=${k}, n=${n}, p=${p}` },
        explanation: { vi: `Dùng DEL xóa giá trị mặc định (2, 10, 0.5) rồi nhập ${k} (=), ${n} (=), ${p} (=) để đọc kết quả.`, en: `Use DEL to clear defaults (2, 10, 0.5) then enter ${k} (=), ${n} (=), ${p} (=).` },
        expectedKeys: [
          'KEY_DEL', ...numToKeys(k), 'KEY_EXE',
          'KEY_DEL', 'KEY_DEL', ...numToKeys(n), 'KEY_EXE',
          'KEY_DEL', 'KEY_DEL', 'KEY_DEL', ...numToKeys(p), 'KEY_EXE',
        ],
        expectedResultHint: { vi: `P(X=${k}) ≈ ${rounded} (Đáp án ${correctOption})`, en: `P(X=${k}) ≈ ${rounded} (Option ${correctOption})` },
        verifyOutputContains: rounded.slice(0, 5),
      },
    ],
  };
}

function genUniLimit00(rng: () => number, seed: number): MathProblem {
  // lim_{x->a} (x^2 + b*x + c)/(x - a) where numerator = (x - a)(x + m) => limit = a + m
  const a = randInt(rng, 1, 4);
  const m = randInt(rng, 2, 6);
  const b = m - a;
  const c = -a * m;
  const limitVal = a + m;
  const numStr = `x^2${signedTerm(b, 'x')}${signedTerm(c, '')}`;
  const correct = String(limitVal);
  const { options, correctOption } = buildOptions(
    correct,
    [String(limitVal + 2), String(Math.max(1, limitVal - 2)), String(m - a === limitVal ? limitVal + 3 : m)],
    rng
  );

  const numKeys: KeyId[] = ['KEY_X', 'KEY_SQR'];
  if (b !== 0) {
    numKeys.push(b > 0 ? 'KEY_ADD' : 'KEY_SUB');
    if (Math.abs(b) > 1) numKeys.push(...numToKeys(Math.abs(b)));
    numKeys.push('KEY_X');
  }
  numKeys.push('KEY_SUB', ...numToKeys(Math.abs(c)));

  const probe = Number((a + 0.0001).toFixed(4));

  return {
    id: `proc-uni-lim-${seed}`,
    level: 'university',
    topicKey: 'calculus_uni',
    topic: { vi: 'Giải tích 1 (Đề vô hạn)', en: 'Calculus I (Procedural)' },
    modeFocus: 'COMP',
    title: {
      vi: `[Random #${seed % 1000}] Khử giới hạn 0/0 bằng CALC ${probe}`,
      en: `[Random #${seed % 1000}] Resolve 0/0 Limit via CALC ${probe}`,
    },
    sourceTag: { vi: 'Sinh tự động — Giải tích 1', en: 'Procedurally Generated (Calc I)' },
    difficulty: 'basic',
    statementLatex: {
      vi: `Tính giới hạn $L = \\lim_{x \\to ${a}} \\dfrac{${numStr}}{x - ${a}}$.`,
      en: `Evaluate the limit $L = \\lim_{x \\to ${a}} \\dfrac{${numStr}}{x - ${a}}$.`,
    },
    options,
    correctOption,
    trickSummary: {
      vi: `Nhập phân thức vào COMP rồi bấm \`CALC\` tại $X = ${a} + 10^{-4} = ${probe}$ để đọc ngay giới hạn.`,
      en: `Enter the rational expression in COMP and probe \`CALC\` at $X = ${probe}$.`,
    },
    steps: [
      {
        stepNumber: 1,
        title: { vi: `Nhập phân thức & CALC tại X = ${probe}`, en: `Enter fraction & CALC at X = ${probe}` },
        explanation: { vi: `Bấm phân số, nhập tử và mẫu (X - ${a}), rồi CALC ${probe} =.`, en: `Type numerator/denominator, then CALC ${probe} =.` },
        expectedKeys: [
          'KEY_AC', 'KEY_FRAC', ...numKeys,
          'KEY_RIGHT', 'KEY_X', 'KEY_SUB', ...numToKeys(a),
          'KEY_CALC', ...numToKeys(probe), 'KEY_EXE',
        ],
        expectedResultHint: { vi: `L ≈ ${formatNumber(limitVal + 0.0001, 4)} → ${limitVal} (Đáp án ${correctOption})`, en: `L → ${limitVal} (Option ${correctOption})` },
        verifyMode: 'COMP',
        verifyOutputContains: String(limitVal),
      },
    ],
  };
}

function genUniBaseNBitwise(rng: () => number, seed: number): MathProblem {
  const h1 = randInt(rng, 0x20, 0xef);
  const h2 = pick(rng, [0x0f, 0x3c, 0x55, 0xaa, 0xf0]);
  const isAnd = rng() > 0.45;
  const res = isAnd ? h1 & h2 : h1 | h2;
  const h1Str = h1.toString(16).toUpperCase().padStart(2, '0');
  const h2Str = h2.toString(16).toUpperCase().padStart(2, '0');
  const opName = isAnd ? 'AND' : 'OR';
  const opKey: KeyId = isAnd ? 'KEY_1' : 'KEY_2';
  const correct = `${res}_{10}`;
  const { options, correctOption } = buildOptions(
    correct,
    [`${(isAnd ? h1 | h2 : h1 & h2)}_{10}`, `${(h1 ^ h2)}_{10}`, `${(res + 16)}_{10}`],
    rng
  );

  return {
    id: `proc-uni-basen-${seed}`,
    level: 'university',
    topicKey: 'cs_basen',
    topic: { vi: 'Kiến trúc máy tính (Đề vô hạn)', en: 'Computer Arch (Procedural)' },
    modeFocus: 'BASE_N',
    title: {
      vi: `[Random #${seed % 1000}] Phép toán Bitwise ${h1Str} ${opName} ${h2Str} (BASE-N)`,
      en: `[Random #${seed % 1000}] Bitwise ${h1Str} ${opName} ${h2Str} in BASE-N`,
    },
    sourceTag: { vi: 'Sinh tự động — Tin học ĐH', en: 'Procedurally Generated (CS)' },
    difficulty: 'basic',
    statementLatex: {
      vi: `Trong hệ HEX, tính giá trị thập phân của $\\text{${h1Str}}_{16} \\;\\text{${opName}}\\; \\text{${h2Str}}_{16}$.`,
      en: `In hexadecimal, compute the decimal result of $\\text{${h1Str}}_{16} \\;\\text{${opName}}\\; \\text{${h2Str}}_{16}$.`,
    },
    options,
    correctOption,
    trickSummary: {
      vi: 'Vào `MENU → 3 (BASE-N)` bấm `x^□` chọn HEX, dùng `OPTN` chèn toán tử bit và quan sát thanh ghi 32-bit trên Visual Inspector!',
      en: 'Switch to HEX with `x^□` in `BASE-N`, insert bitwise ops via `OPTN`, and inspect the 32-bit strip.',
    },
    steps: [
      {
        stepNumber: 1,
        title: { vi: `Mở BASE-N (HEX) & bấm ${h1Str} ${opName} ${h2Str}`, en: `Open BASE-N (HEX) & enter ${h1Str} ${opName} ${h2Str}` },
        explanation: { vi: `MENU → 3 → x^□ (HEX), nhập ${h1Str} → OPTN → ${isAnd ? '1 (AND)' : '2 (OR)'} → ${h2Str} → =.`, en: `Enter ${h1Str} ${opName} ${h2Str} in HEX.` },
        expectedKeys: [
          'KEY_MODE', 'KEY_3', 'KEY_POW',
          ...hexToKeys(h1),
          'KEY_OPTN', opKey,
          ...hexToKeys(h2),
          'KEY_EXE',
        ],
        expectedResultHint: { vi: `DEC: ${res} (Đáp án ${correctOption})`, en: `DEC: ${res} (Option ${correctOption})` },
        verifyMode: 'BASE_N',
        verifyOutputContains: String(res),
      },
    ],
  };
}

/**
 * Generates a fresh, mathematically verified bilingual MathProblem with exact expectedKeys.
 */
export function generateProceduralProblem(templateId?: string, seedInput?: number): MathProblem {
  const seed = seedInput ?? (Date.now() ^ Math.floor(Math.random() * 0xffffff)) >>> 0;
  const rng = mulberry32(seed);
  const chosenId = templateId ?? pick(rng, PROCEDURAL_TEMPLATES).id;

  switch (chosenId) {
    case 'hs-cubic-extrema':
      return genHsCubicExtrema(rng, seed);
    case 'hs-ineq-quad':
      return genHsIneqQuad(rng, seed);
    case 'hs-complex-mul':
      return genHsComplexMul(rng, seed);
    case 'hs-vector-cross':
      return genHsVectorCross(rng, seed);
    case 'hs-integral-poly':
      return genHsIntegralPoly(rng, seed);
    case 'uni-matrix-det':
      return genUniMatrixDet(rng, seed);
    case 'uni-eqn-sys3':
      return genUniEqnSys3(rng, seed);
    case 'uni-dist-binom':
      return genUniDistBinom(rng, seed);
    case 'uni-limit-00':
      return genUniLimit00(rng, seed);
    case 'uni-basen-bitwise':
      return genUniBaseNBitwise(rng, seed);
    default:
      return genHsCubicExtrema(rng, seed);
  }
}
