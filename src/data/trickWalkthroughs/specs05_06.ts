import type { TrickWalkthroughSpec } from './types';

/**
 * Guided walkthrough specs for Part 5 (Oxyz #67-#80) & Part 6 (Algebra & Stat #81-#92).
 */
export const SPECS_05_06: Record<string, TrickWalkthroughSpec> = {
  'trick-67-oxyz-cross-normal': {
    statementLatex: {
      vi: 'Trong $Oxyz$, cho $\\vec{u} = (1; 2; 0)$ và $\\vec{v} = (0; 1; 3)$. Dùng chế độ VECTOR tính tích có hướng $[\\vec{u}, \\vec{v}]$ làm véc-tơ pháp tuyến.',
      en: 'In $Oxyz$, given $\\vec{u} = (1, 2, 0)$ and $\\vec{v} = (0, 1, 3)$, compute the cross product $\\vec{u} \\times \\vec{v}$ in VECTOR mode.',
    },
    options: ['(6; -3; 1)', '(6; 3; 1)', '(-6; 3; -1)', '(2; -3; 1)'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Vào VECTOR định nghĩa VctA = (1, 2, 0) và VctB = (0, 1, 3)', en: 'Define VctA = (1, 2, 0) and VctB = (0, 1, 3) in VECTOR' },
        explanation: {
          vi: 'Bấm `MENU → 5 → 1 → 3`, nhập `1 = 2 = 0 =`. Tiếp tục bấm `OPTN → 1 → 2 → 3` nhập `0 = 1 = 3 =`.',
          en: 'Press `MENU → 5 → 1 → 3`, enter `1 = 2 = 0 =`. Then `OPTN → 1 → 2 → 3` and enter `0 = 1 = 3 =`.',
        },
        keys: 'M_VECTOR 1 3 1 EXE 2 EXE 0 EXE VCT_DEF 2 3 0 EXE 1 EXE 3 EXE',
        hint: { vi: 'Đã lưu VctA = (1,2,0) và VctB = (0,1,3)', en: 'Saved VctA = (1,2,0) and VctB = (0,1,3)' },
        verifyMode: 'VECTOR',
      },
      {
        title: { vi: 'Tính tích có hướng VctA × VctB', en: 'Compute cross product VctA × VctB' },
        explanation: {
          vi: 'Bấm `AC` sang màn tính, bấm `OPTN → 3` (VctA), phím `×`, `OPTN → 4` (VctB), rồi `=`.',
          en: 'Press `AC`, then `OPTN → 3` (VctA), `×`, `OPTN → 4` (VctB), and `=`.',
        },
        keys: 'AC VCT_A * VCT_B EXE',
        hint: { vi: 'VctA × VctB = (6; −3; 1) (Đáp án A)', en: 'VctA × VctB = (6, −3, 1) (Option A)' },
        verifyMode: 'VECTOR',
        verifyOutputContains: '6',
      },
    ],
  },

  'trick-68-vdc-oxyz-skew-dist': {
    statementLatex: {
      vi: 'Hai đường thẳng chéo nhau có VTCP $\\vec{u}_1 = (1; 0; 0)$, $\\vec{u}_2 = (0; 1; 0)$ và véc-tơ nối $\\overrightarrow{AB} = (0; 0; 3)$. Tính khoảng cách $d = \\frac{|[\\vec{u}_1, \\vec{u}_2] \\cdot \\overrightarrow{AB}|}{|[\\vec{u}_1, \\vec{u}_2]|}$.',
      en: 'Two skew lines have directions $\\vec{u}_1=(1,0,0)$, $\\vec{u}_2=(0,1,0)$ and connecting vector $\\overrightarrow{AB}=(0,0,3)$. Compute skew distance $d$.',
    },
    options: ['3', '1', '2', '\\sqrt{3}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập VctA, VctB, VctC trong VECTOR', en: 'Define VctA, VctB, VctC in VECTOR' },
        explanation: {
          vi: 'Vào `MENU → 5`, nhập $VctA = (1,0,0)$, $VctB = (0,1,0)$, $VctC = (0,0,3)$.',
          en: 'Open `MENU → 5`, define $VctA=(1,0,0)$, $VctB=(0,1,0)$, $VctC=(0,0,3)$.',
        },
        keys: 'M_VECTOR 1 3 1 EXE 0 EXE 0 EXE VCT_DEF 2 3 0 EXE 1 EXE 0 EXE VCT_DEF 3 3 0 EXE 0 EXE 3 EXE',
        hint: { vi: 'Đã lưu 3 véc-tơ 3D', en: 'All three 3D vectors saved' },
        verifyMode: 'VECTOR',
      },
      {
        title: { vi: 'Bấm 1 dòng hỗn tạp |(VctA×VctB)·VctC| ÷ |VctA×VctB|', en: 'Evaluate |(VctA×VctB)·VctC| ÷ |VctA×VctB|' },
        explanation: {
          vi: 'Bấm `AC`, tính `(VctA × VctB) · VctC = 3` (vì $|\\vec{u}_1 \\times \\vec{u}_2| = 1$, khoảng cách bằng $3$).',
          en: 'Press `AC` and evaluate `(VctA × VctB) · VctC = 3` (since $|\\vec{u}_1 \\times \\vec{u}_2| = 1$, distance is $3$).',
        },
        keys: 'AC ( VCT_A * VCT_B ) VDOT VCT_C EXE',
        hint: { vi: 'd = 3 (Đáp án A)', en: 'd = 3 (Option A)' },
        verifyMode: 'VECTOR',
        verifyOutputContains: '3',
      },
    ],
  },

  'trick-69-oxyz-point-line-dist': {
    statementLatex: {
      vi: 'Tính khoảng cách từ điểm $M$ đến đường thẳng $\\Delta$ biết $\\overrightarrow{AM} = (0; 3; 4)$ và VTCP $\\vec{u} = (1; 0; 0)$ bằng $\\frac{|\\overrightarrow{AM} \\times \\vec{u}|}{|\\vec{u}|}$.',
      en: 'Find point-to-line distance given $\\overrightarrow{AM} = (0, 3, 4)$ and direction $\\vec{u} = (1, 0, 0)$ via $|\\overrightarrow{AM} \\times \\vec{u}| / |\\vec{u}|$.',
    },
    options: ['5', '4', '3', '7'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập VctA = (0, 3, 4) và VctB = (1, 0, 0)', en: 'Define VctA = (0, 3, 4) and VctB = (1, 0, 0)' },
        explanation: {
          vi: 'Vào `MENU → 5`, định nghĩa $VctA = (0,3,4)$ và $VctB = (1,0,0)$.',
          en: 'Open `MENU → 5`, define $VctA = (0,3,4)$ and $VctB = (1,0,0)$.',
        },
        keys: 'M_VECTOR 1 3 0 EXE 3 EXE 4 EXE VCT_DEF 2 3 1 EXE 0 EXE 0 EXE',
        hint: { vi: 'VctA, VctB sẵn sàng', en: 'VctA, VctB ready' },
        verifyMode: 'VECTOR',
      },
      {
        title: { vi: 'Bấm Abs(VctA × VctB) ÷ Abs(VctB)', en: 'Evaluate Abs(VctA × VctB) ÷ Abs(VctB)' },
        explanation: {
          vi: 'Bấm `AC`, tính `Abs(VctA × VctB) ÷ Abs(VctB) = 5`.',
          en: 'Press `AC` and evaluate `Abs(VctA × VctB) ÷ Abs(VctB) = 5`.',
        },
        keys: 'AC ABS VCT_A * VCT_B ) / ABS VCT_B ) EXE',
        hint: { vi: 'Khoảng cách d = 5 (Đáp án A)', en: 'Distance d = 5 (Option A)' },
        verifyMode: 'VECTOR',
        verifyOutputContains: '5',
      },
    ],
  },

  'trick-70-vdc-oxyz-coordinatize': {
    statementLatex: {
      vi: 'Tọa độ hóa hình chóp $S.ABC$ có $SA, AB, AC$ đôi một vuông góc: $A(0;0;0), B(2;0;0), C(0;2;0), S(0;0;2)$. Tính tích có hướng $\\overrightarrow{SB} \\times \\overrightarrow{SC}$ để tìm pháp tuyến $(SBC)$.',
      en: 'Coordinatize pyramid $S.ABC$ with $B(2,0,0), C(0,2,0), S(0,0,2)$. Compute normal $\\overrightarrow{SB} \\times \\overrightarrow{SC}$ of plane $(SBC)$.',
    },
    options: ['(4; 4; 4)', '(2; 2; 2)', '(4; -4; 4)', '(0; 4; 4)'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập SB = (2, 0, −2) và SC = (0, 2, −2) vào VECTOR', en: 'Enter SB = (2, 0, −2) and SC = (0, 2, −2) in VECTOR' },
        explanation: {
          vi: 'Vào `MENU → 5`, nhập $VctA = (2,0,-2)$ và $VctB = (0,2,-2)$.',
          en: 'Open `MENU → 5`, define $VctA = (2,0,-2)$ and $VctB = (0,2,-2)$.',
        },
        keys: 'M_VECTOR 1 3 2 EXE 0 EXE -2 EXE VCT_DEF 2 3 0 EXE 2 EXE -2 EXE',
        hint: { vi: 'Đã lưu 2 véc-tơ chỉ phương mặt (SBC)', en: 'Saved 2 spanning vectors of (SBC)' },
        verifyMode: 'VECTOR',
      },
      {
        title: { vi: 'Tính VctA × VctB = (4; 4; 4)', en: 'Compute VctA × VctB = (4, 4, 4)' },
        explanation: {
          vi: 'Bấm `AC`, tính `VctA × VctB = (4; 4; 4)` (rút gọn $(1; 1; 1)$) → mặt phẳng $x + y + z - 2 = 0$.',
          en: 'Press `AC` and compute `VctA × VctB = (4, 4, 4)` → normal $(1,1,1)$ for plane $x+y+z-2=0$.',
        },
        keys: 'AC VCT_A * VCT_B EXE',
        hint: { vi: 'Pháp tuyến (4; 4; 4) (Đáp án A)', en: 'Normal (4, 4, 4) (Option A)' },
        verifyMode: 'VECTOR',
        verifyOutputContains: '4',
      },
    ],
  },

  'trick-71-vdc-oxyz-circumsphere-eqn4': {
    statementLatex: {
      vi: 'Tìm tâm $I(a; b; c)$ mặt cầu qua $O(0;0;0), A(2;0;0), B(0;4;0), C(0;0;6)$ bằng hệ 4 ẩn EQN ($2ax+2by+2cz+d = x^2+y^2+z^2$).',
      en: 'Find circumsphere center $I(a,b,c)$ through $O(0,0,0), A(2,0,0), B(0,4,0), C(0,0,6)$ via 4-unknown EQN.',
    },
    options: ['I(1; 2; 3)', 'I(2; 4; 6)', 'I(1; 1; 3)', 'I(-1; -2; -3)'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở Hệ 4 ẩn trong EQN và nhập 4 phương trình điểm', en: 'Open 4-unknown EQN and enter the 4 point equations' },
        explanation: {
          vi: 'Mở `MENU → 9 → 1 → 4`. Nhập 4 hàng: `(0,0,0,1|0)`, `(4,0,0,1|4)`, `(0,8,0,1|16)`, `(0,0,12,1|36)`.',
          en: 'Open `MENU → 9 → 1 → 4`. Enter 4 rows: `(0,0,0,1|0)`, `(4,0,0,1|4)`, `(0,8,0,1|16)`, `(0,0,12,1|36)`.',
        },
        keys: 'M_EQN 1 4 0 EXE 0 EXE 0 EXE 1 EXE 0 EXE 4 EXE 0 EXE 0 EXE 1 EXE 4 EXE 0 EXE 8 EXE 0 EXE 1 EXE 16 EXE 0 EXE 0 EXE 12 EXE 1 EXE 36 EXE',
        hint: { vi: 'a = 1, b = 2, c = 3, d = 0 → I(1; 2; 3) (Đáp án A)', en: 'a = 1, b = 2, c = 3, d = 0 → I(1, 2, 3) (Option A)' },
        verifyMode: 'EQN',
        verifyOutputContains: '1',
      },
    ],
  },

  'trick-72-oxyz-tetrahedron-volume': {
    statementLatex: {
      vi: 'Tính thể tích tứ diện $OABC$ với $\\overrightarrow{OA}=(2;0;0)$, $\\overrightarrow{OB}=(0;3;0)$, $\\overrightarrow{OC}=(0;0;6)$ bằng $V = \\frac{1}{6}|[\\vec{a}, \\vec{b}]\\cdot \\vec{c}|$.',
      en: 'Compute volume of tetrahedron $OABC$ with edges $(2,0,0)$, $(0,3,0)$, $(0,0,6)$ using $V = \\frac{1}{6}|(\\vec{a}\\times\\vec{b})\\cdot\\vec{c}|$.',
    },
    options: ['6', '12', '18', '36'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập 3 cạnh VctA, VctB, VctC trong VECTOR', en: 'Define edge vectors VctA, VctB, VctC in VECTOR' },
        explanation: {
          vi: 'Vào `MENU → 5`, nhập $VctA=(2,0,0)$, $VctB=(0,3,0)$, $VctC=(0,0,6)$.',
          en: 'Open `MENU → 5`, enter $VctA=(2,0,0)$, $VctB=(0,3,0)$, $VctC=(0,0,6)$.',
        },
        keys: 'M_VECTOR 1 3 2 EXE 0 EXE 0 EXE VCT_DEF 2 3 0 EXE 3 EXE 0 EXE VCT_DEF 3 3 0 EXE 0 EXE 6 EXE',
        hint: { vi: 'Đã lưu đủ 3 véc-tơ cạnh', en: 'All 3 edge vectors stored' },
        verifyMode: 'VECTOR',
      },
      {
        title: { vi: 'Tính tích hỗn tạp ÷ 6 = 6', en: 'Compute triple scalar product ÷ 6 = 6' },
        explanation: {
          vi: 'Bấm `AC`, tính `((VctA × VctB) · VctC) ÷ 6 = 6`.',
          en: 'Press `AC` and compute `((VctA × VctB) · VctC) ÷ 6 = 6`.',
        },
        keys: 'AC ( ( VCT_A * VCT_B ) VDOT VCT_C ) / 6 EXE',
        hint: { vi: 'V = 6 (Đáp án A)', en: 'V = 6 (Option A)' },
        verifyMode: 'VECTOR',
        verifyOutputContains: '6',
      },
    ],
  },

  'trick-73-oxyz-angles-vector': {
    statementLatex: {
      vi: 'Tính góc (độ) giữa hai véc-tơ $\\vec{u} = (1; 1; 0)$ và $\\vec{v} = (1; 0; 1)$ trong chế độ VECTOR bằng `Angle(VctA, VctB)`.',
      en: 'Compute the angle (degrees) between $\\vec{u} = (1, 1, 0)$ and $\\vec{v} = (1, 0, 1)$ using `Angle(VctA, VctB)` in VECTOR.',
    },
    options: ['60^\\circ', '45^\\circ', '90^\\circ', '30^\\circ'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Chuyển góc DEG và nhập VctA, VctB', en: 'Switch to DEG and enter VctA, VctB' },
        explanation: {
          vi: 'Bấm `SHIFT MENU 1` (DEG), vào `MENU → 5`, nhập $VctA=(1,1,0)$ và $VctB=(1,0,1)$.',
          en: 'Set `DEG`, open `MENU → 5`, enter $VctA=(1,1,0)$ and $VctB=(1,0,1)$.',
        },
        keys: 'DEG M_VECTOR 1 3 1 EXE 1 EXE 0 EXE VCT_DEF 2 3 1 EXE 0 EXE 1 EXE',
        hint: { vi: 'Đã lưu VctA, VctB ở chế độ DEG', en: 'Saved VctA, VctB in DEG mode' },
        verifyMode: 'VECTOR',
      },
      {
        title: { vi: 'Gọi lệnh Angle(VctA, VctB) qua OPTN → ▼ → 3', en: 'Call Angle(VctA, VctB) via OPTN → ▼ → 3' },
        explanation: {
          vi: 'Bấm `AC`, bấm `OPTN → ▼ → 3` (`Angle(`), chèn `VctA`, phẩy `SHIFT + )`, `VctB`, đóng ngoặc `)` rồi `=`.',
          en: 'Press `AC`, `OPTN → ▼ → 3` (`Angle(`), insert `VctA`, comma, `VctB`, `)`, and `=`.',
        },
        keys: 'AC VANGLE VCT_A COMMA VCT_B ) EXE',
        hint: { vi: 'Angle = 60° (Đáp án A)', en: 'Angle = 60° (Option A)' },
        verifyMode: 'VECTOR',
        verifyOutputContains: '60',
      },
    ],
  },

  'trick-74-oxyz-proj-plane': {
    statementLatex: {
      vi: 'Tìm tham số $t = -\\frac{ax_0+by_0+cz_0+d}{a^2+b^2+c^2}$ để chiếu $M(3; 1; 2)$ lên mặt phẳng $(P): x + 2y + 2z - 2 = 0$.',
      en: 'Compute projection parameter $t = -\\frac{ax_0+by_0+cz_0+d}{a^2+b^2+c^2}$ of $M(3,1,2)$ onto $(P): x + 2y + 2z - 2 = 0$.',
    },
    options: ['t = -\\frac{7}{9}', 't = \\frac{7}{9}', 't = -1', 't = -\\frac{5}{9}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính tham số t trong 1 dòng phân số', en: 'Compute parameter t in one fraction' },
        explanation: {
          vi: 'Vào `COMP`, bấm $-\\frac{1\\cdot 3 + 2\\cdot 1 + 2\\cdot 2 - 2}{1^2 + 2^2 + 2^2} = -\\frac{7}{9}$. Từ đó $H = M + t\\vec{n}$.',
          en: 'In `COMP`, compute $-\\frac{3 + 2 + 4 - 2}{1^2 + 2^2 + 2^2} = -\\frac{7}{9}$. Then $H = M + t\\vec{n}$.',
        },
        keys: 'M_COMP AC NEG FRAC 3 + 2 * 1 + 2 * 2 - 2 RIGHT 1 SQR + 2 SQR + 2 SQR RIGHT EXE',
        hint: { vi: 't = −7/9 ≈ −0.777778 (Đáp án A)', en: 't = −7/9 ≈ −0.777778 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '-0.7777',
      },
    ],
  },

  'trick-75-oxyz-proj-line': {
    statementLatex: {
      vi: 'Cho $M(2; 3; 0)$ và đường thẳng $d$ qua $A(0; 0; 0)$ có VTCP $\\vec{u} = (1; 1; 0)$. Tính tham số hình chiếu $t = \\frac{\\overrightarrow{AM}\\cdot\\vec{u}}{|\\vec{u}|^2}$.',
      en: 'For $M(2,3,0)$ and line $d$ through $O$ with direction $\\vec{u}=(1,1,0)$, compute projection parameter $t = \\frac{\\overrightarrow{AM}\\cdot\\vec{u}}{|\\vec{u}|^2}$.',
    },
    options: ['t = \\frac{5}{2}', 't = 2', 't = 3', 't = \\frac{3}{2}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính t = (2·1 + 3·1 + 0)/(1² + 1²)', en: 'Compute t = (2·1 + 3·1 + 0)/(1² + 1²)' },
        explanation: {
          vi: 'Vào `COMP`, bấm $\\frac{2\\cdot 1 + 3\\cdot 1}{1^2 + 1^2} = \\frac{5}{2}$. Suy ra hình chiếu $H(2.5; 2.5; 0)$.',
          en: 'In `COMP`, compute $\\frac{2 + 3}{1^2 + 1^2} = \\frac{5}{2}$. Thus foot $H(2.5, 2.5, 0)$.',
        },
        keys: 'M_COMP AC FRAC 2 * 1 + 3 * 1 RIGHT 1 SQR + 1 SQR RIGHT EXE',
        hint: { vi: 't = 5/2 = 2.5 (Đáp án A)', en: 't = 5/2 = 2.5 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '2.5',
      },
    ],
  },

  'trick-76-vdc-oxyz-circumcenter-3d': {
    statementLatex: {
      vi: 'Tìm tâm đường tròn ngoại tiếp tam giác vuông $O(0;0;0), A(4;0;0), B(0;6;0)$ trong $Oxy$ ($z=0$) bằng hệ 3 ẩn EQN ($x=2, y=3, z=0$).',
      en: 'Find circumcenter of right triangle $O(0,0,0), A(4,0,0), B(0,6,0)$ via 3-unknown EQN ($2x=4, 2y=6, z=0$).',
    },
    options: ['I(2; 3; 0)', 'I(4; 6; 0)', 'I(2; 2; 0)', 'I(1; 3; 0)'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Giải hệ 3 ẩn EQN (IA²=IO², IB²=IO², thuộc mp z=0)', en: 'Solve 3-unknown EQN for circumcenter' },
        explanation: {
          vi: 'Mở `MENU → 9 → 1 → 3`, nhập 3 hàng: `(2, 0, 0 | 4)`, `(0, 2, 0 | 6)`, `(0, 0, 1 | 0)`.',
          en: 'Open `MENU → 9 → 1 → 3`, enter rows `(2,0,0|4)`, `(0,2,0|6)`, `(0,0,1|0)`.',
        },
        keys: 'M_EQN 1 3 2 EXE 0 EXE 0 EXE 4 EXE 0 EXE 2 EXE 0 EXE 6 EXE 0 EXE 0 EXE 1 EXE 0 EXE',
        hint: { vi: 'x = 2, y = 3, z = 0 → I(2; 3; 0) (Đáp án A)', en: 'x = 2, y = 3, z = 0 → I(2, 3, 0) (Option A)' },
        verifyMode: 'EQN',
        verifyOutputContains: '2',
      },
    ],
  },

  'trick-77-vdc-oxyz-common-perp': {
    statementLatex: {
      vi: 'Giải hệ 2 ẩn $(t, t\')$ từ điều kiện vuông góc chung: $\\begin{cases} 2t - t\' = 1 \\\\ -t + 2t\' = 4 \\end{cases}$ trong EQN để tìm chân đoạn vuông góc chung.',
      en: 'Solve the common-perpendicular system $\\begin{cases} 2t - t\' = 1 \\\\ -t + 2t\' = 4 \\end{cases}$ in 2-variable EQN.',
    },
    options: ['t = 2,\\; t\' = 3', 't = 3,\\; t\' = 2', 't = 1,\\; t\' = 1', 't = -2,\\; t\' = 3'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở EQN hệ 2 ẩn và nhập (2, −1, 1) & (−1, 2, 4)', en: 'Open 2-var EQN and enter (2, −1, 1) & (−1, 2, 4)' },
        explanation: {
          vi: 'Bấm `MENU → 9 → 1 → 2`, nhập `2 = -1 = 1 = -1 = 2 = 4 =`. Thu ngay $t = 2, t\' = 3$.',
          en: 'Press `MENU → 9 → 1 → 2`, enter `2 = -1 = 1 = -1 = 2 = 4 =`. Gets $t = 2, t\' = 3$.',
        },
        keys: 'M_EQN 1 2 2 EXE -1 EXE 1 EXE -1 EXE 2 EXE 4 EXE',
        hint: { vi: 't = 2, t\' = 3 (Đáp án A)', en: 't = 2, t\' = 3 (Option A)' },
        verifyMode: 'EQN',
        verifyOutputContains: '2',
      },
    ],
  },

  'trick-78-oxyz-sphere-plane-circle': {
    statementLatex: {
      vi: 'Mặt cầu bán kính $R = 5$ bị mặt phẳng cắt với khoảng cách từ tâm $d = 3$. Tính bán kính đường tròn giao tuyến $r = \\sqrt{R^2 - d^2}$.',
      en: 'A sphere of radius $R = 5$ is cut by a plane at distance $d = 3$. Compute intersection circle radius $r = \\sqrt{R^2 - d^2}$.',
    },
    options: ['4', '3', '\\sqrt{34}', '2'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính √(5² − 3²) trong COMP', en: 'Evaluate √(5² − 3²) in COMP' },
        explanation: {
          vi: 'Vào `COMP`, bấm `√(5² − 3²) = 4`.',
          en: 'In `COMP`, compute `√(5² − 3²) = 4`.',
        },
        keys: 'M_COMP AC SQRT 5 SQR - 3 SQR RIGHT EXE',
        hint: { vi: 'r = 4 (Đáp án A)', en: 'r = 4 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '4',
      },
    ],
  },

  'trick-79-vdc-oxyz-moving-point-table': {
    statementLatex: {
      vi: 'Điểm động $M(t; 0; 0)$ chạy trên trục Ox, với $A(0; 1; 0)$ và $B(2; 1; 0)$. Tìm $\\min(MA + MB)$ bằng quét $\\sqrt{t^2+1} + \\sqrt{(t-2)^2+1}$ trong TABLE.',
      en: 'For $M(t,0,0)$ on Ox with $A(0,1,0), B(2,1,0)$, minimize $MA + MB = \\sqrt{t^2+1} + \\sqrt{(t-2)^2+1}$ in TABLE.',
    },
    options: ['2\\sqrt{2} \\approx 2.828', '2', '3', '\\sqrt{5}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Quét √(X²+1) + √((X−2)²+1) trên [0; 2] bước 0.5', en: 'Scan √(X²+1) + √((X−2)²+1) on [0; 2] step 0.5' },
        explanation: {
          vi: 'Vào `TABLE`, nhập $\\sqrt{X^2+1} + \\sqrt{(X-2)^2+1}$, quét `0..2` bước `0.5`. Đọc ngay `MIN ≈ 2.8284 = 2√2` tại $t = 1$.',
          en: 'Open `TABLE`, enter $\\sqrt{X^2+1} + \\sqrt{(X-2)^2+1}$, scan `0..2` step `0.5`. Read `MIN ≈ 2.8284 = 2√2` at $t = 1$.',
        },
        keys: 'M_TABLE SQRT X SQR + 1 RIGHT + SQRT ( X - 2 ) SQR + 1 RIGHT EXE EXE 0 EXE 2 EXE 0.5 EXE',
        hint: { vi: 'MIN ≈ 2.8284 = 2√2 tại t = 1 (Đáp án A)', en: 'MIN ≈ 2.8284 = 2√2 at t = 1 (Option A)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MIN:2.828',
      },
    ],
  },

  'trick-80-vdc-oxyz-barycenter': {
    statementLatex: {
      vi: 'Cho $A(1; 0; 0), B(4; 0; 0)$. Tìm hoành độ tâm tỉ cự $I$ tối ưu $MA^2 + 2MB^2$ theo công thức $x_I = \\frac{1\\cdot x_A + 2\\cdot x_B}{1 + 2}$.',
      en: 'Given $A(1,0,0)$ and $B(4,0,0)$, find the barycenter x-coordinate minimizing $MA^2 + 2MB^2$: $x_I = \\frac{1\\cdot 1 + 2\\cdot 4}{1 + 2}$.',
    },
    options: ['3', '2.5', '2', '3.5'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính trọng tâm có trọng số (1·1 + 2·4)/(1 + 2)', en: 'Compute weighted barycenter (1·1 + 2·4)/(1 + 2)' },
        explanation: {
          vi: 'Vào `COMP`, bấm $\\frac{1 + 2\\times 4}{1 + 2} = 3$.',
          en: 'In `COMP`, evaluate $\\frac{1 + 2\\times 4}{1 + 2} = 3$.',
        },
        keys: 'M_COMP AC FRAC 1 + 2 * 4 RIGHT 1 + 2 RIGHT EXE',
        hint: { vi: 'x_I = 3 (Đáp án A)', en: 'x_I = 3 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '3',
      },
    ],
  },

  'trick-81-comb-prob-1line': {
    statementLatex: {
      vi: 'Chọn ngẫu nhiên $3$ quả cầu từ hộp có $5$ bi đỏ và $4$ bi xanh. Tính xác suất chọn được đúng $2$ đỏ và $1$ xanh bằng 1 dòng $\\frac{C_5^2 \\cdot C_4^1}{C_9^3}$.',
      en: 'Draw $3$ balls from $5$ red and $4$ blue. Compute the probability of $2$ red and $1$ blue in one line via $\\frac{\\binom{5}{2}\\binom{4}{1}}{\\binom{9}{3}}$.',
    },
    options: ['\\frac{10}{21}', '\\frac{5}{21}', '\\frac{11}{21}', '\\frac{4}{9}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm 1 dòng phân số tổ hợp (5C2 × 4C1) / (9C3)', en: 'Compute (5C2 × 4C1) / (9C3) in one fraction' },
        explanation: {
          vi: 'Vào `COMP`, bấm phân số `□/□`, tử nhập `5 SHIFT ÷ 2 × 4 SHIFT ÷ 1`, mẫu nhập `9 SHIFT ÷ 3`, nhấn `=`.',
          en: 'In `COMP`, open fraction, numerator `5 nCr 2 × 4 nCr 1`, denominator `9 nCr 3`, press `=`.',
        },
        keys: 'M_COMP AC FRAC 5 NCR 2 * 4 NCR 1 RIGHT 9 NCR 3 RIGHT EXE',
        hint: { vi: 'P = 10/21 ≈ 0.47619 (Đáp án A)', en: 'P = 10/21 ≈ 0.47619 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '\\frac{10}{21}',
      },
    ],
  },

  'trick-82-newton-binomial-table': {
    statementLatex: {
      vi: 'Tìm hệ số của số hạng thứ $k$ trong khai triển $(1 + 2x)^5$ bằng cách quét $C_5^k \\cdot 2^k$ với $k = 0..5$ trong TABLE (tìm hệ số lớn nhất).',
      en: 'Scan binomial coefficients $\\binom{5}{k} 2^k$ for $k = 0..5$ in TABLE to find the largest coefficient of $(1 + 2x)^5$.',
    },
    options: ['80', '40', '32', '10'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Quét (5CX) × 2^X với X từ 0 đến 5 trong TABLE', en: 'Scan (5CX) × 2^X for X = 0..5 in TABLE' },
        explanation: {
          vi: 'Mở `TABLE`, nhập `(5 C X) × 2^X`, quét `0..5` bước `1`. Đọc ngay hệ số lớn nhất `MAX = 80` (tại $k = 3$ và $k = 4$).',
          en: 'Open `TABLE`, enter `(5 nCr X) × 2^X`, scan `0..5` step `1`. Read `MAX = 80` directly!',
        },
        keys: 'M_TABLE ( 5 NCR X ) * 2 POW X RIGHT EXE EXE 0 EXE 5 EXE 1 EXE',
        hint: { vi: 'Hệ số lớn nhất MAX = 80 (Đáp án A)', en: 'Largest coefficient MAX = 80 (Option A)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MAX:80|MIN:1',
      },
    ],
  },

  'trick-83-bayes-cond-prob-ct2018': {
    statementLatex: {
      vi: 'Hai phân xưởng sản xuất $60\\%$ và $40\\%$ sản lượng với tỉ lệ phế phẩm $2\\%$ và $5\\%$. Tính xác suất Bayes $P(A_1|B) = \\frac{0.6\\cdot 0.02}{0.6\\cdot 0.02 + 0.4\\cdot 0.05}$.',
      en: 'Two lines produce $60\\%$ and $40\\%$ of output with defect rates $2\\%$ and $5\\%$. Compute Bayes posterior $P(A_1|B) = \\frac{0.6\\cdot 0.02}{0.6\\cdot 0.02 + 0.4\\cdot 0.05}$.',
    },
    options: ['\\frac{3}{8}', '\\frac{5}{8}', '\\frac{1}{2}', '\\frac{2}{5}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm 1 dòng phân số Bayes trong COMP', en: 'Compute Bayes fraction in one line' },
        explanation: {
          vi: 'Vào `COMP`, nhập $\\frac{0.6\\times 0.02}{0.6\\times 0.02 + 0.4\\times 0.05} = \\frac{3}{8} = 0.375$.',
          en: 'In `COMP`, evaluate $\\frac{0.6\\times 0.02}{0.6\\times 0.02 + 0.4\\times 0.05} = \\frac{3}{8} = 0.375$.',
        },
        keys: 'M_COMP AC FRAC 0.6 * 0.02 RIGHT 0.6 * 0.02 + 0.4 * 0.05 RIGHT EXE',
        hint: { vi: 'P(A₁|B) = 3/8 = 0.375 (Đáp án A)', en: 'P(A₁|B) = 3/8 = 0.375 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '0.375',
      },
    ],
  },

  'trick-84-stat-grouped-ct2018': {
    statementLatex: {
      vi: 'Dùng chế độ STAT 1 biến ghép nhóm (`MENU → 6 → 6`) trên bảng mẫu chuẩn $[10;20):4$, $[20;30):8$, $[30;40):5$, $[40;50):3$ để tính số trung bình $\\bar{x}$.',
      en: 'Use Grouped 1-Var STAT (`MENU → 6 → 6`) on intervals $[10,20):4$, $[20,30):8$, $[30,40):5$, $[40,50):3$ to compute mean $\\bar{x}$.',
    },
    options: ['28.5', '25.0', '30.0', '27.5'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở STAT chọn 6: 1 biến ghép nhóm [a; b)', en: 'Open STAT and select 6: Grouped 1-Var [a, b)' },
        explanation: {
          vi: 'Bấm `MENU → 6 → 6`. Bảng dữ liệu 4 lớp ghép nhóm đã sẵn sàng, bấm `OPTN → 2` để tính ngay toàn bộ đặc trưng.',
          en: 'Press `MENU → 6 → 6`. Then press `OPTN → 2` to compute all grouped summary statistics.',
        },
        keys: 'M_STAT 6 ST_CALC',
        hint: { vi: 'n = 20, x̄ = 28.5 (Đáp án A)', en: 'n = 20, x̄ = 28.5 (Option A)' },
        verifyMode: 'STAT',
        verifyOutputContains: 'n=20 mean=28.5',
      },
    ],
  },

  'trick-85-vdc-factor-quartic-complex': {
    statementLatex: {
      vi: 'Phân tích $x^4 + 4 = 0$ bằng EQN bậc 4 để đọc cặp nghiệm phức liên hợp $1 \\pm i$ và $-1 \\pm i$, suy ra nhân tử $(x^2 - 2x + 2)(x^2 + 2x + 2)$.',
      en: 'Solve $x^4 + 4 = 0$ in degree-4 EQN to obtain conjugate pairs $1 \\pm i, -1 \\pm i$ and factor into $(x^2-2x+2)(x^2+2x+2)$.',
    },
    options: ['(x^2 - 2x + 2)(x^2 + 2x + 2)', '(x^2 + 2)^2', '(x^2 - 2)(x^2 + 2)', '(x^2 - x + 2)(x^2 + x + 2)'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Giải x⁴ + 4 = 0 trong EQN bậc 4', en: 'Solve x⁴ + 4 = 0 in degree-4 EQN' },
        explanation: {
          vi: 'Mở `MENU → 9 → 2 → 4`, nhập `1 = 0 = 0 = 0 = 4 =`. Đọc nghiệm $1 \\pm i$ (tổng $S=2$, tích $P=2 \\implies x^2 - 2x + 2$).',
          en: 'Open `MENU → 9 → 2 → 4`, enter `1 = 0 = 0 = 0 = 4 =`. Conjugate roots $1 \\pm i$ give factor $x^2 - 2x + 2$.',
        },
        keys: 'M_EQN 2 4 1 EXE 0 EXE 0 EXE 0 EXE 4 EXE',
        hint: { vi: 'Nghiệm phức ±1 ± i → (x²−2x+2)(x²+2x+2) (Đáp án A)', en: 'Complex roots ±1 ± i → (x²−2x+2)(x²+2x+2) (Option A)' },
        verifyMode: 'EQN',
        verifyOutputContains: '1 + i',
      },
    ],
  },

  'trick-86-binomial-dist-hs': {
    statementLatex: {
      vi: 'Tung đồng xu cân đối $n = 10$ lần ($p = 0.5$). Dùng DIST Binomial PD (`MENU → 7 → 4`) tính xác suất được đúng $k = 5$ mặt ngửa.',
      en: 'Flip a fair coin $n = 10$ times ($p = 0.5$). Use DIST Binomial PD (`MENU → 7 → 4`) to compute $P(X = 5)$.',
    },
    options: ['0.2461', '0.5000', '0.1230', '0.3125'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở DIST → 4 (Binomial PD) và nhập k = 5, n = 10, p = 0.5', en: 'Open DIST → 4 (Binomial PD) and enter k = 5, n = 10, p = 0.5' },
        explanation: {
          vi: 'Bấm `MENU → 7 → 4`. Xóa trường `k` bằng `AC`, nhập `5 =`, giữ nguyên `n = 10` (`=`) và `p = 0.5` (`=`).',
          en: 'Press `MENU → 7 → 4`. Clear `k` with `AC`, type `5 =`, keep `n = 10` (`=`) and `p = 0.5` (`=`).',
        },
        keys: 'M_DIST 4 AC 5 EXE EXE EXE',
        hint: { vi: 'P(X = 5) ≈ 0.246094 (Đáp án A)', en: 'P(X = 5) ≈ 0.246094 (Option A)' },
        verifyMode: 'DIST',
        verifyOutputContains: '0.24609',
      },
    ],
  },

  'trick-87-trig-roots-table': {
    statementLatex: {
      vi: 'Đếm số nghiệm của phương trình lượng giác $\\sin(x) - 0.5 = 0$ trên $[0^\\circ; 360^\\circ]$ bằng đổi dấu TABLE (chế độ DEG, Step 30°).',
      en: 'Count roots of $\\sin(x) - 0.5 = 0$ on $[0^\\circ; 360^\\circ]$ via TABLE in DEG mode (Step 30°).',
    },
    options: ['2', '1', '3', '4'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Đổi DEG và quét sin(X) − 0.5 trên [0°; 360°] bước 30°', en: 'Set DEG and scan sin(X) − 0.5 on [0°; 360°] step 30°' },
        explanation: {
          vi: 'Bấm `DEG`, mở `TABLE`, nhập `sin(X) − 0.5`, quét `0..360` bước `30`. Bảng chạm đúng $0$ tại $30^\\circ$ và $150^\\circ$ → **2 nghiệm**.',
          en: 'Set `DEG`, open `TABLE`, enter `sin(X) − 0.5`, scan `0..360` step `30`. Exact zeros at $30^\\circ$ and $150^\\circ$ → **2 roots**.',
        },
        keys: 'DEG M_TABLE SIN X RIGHT - 0.5 EXE EXE 0 EXE 360 EXE 30 EXE',
        hint: { vi: 'MAX = 0.5, MIN = −1.5; nghiệm tại 30° và 150° (Đáp án A)', en: 'MAX = 0.5, MIN = −1.5; roots at 30° & 150° (Option A)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MAX:0.5|MIN:-1.5',
      },
    ],
  },

  'trick-88-recurrence-fixed-point': {
    statementLatex: {
      vi: 'Cho dãy truy hồi $u_1 = 2$, $u_{n+1} = 2u_n + 1$. Vào SPREADSHEET xem cột `A1..A5` và ô tổng `B1 = SUM(A1:A5)` (số hạng $u_5$).',
      en: 'For recurrence $u_1 = 2, u_{n+1} = 2u_n + 1$, enter SPREADSHEET to generate $u_1..u_5$ and read $u_5$.',
    },
    options: ['47', '23', '31', '95'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở SPREADSHEET, xóa bảng và lập dãy A1 = 2, A2:A5 = 2*A1+1', en: 'Open SPREADSHEET, clear, and fill A1 = 2, A2:A5 = 2*A1+1' },
        explanation: {
          vi: 'Bấm `MENU → Abs` vào SPREADSHEET, bấm `OPTN → 3` xóa bảng, nhập `2 =` vào `A1`. Sau đó mở `OPTN → 1` (Fill Formula), nhập `=2*A1+1`, xuống `▼` nhập `A2:A5`, rồi `=`.',
          en: 'Open `MENU → Abs`, clear via `OPTN → 3`, type `2 =` in `A1`. Open `OPTN → 1` (Fill Formula), type `=2*A1+1`, `▼`, `A2:A5`, then `=`.',
        },
        keys: 'M_SHEET SH_CLR 2 EXE SH_FILLF EQ 2 * A 1 + 1 DOWN A 2 SH_COLON A 5 EXE',
        hint: { vi: 'A1=2, A2=5, A3=11, A4=23, A5=47 (Đáp án A)', en: 'A1=2, A2=5, A3=11, A4=23, A5=47 (Option A)' },
        verifyMode: 'SPREADSHEET',
        verifyOutputContains: 'A5=47',
      },
    ],
  },

  'trick-89-telescoping-sigma': {
    statementLatex: {
      vi: 'Kiểm chứng công thức tổng $S_n = \\sum_{k=1}^n \\frac{1}{k(k+1)} = \\frac{n}{n+1}$ tại $n = 10$ bằng phím tổng $\\sum$.',
      en: 'Verify the telescoping sum $S_n = \\sum_{k=1}^n \\frac{1}{k(k+1)} = \\frac{n}{n+1}$ at $n = 10$ using $\\sum$.',
    },
    options: ['\\frac{10}{11}', '\\frac{9}{10}', '\\frac{11}{12}', '\\frac{1}{11}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm ∑(1/(X(X+1)), 1, 10) trong COMP', en: 'Evaluate ∑(1/(X(X+1)), 1, 10) in COMP' },
        explanation: {
          vi: 'Vào `COMP`, bấm `SHIFT + logₐ` (∑), nhập $\\frac{1}{X(X+1)}$, cận `1` đến `10`, rồi `=`. Máy trả ngay phân số $\\frac{10}{11}$!',
          en: 'In `COMP`, press `SHIFT + logₐ` (∑), enter $\\frac{1}{X(X+1)}$ from `1` to `10`, press `=`. Returns exact $\\frac{10}{11}$!',
        },
        keys: 'M_COMP AC SUM FRAC 1 RIGHT X ( X + 1 ) RIGHT RIGHT 1 RIGHT 10 RIGHT EXE',
        hint: { vi: 'S₁₀ = 10/11 (Đáp án A)', en: 'S₁₀ = 10/11 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '\\frac{10}{11}',
      },
    ],
  },

  'trick-90-vdc-inequality-verify': {
    statementLatex: {
      vi: 'Dùng chế độ VERIFY (`MENU → sin`) kiểm tra bất đẳng thức vô tỉ $\\sqrt{2} + \\sqrt{3} < \\sqrt{10}$ là Đúng hay Sai.',
      en: 'Use VERIFY mode (`MENU → sin`) to test whether $\\sqrt{2} + \\sqrt{3} < \\sqrt{10}$ is TRUE or FALSE.',
    },
    options: ['\\text{TRUE } (\\sqrt{2}+\\sqrt{3} < \\sqrt{10})', '\\text{FALSE}', '\\sqrt{2}+\\sqrt{3} = \\sqrt{10}', '\\sqrt{2}+\\sqrt{3} > 3.5'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở VERIFY, nhập √2 + √3 < √10 và bấm =', en: 'Open VERIFY, enter √2 + √3 < √10 and press =' },
        explanation: {
          vi: 'Bấm `MENU → sin` vào VERIFY, bấm `AC` xóa, nhập `√2 + √3`, chọn dấu `<` qua `OPTN → 4`, nhập `√10`, rồi bấm `=`.',
          en: 'Press `MENU → sin` for VERIFY, `AC` to clear, enter `√2 + √3`, pick `<` via `OPTN → 4`, enter `√10`, press `=`.',
        },
        keys: 'M_VERIFY AC SQRT 2 ) + SQRT 3 ) OPTN 4 SQRT 10 ) EXE',
        hint: { vi: 'Kết luận LCD: TRUE (Đáp án A)', en: 'LCD Verdict: TRUE (Option A)' },
        verifyMode: 'VERIFY',
        verifyOutputContains: 'TRUE',
      },
    ],
  },

  'trick-91-gcd-lcm-fact-numtheory': {
    statementLatex: {
      vi: 'Phân tích số $360$ ra thừa số nguyên tố bằng lệnh FACT (`SHIFT + Abs`) để đếm số ước nguyên dương $(3+1)(2+1)(1+1) = 24$.',
      en: 'Prime-factorize $360$ using FACT (`SHIFT + Abs`) to count its positive divisors $(3+1)(2+1)(1+1) = 24$.',
    },
    options: ['2^3 \\cdot 3^2 \\cdot 5', '2^2 \\cdot 3^3 \\cdot 5', '2^4 \\cdot 3 \\cdot 5', '2^3 \\cdot 3 \\cdot 5^2'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập 360 = rồi bấm SHIFT + Abs (FACT)', en: 'Enter 360 = then press SHIFT + Abs (FACT)' },
        explanation: {
          vi: 'Vào `COMP`, gõ `360 =`, sau đó bấm `SHIFT + Abs` để phân tích ngay thành $2^3 \\times 3^2 \\times 5$.',
          en: 'In `COMP`, type `360 =`, then press `SHIFT + Abs` (FACT) to display $2^3 \\times 3^2 \\times 5$.',
        },
        keys: 'M_COMP AC 360 EXE FACT',
        hint: { vi: 'FACT: 2³ × 3² × 5 (Đáp án A)', en: 'FACT: 2³ × 3² × 5 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '2^{3}',
      },
    ],
  },

  'trick-92-ratio-stoichiometry': {
    statementLatex: {
      vi: 'Giải tỉ lệ thức tam suất $3 : 4 = 9 : X$ trong chế độ RATIO (`MENU → log`) để tìm nhanh $X$.',
      en: 'Solve the proportion $3 : 4 = 9 : X$ in RATIO mode (`MENU → log`) to find $X$.',
    },
    options: ['12', '6.75', '15', '16'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở RATIO chọn dạng 2 (A:B = C:X) và nhập 3, 4, 9', en: 'Open RATIO option 2 (A:B = C:X) and enter 3, 4, 9' },
        explanation: {
          vi: 'Bấm `MENU → log → 2`, nhập `3 = 4 = 9 =`. Máy trả ngay $X = 12$.',
          en: 'Press `MENU → log → 2`, enter `3 = 4 = 9 =`. Immediately outputs $X = 12$.',
        },
        keys: 'M_RATIO 2 3 EXE 4 EXE 9 EXE',
        hint: { vi: 'X = 12 (Đáp án A)', en: 'X = 12 (Option A)' },
        verifyMode: 'RATIO',
        verifyOutputContains: 'X = 12',
      },
    ],
  },
};
