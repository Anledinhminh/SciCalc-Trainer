import type { TrickWalkthroughSpec } from './types';

/**
 * Guided walkthrough specs for Part 11 (CT2018 Toolkit #163-#174),
 * Part 12 (Uni LinAlg & Calc #175-#193), and Part 13 (Uni Stats/Econ/STEM #194-#212).
 */
export const SPECS_11_13: Record<string, TrickWalkthroughSpec> = {
  'trick-163-hs-hyperbolic-catenary': {
    statementLatex: {
      vi: 'Tính độ dài dây cáp Catenary $y = 10\\cosh(x/10)$ trên $[-10; 10]$ bằng $L = \\int_{-10}^{10} \\sqrt{1 + \\sinh^2(x/10)}\\,dx$ dùng `sinh(` (`OPTN → 1 → 1`).',
      en: 'Compute the catenary arc length of $y = 10\\cosh(x/10)$ on $[-10, 10]$ via $L = \\int_{-10}^{10} \\sqrt{1 + \\sinh^2(x/10)}\\,dx$ using `sinh(`. ',
    },
    options: ['23.504', '20.000', '27.183', '15.431'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm ∫₋₁₀¹⁰ √(1 + sinh(X/10)²) dx', en: 'Evaluate ∫₋₁₀¹⁰ √(1 + sinh(X/10)²) dx' },
        explanation: {
          vi: 'Vào `COMP`, bấm `∫`, `√(1 + sinh(X/10)²)`, cận `-10` đến `10`, rồi `=` (`sinh(` lấy từ `OPTN → 1 → 1`).',
          en: 'In `COMP`, compute $\\int_{-10}^{10} \\sqrt{1 + \\sinh(X/10)^2}\\,dx$ (`OPTN → 1 → 1` for `sinh(`).',
        },
        keys: 'M_COMP AC INT SQRT 1 + SINH X / 10 ) SQR RIGHT RIGHT -10 RIGHT 10 RIGHT EXE',
        hint: { vi: 'L = 20·sinh(1) ≈ 23.504 (Đáp án A)', en: 'L = 20·sinh(1) ≈ 23.504 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '23.504',
      },
    ],
  },

  'trick-164-hs-ineq-domain-poly34': {
    statementLatex: {
      vi: 'Tìm tập xác định của hàm số $y = \\ln(x^3 - 6x^2 + 11x - 6)$ bằng INEQ bậc 3 ($> 0$).',
      en: 'Find the domain of $y = \\ln(x^3 - 6x^2 + 11x - 6)$ using cubic INEQ ($> 0$).',
    },
    options: ['(1; 2) \\cup (3; +\\infty)', '(-\\infty; 1) \\cup (2; 3)', '(1; 3)', '[1; 2] \\cup [3; +\\infty)'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở INEQ bậc 3 dấu > 0 và nhập (1, −6, 11, −6)', en: 'Open Cubic INEQ (> 0) and enter (1, −6, 11, −6)' },
        explanation: {
          vi: 'Bấm `MENU → (−) → 3 → 1` ($> 0$), nhập `1 = -6 = 11 = -6 =`. Máy xuất ngay $(1; 2) \\cup (3; +\\infty)$!',
          en: 'Press `MENU → (−) → 3 → 1` ($> 0$), enter `1 = -6 = 11 = -6 =`. Outputs $(1; 2) \\cup (3; +\\infty)$!',
        },
        keys: 'M_INEQ 3 1 1 EXE -6 EXE 11 EXE -6 EXE',
        hint: { vi: 'TXĐ: (1; 2) ∪ (3; +∞) (Đáp án A)', en: 'Domain: (1; 2) ∪ (3; +∞) (Option A)' },
        verifyMode: 'INEQ',
        verifyOutputContains: '(1; 2)',
      },
    ],
  },

  'trick-165-hs-ineq-param-m': {
    statementLatex: {
      vi: 'Giải trực tiếp điều kiện tham số $m^2 - 3m - 4 \\le 0$ (từ $\\Delta\' \\le 0$) bằng INEQ bậc 2 dấu $\\le 0$.',
      en: 'Solve parameter condition $m^2 - 3m - 4 \\le 0$ directly in quadratic INEQ ($\\le 0$).',
    },
    options: ['[-1; 4]', '(-1; 4)', '[-4; 1]', '(-\\infty; -1] \\cup [4; +\\infty)'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở INEQ bậc 2 dấu ≤ 0 và nhập (1, −3, −4)', en: 'Open Quadratic INEQ (≤ 0) and enter (1, −3, −4)' },
        explanation: {
          vi: 'Bấm `MENU → (−) → 2 → 4` ($\\le 0$), nhập `1 = -3 = -4 =`. Đọc ngay $m \\in [-1; 4]$!',
          en: 'Press `MENU → (−) → 2 → 4` ($\\le 0$), enter `1 = -3 = -4 =`. Reads $m \\in [-1; 4]$!',
        },
        keys: 'M_INEQ 2 4 1 EXE -3 EXE -4 EXE',
        hint: { vi: 'Tập nghiệm: [−1; 4] (Đáp án A)', en: 'Solution: [−1; 4] (Option A)' },
        verifyMode: 'INEQ',
        verifyOutputContains: '[-1; 4]',
      },
    ],
  },

  'trick-166-hs-conic-ellipse-hyperbola': {
    statementLatex: {
      vi: 'Elip $\\frac{x^2}{25} + \\frac{y^2}{9} = 1$ ($a=5, b=3$). Tính tâm sai $e = \\frac{\\sqrt{25-9}}{5}$ lưu vào A, rồi tính bán kính qua tiêu $MF_1 = 5 + e\\cdot x_M$ tại $x_M = 2.5$.',
      en: 'For ellipse $\\frac{x^2}{25} + \\frac{y^2}{9} = 1$, store eccentricity $e = \\frac{\\sqrt{25-9}}{5} \\to A$ and compute focal radius $5 + A\\cdot 2.5$.',
    },
    options: ['7', '3', '5', '6'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính e = √(25−9)/5 → STO A rồi tính 5 + A·2.5', en: 'Compute e = √(25−9)/5 → STO A then 5 + A·2.5' },
        explanation: {
          vi: 'Vào `COMP`, tính $\\frac{\\sqrt{25-9}}{5} = \\frac{4}{5}$ rồi `STO A`, sau đó tính `5 + A × 2.5 = 7`.',
          en: 'In `COMP`, compute $\\frac{\\sqrt{25-9}}{5} = \\frac{4}{5}$, `STO A`, then `5 + A × 2.5 = 7`.',
        },
        keys: 'M_COMP AC FRAC SQRT 25 - 9 RIGHT RIGHT 5 RIGHT EXE STO_A AC 5 + A * 2.5 EXE',
        hint: { vi: 'e = 4/5, MF₁ = 7 (Đáp án A)', en: 'e = 4/5, MF₁ = 7 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '7',
      },
    ],
  },

  'trick-167-hs-triangle-heron-r': {
    statementLatex: {
      vi: 'Tam giác có 3 cạnh $a = 5, b = 6, c = 7$. Lưu nửa chu vi $p = \\frac{5+6+7}{2} \\to A$, rồi bấm công thức Heron $S = \\sqrt{A(A-5)(A-6)(A-7)}$.',
      en: 'Triangle sides are $5, 6, 7$. Store semiperimeter $p \\to A$, then compute Heron area $S = \\sqrt{A(A-5)(A-6)(A-7)}$.',
    },
    options: ['6\\sqrt{6}', '12\\sqrt{2}', '15', '6\\sqrt{3}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Lưu nửa chu vi p = 9 vào A và tính Heron', en: 'Store semiperimeter p = 9 into A and evaluate Heron' },
        explanation: {
          vi: 'Bấm `(5+6+7) ÷ 2 = STO A`, sau đó bấm `√(A(A−5)(A−6)(A−7)) =`. Máy xuất căn đúng $6\\sqrt{6}$!',
          en: 'Compute `(5+6+7) ÷ 2 = STO A`, then `√(A(A−5)(A−6)(A−7)) =`. Displays exact $6\\sqrt{6}$!',
        },
        keys: 'M_COMP AC ( 5 + 6 + 7 ) / 2 EXE STO_A AC SQRT A ( A - 5 ) ( A - 6 ) ( A - 7 ) RIGHT EXE',
        hint: { vi: 'S = 6√6 ≈ 14.6969 (Đáp án A)', en: 'S = 6√6 ≈ 14.6969 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '6\\sqrt{6}',
      },
    ],
  },

  'trick-168-hs-vector-2d-oxy': {
    statementLatex: {
      vi: 'Trong mặt phẳng $Oxy$, cho $\\vec{a} = (3; 4)$ và $\\vec{b} = (1; -2)$. Dùng VECTOR 2D (`Dim = 2`) tính hình chiếu `Proj(VctA, VctB)`.',
      en: 'In the $Oxy$ plane, given $\\vec{a} = (3, 4)$ and $\\vec{b} = (1, -2)$, use 2D VECTOR (`Dim = 2`) to compute `Proj(VctA, VctB)`.',
    },
    options: ['(-1; 2)', '(1; -2)', '(-2; 4)', '(3; -6)'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Định nghĩa VctA, VctB 2 chiều và bấm Proj(VctA, VctB)', en: 'Define 2D VctA, VctB and evaluate Proj(VctA, VctB)' },
        explanation: {
          vi: 'Mở `MENU → 5 → 1 → 2`, nhập `3 = 4 =`. Tiếp tục `OPTN → 1 → 2 → 2`, nhập `1 = -2 =`. Bấm `AC` và tính `Proj(VctA, VctB) = (−1; 2)`!',
          en: 'Open `MENU → 5 → 1 → 2`, enter `3 = 4 =`. Then `OPTN → 1 → 2 → 2`, enter `1 = -2 =`. Press `AC` and compute `Proj(VctA, VctB) = (−1, 2)`!',
        },
        keys: 'M_VECTOR 1 2 3 EXE 4 EXE VCT_DEF 2 2 1 EXE -2 EXE AC PROJ VCT_A COMMA VCT_B ) EXE',
        hint: { vi: 'Proj = (−1; 2) (Đáp án A)', en: 'Proj = (−1, 2) (Option A)' },
        verifyMode: 'VECTOR',
        verifyOutputContains: '-1',
      },
    ],
  },

  'trick-169-hs-ap-gp-sum-solve': {
    statementLatex: {
      vi: 'Cấp số nhân có $u_1 = 3$ và tổng 5 số hạng đầu $S_5 = 3\\frac{q^5 - 1}{q - 1} = 93$. Dùng SHIFT SOLVE tìm công bội $q > 1$.',
      en: 'A geometric progression has $u_1 = 3$ and $S_5 = 3\\frac{q^5 - 1}{q - 1} = 93$. Use SHIFT SOLVE to find ratio $q > 1$.',
    },
    options: ['q = 2', 'q = 3', 'q = 1.5', 'q = 4'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập 3(X⁵−1)/(X−1) = 93 và chạy SOLVE tại x₀ = 1.5', en: 'Enter 3(X⁵−1)/(X−1) = 93 and run SOLVE from x₀ = 1.5' },
        explanation: {
          vi: 'Vào `COMP`, nhập $3\\frac{X^5 - 1}{X - 1} = 93$, bấm `SHIFT + CALC`, đoán `1.5 =`. Máy tìm đúng $q = 2$!',
          en: 'In `COMP`, type $3\\frac{X^5 - 1}{X - 1} = 93$, press `SHIFT + CALC`, guess `1.5 =`. Finds exact $q = 2$!',
        },
        keys: 'M_COMP AC 3 * FRAC X POW 5 RIGHT - 1 RIGHT X - 1 RIGHT EQ 93 SOLVE 1.5 EXE',
        hint: { vi: 'Công bội q = 2 (Đáp án A)', en: 'Common ratio q = 2 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '2',
      },
    ],
  },

  'trick-170-hs-newton-cooling-db': {
    statementLatex: {
      vi: 'Định luật nguội Newton: $T(t) = 25 + 65e^{-kt}$. Sau $10$ phút nhiệt độ còn $60^\\circ\\text{C}$. Dùng SOLVE tìm hằng số $k$ rồi lưu vào A.',
      en: 'Newton\'s Law of Cooling: $T(t) = 25 + 65e^{-kt}$. At $t=10$ min, $T = 60^\\circ\\text{C}$. Use SOLVE to find $k$ and store into A.',
    },
    options: ['k \\approx 0.0619', 'k \\approx 0.0450', 'k \\approx 0.1200', 'k \\approx 0.0850'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Giải 25 + 65e^(−10X) = 60 bằng SOLVE và lưu STO A', en: 'Solve 25 + 65e^(−10X) = 60 via SOLVE and store STO A' },
        explanation: {
          vi: 'Vào `COMP`, nhập `25 + 65e^(−10X) = 60`, bấm `SHIFT + CALC`, đoán `0.05 =`, rồi `STO A`.',
          en: 'In `COMP`, type `25 + 65e^(−10X) = 60`, press `SHIFT + CALC`, guess `0.05 =`, then `STO A`.',
        },
        keys: 'M_COMP AC 25 + 65 * EXPE -10 X RIGHT EQ 60 SOLVE 0.05 EXE STO_A',
        hint: { vi: 'k = A ≈ 0.06190 (Đáp án A)', en: 'k = A ≈ 0.06190 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '0.0619',
      },
    ],
  },

  'trick-171-hs-hypergeom-sum-ncr': {
    statementLatex: {
      vi: 'Lô hàng có $5$ phế phẩm và $7$ chính phẩm. Rút không hoàn lại $4$ sản phẩm. Tính xác suất có ít nhất $2$ phế phẩm bằng 1 dòng $\\frac{\\sum_{x=2}^4 C_5^x C_7^{4-x}}{C_{12}^4}$.',
      en: 'A lot has $5$ defective and $7$ good items. Draw $4$ without replacement. Compute $P(X \\ge 2)$ via $\\frac{\\sum_{x=2}^4 \\binom{5}{x}\\binom{7}{4-x}}{\\binom{12}{4}}$.',
    },
    options: ['\\frac{19}{33}', '\\frac{14}{33}', '\\frac{5}{11}', '\\frac{2}{3}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm 1 dòng ∑((5CX)(7C(4−X)), 2, 4) ÷ (12C4)', en: 'Evaluate ∑((5CX)(7C(4−X)), 2, 4) ÷ (12C4)' },
        explanation: {
          vi: 'Vào `COMP`, bấm phân số: tử dùng `∑` từ `2` đến `4` cho `(5 C X)(7 C (4−X))`, mẫu nhập `12 C 4`, nhấn `=`.',
          en: 'In `COMP`, form fraction with numerator `∑((5 nCr X)(7 nCr (4−X)), 2, 4)` and denominator `12 nCr 4`, press `=`.',
        },
        keys: 'M_COMP AC FRAC SUM ( 5 NCR X ) * ( 7 NCR ( 4 - X ) ) RIGHT 2 RIGHT 4 RIGHT RIGHT 12 NCR 4 RIGHT EXE',
        hint: { vi: 'P = 19/33 (Đáp án A)', en: 'P = 19/33 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '\\frac{19}{33}',
      },
    ],
  },

  'trick-172-hs-dms-navigation-time': {
    statementLatex: {
      vi: 'Cộng hai góc trắc địa $35^\\circ 24\' 18\'\' + 18^\\circ 47\' 52\'\'$ bằng phím DMS (`SHIFT + S⇔D`) và hiển thị kết quả ở dạng Độ–Phút–Giây.',
      en: 'Add two surveying angles $35^\\circ 24\' 18\'\' + 18^\\circ 47\' 52\'\'$ using DMS (`SHIFT + S⇔D`) and format as DMS.',
    },
    options: ['54^\\circ 12\' 10\'\'', '53^\\circ 71\' 70\'\'', '54^\\circ 11\' 10\'\'', '54^\\circ 12\' 20\'\''],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập tổng 2 góc DMS và đổi kết quả sang Độ–Phút–Giây', en: 'Add both DMS angles and toggle result to DMS' },
        explanation: {
          vi: 'Gõ `35 ° 24 \' 18 " + 18 ° 47 \' 52 " =` (bấm `SHIFT + S⇔D` sau mỗi số), rồi bấm thêm `SHIFT + S⇔D` để đọc dạng $54^\\circ 12\' 10\'\'$!',
          en: 'Enter `35 ° 24 \' 18 " + 18 ° 47 \' 52 " =` (press `SHIFT + S⇔D` after each part), then press `SHIFT + S⇔D` once more!',
        },
        keys: 'DEG M_COMP AC 35 DMS 24 DMS 18 DMS + 18 DMS 47 DMS 52 DMS EXE DMS',
        hint: { vi: '54° 12\' 10" (Đáp án A)', en: '54° 12\' 10" (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: "54^\\circ\\, 12'\\, 10''",
      },
    ],
  },

  'trick-173-hs-table-piecewise-cont': {
    statementLatex: {
      vi: 'Kiểm tra tính liên tục tại $x_0 = 2$ của hàm phân mảnh $f(x) = \\frac{x^2-4}{x-2}$ ($x < 2$) và $g(x) = 3x - 2$ ($x \\ge 2$) bằng TABLE 2 hàm + sửa nóng `1.9999`.',
      en: 'Check piecewise continuity at $x_0 = 2$ for $f(x) = \\frac{x^2-4}{x-2}$ and $g(x) = 3x - 2$ via dual TABLE + live-edit `1.9999`.',
    },
    options: ['\\lim_{x\\to 2^-} f(x) = g(2) = 4', '\\lim_{x\\to 2^-} f(x) = 2', 'g(2) = 6', '\\lim_{x\\to 2^-} f(x) = 0'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập đồng thời f(x) và g(x), quét [1; 3] rồi sửa nóng dòng 1 thành 1.9999', en: 'Enter f(x) and g(x), scan [1, 3], then live-edit row 1 to 1.9999' },
        explanation: {
          vi: 'Vào `TABLE`, nhập $f(X) = \\frac{X^2-4}{X-2}$ và $g(X) = 3X - 2$, quét `1..3` bước `1`, sau đó gõ ngay `1.9999 =` trong `VIEW` để thấy cả hai nhánh cùng tiến về `4`!',
          en: 'In `TABLE`, enter $f(X) = \\frac{X^2-4}{X-2}$ and $g(X) = 3X - 2$, scan `1..3` step `1`, then live-edit `1.9999 =` in `VIEW` to confirm both approach `4`!',
        },
        keys: 'M_TABLE FRAC X SQR - 4 RIGHT X - 2 RIGHT EXE 3 X - 2 EXE 1 EXE 3 EXE 1 EXE 1.9999 EXE',
        hint: { vi: 'f(1.9999) = 3.9999 ≈ g(2) = 4 (Đáp án A)', en: 'f(1.9999) = 3.9999 ≈ g(2) = 4 (Option A)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MIN:3.9999',
      },
    ],
  },

  'trick-174-hs-ratio-chained-scale': {
    statementLatex: {
      vi: 'Pha chế dung dịch: $250\\text{ ml}$ chứa $15\\text{ g}$ muối. Dùng RATIO (`MENU → log → 2`) tính lượng muối trong $600\\text{ ml}$ ($250 : 15 = 600 : X$).',
      en: 'Solution scaling: $250\\text{ ml}$ contains $15\\text{ g}$ solute. Use RATIO (`MENU → log → 2`) to solve $250 : 15 = 600 : X$.',
    },
    options: ['36\\text{ g}', '30\\text{ g}', '40\\text{ g}', '45\\text{ g}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở RATIO dạng 2 và nhập 250, 15, 600', en: 'Open RATIO option 2 and enter 250, 15, 600' },
        explanation: {
          vi: 'Bấm `MENU → log → 2`, nhập `250 = 15 = 600 =`. Kết quả `X = 36` được tự động lưu vào `Ans` để quy đổi bước tiếp theo!',
          en: 'Press `MENU → log → 2`, enter `250 = 15 = 600 =`. Outputs `X = 36` and stores it into `Ans`!',
        },
        keys: 'M_RATIO 2 250 EXE 15 EXE 600 EXE',
        hint: { vi: 'X = 36 g (Đáp án A)', en: 'X = 36 g (Option A)' },
        verifyMode: 'RATIO',
        verifyOutputContains: 'X = 36',
      },
    ],
  },

  'trick-175-uni-matrix-orthogonal': {
    statementLatex: {
      vi: 'Kiểm tra ma trận quay $A = \\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}$ có trực giao không bằng 1 dòng `Trn(MatA) × MatA` trong MATRIX.',
      en: 'Verify orthogonality of rotation matrix $A = \\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}$ via `Trn(MatA) × MatA` in MATRIX.',
    },
    options: ['\\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix}', '\\begin{pmatrix} -1 & 0 \\\\ 0 & -1 \\end{pmatrix}', '\\begin{pmatrix} 0 & 1 \\\\ 1 & 0 \\end{pmatrix}', '\\begin{pmatrix} 0 & 0 \\\\ 0 & 0 \\end{pmatrix}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập MatA = [[0,−1],[1,0]] và tính Trn(MatA) × MatA', en: 'Enter MatA = [[0,−1],[1,0]] and compute Trn(MatA) × MatA' },
        explanation: {
          vi: 'Mở `MENU → 4 → 1 → 2 → 2`, nhập `0 = -1 = 1 = 0 =`, bấm `AC`, rồi bấm `OPTN → ▼ → 3` (`Trn(`) `MatA ) × MatA =`. Ra đúng $I_2$!',
          en: 'Open `MENU → 4 → 1 → 2 → 2`, enter `0 = -1 = 1 = 0 =`, press `AC`, then `Trn(MatA) × MatA =`. Equals $I_2$!',
        },
        keys: 'M_MATRIX 1 2 2 0 EXE -1 EXE 1 EXE 0 EXE AC TRN MAT_A ) * MAT_A EXE',
        hint: { vi: 'AᵀA = I₂ → Ma trận trực giao (Đáp án A)', en: 'AᵀA = I₂ → Orthogonal matrix (Option A)' },
        verifyMode: 'MATRIX',
        verifyOutputContains: '1 & 0',
      },
    ],
  },

  'trick-176-uni-matrix-diagonalize': {
    statementLatex: {
      vi: 'Cho $P = \\begin{pmatrix} 1 & 1 \\\\ 1 & -1 \\end{pmatrix}$ và $D = \\begin{pmatrix} 3 & 0 \\\\ 0 & 1 \\end{pmatrix}$. Kiểm chứng chéo hóa bằng tính $A = P D P^{-1}$ trong MATRIX.',
      en: 'Given $P = \\begin{pmatrix} 1 & 1 \\\\ 1 & -1 \\end{pmatrix}$ and $D = \\begin{pmatrix} 3 & 0 \\\\ 0 & 1 \\end{pmatrix}$, verify diagonalization by computing $P D P^{-1}$ in MATRIX.',
    },
    options: ['\\begin{pmatrix} 2 & 1 \\\\ 1 & 2 \\end{pmatrix}', '\\begin{pmatrix} 3 & 1 \\\\ 1 & 1 \\end{pmatrix}', '\\begin{pmatrix} 2 & -1 \\\\ -1 & 2 \\end{pmatrix}', '\\begin{pmatrix} 4 & 2 \\\\ 2 & 4 \\end{pmatrix}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập MatA = P, MatB = D và tính MatA × MatB × MatA⁻¹', en: 'Define MatA = P, MatB = D and compute MatA × MatB × MatA⁻¹' },
        explanation: {
          vi: 'Vào `MENU → 4`, định nghĩa `MatA=[[1,1],[1,-1]]`, `MatB=[[3,0],[0,1]]`, bấm `AC` và tính `MatA × MatB × MatA⁻¹ =`.',
          en: 'Open `MENU → 4`, define `MatA=[[1,1],[1,-1]]`, `MatB=[[3,0],[0,1]]`, press `AC`, evaluate `MatA × MatB × MatA⁻¹ =`.',
        },
        keys: 'M_MATRIX 1 2 2 1 EXE 1 EXE 1 EXE -1 EXE MAT_DEF 2 2 2 3 EXE 0 EXE 0 EXE 1 EXE AC MAT_A * MAT_B * MAT_A INV EXE',
        hint: { vi: 'PDP⁻¹ = [[2, 1], [1, 2]] (Đáp án A)', en: 'PDP⁻¹ = [[2, 1], [1, 2]] (Option A)' },
        verifyMode: 'MATRIX',
        verifyOutputContains: '2 & 1',
      },
    ],
  },

  'trick-177-uni-matrix-adjugate': {
    statementLatex: {
      vi: 'Tính ma trận phụ hợp $\\operatorname{adj}(A) = \\det(A)\\cdot A^{-1}$ cho $A = \\begin{pmatrix} 1 & 2 \\\\ 3 & 5 \\end{pmatrix}$ trong 1 dòng MATRIX.',
      en: 'Compute the adjugate matrix $\\operatorname{adj}(A) = \\det(A)\\cdot A^{-1}$ for $A = \\begin{pmatrix} 1 & 2 \\\\ 3 & 5 \\end{pmatrix}$ in MATRIX.',
    },
    options: ['\\begin{pmatrix} 5 & -2 \\\\ -3 & 1 \\end{pmatrix}', '\\begin{pmatrix} -5 & 2 \\\\ 3 & -1 \\end{pmatrix}', '\\begin{pmatrix} 5 & 2 \\\\ 3 & 1 \\end{pmatrix}', '\\begin{pmatrix} 1 & -2 \\\\ -3 & 5 \\end{pmatrix}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập MatA và tính Det(MatA) × MatA⁻¹', en: 'Enter MatA and compute Det(MatA) × MatA⁻¹' },
        explanation: {
          vi: 'Mở `MENU → 4`, nhập `MatA=[[1,2],[3,5]]`, bấm `AC`, gõ `Det(MatA) × MatA⁻¹ =`. Ra ngay ma trận phụ hợp nguyên!',
          en: 'Open `MENU → 4`, enter `MatA=[[1,2],[3,5]]`, press `AC`, compute `Det(MatA) × MatA⁻¹ =`.',
        },
        keys: 'M_MATRIX 1 2 2 1 EXE 2 EXE 3 EXE 5 EXE AC DET MAT_A ) * MAT_A INV EXE',
        hint: { vi: 'adj(A) = [[5, −2], [−3, 1]] (Đáp án A)', en: 'adj(A) = [[5, −2], [−3, 1]] (Option A)' },
        verifyMode: 'MATRIX',
        verifyOutputContains: '5 & -2',
      },
    ],
  },

  'trick-178-uni-matrix-proj-subspace': {
    statementLatex: {
      vi: 'Tính ma trận chiếu trực giao $P = A(A^T A)^{-1}A^T$ lên cột của $A = \\begin{pmatrix} 1 \\\\ 1 \\end{pmatrix}$ trong 1 dòng MATRIX.',
      en: 'Compute orthogonal projection matrix $P = A(A^T A)^{-1}A^T$ onto column space of $A = \\begin{pmatrix} 1 \\\\ 1 \\end{pmatrix}$ in MATRIX.',
    },
    options: ['\\begin{pmatrix} \\frac{1}{2} & \\frac{1}{2} \\\\ \\frac{1}{2} & \\frac{1}{2} \\end{pmatrix}', '\\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix}', '\\begin{pmatrix} 1 & 1 \\\\ 1 & 1 \\end{pmatrix}', '\\begin{pmatrix} \\frac{1}{2} & -\\frac{1}{2} \\\\ -\\frac{1}{2} & \\frac{1}{2} \\end{pmatrix}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập MatA 2×1 = [1; 1] và tính MatA×(Trn(MatA)×MatA)⁻¹×Trn(MatA)', en: 'Enter 2×1 MatA = [1; 1] and evaluate MatA×(Trn(MatA)×MatA)⁻¹×Trn(MatA)' },
        explanation: {
          vi: 'Vào `MENU → 4 → 1 → 2 → 1`, nhập `1 = 1 =`, bấm `AC` và tính công thức chiếu tổng quát `MatA*(Trn(MatA)*MatA)^(-1)*Trn(MatA) =`.',
          en: 'Open `MENU → 4 → 1 → 2 → 1`, enter `1 = 1 =`, press `AC`, and run `MatA*(Trn(MatA)*MatA)^(-1)*Trn(MatA) =`.',
        },
        keys: 'M_MATRIX 1 2 1 1 EXE 1 EXE AC MAT_A * ( TRN MAT_A ) * MAT_A ) INV * TRN MAT_A ) EXE',
        hint: { vi: 'P = [[1/2, 1/2], [1/2, 1/2]] (Đáp án A)', en: 'P = [[1/2, 1/2], [1/2, 1/2]] (Option A)' },
        verifyMode: 'MATRIX',
        verifyOutputContains: '\\frac{1}{2}',
      },
    ],
  },

  'trick-179-uni-matrix-absorbing-markov': {
    statementLatex: {
      vi: 'Chuỗi Markov hấp thụ có ma trận chuyển trạng thái tạm thời $Q = \\begin{pmatrix} 0.5 & 0.25 \\\\ 0.25 & 0.5 \\end{pmatrix}$. Tính ma trận cơ bản $N = (I_2 - Q)^{-1}$ trong MATRIX.',
      en: 'For absorbing Markov transient block $Q = \\begin{pmatrix} 0.5 & 0.25 \\\\ 0.25 & 0.5 \\end{pmatrix}$, compute fundamental matrix $N = (I_2 - Q)^{-1}$ in MATRIX.',
    },
    options: ['\\begin{pmatrix} \\frac{8}{3} & \\frac{4}{3} \\\\ \\frac{4}{3} & \\frac{8}{3} \\end{pmatrix}', '\\begin{pmatrix} 2 & 1 \\\\ 1 & 2 \\end{pmatrix}', '\\begin{pmatrix} 4 & 2 \\\\ 2 & 4 \\end{pmatrix}', '\\begin{pmatrix} \\frac{4}{3} & \\frac{2}{3} \\\\ \\frac{2}{3} & \\frac{4}{3} \\end{pmatrix}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập MatA = Q và tính (Identity(2) − MatA)⁻¹', en: 'Enter MatA = Q and compute (Identity(2) − MatA)⁻¹' },
        explanation: {
          vi: 'Vào `MENU → 4`, nhập `MatA=[[0.5,0.25],[0.25,0.5]]`, bấm `AC`, gõ `(Identity(2) − MatA)⁻¹ =`. Đọc số bước kỳ vọng trước khi hấp thụ!',
          en: 'Open `MENU → 4`, enter `MatA=[[0.5,0.25],[0.25,0.5]]`, press `AC`, evaluate `(Identity(2) − MatA)⁻¹ =`.',
        },
        keys: 'M_MATRIX 1 2 2 0.5 EXE 0.25 EXE 0.25 EXE 0.5 EXE AC ( IDENT 2 ) - MAT_A ) INV EXE',
        hint: { vi: 'N = [[8/3, 4/3], [4/3, 8/3]] (Đáp án A)', en: 'N = [[8/3, 4/3], [4/3, 8/3]] (Option A)' },
        verifyMode: 'MATRIX',
        verifyOutputContains: '\\frac{8}{3}',
      },
    ],
  },

  'trick-180-uni-matrix-leontief': {
    statementLatex: {
      vi: 'Mô hình Leontief 2 ngành: $A = \\begin{pmatrix} 0.2 & 0.1 \\\\ 0.2 & 0.4 \\end{pmatrix}$, cầu cuối $D = \\begin{pmatrix} 70 \\\\ 40 \\end{pmatrix}$. Tính tổng cầu $X = (I_2 - A)^{-1} D$ trong MATRIX.',
      en: '2-sector Leontief model: $A = \\begin{pmatrix} 0.2 & 0.1 \\\\ 0.2 & 0.4 \\end{pmatrix}$, final demand $D = \\begin{pmatrix} 70 \\\\ 40 \\end{pmatrix}$. Compute total output $X = (I_2 - A)^{-1}D$.',
    },
    options: ['\\begin{pmatrix} 100 \\\\ 100 \\end{pmatrix}', '\\begin{pmatrix} 90 \\\\ 80 \\end{pmatrix}', '\\begin{pmatrix} 120 \\\\ 100 \\end{pmatrix}', '\\begin{pmatrix} 80 \\\\ 60 \\end{pmatrix}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập MatA = A (2×2), MatB = D (2×1) và tính (Identity(2)−MatA)⁻¹×MatB', en: 'Define MatA = A, MatB = D and compute (Identity(2)−MatA)⁻¹×MatB' },
        explanation: {
          vi: 'Mở `MENU → 4`, nhập `MatA=[[0.2,0.1],[0.2,0.4]]`, `MatB=[[70],[40]]`, bấm `AC` và tính `(Identity(2) − MatA)⁻¹ × MatB =`.',
          en: 'Open `MENU → 4`, enter `MatA`, `MatB`, press `AC`, and evaluate `(Identity(2) − MatA)⁻¹ × MatB =`.',
        },
        keys: 'M_MATRIX 1 2 2 0.2 EXE 0.1 EXE 0.2 EXE 0.4 EXE MAT_DEF 2 2 1 70 EXE 40 EXE AC ( IDENT 2 ) - MAT_A ) INV * MAT_B EXE',
        hint: { vi: 'Tổng cầu X = [100; 100] (Đáp án A)', en: 'Total output X = [100; 100] (Option A)' },
        verifyMode: 'MATRIX',
        verifyOutputContains: '100',
      },
    ],
  },

  'trick-181-uni-matrix-rref-col-row': {
    statementLatex: {
      vi: 'Cho $A = \\begin{pmatrix} 1 & 2 & 3 \\\\ 2 & 4 & 5 \\end{pmatrix}$. Chạy `Rref(MatA)` trong MATRIX để nhận diện 2 cột trụ (cột 1 & 3) làm cơ sở $\\operatorname{Col}(A)$.',
      en: 'For $A = \\begin{pmatrix} 1 & 2 & 3 \\\\ 2 & 4 & 5 \\end{pmatrix}$, run `Rref(MatA)` in MATRIX to identify pivot columns 1 & 3 as a basis for $\\operatorname{Col}(A)$.',
    },
    options: ['\\begin{pmatrix} 1 & 2 & 0 \\\\ 0 & 0 & 1 \\end{pmatrix}', '\\begin{pmatrix} 1 & 0 & 0 \\\\ 0 & 1 & 0 \\end{pmatrix}', '\\begin{pmatrix} 1 & 2 & 3 \\\\ 0 & 0 & 0 \\end{pmatrix}', '\\begin{pmatrix} 1 & 0 & 3 \\\\ 0 & 1 & 5 \\end{pmatrix}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập MatA 2×3 và tính Rref(MatA)', en: 'Enter 2×3 MatA and run Rref(MatA)' },
        explanation: {
          vi: 'Vào `MENU → 4 → 1 → 2 → 3`, nhập `(1,2,3)` và `(2,4,5)`, bấm `AC` và gọi `Rref(MatA) =`. Cột trụ là cột 1 và cột 3!',
          en: 'Open `MENU → 4 → 1 → 2 → 3`, enter `(1,2,3)` and `(2,4,5)`, press `AC`, and run `Rref(MatA) =`. Pivots in cols 1 & 3!',
        },
        keys: 'M_MATRIX 1 2 3 1 EXE 2 EXE 3 EXE 2 EXE 4 EXE 5 EXE AC RREF MAT_A ) EXE',
        hint: { vi: 'Rref = [[1, 2, 0], [0, 0, 1]] (Đáp án A)', en: 'Rref = [[1, 2, 0], [0, 0, 1]] (Option A)' },
        verifyMode: 'MATRIX',
        verifyOutputContains: '1 & 2 & 0',
      },
    ],
  },

  'trick-182-uni-matrix-complex-embed': {
    statementLatex: {
      vi: 'Nhúng số phức $z = 3 + 4i$ thành khối thực $2\\times 2$: $M = \\begin{pmatrix} 3 & -4 \\\\ 4 & 3 \\end{pmatrix}$. Tính $\\det(M) = |z|^2 = 25$ trong MATRIX.',
      en: 'Embed complex number $3 + 4i$ as real block $M = \\begin{pmatrix} 3 & -4 \\\\ 4 & 3 \\end{pmatrix}$ and compute $\\det(M) = |z|^2$ in MATRIX.',
    },
    options: ['25', '5', '7', '-7'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập khối thực MatA = [[3,−4],[4,3]] và tính Det(MatA)', en: 'Enter real block MatA = [[3,−4],[4,3]] and evaluate Det(MatA)' },
        explanation: {
          vi: 'Mở `MENU → 4`, nhập `MatA=[[3,-4],[4,3]]`, bấm `AC` và tính `Det(MatA) = 25 = |3+4i|²`!',
          en: 'Open `MENU → 4`, enter `MatA=[[3,-4],[4,3]]`, press `AC`, evaluate `Det(MatA) = 25 = |3+4i|²`!',
        },
        keys: 'M_MATRIX 1 2 2 3 EXE -4 EXE 4 EXE 3 EXE AC DET MAT_A ) EXE',
        hint: { vi: 'Det(MatA) = 25 (Đáp án A)', en: 'Det(MatA) = 25 (Option A)' },
        verifyMode: 'MATRIX',
        verifyOutputContains: '25',
      },
    ],
  },

  'trick-183-uni-matrix-gram-area-r4': {
    statementLatex: {
      vi: 'Tính diện tích hình bình hành tạo bởi 2 véc-tơ trong $\\mathbb{R}^4$: $A = \\begin{pmatrix} 1 & 0 \\\\ 1 & 0 \\\\ 0 & 2 \\\\ 0 & 0 \\end{pmatrix}$ bằng định thức Gram $\\det(A^T A)$ trong MATRIX.',
      en: 'Find squared area of parallelogram spanned by columns of $A \\in \\mathbb{R}^{4\\times 2}$ via Gram determinant $\\det(A^T A)$ in MATRIX.',
    },
    options: ['\\det(A^T A) = 8 \\implies S = 2\\sqrt{2}', '\\det(A^T A) = 4 \\implies S = 2', '\\det(A^T A) = 16 \\implies S = 4', '\\det(A^T A) = 2 \\implies S = \\sqrt{2}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập MatA 4×2 và tính Det(Trn(MatA) × MatA)', en: 'Enter 4×2 MatA and evaluate Det(Trn(MatA) × MatA)' },
        explanation: {
          vi: 'Mở `MENU → 4 → 1 → 4 → 2`, nhập 4 hàng `(1,0),(1,0),(0,2),(0,0)`, bấm `AC` và tính `Det(Trn(MatA) × MatA) = 8` → diện tích $\\sqrt{8} = 2\\sqrt{2}$!',
          en: 'Open `MENU → 4 → 1 → 4 → 2`, enter `(1,0),(1,0),(0,2),(0,0)`, press `AC`, compute `Det(Trn(MatA) × MatA) = 8` → area $2\\sqrt{2}$!',
        },
        keys: 'M_MATRIX 1 4 2 1 EXE 0 EXE 1 EXE 0 EXE 0 EXE 2 EXE 0 EXE 0 EXE AC DET TRN MAT_A ) * MAT_A ) EXE',
        hint: { vi: 'Gram det = 8 → S = 2√2 (Đáp án A)', en: 'Gram det = 8 → Area = 2√2 (Option A)' },
        verifyMode: 'MATRIX',
        verifyOutputContains: '8',
      },
    ],
  },

  'trick-184-uni-polar-area-arc': {
    statementLatex: {
      vi: 'Tính diện tích hình quạt đường cong cực $r(\\theta) = 2$ trên $[0; \\pi/2]$ bằng công thức $S = \\frac{1}{2}\\int_0^{\\pi/2} r^2\\,d\\theta$ (RAD).',
      en: 'Compute polar area of $r(\\theta) = 2$ on $[0, \\pi/2]$ via $S = \\frac{1}{2}\\int_0^{\\pi/2} r^2\\,d\\theta$ (RAD).',
    },
    options: ['\\pi \\approx 3.1416', '2\\pi', '\\frac{\\pi}{2}', '4'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính 0.5 × ∫₀^(π/2) 4 dx trong COMP (RAD)', en: 'Evaluate 0.5 × ∫₀^(π/2) 4 dx in COMP (RAD)' },
        explanation: {
          vi: 'Trong `COMP` (RAD), bấm `0.5 × ∫₀^(π/2) 4 dx = π ≈ 3.14159`.',
          en: 'In `COMP` (RAD), compute `0.5 × ∫₀^(π/2) 4 dx = π ≈ 3.14159`.',
        },
        keys: 'M_COMP AC 0.5 * INT 4 RIGHT 0 RIGHT PI / 2 RIGHT EXE',
        hint: { vi: 'S = π ≈ 3.14159 (Đáp án A)', en: 'S = π ≈ 3.14159 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '3.1415',
      },
    ],
  },

  'trick-185-uni-surface-centroid': {
    statementLatex: {
      vi: 'Tính diện tích mặt xung quanh hình nón quay $y = x$ trên $[0; 1]$ quanh trục Ox: $S = 2\\pi \\int_0^1 x\\sqrt{1 + 1^2}\\,dx$ (bỏ $\\pi$ đọc hệ số).',
      en: 'Compute lateral surface area of revolving $y = x$ on $[0, 1]$ about Ox: $S/\\pi = 2\\int_0^1 x\\sqrt{2}\\,dx$.',
    },
    options: ['\\pi\\sqrt{2} \\approx 1.414\\pi', '2\\pi', '\\pi', '2\\pi\\sqrt{2}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm 2 × ∫₀¹ X·√2 dx (bỏ π)', en: 'Evaluate 2 × ∫₀¹ X·√2 dx (omitting π)' },
        explanation: {
          vi: 'Vào `COMP`, bấm `2 × ∫₀¹ X√2 dx = √2 ≈ 1.4142` → $S = \\pi\\sqrt{2}$.',
          en: 'In `COMP`, compute `2 × ∫₀¹ X√2 dx = √2 ≈ 1.4142` → $S = \\pi\\sqrt{2}$.',
        },
        keys: 'M_COMP AC 2 * INT X * SQRT 2 RIGHT RIGHT 0 RIGHT 1 RIGHT EXE',
        hint: { vi: 'Hệ số √2 ≈ 1.4142 → S = π√2 (Đáp án A)', en: 'Factor √2 ≈ 1.4142 → S = π√2 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '1.4142',
      },
    ],
  },

  'trick-186-uni-curvature-radius': {
    statementLatex: {
      vi: 'Tính độ cong $\\kappa = \\frac{|f\'\'(0)|}{(1 + [f\'(0)]^2)^{3/2}}$ của parabol $y = x^2$ tại đỉnh $(0; 0)$ ($f\'(0) = 0, f\'\'(0) = 2$).',
      en: 'Compute curvature $\\kappa = \\frac{|f\'\'(0)|}{(1 + [f\'(0)]^2)^{3/2}}$ of $y = x^2$ at $(0, 0)$ ($f\'(0)=0, f\'\'(0)=2$).',
    },
    options: ['\\kappa = 2\\; (R = 0.5)', '\\kappa = 1\\; (R = 1)', '\\kappa = 0.5\\; (R = 2)', '\\kappa = 4\\; (R = 0.25)'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính 2 / (1 + d/dx(X², 0)²)^1.5 trong COMP', en: 'Evaluate 2 / (1 + d/dx(X², 0)²)^1.5 in COMP' },
        explanation: {
          vi: 'Vào `COMP`, bấm $\\frac{2}{(1 + (d/dx(X^2, 0))^2)^{1.5}} = 2$. Suy ra bán kính cong $R = 1/\\kappa = 0.5$.',
          en: 'In `COMP`, compute $\\frac{2}{(1 + (d/dx(X^2, 0))^2)^{1.5}} = 2$. Radius of curvature $R = 0.5$.',
        },
        keys: 'M_COMP AC FRAC 2 RIGHT ( 1 + ( DIFF X SQR RIGHT 0 RIGHT ) SQR ) POW 1.5 RIGHT RIGHT EXE',
        hint: { vi: 'κ = 2 → R = 0.5 (Đáp án A)', en: 'κ = 2 → R = 0.5 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '2',
      },
    ],
  },

  'trick-187-uni-implicit-diff': {
    statementLatex: {
      vi: 'Cho hàm ẩn $F(x, y) = x^2 + y^2 - 25 = 0$ tại điểm $(3; 4)$. Tính $y\' = -\\frac{F_x}{F_y}$ bằng thương hai lệnh $d/dx$.',
      en: 'For implicit curve $F(x, y) = x^2 + y^2 - 25 = 0$ at $(3, 4)$, compute $y\' = -F_x / F_y$ via two $d/dx$ calls.',
    },
    options: ['-\\frac{3}{4}', '\\frac{3}{4}', '-\\frac{4}{3}', '\\frac{4}{3}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính −d/dx(X²+16, 3) ÷ d/dx(9+X², 4)', en: 'Evaluate −d/dx(X²+16, 3) ÷ d/dx(9+X², 4)' },
        explanation: {
          vi: 'Tử giữ $y=4$ đạo hàm theo $x$ tại $3$, mẫu giữ $x=3$ đạo hàm theo $y$ tại $4$: $-\\frac{6}{8} = -\\frac{3}{4} = -0.75$!',
          en: 'Fix $y=4$ in numerator at $x=3$, fix $x=3$ in denominator at $y=4$: $-\\frac{6}{8} = -0.75$!',
        },
        keys: 'M_COMP AC NEG FRAC DIFF X SQR + 16 RIGHT 3 RIGHT RIGHT DIFF 9 + X SQR RIGHT 4 RIGHT RIGHT EXE',
        hint: { vi: 'y\' = −3/4 = −0.75 (Đáp án A)', en: 'y\' = −3/4 = −0.75 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '-0.75',
      },
    ],
  },

  'trick-188-uni-lagrange-verify': {
    statementLatex: {
      vi: 'Kiểm chứng điểm dừng Lagrange $(1; 1)$ cho cực trị $f(x,y)=x+y$ với ràng buộc $g(x,y)=x^2+y^2-2=0$ bằng kiểm tra tỉ số $\\frac{f_x}{g_x} - \\frac{f_y}{g_y} = 0$.',
      en: 'Verify Lagrange stationarity at $(1, 1)$ for $f(x,y)=x+y$ subject to $g(x,y)=x^2+y^2-2=0$ via $f_x/g_x - f_y/g_y = 0$.',
    },
    options: ['\\lambda = \\frac{1}{2}', '\\lambda = 1', '\\lambda = 2', '\\lambda = -\\frac{1}{2}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính nhân tử Lagrange λ = f_x / g_x tại (1; 1)', en: 'Compute Lagrange multiplier λ = f_x / g_x at (1, 1)' },
        explanation: {
          vi: 'Vào `COMP`, bấm $\\frac{d/dx(X+1, 1)}{d/dx(X^2+1-2, 1)} = \\frac{1}{2} = 0.5$ (trùng khớp $f_y/g_y = 0.5$)!',
          en: 'In `COMP`, compute $\\frac{d/dx(X+1, 1)}{d/dx(X^2-1, 1)} = 0.5$ (matches $f_y/g_y = 0.5$)!',
        },
        keys: 'M_COMP AC FRAC DIFF X + 1 RIGHT 1 RIGHT RIGHT DIFF X SQR - 1 RIGHT 1 RIGHT RIGHT EXE',
        hint: { vi: 'λ = 1/2 = 0.5 (Đáp án A)', en: 'λ = 1/2 = 0.5 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '0.5',
      },
    ],
  },

  'trick-189-uni-exact-ode-test': {
    statementLatex: {
      vi: 'Kiểm tra phương trình vi phân $(2xy)\\,dx + (x^2 + 3y^2)\\,dy = 0$ có toàn phần không bằng hiệu $M_y - N_x$ tại $(2; 3)$ dùng $d/dx$.',
      en: 'Test if $(2xy)\\,dx + (x^2 + 3y^2)\\,dy = 0$ is an exact ODE via $M_y - N_x$ at $(2, 3)$ using $d/dx$.',
    },
    options: ['M_y - N_x = 0', 'M_y - N_x = 2', 'M_y - N_x = -2', 'M_y - N_x = 4'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính d/dx(4X, 3) − d/dx(X²+27, 2) = 0', en: 'Evaluate d/dx(4X, 3) − d/dx(X²+27, 2) = 0' },
        explanation: {
          vi: 'Với $x=2$, $M(2,y)=4y$; với $y=3$, $N(x,3)=x^2+27$. Bấm `d/dx(4X, 3) − d/dx(X²+27, 2) = 0` → PTVP toàn phần!',
          en: 'At $x=2$, $M=4y$; at $y=3$, $N=x^2+27$. Compute `d/dx(4X, 3) − d/dx(X²+27, 2) = 0` → exact ODE!',
        },
        keys: 'M_COMP AC DIFF 4 X RIGHT 3 RIGHT - DIFF X SQR + 27 RIGHT 2 RIGHT EXE',
        hint: { vi: 'M_y − N_x = 0 → PTVP toàn phần (Đáp án A)', en: 'M_y − N_x = 0 → Exact ODE (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '0',
      },
    ],
  },

  'trick-190-uni-sheet-gauss-seidel': {
    statementLatex: {
      vi: 'Lặp Gauss–Seidel giải hệ chéo trội $4x - y = 7,\\; -x + 4y = 7$ trên SPREADSHEET từ `A1=0, B1=0`: `A2=(7+B1)/4`, `B2=(7+A2)/4` → đọc `B3` tiến sát $7/3$.',
      en: 'Run Gauss–Seidel for $4x - y = 7, -x + 4y = 7$ in SPREADSHEET from `A1=0, B1=0`: `A2=(7+B1)/4`, `B2=(7+A2)/4` → check convergence to $7/3$.',
    },
    options: ['\\frac{7}{3} \\approx 2.333', '2.000', '2.500', '1.750'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập A1=0, B1=0 rồi Fill Formula 2 cột A2:A5 & B2:B5', en: 'Enter A1=0, B1=0 and Fill Gauss–Seidel formulas into A2:A5 & B2:B5' },
        explanation: {
          vi: 'Mở `SPREADSHEET`, xóa `OPTN → 3`, nhập `0` vào `A1`, `0` vào `B1`. Fill `=(7+B1)/4` cho `A2:A5` và `=(7+A2)/4` cho `B2:B5`.',
          en: 'Open `SPREADSHEET`, clear `OPTN → 3`, set `A1=0, B1=0`. Fill `=(7+B1)/4` in `A2:A5` and `=(7+A2)/4` in `B2:B5`.',
        },
        keys: 'M_SHEET SH_CLR 0 EXE UP RIGHT 0 EXE SH_FILLF EQ ( 7 + B 1 ) / 4 DOWN A 2 SH_COLON A 5 EXE SH_FILLF EQ ( 7 + A 2 ) / 4 DOWN B 2 SH_COLON B 5 EXE',
        hint: { vi: 'B5 ≈ 2.3332 → hội tụ cực nhanh về 7/3 (Đáp án A)', en: 'B5 ≈ 2.3332 → fast convergence to 7/3 (Option A)' },
        verifyMode: 'SPREADSHEET',
        verifyOutputContains: 'B5=2.333',
      },
    ],
  },

  'trick-191-uni-sheet-forward-diff': {
    statementLatex: {
      vi: 'Lập bảng sai phân tiến cho dãy bậc hai $y = 1, 4, 9, 16$ (`A1:A4`) trên SPREADSHEET: cột `B` là $\\Delta y = A_2 - A_1$, cột `C` là $\\Delta^2 y = B_2 - B_1$ hằng số $2$.',
      en: 'Build a forward-difference table for $y = 1, 4, 9, 16$ (`A1:A4`) in SPREADSHEET: `B` = $\\Delta y$, `C` = $\\Delta^2 y$ (constant $2$).',
    },
    options: ['\\Delta^2 y = 2', '\\Delta^2 y = 1', '\\Delta^2 y = 3', '\\Delta^2 y = 4'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập A1..A4 = 1,4,9,16 rồi Fill B1:B3 = A2−A1 và C1:C2 = B2−B1', en: 'Enter 1,4,9,16 in A1..A4 then Fill B1:B3 = A2−A1 and C1:C2 = B2−B1' },
        explanation: {
          vi: 'Mở `SPREADSHEET`, xóa `OPTN → 3`, nhập `1=4=9=16=`, Fill `=A2-A1` vào `B1:B3` ($3,5,7$), Fill `=B2-B1` vào `C1:C2` → hằng số `2`!',
          en: 'Open `SPREADSHEET`, clear `OPTN → 3`, enter `1=4=9=16=`, Fill `=A2-A1` into `B1:B3`, Fill `=B2-B1` into `C1:C2` → constant `2`!',
        },
        keys: 'M_SHEET SH_CLR 1 EXE 4 EXE 9 EXE 16 EXE SH_FILLF EQ A 2 - A 1 DOWN B 1 SH_COLON B 3 EXE SH_FILLF EQ B 2 - B 1 DOWN C 1 SH_COLON C 2 EXE',
        hint: { vi: 'C1 = C2 = 2 → đa thức bậc 2 (Đáp án A)', en: 'C1 = C2 = 2 → degree-2 polynomial (Option A)' },
        verifyMode: 'SPREADSHEET',
        verifyOutputContains: 'C2=2',
      },
    ],
  },

  'trick-192-uni-sheet-romberg': {
    statementLatex: {
      vi: 'Ngoại suy Richardson bậc $O(h^4)$ trên SPREADSHEET: cho hai ước lượng hình thang $T_1 = 0.5$ (`A1`) và $T_2 = 0.375$ (`A2`), tính $R = \\frac{4 A_2 - A_1}{3}$ tại `B2`.',
      en: 'Richardson extrapolation in SPREADSHEET: given trapezoid estimates `A1 = 0.5` and `A2 = 0.375`, compute `B2 = (4*A2 - A1)/3`.',
    },
    options: ['\\frac{1}{3} \\approx 0.3333', '0.3750', '0.4375', '0.2500'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập A1=0.5, A2=0.375 và công thức Romberg =(4*A2−A1)/3 tại B2', en: 'Enter A1=0.5, A2=0.375 and Romberg =(4*A2−A1)/3 in B2' },
        explanation: {
          vi: 'Mở `SPREADSHEET`, xóa `OPTN → 3`, nhập `0.5 = 0.375 =`, lên `▲` sang phải `►` đến `B2`, nhập `=(4*A2−A1)/3 =`. Đọc đúng $1/3$!',
          en: 'Open `SPREADSHEET`, clear `OPTN → 3`, enter `0.5 = 0.375 =`, move `▲ ►` to `B2`, enter `=(4*A2−A1)/3 =`. Exact $1/3$!',
        },
        keys: 'M_SHEET SH_CLR 0.5 EXE 0.375 EXE UP RIGHT EQ ( 4 * A 2 - A 1 ) / 3 EXE',
        hint: { vi: 'B2 ≈ 0.333333 = 1/3 (Đáp án A)', en: 'B2 ≈ 0.333333 = 1/3 (Option A)' },
        verifyMode: 'SPREADSHEET',
        verifyOutputContains: 'B2=0.3333',
      },
    ],
  },

  'trick-193-uni-comp-gamma-beta': {
    statementLatex: {
      vi: 'Tính hàm Euler Beta $B(2, 3) = \\int_0^1 x (1-x)^2 dx = \\frac{1!\\,2!}{4!}$ trực tiếp bằng tích phân trong COMP.',
      en: 'Evaluate the Euler Beta function $B(2, 3) = \\int_0^1 x(1 - x)^2 dx$ directly in COMP.',
    },
    options: ['\\frac{1}{12}', '\\frac{1}{6}', '\\frac{1}{24}', '\\frac{1}{4}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm ∫₀¹ X(1 − X)² dx trong COMP', en: 'Evaluate ∫₀¹ X(1 − X)² dx in COMP' },
        explanation: {
          vi: 'Vào `COMP`, bấm $\\int_0^1 X(1-X)^2 dx = \\frac{1}{12} \\approx 0.08333$.',
          en: 'In `COMP`, compute $\\int_0^1 X(1-X)^2 dx = \\frac{1}{12} \\approx 0.08333$.',
        },
        keys: 'M_COMP AC INT X * ( 1 - X ) SQR RIGHT 0 RIGHT 1 RIGHT EXE',
        hint: { vi: 'B(2,3) = 1/12 ≈ 0.08333 (Đáp án A)', en: 'B(2,3) = 1/12 ≈ 0.08333 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '0.08333',
      },
    ],
  },

  'trick-194-uni-stat-capm-beta': {
    statementLatex: {
      vi: 'Tài chính CAPM: Lợi suất thị trường $X = (1, 2, 3, 4)\\%$ và cổ phiếu $Y = (1.5, 3, 4.5, 6)\\%$. Dùng STAT `2-Var Linear` (tắt Freq) đọc hệ số Beta $\\beta = \\text{regB}$.',
      en: 'CAPM Finance: Market returns $X=(1,2,3,4)\\%$ and stock $Y=(1.5,3,4.5,6)\\%$. Use 2-Var Linear STAT (Freq OFF) to read $\\beta = \\text{regB}$.',
    },
    options: ['\\beta = 1.5', '\\beta = 1.0', '\\beta = 2.0', '\\beta = 0.5'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập lợi suất X, Y vào STAT → 2 (tắt Freq) và đọc regB', en: 'Enter X, Y returns in STAT → 2 (Freq OFF) and read regB' },
        explanation: {
          vi: 'Bấm `MENU → 6 → 2`, tắt Freq (`OPTN → 4`), nhập `X = 1,2,3,4`, `Y = 1.5,3,4.5,6`, bấm `AC`, gọi `OPTN → ▼ → 8` (`regB`) rồi `=`.',
          en: 'Press `MENU → 6 → 2`, toggle Freq OFF, enter `X = 1..4`, `Y = 1.5..6`, press `AC`, invoke `OPTN → ▼ → 8` (`regB`), and `=`.',
        },
        keys: 'M_STAT 2 ST_FREQ 1 EXE 2 EXE 3 EXE 4 EXE RIGHT UP UP UP UP 1.5 EXE 3 EXE 4.5 EXE 6 EXE AC ST_REGB EXE',
        hint: { vi: 'β = regB = 1.5 (Đáp án A)', en: 'β = regB = 1.5 (Option A)' },
        verifyMode: 'STAT',
        verifyOutputContains: '1.5',
      },
    ],
  },

  'trick-195-uni-stat-weighted-2var': {
    statementLatex: {
      vi: 'Hồi quy tuyến tính có trọng số (`Freq ON`) trên bảng mặc định 4 dòng của STAT (`MENU → 6 → 2`), tổng tần số $n = 20$. Tính bảng kết quả bằng `OPTN → 2`.',
      en: 'Run weighted 2-Var linear regression (`Freq ON`) in STAT (`MENU → 6 → 2`) with total weight $n = 20$ via `OPTN → 2`.',
    },
    options: ['n = 20,\\; \\bar{x} = 23.5', 'n = 4,\\; \\bar{x} = 25', 'n = 20,\\; \\bar{x} = 28.5', 'n = 20,\\; \\bar{x} = 20'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở STAT → 2 (giữ Freq ON) và chạy OPTN → 2', en: 'Open STAT → 2 (keep Freq ON) and run OPTN → 2' },
        explanation: {
          vi: 'Bấm `MENU → 6 → 2` (cột Freq đang bật sẵn: 4, 8, 5, 3), bấm `OPTN → 2` để tính ngay hồi quy có trọng số với $n = 20$!',
          en: 'Press `MENU → 6 → 2` (Freq ON with weights 4, 8, 5, 3), then `OPTN → 2` for weighted OLS with $n = 20$!',
        },
        keys: 'M_STAT 2 ST_CALC',
        hint: { vi: 'n = 20, x̄ = 23.5 (Đáp án A)', en: 'n = 20, x̄ = 23.5 (Option A)' },
        verifyMode: 'STAT',
        verifyOutputContains: 'n=20 mean=23.5',
      },
    ],
  },

  'trick-196-uni-stat-quad-vertex': {
    statementLatex: {
      vi: 'Hồi quy Parabol $y = a + bx + cx^2$ trong STAT (`MENU → 6 → 3`, tắt Freq) qua 4 điểm $(0; 1), (1; 4), (2; 5), (3; 4)$ ($y = 1 + 4x - x^2$) để dự báo đỉnh tại `ŷ(2)`.',
      en: 'Fit quadratic regression $y = a + bx + cx^2$ in STAT (`MENU → 6 → 3`, Freq OFF) through $(0,1),(1,4),(2,5),(3,4)$ and evaluate peak `ŷ(2)`.',
    },
    options: ['\\hat{y}(2) = 5', '\\hat{y}(2) = 4', '\\hat{y}(2) = 6', '\\hat{y}(2) = 3'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở STAT → 3 (Parabol), nhập 4 điểm và gọi ŷ(2)', en: 'Open STAT → 3 (Quadratic), enter 4 points and compute ŷ(2)' },
        explanation: {
          vi: 'Bấm `MENU → 6 → 3`, tắt Freq (`OPTN → 4`), nhập X `0=1=2=3=`, sang Y nhập `1=4=5=4=`, bấm `AC` và gọi `ŷ(2) = 5`.',
          en: 'Press `MENU → 6 → 3`, toggle Freq OFF, enter X `0..3`, Y `1,4,5,4`, press `AC`, and evaluate `ŷ(2) = 5`.',
        },
        keys: 'M_STAT 3 ST_FREQ 0 EXE 1 EXE 2 EXE 3 EXE RIGHT UP UP UP UP 1 EXE 4 EXE 5 EXE 4 EXE AC ST_YHAT 2 ) EXE',
        hint: { vi: 'ŷ(2) = 5 (đỉnh parabol, Đáp án A)', en: 'ŷ(2) = 5 (parabola peak, Option A)' },
        verifyMode: 'STAT',
        verifyOutputContains: '5',
      },
    ],
  },

  'trick-197-uni-dist-sample-size': {
    statementLatex: {
      vi: 'Tìm phân vị $z_{0.025}$ bằng DIST Inv Normal (`Tail: CENTER`, `Area = 0.95`) rồi dùng `Ans` tính cỡ mẫu tối thiểu $n = (z \\cdot 10 / 2)^2$ trong COMP.',
      en: 'Find $z_{0.025}$ via DIST Inv Normal (`Tail: CENTER`, `Area = 0.95`), then compute sample size $n = (z \\cdot 10 / 2)^2$ in COMP.',
    },
    options: ['n = 97\\; (96.04)', 'n = 68', 'n = 120', 'n = 50'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tra z_0.025 = 1.96 trong DIST Inv Normal (CENTER)', en: 'Look up z_0.025 = 1.96 in DIST Inv Normal (CENTER)' },
        explanation: {
          vi: 'Bấm `MENU → 7 → 3`, bấm `▲` chọn `2` (CENTER), giữ nguyên `0.95, 1, 0` (`=`×3). Giá trị $1.96$ tự lưu vào `Ans`!',
          en: 'Press `MENU → 7 → 3`, `▲` then `2` (CENTER), press `=` three times. Saves $1.96$ into `Ans`!',
        },
        keys: 'M_DIST 3 UP 2 EXE EXE EXE',
        hint: { vi: 'z = 1.95996 (đã lưu vào Ans)', en: 'z = 1.95996 (saved in Ans)' },
        verifyMode: 'DIST',
        verifyOutputContains: '1.9599',
      },
      {
        title: { vi: 'Chuyển về COMP tính (Ans × 10 ÷ 2)²', en: 'Switch to COMP and compute (Ans × 10 ÷ 2)²' },
        explanation: {
          vi: 'Bấm `MENU → 1 → AC`, nhập `(Ans × 10 ÷ 2)² =` → `96.036` → làm tròn lên $n = 97$!',
          en: 'Press `MENU → 1 → AC`, compute `(Ans × 10 ÷ 2)² =` → `96.036` → round up to $n = 97$!',
        },
        keys: 'M_COMP AC ( ANS * 10 / 2 ) SQR EXE',
        hint: { vi: '96.036 → cỡ mẫu tối thiểu n = 97 (Đáp án A)', en: '96.036 → minimum sample size n = 97 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '96.03',
      },
    ],
  },

  'trick-198-uni-dist-poisson-rare': {
    statementLatex: {
      vi: 'Xấp xỉ Nhị thức hiếm $B(100, 0.02)$ bằng Poisson $P(\\lambda = 2)$: dùng DIST Trang 2 `Poisson CD` (`MENU → 7 → ▼ → 3`) tính $P(X \\le 3)$.',
      en: 'Approximate rare Binomial $B(100, 0.02)$ by Poisson($\\lambda = 2$): use DIST Page 2 `Poisson CD` (`MENU → 7 → ▼ → 3`) for $P(X \\le 3)$.',
    },
    options: ['0.8571', '0.6767', '0.1804', '0.9473'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở DIST Trang 2 → Poisson CD với k = 3, λ = 2', en: 'Open DIST Page 2 → Poisson CD with k = 3, λ = 2' },
        explanation: {
          vi: 'Bấm `MENU → 7 → ▼ → 3`, giữ nguyên `k = 3, λ = 2` và nhấn `=` hai lần.',
          en: 'Press `MENU → 7 → ▼ → 3`, keep `k = 3, λ = 2`, press `=` twice.',
        },
        keys: 'M_DIST DOWN 3 EXE EXE',
        hint: { vi: 'P(X ≤ 3) ≈ 0.85712 (Đáp án A)', en: 'P(X ≤ 3) ≈ 0.85712 (Option A)' },
        verifyMode: 'DIST',
        verifyOutputContains: '0.8571',
      },
    ],
  },

  'trick-199-uni-dist-normal-cc': {
    statementLatex: {
      vi: 'Xấp xỉ chuẩn cho $B(100, 0.5)$ ($\\mu = 50, \\sigma = 5$): tính $P(X \\le 55)$ có hiệu chỉnh liên tục $+0.5$ bằng Normal CD trên $[0; 55.5]$.',
      en: 'Normal approximation to $B(100, 0.5)$ ($\\mu=50, \\sigma=5$): compute $P(X \\le 55)$ with $+0.5$ continuity correction on $[0, 55.5]$.',
    },
    options: ['0.8643', '0.8413', '0.5000', '0.9332'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở DIST → 2 (Normal CD) nhập Lower=0, Upper=55.5, σ=5, μ=50', en: 'Open DIST → 2 (Normal CD) with Lower=0, Upper=55.5, σ=5, μ=50' },
        explanation: {
          vi: 'Bấm `MENU → 7 → 2`. Xóa và nhập `0 =`, `55.5 =`, `5 =`, `50 =`. Kết quả $0.8643$ khớp sát Binomial CD thật!',
          en: 'Press `MENU → 7 → 2`. Clear and enter `0 =`, `55.5 =`, `5 =`, `50 =`. Yields $0.8643$!',
        },
        keys: 'M_DIST 2 AC 0 EXE AC 55.5 EXE AC 5 EXE AC 50 EXE',
        hint: { vi: 'P(X ≤ 55.5) ≈ 0.86433 (Đáp án A)', en: 'P(X ≤ 55.5) ≈ 0.86433 (Option A)' },
        verifyMode: 'DIST',
        verifyOutputContains: '0.8643',
      },
    ],
  },

  'trick-200-uni-finance-ear-verify': {
    statementLatex: {
      vi: 'Tính lãi suất thực hiệu dụng (EAR) của lãi danh nghĩa $12\\%$/năm ghép lãi hàng tháng: $\\text{EAR} = (1 + 0.12/12)^{12} - 1$.',
      en: 'Compute Effective Annual Rate (EAR) for $12\\%$ nominal compounded monthly: $\\text{EAR} = (1 + 0.12/12)^{12} - 1$.',
    },
    options: ['12.68\\%', '12.00\\%', '12.55\\%', '12.75\\%'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính (1 + 0.12/12)¹² − 1 trong COMP', en: 'Compute (1 + 0.12/12)¹² − 1 in COMP' },
        explanation: {
          vi: 'Vào `COMP`, bấm `(1 + 0.01)^12 − 1 = 0.126825` → $12.68\\%$/năm!',
          en: 'In `COMP`, compute `(1 + 0.01)^12 − 1 = 0.126825` → $12.68\\%$/yr!',
        },
        keys: 'M_COMP AC ( 1 + 0.01 ) POW 12 RIGHT - 1 EXE',
        hint: { vi: 'EAR ≈ 0.126825 = 12.68% (Đáp án A)', en: 'EAR ≈ 0.126825 = 12.68% (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '0.1268',
      },
    ],
  },

  'trick-201-uni-finance-bond-duration': {
    statementLatex: {
      vi: 'Trái phiếu không trả lãi định kỳ (zero-coupon) kỳ hạn $2$ năm, mệnh giá $1000$, giá thị trường $907.03$. Dùng SOLVE tìm lợi suất đáo hạn YTM từ $\\frac{1000}{(1+y)^2} = 907.03$.',
      en: 'A 2-year zero-coupon bond (face $1000$) trades at $907.03$. Use SOLVE on $\\frac{1000}{(1+y)^2} = 907.03$ to find YTM.',
    },
    options: ['5\\%\\; (0.05)', '4\\%\\; (0.04)', '6\\%\\; (0.06)', '10\\%\\; (0.10)'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Giải 1000/(1+X)² = 907.03 bằng SOLVE tại x₀ = 0.05', en: 'Solve 1000/(1+X)² = 907.03 via SOLVE from x₀ = 0.05' },
        explanation: {
          vi: 'Vào `COMP`, nhập $\\frac{1000}{(1+X)^2} = 907.03$, bấm `SHIFT + CALC`, đoán `0.04 =`. Máy trả ngay $y \\approx 0.05 = 5\\%$!',
          en: 'In `COMP`, enter $\\frac{1000}{(1+X)^2} = 907.03$, press `SHIFT + CALC`, guess `0.04 =`. Returns $y \\approx 0.05 = 5\\%$!',
        },
        keys: 'M_COMP AC FRAC 1000 RIGHT ( 1 + X ) SQR RIGHT EQ 907.03 SOLVE 0.04 EXE',
        hint: { vi: 'YTM ≈ 0.0500 (5%, Đáp án A)', en: 'YTM ≈ 0.0500 (5%, Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '0.04999',
      },
    ],
  },

  'trick-202-uni-econ-surplus': {
    statementLatex: {
      vi: 'Thị trường có đường cầu $P_d(Q) = 100 - 2Q$, cân bằng tại $(Q^* = 20, P^* = 60)$. Tính thặng dư tiêu dùng $\\text{CS} = \\int_0^{20} (100 - 2Q - 60)\\,dQ$.',
      en: 'With demand $P_d(Q) = 100 - 2Q$ and equilibrium $(Q^*=20, P^*=60)$, compute consumer surplus $\\text{CS} = \\int_0^{20} (40 - 2Q)\\,dQ$.',
    },
    options: ['400', '200', '600', '800'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm tích phân ∫₀²⁰ (40 − 2X) dx', en: 'Evaluate ∫₀²⁰ (40 − 2X) dx' },
        explanation: {
          vi: 'Vào `COMP`, bấm $\\int_0^{20} (40 - 2X) dx = 400$. Visual Inspector tô sáng ngay vùng tam giác thặng dư tiêu dùng!',
          en: 'In `COMP`, compute $\\int_0^{20} (40 - 2X) dx = 400$. Visual Inspector shades the consumer surplus triangle!',
        },
        keys: 'M_COMP AC INT 40 - 2 X RIGHT 0 RIGHT 20 RIGHT EXE',
        hint: { vi: 'CS = 400 (Đáp án A)', en: 'CS = 400 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '400',
      },
    ],
  },

  'trick-203-uni-sheet-chi2-gof': {
    statementLatex: {
      vi: 'Kiểm định Chi-bình phương: $O = (26, 14)$, $E = (20, 20)$. Lập bảng SPREADSHEET tính $\\chi^2 = \\sum \\frac{(O_i - E_i)^2}{E_i}$ tại ô `C3`.',
      en: 'Chi-square test: $O = (26, 14)$, $E = (20, 20)$. Use SPREADSHEET to compute $\\chi^2 = \\sum (O_i - E_i)^2 / E_i$ in cell `C3`.',
    },
    options: ['3.6', '1.8', '7.2', '2.4'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập O (A1:A2), E (B1:B2), Fill C1:C2=(A1−B1)²/B1 và C3=SUM(C1:C2)', en: 'Enter O (A1:A2), E (B1:B2), Fill C1:C2=(A1−B1)²/B1 and C3=SUM(C1:C2)' },
        explanation: {
          vi: 'Mở `SPREADSHEET`, xóa `OPTN → 3`, nhập `26 = 14 =`, sang `B1` nhập `20 = 20 =`, Fill `=(A1-B1)^2/B1` vào `C1:C2`, rồi tại `C3` bấm `=SUM(C1:C2)`.',
          en: 'Open `SPREADSHEET`, clear, enter `26, 14` in `A1:A2`, `20, 20` in `B1:B2`, Fill `=(A1-B1)^2/B1` into `C1:C2`, then `=SUM(C1:C2)` in `C3`.',
        },
        keys: 'M_SHEET SH_CLR 26 EXE 14 EXE UP UP RIGHT 20 EXE 20 EXE SH_FILLF EQ ( A 1 - B 1 ) SQR / B 1 DOWN C 1 SH_COLON C 2 EXE RIGHT EQ SH_SUM C 1 SH_COLON C 2 ) EXE',
        hint: { vi: 'χ² = C3 = 3.6 (Đáp án A)', en: 'χ² = C3 = 3.6 (Option A)' },
        verifyMode: 'SPREADSHEET',
        verifyOutputContains: 'C3=3.6',
      },
    ],
  },

  'trick-204-uni-basen-rgb-pack': {
    statementLatex: {
      vi: 'Tách kênh xanh lá (Green) của mã màu RGB 24-bit `#1A80FF` trong BASE-N (HEX) bằng mặt nạ `(1A80FF AND FF00) ÷ 100`.',
      en: 'Extract the Green channel of 24-bit RGB `#1A80FF` in BASE-N (HEX) via `(1A80FF AND FF00) ÷ 100`.',
    },
    options: ['80_{16}\\; (128_{10})', '\\text{FF}_{16}\\; (255_{10})', '1\\text{A}_{16}\\; (26_{10})', '40_{16}\\; (64_{10})'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở BASE-N → HEX và tính (1A80FF AND FF00) ÷ 100', en: 'Open BASE-N → HEX and compute (1A80FF AND FF00) ÷ 100' },
        explanation: {
          vi: 'Bấm `MENU → 3`, bấm `x^□` (HEX), nhập `(1A80FF AND FF00) ÷ 100 =`. Kênh Green đúng bằng `80₁₆ = 128₁₀`!',
          en: 'Open `MENU → 3`, press `x^□` (HEX), compute `(1A80FF AND FF00) ÷ 100 =`. Green channel is `80₁₆ = 128₁₀`!',
        },
        keys: 'M_BASEN B_HEX ( 1 HA 80 HF HF BAND HF HF 00 ) / 100 EXE',
        hint: { vi: 'HEX: 80 · DEC: 128 (Đáp án A)', en: 'HEX: 80 · DEC: 128 (Option A)' },
        verifyMode: 'BASE_N',
        verifyOutputContains: '128 80',
      },
    ],
  },

  'trick-205-uni-basen-xor-checksum': {
    statementLatex: {
      vi: 'Tính mã kiểm tra XOR Checksum của 3 byte HEX `A5 XOR 3C XOR 0F` trong BASE-N (HEX).',
      en: 'Compute the XOR Checksum of three HEX bytes `A5 XOR 3C XOR 0F` in BASE-N (HEX).',
    },
    options: ['96_{16}', '\\text{A5}_{16}', '99_{16}', '69_{16}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở BASE-N → HEX và tính A5 XOR 3C XOR 0F', en: 'Open BASE-N → HEX and compute A5 XOR 3C XOR 0F' },
        explanation: {
          vi: 'Bấm `MENU → 3`, bấm `x^□` (HEX), nhập `A5`, `OPTN → 3` (`XOR`), `3C`, `OPTN → 3`, `0F`, rồi `=`.',
          en: 'Press `MENU → 3`, `x^□` (HEX), enter `A5 XOR 3C XOR 0F =` (`OPTN → 3` for `XOR`).',
        },
        keys: 'M_BASEN B_HEX HA 5 BXOR 3 HC BXOR 0 HF EXE',
        hint: { vi: 'Checksum = 96₁₆ (DEC: 150, Đáp án A)', en: 'Checksum = 96₁₆ (DEC: 150, Option A)' },
        verifyMode: 'BASE_N',
        verifyOutputContains: '150 96',
      },
    ],
  },

  'trick-206-uni-cmplx-bode-filter': {
    statementLatex: {
      vi: 'Mạch lọc thông thấp RC có hàm truyền tại tần số cắt $H(j\\omega_c) = \\frac{1}{1 + i}$. Tính góc pha $\\arg(H)$ ở chế độ DEG trong CMPLX.',
      en: 'A low-pass RC filter has transfer function $H(j\\omega_c) = \\frac{1}{1 + i}$ at cutoff. Compute phase $\\arg(H)$ in CMPLX (DEG).',
    },
    options: ['-45^\\circ', '45^\\circ', '-90^\\circ', '-30^\\circ'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Đổi DEG và bấm arg(1 / (1 + i)) trong CMPLX', en: 'Set DEG and evaluate arg(1 / (1 + i)) in CMPLX' },
        explanation: {
          vi: 'Bấm `DEG`, mở `MENU → 2`, bấm `OPTN → 1` (`arg(`), nhập `1 ÷ (1 + i) ) =`. Góc pha đúng bằng $-45^\\circ$!',
          en: 'Set `DEG`, open `MENU → 2`, press `OPTN → 1` (`arg(`), enter `1 ÷ (1 + i) ) =`. Exact $-45^\\circ$ phase shift!',
        },
        keys: 'DEG M_CMPLX CARG 1 / ( 1 + I ) ) EXE',
        hint: { vi: '∠H = −45° (Đáp án A)', en: '∠H = −45° (Option A)' },
        verifyMode: 'CMPLX',
        verifyOutputContains: '-45',
      },
    ],
  },

  'trick-207-uni-cmplx-rf-vswr': {
    statementLatex: {
      vi: 'Đường dây RF trở kháng đặc tính $Z_0 = 50\\,\\Omega$, tải $Z_L = 50 + 50i\\,\\Omega$. Tính độ lớn hệ số phản xạ $|\\Gamma| = \\left|\\frac{Z_L - Z_0}{Z_L + Z_0}\\right|$ trong CMPLX.',
      en: 'RF line with $Z_0 = 50\\,\\Omega$ and load $Z_L = 50 + 50i\\,\\Omega$. Compute reflection magnitude $|\\Gamma| = |(Z_L-Z_0)/(Z_L+Z_0)|$ in CMPLX.',
    },
    options: ['\\frac{1}{\\sqrt{5}} \\approx 0.4472', '0.5000', '0.7071', '0.2500'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm Abs((50i) / (100 + 50i)) trong CMPLX', en: 'Evaluate Abs((50i) / (100 + 50i)) in CMPLX' },
        explanation: {
          vi: 'Vào `MENU → 2`, bấm `Abs(50i ÷ (100 + 50i)) =`. Kết quả $|\\Gamma| = \\frac{\\sqrt{5}}{5} \\approx 0.4472$!',
          en: 'Open `MENU → 2`, compute `Abs(50i ÷ (100 + 50i)) =`. Outputs $|\\Gamma| = \\frac{\\sqrt{5}}{5} \\approx 0.4472$!',
        },
        keys: 'M_CMPLX ABS 50 I / ( 100 + 50 I ) RIGHT EXE',
        hint: { vi: '|Γ| ≈ 0.44721 (Đáp án A)', en: '|Γ| ≈ 0.44721 (Option A)' },
        verifyMode: 'CMPLX',
        verifyOutputContains: '0.4472',
      },
    ],
  },

  'trick-208-uni-cmplx-transcendental': {
    statementLatex: {
      vi: 'Giải tích phức: Tính giá trị chính của $e^{i\\pi}$ trong CMPLX (chế độ RAD) để kiểm chứng đồng nhất thức Euler $e^{i\\pi} = -1$.',
      en: 'Complex Analysis: Evaluate the principal value $e^{i\\pi}$ in CMPLX (RAD) to verify Euler\'s identity $e^{i\\pi} = -1$.',
    },
    options: ['-1', '1', 'i', '-i'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm e^(i·π) trong CMPLX (RAD)', en: 'Evaluate e^(i·π) in CMPLX (RAD)' },
        explanation: {
          vi: 'Vào `MENU → 2` (mặc định RAD), bấm `SHIFT + ln` ($e^{\\square}$), nhập `i × π`, rồi `=`. Trả ngay `-1`!',
          en: 'Open `MENU → 2` (RAD), press `SHIFT + ln` ($e^{\\square}$), enter `i × π`, press `=`. Returns exact `-1`!',
        },
        keys: 'M_CMPLX EXPE I * PI RIGHT EXE',
        hint: { vi: 'e^(iπ) = −1 (Đáp án A)', en: 'e^(iπ) = −1 (Option A)' },
        verifyMode: 'CMPLX',
        verifyOutputContains: '-1',
      },
    ],
  },

  'trick-209-uni-phys-reciprocal-xinv': {
    statementLatex: {
      vi: 'Hai điện trở $R_1 = 6\\,\\Omega$ và $R_2 = 3\\,\\Omega$ mắc song song. Dùng phím nghịch đảo $x^{-1}$ (`SHIFT + x^□`) tính nhanh $(6^{-1} + 3^{-1})^{-1}$.',
      en: 'Two resistors $R_1 = 6\\,\\Omega$ and $R_2 = 3\\,\\Omega$ in parallel. Use $x^{-1}$ (`SHIFT + x^□`) to compute $(6^{-1} + 3^{-1})^{-1}$.',
    },
    options: ['2\\,\\Omega', '9\\,\\Omega', '4.5\\,\\Omega', '1.5\\,\\Omega'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm (6⁻¹ + 3⁻¹)⁻¹ trong COMP', en: 'Evaluate (6⁻¹ + 3⁻¹)⁻¹ in COMP' },
        explanation: {
          vi: 'Vào `COMP`, bấm `( 6 SHIFT x^□ + 3 SHIFT x^□ ) SHIFT x^□ = 2` Ω cực nhanh!',
          en: 'In `COMP`, compute `( 6⁻¹ + 3⁻¹ )⁻¹ = 2` Ω cleanly in one step!',
        },
        keys: 'M_COMP AC ( 6 INV + 3 INV ) INV EXE',
        hint: { vi: 'R_td = 2 Ω (Đáp án A)', en: 'R_eq = 2 Ω (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '2',
      },
    ],
  },

  'trick-210-uni-phys-relativity-lorentz': {
    statementLatex: {
      vi: 'Một hạt chuyển động với tốc độ $v = 0.6c$ ($\\beta = 0.6$). Tính hệ số Lorentz $\\gamma = (1 - 0.6^2)^{-1/2} = \\frac{1}{\\sqrt{1 - 0.6^2}}$.',
      en: 'A particle moves at $v = 0.6c$ ($\\beta = 0.6$). Compute the Lorentz factor $\\gamma = 1 / \\sqrt{1 - 0.6^2}$.',
    },
    options: ['1.25', '1.67', '0.80', '1.50'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính 1 / √(1 − 0.6²) trong COMP', en: 'Evaluate 1 / √(1 − 0.6²) in COMP' },
        explanation: {
          vi: 'Vào `COMP`, bấm $\\frac{1}{\\sqrt{1 - 0.6^2}} = \\frac{5}{4} = 1.25$.',
          en: 'In `COMP`, compute $\\frac{1}{\\sqrt{1 - 0.6^2}} = \\frac{5}{4} = 1.25$.',
        },
        keys: 'M_COMP AC FRAC 1 RIGHT SQRT 1 - 0.6 SQR RIGHT RIGHT EXE',
        hint: { vi: 'γ = 5/4 = 1.25 (Đáp án A)', en: 'γ = 5/4 = 1.25 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '1.25',
      },
    ],
  },

  'trick-211-uni-chem-nernst-arrhenius': {
    statementLatex: {
      vi: 'Phương trình Nernst tại $298\\text{ K}$: $E = E^\\circ - \\frac{0.0592}{n}\\log(Q)$ với $E^\\circ = 1.10\\text{ V}, n = 2, Q = 100$. Tính thế điện cực $E$ (V).',
      en: 'Nernst equation at $298\\text{ K}$: $E = E^\\circ - \\frac{0.0592}{n}\\log(Q)$ with $E^\\circ = 1.10\\text{ V}, n = 2, Q = 100$. Compute $E$ (V).',
    },
    options: ['1.0408\\text{ V}', '1.1592\\text{ V}', '1.0704\\text{ V}', '0.9816\\text{ V}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính 1.10 − (0.0592/2)·log(100) trong COMP', en: 'Evaluate 1.10 − (0.0592/2)·log(100) in COMP' },
        explanation: {
          vi: 'Vào `COMP`, bấm `1.1 − (0.0592 ÷ 2) × log(100) = 1.0408` V (hoặc gọi hằng số $R, F$ từ `SHIFT + 7`).',
          en: 'In `COMP`, compute `1.1 − (0.0592 ÷ 2) × log(100) = 1.0408` V (or recall $R, F$ via `SHIFT + 7`).',
        },
        keys: 'M_COMP AC 1.1 - FRAC 0.0592 RIGHT 2 RIGHT * LOG 100 RIGHT EXE',
        hint: { vi: 'E = 1.0408 V (Đáp án A)', en: 'E = 1.0408 V (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '1.0408',
      },
    ],
  },

  'trick-212-uni-cs-bigo-crossover': {
    statementLatex: {
      vi: 'So sánh hai thuật toán $f(n) = 8n\\log_2(n)$ và $g(n) = n^2$ trong TABLE 2 hàm trên $[16; 48]$ để tìm ngưỡng $n_0$ mà $O(n\\log n)$ bắt đầu nhanh hơn $O(n^2)$.',
      en: 'Compare $f(n) = 8n\\log_2(n)$ and $g(n) = n^2$ in dual TABLE over $[16, 48]$ to find crossover $n_0$ where $n\\log n$ beats $n^2$.',
    },
    options: ['n_0 \\approx 44', 'n_0 \\approx 16', 'n_0 \\approx 24', 'n_0 \\approx 64'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Quét song song f(x) = 8x·log₂(x) và g(x) = x² trên [16; 48] bước 8', en: 'Scan dual f(x) = 8x·log₂(x) and g(x) = x² on [16, 48] step 8' },
        explanation: {
          vi: 'Mở `TABLE`, nhập $f(X) = 8X\\log_2(X)$ và $g(X) = X^2$, quét `16..48` bước `8`. Tại $n = 48$, $f(48) \\approx 2145 < g(48) = 2304$ → cắt nhau tại $n_0 \\approx 44$!',
          en: 'Open `TABLE`, enter $f(X) = 8X\\log_2(X)$ and $g(X) = X^2$, scan `16..48` step `8`. At $n = 48$, $f(48) \\approx 2145 < g(48) = 2304$ → crossover $n_0 \\approx 44$!',
        },
        keys: 'M_TABLE 8 X * LOGB 2 RIGHT X RIGHT EXE X SQR EXE 16 EXE 48 EXE 8 EXE',
        hint: { vi: 'f(40)=1703 > g(40)=1600, f(48)=2145 < g(48)=2304 → n₀ ≈ 44 (Đáp án A)', en: 'f(40)>g(40), f(48)<g(48) → crossover n₀ ≈ 44 (Option A)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MIN:512',
      },
    ],
  },
};
