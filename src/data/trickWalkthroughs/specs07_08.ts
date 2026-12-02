import type { TrickWalkthroughSpec } from './types';

/**
 * Guided walkthrough specs for Part 7 (University #93-#108) & Part 8 (University Pro #109-#132).
 */
export const SPECS_07_08: Record<string, TrickWalkthroughSpec> = {
  'trick-93-uni-limit-00001': {
    statementLatex: {
      vi: 'Tính giới hạn vô định $0/0$: $L = \\lim_{x \\to 0} \\frac{\\sin(3x)}{x}$ bằng CALC tại $x = 10^{-5}$ (chế độ RAD).',
      en: 'Evaluate the $0/0$ limit $L = \\lim_{x \\to 0} \\frac{\\sin(3x)}{x}$ via CALC at $x = 10^{-5}$ (RAD mode).',
    },
    options: ['3', '1', '0', '\\frac{1}{3}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập sin(3X)/X và CALC tại 10⁻⁵ (RAD)', en: 'Enter sin(3X)/X and CALC at 10⁻⁵ (RAD)' },
        explanation: {
          vi: 'Trong `COMP` (RAD), nhập $\\frac{\\sin(3X)}{X}$, bấm `CALC`, nhập `1 ×10ˣ -5 =`. Kết quả sát $3$ tuyệt đối!',
          en: 'In `COMP` (RAD), enter $\\frac{\\sin(3X)}{X}$, press `CALC`, type `1 ×10ˣ -5 =`. Converges to $3$!',
        },
        keys: 'M_COMP AC FRAC SIN 3 X RIGHT RIGHT X RIGHT CALC 1 E10 -5 EXE',
        hint: { vi: 'L ≈ 3 (Đáp án A)', en: 'L ≈ 3 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '3',
      },
    ],
  },

  'trick-94-uni-matrix-det-rank': {
    statementLatex: {
      vi: 'Tính định thức $\\det(A)$ của ma trận $A = \\begin{pmatrix} 2 & 1 \\\\ 5 & 3 \\end{pmatrix}$ trong chế độ MATRIX.',
      en: 'Compute $\\det(A)$ for $A = \\begin{pmatrix} 2 & 1 \\\\ 5 & 3 \\end{pmatrix}$ in MATRIX mode.',
    },
    options: ['1', '-1', '11', '6'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Định nghĩa MatA 2×2 và nhập (2, 1; 5, 3)', en: 'Define 2×2 MatA with (2, 1; 5, 3)' },
        explanation: {
          vi: 'Mở `MENU → 4 → 1 → 2 → 2`, nhập `2 = 1 = 5 = 3 =`.',
          en: 'Open `MENU → 4 → 1 → 2 → 2`, enter `2 = 1 = 5 = 3 =`.',
        },
        keys: 'M_MATRIX 1 2 2 2 EXE 1 EXE 5 EXE 3 EXE',
        hint: { vi: 'Đã lưu MatA 2×2', en: 'Saved 2×2 MatA' },
        verifyMode: 'MATRIX',
      },
      {
        title: { vi: 'Gọi Det(MatA) từ OPTN → ▼ → 2', en: 'Compute Det(MatA) via OPTN → ▼ → 2' },
        explanation: {
          vi: 'Bấm `AC`, bấm `OPTN → ▼ → 2` (`Det(`), `OPTN → 3` (`MatA`), `)` rồi `=`.',
          en: 'Press `AC`, `OPTN → ▼ → 2` (`Det(`), `OPTN → 3` (`MatA`), `)`, and `=`.',
        },
        keys: 'AC DET MAT_A ) EXE',
        hint: { vi: 'Det(MatA) = 1 (Đáp án A)', en: 'Det(MatA) = 1 (Option A)' },
        verifyMode: 'MATRIX',
        verifyOutputContains: '1',
      },
    ],
  },

  'trick-95-uni-matrix-inverse-axb': {
    statementLatex: {
      vi: 'Tìm ma trận nghịch đảo $A^{-1}$ của $A = \\begin{pmatrix} 2 & 1 \\\\ 5 & 3 \\end{pmatrix}$ bằng phím `SHIFT + x^□` ($x^{-1}$) trong MATRIX.',
      en: 'Find $A^{-1}$ for $A = \\begin{pmatrix} 2 & 1 \\\\ 5 & 3 \\end{pmatrix}$ using `SHIFT + x^□` ($x^{-1}$) in MATRIX.',
    },
    options: ['\\begin{pmatrix} 3 & -1 \\\\ -5 & 2 \\end{pmatrix}', '\\begin{pmatrix} 3 & 1 \\\\ 5 & 2 \\end{pmatrix}', '\\begin{pmatrix} -3 & 1 \\\\ 5 & -2 \\end{pmatrix}', '\\begin{pmatrix} 2 & -1 \\\\ -5 & 3 \\end{pmatrix}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập MatA 2×2 = [[2,1],[5,3]]', en: 'Enter 2×2 MatA = [[2,1],[5,3]]' },
        explanation: {
          vi: 'Vào `MENU → 4 → 1 → 2 → 2`, nhập `2 = 1 = 5 = 3 =`.',
          en: 'Open `MENU → 4 → 1 → 2 → 2`, enter `2 = 1 = 5 = 3 =`.',
        },
        keys: 'M_MATRIX 1 2 2 2 EXE 1 EXE 5 EXE 3 EXE',
        hint: { vi: 'MatA sẵn sàng', en: 'MatA ready' },
        verifyMode: 'MATRIX',
      },
      {
        title: { vi: 'Bấm MatA⁻¹ trong màn hình tính Ma trận', en: 'Evaluate MatA⁻¹ in Matrix Calc' },
        explanation: {
          vi: 'Bấm `AC`, gọi `OPTN → 3` (MatA), bấm `SHIFT + x^□` ($^{-1}$) rồi `=`.',
          en: 'Press `AC`, insert `MatA` (`OPTN → 3`), press `SHIFT + x^□` ($^{-1}$), and `=`.',
        },
        keys: 'AC MAT_A INV EXE',
        hint: { vi: 'MatA⁻¹ = [[3, −1], [−5, 2]] (Đáp án A)', en: 'MatA⁻¹ = [[3, −1], [−5, 2]] (Option A)' },
        verifyMode: 'MATRIX',
        verifyOutputContains: '-5',
      },
    ],
  },

  'trick-96-uni-eigenvalues-eqn': {
    statementLatex: {
      vi: 'Cho ma trận $A = \\begin{pmatrix} 4 & 1 \\\\ 2 & 3 \\end{pmatrix}$ có $\\text{tr}(A) = 7$ và $\\det(A) = 10$. Dùng EQN bậc 2 giải PT đặc trưng $\\lambda^2 - 7\\lambda + 10 = 0$.',
      en: 'For $A = \\begin{pmatrix} 4 & 1 \\\\ 2 & 3 \\end{pmatrix}$ ($\\text{tr}=7, \\det=10$), solve characteristic equation $\\lambda^2 - 7\\lambda + 10 = 0$ in EQN.',
    },
    options: ['\\lambda_1 = 5,\\; \\lambda_2 = 2', '\\lambda_1 = 4,\\; \\lambda_2 = 3', '\\lambda_1 = 6,\\; \\lambda_2 = 1', '\\lambda_1 = 5,\\; \\lambda_2 = -2'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Giải λ² − 7λ + 10 = 0 trong EQN bậc 2', en: 'Solve λ² − 7λ + 10 = 0 in quadratic EQN' },
        explanation: {
          vi: 'Mở `MENU → 9 → 2 → 2`, nhập `1 = -7 = 10 =`. Đọc ngay hai giá trị riêng $\\lambda_1 = 5, \\lambda_2 = 2$.',
          en: 'Open `MENU → 9 → 2 → 2`, enter `1 = -7 = 10 =`. Eigenvalues are $\\lambda_1 = 5, \\lambda_2 = 2$.',
        },
        keys: 'M_EQN 2 2 1 EXE -7 EXE 10 EXE',
        hint: { vi: 'λ₁ = 5, λ₂ = 2 (Đáp án A)', en: 'λ₁ = 5, λ₂ = 2 (Option A)' },
        verifyMode: 'EQN',
        verifyOutputContains: '5',
      },
    ],
  },

  'trick-97-uni-matrix-power-check': {
    statementLatex: {
      vi: 'Cho ma trận tam giác trên $A = \\begin{pmatrix} 1 & 1 \\\\ 0 & 1 \\end{pmatrix}$. Tính $A^3$ trong MATRIX để phát hiện quy luật $A^n = \\begin{pmatrix} 1 & n \\\\ 0 & 1 \\end{pmatrix}$.',
      en: 'For $A = \\begin{pmatrix} 1 & 1 \\\\ 0 & 1 \\end{pmatrix}$, compute $A^3$ in MATRIX to reveal the pattern $A^n = \\begin{pmatrix} 1 & n \\\\ 0 & 1 \\end{pmatrix}$.',
    },
    options: ['\\begin{pmatrix} 1 & 3 \\\\ 0 & 1 \\end{pmatrix}', '\\begin{pmatrix} 1 & 9 \\\\ 0 & 1 \\end{pmatrix}', '\\begin{pmatrix} 3 & 3 \\\\ 0 & 3 \\end{pmatrix}', '\\begin{pmatrix} 1 & 2 \\\\ 0 & 1 \\end{pmatrix}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập MatA = [[1, 1], [0, 1]] và tính MatA³', en: 'Enter MatA = [[1, 1], [0, 1]] and compute MatA³' },
        explanation: {
          vi: 'Vào `MENU → 4 → 1 → 2 → 2`, nhập `1 = 1 = 0 = 1 =`, bấm `AC`, rồi bấm `OPTN → 3` (MatA) `SHIFT + x²` ($^3$) `=`.',
          en: 'Open `MENU → 4 → 1 → 2 → 2`, enter `1 = 1 = 0 = 1 =`, press `AC`, then `MatA` `SHIFT + x²` ($^3$) `=`.',
        },
        keys: 'M_MATRIX 1 2 2 1 EXE 1 EXE 0 EXE 1 EXE AC MAT_A CUBE EXE',
        hint: { vi: 'A³ = [[1, 3], [0, 1]] (Đáp án A)', en: 'A³ = [[1, 3], [0, 1]] (Option A)' },
        verifyMode: 'MATRIX',
        verifyOutputContains: '3',
      },
    ],
  },

  'trick-98-uni-2var-limit-paths': {
    statementLatex: {
      vi: 'Xét $f(x, y) = \\frac{2xy}{x^2 + y^2}$ khi $(x, y) \\to (0, 0)$. Thử đường $y = 2x$ bằng CALC tại $x = 10^{-4}$ để thấy giới hạn phụ thuộc đường đi (bằng $0.8 \\ne 0$).',
      en: 'Test $f(x,y) = \\frac{2xy}{x^2+y^2}$ along path $y = 2x$ at $x = 10^{-4}$ via CALC to see path-dependence ($0.8 \\ne 0$).',
    },
    options: ['\\frac{4}{5} = 0.8', '0', '1', '\\frac{1}{2}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Thay y = 2x vào f(x, y) và CALC tại X = 0.0001', en: 'Substitute y = 2x and CALC at X = 0.0001' },
        explanation: {
          vi: 'Vào `COMP`, nhập $\\frac{2X(2X)}{X^2 + (2X)^2}$, bấm `CALC 0.0001 =`. Ra $0.8 \\ne 0$ (theo $y=0$ ra $0$) → giới hạn không tồn tại!',
          en: 'In `COMP`, enter $\\frac{2X(2X)}{X^2 + (2X)^2}$ and `CALC 0.0001 =`. Gets $0.8 \\ne 0$, proving no limit exists!',
        },
        keys: 'M_COMP AC FRAC 4 X SQR RIGHT X SQR + ( 2 X ) SQR RIGHT CALC 0.0001 EXE',
        hint: { vi: 'Kết quả = 4/5 = 0.8 (Đáp án A)', en: 'Result = 4/5 = 0.8 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '0.8',
      },
    ],
  },

  'trick-99-uni-partial-derivatives': {
    statementLatex: {
      vi: 'Cho $f(x, y) = x^2 y + y^3$. Tính đạo hàm riêng $\\frac{\\partial f}{\\partial x}(2, 3)$ bằng giữ hằng $y = 3$ và bấm $d/dx$ tại $x = 2$.',
      en: 'For $f(x, y) = x^2 y + y^3$, compute partial derivative $\\frac{\\partial f}{\\partial x}(2, 3)$ by fixing $y = 3$ in $d/dx$.',
    },
    options: ['12', '31', '6', '18'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm d/dx(3X² + 27) tại X = 2', en: 'Compute d/dx(3X² + 27) at X = 2' },
        explanation: {
          vi: 'Cố định $y = 3$ rồi bấm `SHIFT + ∫` nhập `3X² + 27` tại `X = 2`. Kết quả đúng bằng $12$.',
          en: 'Fix $y = 3$ and run `d/dx(3X² + 27)` at `X = 2`. Result is exact $12$.',
        },
        keys: 'M_COMP AC DIFF 3 X SQR + 27 RIGHT 2 RIGHT EXE',
        hint: { vi: '∂f/∂x(2, 3) = 12 (Đáp án A)', en: '∂f/∂x(2, 3) = 12 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '12',
      },
    ],
  },

  'trick-100-uni-improper-int-both': {
    statementLatex: {
      vi: 'Tính xấp xỉ tích phân suy rộng loại 1 $I = \\int_0^{+\\infty} e^{-2x} dx$ bằng cách thay cận trên thành $15$.',
      en: 'Evaluate the improper integral $I = \\int_0^{+\\infty} e^{-2x} dx$ by truncating upper bound at $15$.',
    },
    options: ['0.5', '1', '2', '0.25'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm ∫₀¹⁵ e^(−2X) dx trong COMP', en: 'Evaluate ∫₀¹⁵ e^(−2X) dx in COMP' },
        explanation: {
          vi: 'Vào `COMP`, bấm `∫`, nhập $e^{-2X}$, cận `0` đến `15`, rồi `=`. Kết quả hội tụ chính xác về $0.5$.',
          en: 'In `COMP`, compute $\\int_0^{15} e^{-2X} dx = 0.5$ to 10+ digits.',
        },
        keys: 'M_COMP AC INT EXPE -2 X RIGHT RIGHT 0 RIGHT 15 RIGHT EXE',
        hint: { vi: 'I = 0.5 (Đáp án A)', en: 'I = 0.5 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '0.5',
      },
    ],
  },

  'trick-101-uni-taylor-maclaurin': {
    statementLatex: {
      vi: 'Kiểm chứng khai triển Maclaurin $e^x \\approx 1 + x + \\frac{x^2}{2} + \\frac{x^3}{6}$ tại $x = 0.1$ bằng tính sai số $|e^{0.1} - P_3(0.1)|$.',
      en: 'Verify the Maclaurin polynomial $P_3(x) = 1 + x + \\frac{x^2}{2} + \\frac{x^3}{6}$ for $e^x$ at $x = 0.1$.',
    },
    options: ['P_3(0.1) \\approx 1.105167', 'P_3(0.1) \\approx 1.100000', 'P_3(0.1) \\approx 1.210000', 'P_3(0.1) \\approx 1.050000'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính P₃(0.1) trong COMP và so với e^(0.1)', en: 'Evaluate P₃(0.1) in COMP and compare to e^(0.1)' },
        explanation: {
          vi: 'Bấm `1 + 0.1 + 0.1²/2 + 0.1³/6 =` → `1.1051667` (khớp $e^{0.1} \\approx 1.1051709$ tới 5 chữ số thập phân!).',
          en: 'Evaluate `1 + 0.1 + 0.1²/2 + 0.1³/6 =` → `1.1051667` (matches $e^{0.1} \\approx 1.1051709$ to 5 decimals!).',
        },
        keys: 'M_COMP AC 1 + 0.1 + FRAC 0.1 SQR RIGHT 2 RIGHT + FRAC 0.1 CUBE RIGHT 6 RIGHT EXE',
        hint: { vi: 'P₃(0.1) ≈ 1.105167 (Đáp án A)', en: 'P₃(0.1) ≈ 1.105167 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '1.10516',
      },
    ],
  },

  'trick-102-uni-series-dalembert': {
    statementLatex: {
      vi: 'Tính tổng riêng $S_{10} = \\sum_{k=0}^{10} \\left(\\frac{1}{2}\\right)^k$ bằng phím $\\sum$ để thấy chuỗi hội tụ nhanh về $2$.',
      en: 'Compute partial sum $S_{10} = \\sum_{k=0}^{10} (0.5)^k$ with $\\sum$ to observe fast convergence to $2$.',
    },
    options: ['\\approx 1.999', '\\approx 1.500', '\\approx 2.500', '\\approx 1.000'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm ∑(0.5^X, 0, 10) trong COMP', en: 'Evaluate ∑(0.5^X, 0, 10) in COMP' },
        explanation: {
          vi: 'Vào `COMP`, bấm `SHIFT + logₐ` (∑), nhập `0.5^X`, cận `0` đến `10`, rồi `=`.',
          en: 'In `COMP`, press `SHIFT + logₐ` (∑), enter `0.5^X` from `0` to `10`, then `=`.',
        },
        keys: 'M_COMP AC SUM 0.5 POW X RIGHT RIGHT 0 RIGHT 10 RIGHT EXE',
        hint: { vi: 'S₁₀ ≈ 1.999023 → hội tụ về 2 (Đáp án A)', en: 'S₁₀ ≈ 1.999023 → converges to 2 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '1.999',
      },
    ],
  },

  'trick-103-uni-dist-ci-hypo': {
    statementLatex: {
      vi: 'Dùng DIST Normal CD (`MENU → 7 → 2`) tính xác suất $P(-1.96 \\le Z \\le 1.96)$ cho khoảng tin cậy $95\\%$ chuẩn tắc $N(0, 1)$.',
      en: 'Use DIST Normal CD (`MENU → 7 → 2`) to compute $P(-1.96 \\le Z \\le 1.96)$ for a $95\\%$ standard normal CI.',
    },
    options: ['0.9500', '0.9750', '0.6827', '0.9900'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở DIST → 2 (Normal CD) và bấm = với thông số chuẩn (−1.96, 1.96, 1, 0)', en: 'Open DIST → 2 (Normal CD) and compute (−1.96, 1.96, 1, 0)' },
        explanation: {
          vi: 'Bấm `MENU → 7 → 2`. Các tham số chuẩn tắc `Lower = -1.96, Upper = 1.96, σ = 1, μ = 0` đã nạp sẵn → bấm `=` 4 lần để xem ngay kết quả và đồ thị chuông!',
          en: 'Press `MENU → 7 → 2`. Standard values `Lower = -1.96, Upper = 1.96, σ = 1, μ = 0` are ready → press `=` four times!',
        },
        keys: 'M_DIST 2 EXE EXE EXE EXE',
        hint: { vi: 'P(−1.96 ≤ Z ≤ 1.96) ≈ 0.950004 (Đáp án A)', en: 'P(−1.96 ≤ Z ≤ 1.96) ≈ 0.950004 (Option A)' },
        verifyMode: 'DIST',
        verifyOutputContains: '0.9500',
      },
    ],
  },

  'trick-104-uni-ols-regression': {
    statementLatex: {
      vi: 'Chạy hồi quy tuyến tính OLS $y = a + bx$ trong STAT (`MENU → 6 → 2`) trên bảng dữ liệu $(10;21), (20;42), (30;59), (40;81)$ (tắt Freq) để đọc hệ số góc $b$.',
      en: 'Run 2-Var OLS linear regression $y = a + bx$ in STAT (`MENU → 6 → 2`, Freq OFF) on $(10,21),(20,42),(30,59),(40,81)$ to read slope $b$.',
    },
    options: ['b \\approx 1.97', 'b \\approx 1.50', 'b \\approx 2.50', 'b \\approx 0.99'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở STAT → 2 (y = a + bx), tắt Freq và bấm OPTN → 2', en: 'Open STAT → 2 (y = a + bx), toggle Freq OFF and run OPTN → 2' },
        explanation: {
          vi: 'Bấm `MENU → 6 → 2`, bấm `OPTN → 4` tắt cột Freq, rồi bấm `OPTN → 2` để xuất $a, b, r, R^2$ và vẽ đường hồi quy OLS.',
          en: 'Press `MENU → 6 → 2`, press `OPTN → 4` to disable Freq, then `OPTN → 2` to compute OLS $a, b, r, R^2$.',
        },
        keys: 'M_STAT 2 ST_FREQ ST_CALC',
        hint: { vi: 'n = 4, x̄ = 25, b ≈ 1.97 (Đáp án A)', en: 'n = 4, x̄ = 25, b ≈ 1.97 (Option A)' },
        verifyMode: 'STAT',
        verifyOutputContains: 'n=4 mean=25',
      },
    ],
  },

  'trick-105-uni-parametric-deriv-arc': {
    statementLatex: {
      vi: 'Đường cong tham số $x(t) = t^2, y(t) = t^3$. Tính đạo hàm $y\'_x = \\frac{y\'(t)}{x\'(t)}$ tại $t = 2$ bằng thương 2 lệnh $d/dx$.',
      en: 'For parametric curve $x(t) = t^2, y(t) = t^3$, compute slope $y\'_x = \\frac{y\'(t)}{x\'(t)}$ at $t = 2$ via ratio of two $d/dx$ calls.',
    },
    options: ['3', '2', '4', '6'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính d/dx(X³, 2) ÷ d/dx(X², 2)', en: 'Evaluate d/dx(X³, 2) ÷ d/dx(X², 2)' },
        explanation: {
          vi: 'Vào `COMP`, bấm $\\frac{\\frac{d}{dx}(X^3)|_{2}}{\\frac{d}{dx}(X^2)|_{2}} = \\frac{12}{4} = 3$.',
          en: 'In `COMP`, compute $\\frac{d/dx(X^3)|_2}{d/dx(X^2)|_2} = \\frac{12}{4} = 3$.',
        },
        keys: 'M_COMP AC FRAC DIFF X CUBE RIGHT 2 RIGHT RIGHT DIFF X SQR RIGHT 2 RIGHT RIGHT EXE',
        hint: { vi: 'y\'_x(2) = 3 (Đáp án A)', en: 'y\'_x(2) = 3 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '3',
      },
    ],
  },

  'trick-106-uni-ac-circuits-pol-cmplx': {
    statementLatex: {
      vi: 'Mạch RLC có $R = 30\\,\\Omega$, $Z_L - Z_C = 40\\,\\Omega$. Dùng lệnh `Pol(30, 40)` (`SHIFT + +`) ở chế độ DEG tìm tổng trở $Z$ và góc lệch pha $\\varphi$.',
      en: 'An RLC circuit has $R = 30\\,\\Omega$, $X_L - X_C = 40\\,\\Omega$. Use `Pol(30, 40)` in DEG to find impedance $Z$ and phase $\\varphi$.',
    },
    options: ['Z = 50\\,\\Omega,\\; \\varphi \\approx 53.13^\\circ', 'Z = 70\\,\\Omega,\\; \\varphi = 45^\\circ', 'Z = 50\\,\\Omega,\\; \\varphi \\approx 36.87^\\circ', 'Z = 10\\,\\Omega,\\; \\varphi = 53.13^\\circ'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Đổi DEG và bấm Pol(30, 40)', en: 'Set DEG and evaluate Pol(30, 40)' },
        explanation: {
          vi: 'Bấm `DEG`, rồi `SHIFT + +` (`Pol(`), nhập `30`, phẩy `SHIFT + )`, `40`, `)` và `=`. Máy trả `r = 50` (X), `θ ≈ 53.13°` (Y).',
          en: 'Set `DEG`, press `SHIFT + +` (`Pol(`), enter `30, 40)`, and press `=`. Returns `r = 50`, `θ ≈ 53.13°`.',
        },
        keys: 'DEG POL 30 COMMA 40 ) EXE',
        hint: { vi: 'r = 50 Ω, θ ≈ 53.13° (Đáp án A)', en: 'r = 50 Ω, θ ≈ 53.13° (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '50',
      },
    ],
  },

  'trick-107-uni-basen-hex-bitwise': {
    statementLatex: {
      vi: 'Trong chế độ BASE-N (`MENU → 3`), chuyển sang HEX và thực hiện phép mặt nạ bit `FF AND 0F` để trích 4 bit thấp.',
      en: 'In BASE-N (`MENU → 3`), switch to HEX and evaluate bitwise mask `FF AND 0F` to extract the lower nibble.',
    },
    options: ['\\text{0F}_{16}\\; (15_{10})', '\\text{F0}_{16}\\; (240_{10})', '\\text{FF}_{16}\\; (255_{10})', '\\text{01}_{16}\\; (1_{10})'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Vào BASE-N → HEX và tính FF AND F', en: 'Open BASE-N → HEX and evaluate FF AND F' },
        explanation: {
          vi: 'Bấm `MENU → 3`, bấm `x^□` chọn hệ HEX, nhập `FF` (phím `tan` hai lần), bấm `OPTN → 1` (`AND`), nhập `F` rồi `=`.',
          en: 'Press `MENU → 3`, press `x^□` (HEX), type `FF`, press `OPTN → 1` (`AND`), type `F`, and `=`.',
        },
        keys: 'M_BASEN B_HEX HF HF BAND HF EXE',
        hint: { vi: 'HEX: F · DEC: 15 · BIN: 1111 (Đáp án A)', en: 'HEX: F · DEC: 15 · BIN: 1111 (Option A)' },
        verifyMode: 'BASE_N',
        verifyOutputContains: '15 F 1111',
      },
    ],
  },

  'trick-108-uni-chem-phys-const-eqn4': {
    statementLatex: {
      vi: 'Giải hệ bảo toàn mol Hóa học 3 ẩn $\\begin{cases} x + y + z = 0.6 \\\\ 2x + 3y + 2z = 1.4 \\\\ x - z = 0.1 \\end{cases}$ bằng EQN để tìm $x, y, z$.',
      en: 'Solve the 3-species stoichiometry system $x+y+z=0.6$, $2x+3y+2z=1.4$, $x-z=0.1$ in 3-unknown EQN.',
    },
    options: ['x=0.25,\\; y=0.2,\\; z=0.15', 'x=0.2,\\; y=0.2,\\; z=0.2', 'x=0.3,\\; y=0.2,\\; z=0.1', 'x=0.15,\\; y=0.2,\\; z=0.25'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Giải hệ 3 ẩn trong EQN (MENU → 9 → 1 → 3)', en: 'Solve 3-unknown system in EQN (MENU → 9 → 1 → 3)' },
        explanation: {
          vi: 'Mở `MENU → 9 → 1 → 3`, nhập 3 hàng `(1,1,1|0.6)`, `(2,3,2|1.4)`, `(1,0,-1|0.1)`. Đọc ngay $x = 1/4, y = 1/5, z = 3/20$.',
          en: 'Open `MENU → 9 → 1 → 3`, enter rows `(1,1,1|0.6)`, `(2,3,2|1.4)`, `(1,0,-1|0.1)`. Gets $x = 1/4, y = 1/5, z = 3/20$.',
        },
        keys: 'M_EQN 1 3 1 EXE 1 EXE 1 EXE 0.6 EXE 2 EXE 3 EXE 2 EXE 1.4 EXE 1 EXE 0 EXE -1 EXE 0.1 EXE',
        hint: { vi: 'x = 1/4 = 0.25, y = 1/5 = 0.2, z = 3/20 = 0.15 (Đáp án A)', en: 'x = 1/4, y = 1/5, z = 3/20 (Option A)' },
        verifyMode: 'EQN',
        verifyOutputContains: '\\frac{1}{4}',
      },
    ],
  },

  'trick-109-uni-eigenvector-nullspace': {
    statementLatex: {
      vi: 'Cho $A = \\begin{pmatrix} 4 & 1 \\\\ 2 & 3 \\end{pmatrix}$ với trị riêng $\\lambda = 5$. Cố định $v_2 = 1$, giải $(A - 5I)v = 0$ (tức $-v_1 + 1 = 0$) kết hợp $v_2 = 1$ bằng hệ 2 ẩn EQN tìm véc-tơ riêng.',
      en: 'For $A = \\begin{pmatrix} 4 & 1 \\\\ 2 & 3 \\end{pmatrix}$ and $\\lambda = 5$, fix $v_2 = 1$ in $(A - 5I)v = 0$ via 2-unknown EQN to find the eigenvector.',
    },
    options: ['v = (1; 1)^T', 'v = (1; -2)^T', 'v = (2; 1)^T', 'v = (1; -1)^T'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Giải hệ (−v₁ + v₂ = 0, v₂ = 1) trong EQN 2 ẩn', en: 'Solve (−v₁ + v₂ = 0, v₂ = 1) in 2-var EQN' },
        explanation: {
          vi: 'Thay dòng phụ thuộc bằng điều kiện chuẩn hóa $v_2 = 1$: mở `MENU → 9 → 1 → 2`, nhập `-1 = 1 = 0 = 0 = 1 = 1 =`. Ra $v = (1; 1)^T$.',
          en: 'Replace dependent row with normalization $v_2 = 1$: open `MENU → 9 → 1 → 2`, enter `-1 = 1 = 0 = 0 = 1 = 1 =`. Gets $v = (1,1)^T$.',
        },
        keys: 'M_EQN 1 2 -1 EXE 1 EXE 0 EXE 0 EXE 1 EXE 1 EXE',
        hint: { vi: 'v₁ = 1, v₂ = 1 → v = (1; 1)^T (Đáp án A)', en: 'v₁ = 1, v₂ = 1 → v = (1, 1)^T (Option A)' },
        verifyMode: 'EQN',
        verifyOutputContains: '1',
      },
    ],
  },

  'trick-110-uni-change-of-basis': {
    statementLatex: {
      vi: 'Cho cơ sở cũ $B = \\begin{pmatrix} 1 & 1 \\\\ 0 & 1 \\end{pmatrix}$ và cơ sở mới $B\' = \\begin{pmatrix} 2 & 1 \\\\ 1 & 1 \\end{pmatrix}$. Tính ma trận chuyển cơ sở $P = B^{-1} B\'$ trong MATRIX.',
      en: 'Given bases $B = \\begin{pmatrix} 1 & 1 \\\\ 0 & 1 \\end{pmatrix}$ and $B\' = \\begin{pmatrix} 2 & 1 \\\\ 1 & 1 \\end{pmatrix}$, compute change-of-basis matrix $P = B^{-1} B\'$ in MATRIX.',
    },
    options: ['\\begin{pmatrix} 1 & 0 \\\\ 1 & 1 \\end{pmatrix}', '\\begin{pmatrix} 3 & 2 \\\\ 1 & 1 \\end{pmatrix}', '\\begin{pmatrix} 1 & 1 \\\\ 0 & 1 \\end{pmatrix}', '\\begin{pmatrix} 2 & 0 \\\\ 1 & 1 \\end{pmatrix}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Định nghĩa MatA = B và MatB = B\' (2×2)', en: 'Define 2×2 MatA = B and MatB = B\'' },
        explanation: {
          vi: 'Vào `MENU → 4`, nhập `MatA = [[1,1],[0,1]]` và `MatB = [[2,1],[1,1]]`.',
          en: 'Open `MENU → 4`, define `MatA = [[1,1],[0,1]]` and `MatB = [[2,1],[1,1]]`.',
        },
        keys: 'M_MATRIX 1 2 2 1 EXE 1 EXE 0 EXE 1 EXE MAT_DEF 2 2 2 2 EXE 1 EXE 1 EXE 1 EXE',
        hint: { vi: 'Đã lưu MatA và MatB', en: 'Saved MatA and MatB' },
        verifyMode: 'MATRIX',
      },
      {
        title: { vi: 'Tính MatA⁻¹ × MatB trong 1 dòng', en: 'Compute MatA⁻¹ × MatB in one line' },
        explanation: {
          vi: 'Bấm `AC`, nhập `MatA⁻¹ × MatB =` → $\\begin{pmatrix} 1 & 0 \\\\ 1 & 1 \\end{pmatrix}$.',
          en: 'Press `AC` and compute `MatA⁻¹ × MatB =` → $\\begin{pmatrix} 1 & 0 \\\\ 1 & 1 \\end{pmatrix}$.',
        },
        keys: 'AC MAT_A INV * MAT_B EXE',
        hint: { vi: 'P = [[1, 0], [1, 1]] (Đáp án A)', en: 'P = [[1, 0], [1, 1]] (Option A)' },
        verifyMode: 'MATRIX',
        verifyOutputContains: '1 & 0',
      },
    ],
  },

  'trick-111-uni-quadratic-form-sylvester': {
    statementLatex: {
      vi: 'Xét dạng toàn phương $Q = 2x^2 + 2xy + 2y^2$ có ma trận $A = \\begin{pmatrix} 2 & 1 \\\\ 1 & 2 \\end{pmatrix}$. Tính định thức con chính $\\Delta_2 = \\det(A)$ bằng tiêu chuẩn Sylvester.',
      en: 'For quadratic form $Q = 2x^2 + 2xy + 2y^2$ with matrix $A = \\begin{pmatrix} 2 & 1 \\\\ 1 & 2 \\end{pmatrix}$, compute leading minor $\\Delta_2 = \\det(A)$.',
    },
    options: ['\\Delta_2 = 3 > 0', '\\Delta_2 = 5 > 0', '\\Delta_2 = -3 < 0', '\\Delta_2 = 0'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập ma trận đối xứng MatA và tính Det(MatA)', en: 'Enter symmetric MatA and evaluate Det(MatA)' },
        explanation: {
          vi: 'Mở `MENU → 4`, nhập `MatA = [[2,1],[1,2]]`, bấm `AC` và tính `Det(MatA) = 3 > 0` (cùng $\\Delta_1 = 2 > 0$ → xác định dương!).',
          en: 'Open `MENU → 4`, enter `MatA = [[2,1],[1,2]]`, press `AC` and compute `Det(MatA) = 3 > 0` (positive definite!).',
        },
        keys: 'M_MATRIX 1 2 2 2 EXE 1 EXE 1 EXE 2 EXE AC DET MAT_A ) EXE',
        hint: { vi: 'Δ₁ = 2 > 0, Δ₂ = 3 > 0 → Xác định dương (Đáp án A)', en: 'Δ₁ = 2 > 0, Δ₂ = 3 > 0 → Positive definite (Option A)' },
        verifyMode: 'MATRIX',
        verifyOutputContains: '3',
      },
    ],
  },

  'trick-112-uni-gram-schmidt-proj': {
    statementLatex: {
      vi: 'Cho $v_1 = (1; 0; 0)$ và $v_2 = (2; 3; 0)$. Thực hiện bước trực giao hóa Gram–Schmidt $u_2 = v_2 - \\operatorname{Proj}_{v_1}(v_2)$ trong chế độ VECTOR.',
      en: 'Given $v_1 = (1, 0, 0)$ and $v_2 = (2, 3, 0)$, compute Gram–Schmidt orthogonal component $u_2 = v_2 - \\operatorname{Proj}_{v_1}(v_2)$ in VECTOR.',
    },
    options: ['(0; 3; 0)', '(2; 0; 0)', '(0; 1; 0)', '(2; 3; 0)'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập VctA = (1,0,0) và VctB = (2,3,0)', en: 'Define VctA = (1,0,0) and VctB = (2,3,0)' },
        explanation: {
          vi: 'Vào `MENU → 5`, nhập $VctA=(1,0,0)$ và $VctB=(2,3,0)$.',
          en: 'Open `MENU → 5`, define $VctA=(1,0,0)$ and $VctB=(2,3,0)$.',
        },
        keys: 'M_VECTOR 1 3 1 EXE 0 EXE 0 EXE VCT_DEF 2 3 2 EXE 3 EXE 0 EXE',
        hint: { vi: 'Đã lưu VctA, VctB', en: 'Saved VctA, VctB' },
        verifyMode: 'VECTOR',
      },
      {
        title: { vi: 'Bấm VctB − Proj(VctB, VctA) = (0; 3; 0)', en: 'Compute VctB − Proj(VctB, VctA) = (0, 3, 0)' },
        explanation: {
          vi: 'Bấm `AC`, tính `VctB − Proj(VctB, VctA) = (0; 3; 0)` trực giao hoàn toàn với $v_1$!',
          en: 'Press `AC` and evaluate `VctB − Proj(VctB, VctA) = (0, 3, 0)`, strictly orthogonal to $v_1$!',
        },
        keys: 'AC VCT_B - PROJ VCT_B COMMA VCT_A ) EXE',
        hint: { vi: 'u₂ = (0; 3; 0) (Đáp án A)', en: 'u₂ = (0, 3, 0) (Option A)' },
        verifyMode: 'VECTOR',
        verifyOutputContains: '3',
      },
    ],
  },

  'trick-113-uni-cramer-param-matrix': {
    statementLatex: {
      vi: 'Cho ma trận hệ số $A = \\begin{pmatrix} 1 & 2 & 3 \\\\ 2 & 4 & 6 \\\\ 1 & 1 & 1 \\end{pmatrix}$. Dùng `Rank(MatA)` trong MATRIX kiểm tra hệ có suy biến ($\\det = 0$) không.',
      en: 'Given $A = \\begin{pmatrix} 1 & 2 & 3 \\\\ 2 & 4 & 6 \\\\ 1 & 1 & 1 \\end{pmatrix}$, use `Rank(MatA)` in MATRIX to check rank deficiency.',
    },
    options: ['\\operatorname{rank}(A) = 2', '\\operatorname{rank}(A) = 3', '\\operatorname{rank}(A) = 1', '\\operatorname{rank}(A) = 0'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập MatA 3×3 và chạy Rank(MatA)', en: 'Enter 3×3 MatA and run Rank(MatA)' },
        explanation: {
          vi: 'Mở `MENU → 4 → 1 → 3 → 3`, nhập 3 hàng `(1,2,3)`, `(2,4,6)`, `(1,1,1)`, bấm `AC` rồi gọi `OPTN → ▼ → 5` (`Rank(`) `MatA ) =`.',
          en: 'Open `MENU → 4 → 1 → 3 → 3`, enter rows `(1,2,3)`, `(2,4,6)`, `(1,1,1)`, press `AC`, then `Rank(MatA) =`.',
        },
        keys: 'M_MATRIX 1 3 3 1 EXE 2 EXE 3 EXE 2 EXE 4 EXE 6 EXE 1 EXE 1 EXE 1 EXE AC RANK MAT_A ) EXE',
        hint: { vi: 'Rank(MatA) = 2 < 3 → hệ suy biến (Đáp án A)', en: 'Rank(MatA) = 2 < 3 → singular matrix (Option A)' },
        verifyMode: 'MATRIX',
        verifyOutputContains: '2',
      },
    ],
  },

  'trick-114-uni-hessian-2var-extrema': {
    statementLatex: {
      vi: 'Cho $f(x, y) = x^2 + 3y^2$ tại điểm dừng $(0, 0)$ có $f_{xx} = 2, f_{xy} = 0, f_{yy} = 6$. Tính định thức Hessian $D = f_{xx} f_{yy} - f_{xy}^2$ để kết luận cực tiểu.',
      en: 'For $f(x,y) = x^2 + 3y^2$ at $(0,0)$ with $f_{xx}=2, f_{xy}=0, f_{yy}=6$, compute Hessian determinant $D = f_{xx} f_{yy} - f_{xy}^2$.',
    },
    options: ['12', '8', '-12', '0'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính r·t − s² = 2×6 − 0² trong COMP', en: 'Evaluate r·t − s² = 2×6 − 0² in COMP' },
        explanation: {
          vi: 'Vào `COMP`, bấm `2 × 6 − 0² = 12 > 0`. Vì $D > 0$ và $r = 2 > 0$, $(0,0)$ là điểm cực tiểu địa phương!',
          en: 'In `COMP`, compute `2 × 6 − 0² = 12 > 0`. Since $D > 0$ and $f_{xx} > 0$, $(0,0)$ is a local minimum!',
        },
        keys: 'M_COMP AC 2 * 6 - 0 SQR EXE',
        hint: { vi: 'D = 12 > 0 → Cực tiểu địa phương (Đáp án A)', en: 'D = 12 > 0 → Local minimum (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '12',
      },
    ],
  },

  'trick-115-uni-double-integral-simpson': {
    statementLatex: {
      vi: 'Tính tích phân bội hai tách biến $I = \\iint_{[0,1]\\times[0,2]} x \\cdot y^2\\,dx\\,dy = \\left(\\int_0^1 x\\,dx\\right)\\left(\\int_0^2 y^2\\,dy\\right)$ trong 1 dòng.',
      en: 'Compute separable double integral $I = \\iint_{[0,1]\\times[0,2]} x y^2\\,dx\\,dy = (\\int_0^1 x\\,dx)(\\int_0^2 y^2\\,dy)$ in one line.',
    },
    options: ['\\frac{4}{3}', '\\frac{8}{3}', '\\frac{2}{3}', '2'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm tích 2 tích phân (∫₀¹ X dx) × (∫₀² X² dx)', en: 'Evaluate product (∫₀¹ X dx) × (∫₀² X² dx)' },
        explanation: {
          vi: 'Vào `COMP`, bấm `∫₀¹ X dx × ∫₀² X² dx =` để ra ngay $\\frac{4}{3}$.',
          en: 'In `COMP`, compute `∫₀¹ X dx × ∫₀² X² dx =` to obtain $\\frac{4}{3}$.',
        },
        keys: 'M_COMP AC INT X RIGHT 0 RIGHT 1 RIGHT * INT X SQR RIGHT 0 RIGHT 2 RIGHT EXE',
        hint: { vi: 'I = 4/3 ≈ 1.33333 (Đáp án A)', en: 'I = 4/3 ≈ 1.33333 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '1.33333',
      },
    ],
  },

  'trick-116-uni-line-integral-work': {
    statementLatex: {
      vi: 'Tính công lực $W = \\int_C (x\\,dx + y\\,dy)$ dọc đoạn thẳng $x = t, y = 2t$ ($t \\in [0; 1]$): $W = \\int_0^1 (t + 4t)\\,dt$.',
      en: 'Compute work $W = \\int_C (x\\,dx + y\\,dy)$ along $x = t, y = 2t$ ($t \\in [0,1]$): $W = \\int_0^1 5t\\,dt$.',
    },
    options: ['2.5', '5', '1.5', '3'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm ∫₀¹ 5X dx trong COMP', en: 'Evaluate ∫₀¹ 5X dx in COMP' },
        explanation: {
          vi: 'Thế $dx = dt, dy = 2dt$, ta có $x\\,dx + y\\,dy = (t + 4t)dt = 5t\\,dt$. Bấm $\\int_0^1 5X dx = 2.5$.',
          en: 'With $dx = dt, dy = 2dt$, $x\\,dx + y\\,dy = 5t\\,dt$. Evaluate $\\int_0^1 5X dx = 2.5$.',
        },
        keys: 'M_COMP AC INT 5 X RIGHT 0 RIGHT 1 RIGHT EXE',
        hint: { vi: 'W = 2.5 (Đáp án A)', en: 'W = 2.5 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '2.5',
      },
    ],
  },

  'trick-117-uni-ode-2nd-order-char': {
    statementLatex: {
      vi: 'Giải phương trình đặc trưng $r^2 + 2r + 5 = 0$ của PTVP cấp 2 $y\'\' + 2y\' + 5y = 0$ trong EQN để đọc nghiệm dao động tắt dần $e^{-x}(C_1\\cos 2x + C_2\\sin 2x)$.',
      en: 'Solve characteristic equation $r^2 + 2r + 5 = 0$ of $y\'\' + 2y\' + 5y = 0$ in EQN for damped oscillatory solution.',
    },
    options: ['r = -1 \\pm 2i', 'r = 1 \\pm 2i', 'r = -2 \\pm i', 'r = -1 \\pm 4i'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở EQN bậc 2 nhập (1, 2, 5)', en: 'Open Quadratic EQN and enter (1, 2, 5)' },
        explanation: {
          vi: 'Bấm `MENU → 9 → 2 → 2`, nhập `1 = 2 = 5 =`. Đọc ngay $r = -1 \\pm 2i$.',
          en: 'Press `MENU → 9 → 2 → 2`, enter `1 = 2 = 5 =`. Reads $r = -1 \\pm 2i$.',
        },
        keys: 'M_EQN 2 2 1 EXE 2 EXE 5 EXE',
        hint: { vi: 'r = −1 ± 2i (Đáp án A)', en: 'r = −1 ± 2i (Option A)' },
        verifyMode: 'EQN',
        verifyOutputContains: '-1 + 2i',
      },
    ],
  },

  'trick-118-uni-ode-euler-spreadsheet': {
    statementLatex: {
      vi: 'Giải số PTVP $y\' = y, y(0) = 1$ bằng phương pháp Euler với bước $h = 0.5$ trong SPREADSHEET ($y_{k+1} = 1.5 y_k$) để tìm $y_3$ (tại $x = 1$).',
      en: 'Run Euler method on $y\' = y, y(0) = 1$ with step $h = 0.5$ in SPREADSHEET ($y_{k+1} = 1.5 y_k$) to find $y(1)$ at row 3.',
    },
    options: ['2.25', '1.50', '3.375', '2.718'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở SPREADSHEET, nhập A1 = 1 và Fill Formula =1.5*A1 cho A2:A3', en: 'Open SPREADSHEET, set A1 = 1 and Fill Formula =1.5*A1 into A2:A3' },
        explanation: {
          vi: 'Vào `SPREADSHEET`, xóa `OPTN → 3`, nhập `1 =` vào `A1`, mở `OPTN → 1`, nhập `=1.5*A1`, xuống `▼` nhập `A2:A3`, nhấn `=`.',
          en: 'Open `SPREADSHEET`, clear `OPTN → 3`, enter `1 =` in `A1`, open `OPTN → 1`, enter `=1.5*A1`, `▼`, `A2:A3`, and `=`.',
        },
        keys: 'M_SHEET SH_CLR 1 EXE SH_FILLF EQ 1.5 * A 1 DOWN A 2 SH_COLON A 3 EXE',
        hint: { vi: 'A1=1, A2=1.5, A3=2.25 (Đáp án A)', en: 'A1=1, A2=1.5, A3=2.25 (Option A)' },
        verifyMode: 'SPREADSHEET',
        verifyOutputContains: 'A3=2.25',
      },
    ],
  },

  'trick-119-uni-laplace-fourier-check': {
    statementLatex: {
      vi: 'Kiểm chứng biến đổi Laplace $\\mathcal{L}\\{1\\}(s) = \\int_0^{+\\infty} e^{-st}dt = \\frac{1}{s}$ tại $s = 2$ bằng bấm $\\int_0^{15} e^{-2x} dx$.',
      en: 'Verify Laplace transform $\\mathcal{L}\\{1\\}(s) = \\frac{1}{s}$ at $s = 2$ by evaluating $\\int_0^{15} e^{-2x} dx$.',
    },
    options: ['\\frac{1}{2} = 0.5', '\\frac{1}{4} = 0.25', '2', '1'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính ∫₀¹⁵ e^(−2X) dx tại s = 2', en: 'Evaluate ∫₀¹⁵ e^(−2X) dx at s = 2' },
        explanation: {
          vi: 'Vào `COMP`, bấm $\\int_0^{15} e^{-2X} dx = 0.5 = \\frac{1}{s}$ (khớp chính xác $\\mathcal{L}\\{1\\}(2)$!).',
          en: 'In `COMP`, compute $\\int_0^{15} e^{-2X} dx = 0.5 = \\frac{1}{s}$!',
        },
        keys: 'M_COMP AC INT EXPE -2 X RIGHT RIGHT 0 RIGHT 15 RIGHT EXE',
        hint: { vi: 'L{1}(2) = 0.5 (Đáp án A)', en: 'L{1}(2) = 0.5 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '0.5',
      },
    ],
  },

  'trick-120-uni-newton-raphson-ans': {
    statementLatex: {
      vi: 'Tìm $\\sqrt{2}$ bằng vòng lặp Newton–Raphson `Ans − (Ans² − 2)/(2·Ans)` xuất phát từ $x_0 = 1$ (bấm 3 lần `=`).',
      en: 'Compute $\\sqrt{2}$ via Newton–Raphson iteration `Ans − (Ans² − 2)/(2·Ans)` from $x_0 = 1$ (3 iterations).',
    },
    options: ['1.414215', '1.500000', '1.416667', '1.333333'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Khởi tạo Ans = 1 rồi lặp công thức Newton 3 bước', en: 'Seed Ans = 1 and run 3 Newton steps' },
        explanation: {
          vi: 'Gõ `1 =` đặt $x_0 = 1$. Tiếp theo nhập `Ans − (Ans² − 2)/(2Ans)` và bấm `=` liên tiếp 3 lần: $1 \\to 1.5 \\to 1.4167 \\to 1.4142157$!',
          en: 'Type `1 =` to set $x_0 = 1$. Enter `Ans − (Ans² − 2)/(2Ans)` and press `=` three times: $1 \\to 1.5 \\to 1.4167 \\to 1.4142157$!',
        },
        keys: 'M_COMP AC 1 EXE ANS - FRAC ANS SQR - 2 RIGHT 2 ANS RIGHT EXE EXE EXE',
        hint: { vi: 'x₃ ≈ 1.41421568 (Đáp án A)', en: 'x₃ ≈ 1.41421568 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '1.41421',
      },
    ],
  },

  'trick-121-uni-lagrange-interp-eqn': {
    statementLatex: {
      vi: 'Tìm parabol nội suy $P(x) = ax^2 + bx + c$ đi qua 3 mốc $(0; 1), (1; 3), (2; 7)$ bằng hệ 3 ẩn EQN.',
      en: 'Find interpolating parabola $P(x) = ax^2 + bx + c$ through $(0,1), (1,3), (2,7)$ using 3-unknown EQN.',
    },
    options: ['x^2 + x + 1', 'x^2 + 2x + 1', '2x^2 + 1', 'x^2 - x + 1'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Giải hệ Vandermonde 3×3 trong EQN', en: 'Solve 3×3 Vandermonde system in EQN' },
        explanation: {
          vi: 'Mở `MENU → 9 → 1 → 3`, nhập 3 hàng `(0,0,1|1)`, `(1,1,1|3)`, `(4,2,1|7)`. Đọc ngay $a = 1, b = 1, c = 1$.',
          en: 'Open `MENU → 9 → 1 → 3`, enter `(0,0,1|1)`, `(1,1,1|3)`, `(4,2,1|7)`. Yields $a = 1, b = 1, c = 1$.',
        },
        keys: 'M_EQN 1 3 0 EXE 0 EXE 1 EXE 1 EXE 1 EXE 1 EXE 1 EXE 3 EXE 4 EXE 2 EXE 1 EXE 7 EXE',
        hint: { vi: 'a = 1, b = 1, c = 1 → P(x) = x² + x + 1 (Đáp án A)', en: 'a = 1, b = 1, c = 1 → P(x) = x² + x + 1 (Option A)' },
        verifyMode: 'EQN',
        verifyOutputContains: '1',
      },
    ],
  },

  'trick-122-uni-simpson-trapezoid-table': {
    statementLatex: {
      vi: 'Lập bảng giá trị $f(x) = x^2$ trên $[0; 2]$ với $n = 4$ ($h = 0.5$) trong TABLE để chuẩn bị tính quy tắc Simpson 1/3.',
      en: 'Tabulate $f(x) = x^2$ on $[0, 2]$ with $n = 4$ ($h = 0.5$) in TABLE for Simpson 1/3 integration.',
    },
    options: ['0,\\; 0.25,\\; 1,\\; 2.25,\\; 4', '0,\\; 0.5,\\; 1,\\; 1.5,\\; 2', '0,\\; 1,\\; 2,\\; 3,\\; 4', '1,\\; 2,\\; 3,\\; 4,\\; 5'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Quét f(x) = x² trên [0; 2] bước h = 0.5 trong TABLE', en: 'Scan f(x) = x² on [0, 2] with step h = 0.5 in TABLE' },
        explanation: {
          vi: 'Vào `TABLE`, nhập $X^2$, quét `0..2` bước `0.5`. Bảng trả đủ 5 mốc $y_0..y_4$ từ $0$ đến $4$.',
          en: 'Open `TABLE`, enter $X^2$, scan `0..2` step `0.5`. Produces all 5 Simpson nodes $y_0..y_4$.',
        },
        keys: 'M_TABLE X SQR EXE EXE 0 EXE 2 EXE 0.5 EXE',
        hint: { vi: 'MAX = 4, MIN = 0 → y = 0, 0.25, 1, 2.25, 4 (Đáp án A)', en: 'MAX = 4, MIN = 0 → y = 0, 0.25, 1, 2.25, 4 (Option A)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MAX:4|MIN:0',
      },
    ],
  },

  'trick-123-uni-discrete-ev-var-stat': {
    statementLatex: {
      vi: 'Biến ngẫu nhiên rời rạc $X$ nhận các giá trị $1, 2, 3, 4$ với xác suất $0.1, 0.2, 0.3, 0.4$. Dùng STAT 1-Var (Freq ON) tính kỳ vọng $E(X) = \\bar{x}$.',
      en: 'Discrete random variable $X \\in \\{1,2,3,4\\}$ has probabilities $0.1, 0.2, 0.3, 0.4$. Use 1-Var STAT (Freq ON) to find $E(X)$.',
    },
    options: ['3', '2.5', '2.8', '3.2'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở STAT → 1 (1-Var) và nhập X = 1,2,3,4 & Freq = 1,2,3,4 (nhân 10)', en: 'Open STAT → 1 (1-Var) and enter X = 1..4 & Freq = 1..4 (×10 weights)' },
        explanation: {
          vi: 'Bấm `MENU → 6 → 1`. Nhập cột `X`: `1=2=3=4=`, chuyển sang cột `Freq` (`►`, `▲`×4), nhập tỉ lệ trọng số `1=2=3=4=` (tương ứng $0.1..0.4$), rồi `OPTN → 2`.',
          en: 'Press `MENU → 6 → 1`. Enter `X`: `1=2=3=4=`, move to `Freq` (`►`, `▲`×4), enter integer weights `1=2=3=4=` (proportional to $0.1..0.4$), then `OPTN → 2`.',
        },
        keys: 'M_STAT 1 1 EXE 2 EXE 3 EXE 4 EXE RIGHT UP UP UP UP 1 EXE 2 EXE 3 EXE 4 EXE ST_CALC',
        hint: { vi: 'n = 10, E(X) = x̄ = 3 (Đáp án A)', en: 'n = 10, E(X) = x̄ = 3 (Option A)' },
        verifyMode: 'STAT',
        verifyOutputContains: 'n=10 mean=3',
      },
    ],
  },

  'trick-124-uni-binomial-poisson-dist': {
    statementLatex: {
      vi: 'Dùng DIST Trang 2 Poisson PD (`MENU → 7 → ▼ → 2`) tính $P(X = 3)$ cho phân phối Poisson $\\lambda = 2$.',
      en: 'Use DIST Page 2 Poisson PD (`MENU → 7 → ▼ → 2`) to compute $P(X = 3)$ for Poisson $\\lambda = 2$.',
    },
    options: ['0.1804', '0.2707', '0.1353', '0.0902'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở DIST Trang 2 → Poisson PD với k = 3, λ = 2', en: 'Open DIST Page 2 → Poisson PD with k = 3, λ = 2' },
        explanation: {
          vi: 'Bấm `MENU → 7 → ▼ → 2`. Giá trị mặc định `k = 3, λ = 2` đã sẵn sàng → bấm `=` hai lần để tính ngay!',
          en: 'Press `MENU → 7 → ▼ → 2`. Defaults `k = 3, λ = 2` are ready → press `=` twice!',
        },
        keys: 'M_DIST DOWN 2 EXE EXE',
        hint: { vi: 'P(X = 3) ≈ 0.180447 (Đáp án A)', en: 'P(X = 3) ≈ 0.180447 (Option A)' },
        verifyMode: 'DIST',
        verifyOutputContains: '0.18044',
      },
    ],
  },

  'trick-125-uni-continuous-pdf-moments': {
    statementLatex: {
      vi: 'Biến liên tục có mật độ $f(x) = 2x$ trên $[0; 1]$. Tính kỳ vọng $E(X) = \\int_0^1 x\\cdot 2x\\,dx$ trong 1 dòng.',
      en: 'For continuous PDF $f(x) = 2x$ on $[0, 1]$, compute expected value $E(X) = \\int_0^1 x \\cdot 2x\\,dx$.',
    },
    options: ['\\frac{2}{3}', '\\frac{1}{2}', '\\frac{3}{4}', '\\frac{1}{3}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm ∫₀¹ 2X² dx trong COMP', en: 'Evaluate ∫₀¹ 2X² dx in COMP' },
        explanation: {
          vi: 'Vào `COMP`, bấm $\\int_0^1 2X^2 dx = \\frac{2}{3} \\approx 0.6667$.',
          en: 'In `COMP`, compute $\\int_0^1 2X^2 dx = \\frac{2}{3} \\approx 0.6667$.',
        },
        keys: 'M_COMP AC INT 2 X SQR RIGHT 0 RIGHT 1 RIGHT EXE',
        hint: { vi: 'E(X) = 2/3 ≈ 0.66667 (Đáp án A)', en: 'E(X) = 2/3 ≈ 0.66667 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '0.66666',
      },
    ],
  },

  'trick-126-uni-finance-npv-irr-solve': {
    statementLatex: {
      vi: 'Dự án đầu tư ban đầu $100$ triệu, thu về $60$ triệu năm 1 và $60$ triệu năm 2 với lãi suất chiết khấu $10\\%$. Tính NPV bằng $-100 + \\sum_{t=1}^2 \\frac{60}{1.1^t}$.',
      en: 'A project costs $100$ and pays $60$ in years 1 and 2 at $10\\%$ discount rate. Compute NPV $= -100 + \\sum_{t=1}^2 \\frac{60}{1.1^t}$.',
    },
    options: ['4.13', '20.00', '-4.13', '9.09'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm −100 + ∑(60 / 1.1^X, 1, 2)', en: 'Evaluate −100 + ∑(60 / 1.1^X, 1, 2)' },
        explanation: {
          vi: 'Vào `COMP`, nhập `-100 + ∑(60 / 1.1^X, 1, 2) =`. Kết quả dương $+4.132$ → dự án khả thi!',
          en: 'In `COMP`, evaluate `-100 + ∑(60 / 1.1^X, 1, 2) =`. Positive $+4.132$ means accept project!',
        },
        keys: 'M_COMP AC -100 + SUM FRAC 60 RIGHT 1.1 POW X RIGHT RIGHT RIGHT 1 RIGHT 2 RIGHT EXE',
        hint: { vi: 'NPV ≈ +4.1322 triệu (Đáp án A)', en: 'NPV ≈ +4.1322 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '4.132',
      },
    ],
  },

  'trick-127-uni-modular-inverse-table': {
    statementLatex: {
      vi: 'Tìm nghịch đảo modular $3^{-1} \\bmod 7$ bằng quét $f(x) = \\frac{7x + 1}{3}$ trong TABLE tìm giá trị nguyên dương nhỏ nhất.',
      en: 'Find modular inverse $3^{-1} \\bmod 7$ by scanning $f(x) = \\frac{7x + 1}{3}$ in TABLE for the first integer output.',
    },
    options: ['5', '2', '3', '4'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Quét (7X + 1)/3 với X = 1..3 trong TABLE', en: 'Scan (7X + 1)/3 for X = 1..3 in TABLE' },
        explanation: {
          vi: 'Mở `TABLE`, nhập $\\frac{7X + 1}{3}$, quét `1..3` bước `1`. Tại $X = 2$, $f(2) = 5$ là số nguyên → $3^{-1} \\equiv 5 \\pmod 7$!',
          en: 'Open `TABLE`, enter $\\frac{7X + 1}{3}$, scan `1..3` step `1`. At $X = 2$, $f(2) = 5$ is an integer → $3^{-1} \\equiv 5 \\pmod 7$!',
        },
        keys: 'M_TABLE FRAC 7 X + 1 RIGHT 3 RIGHT EXE EXE 1 EXE 3 EXE 1 EXE',
        hint: { vi: 'Tại X=2: f(2) = 5 (3×5 = 15 ≡ 1 mod 7, Đáp án A)', en: 'At X=2: f(2) = 5 (3×5 ≡ 1 mod 7, Option A)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MAX:7.333',
      },
    ],
  },

  'trick-128-uni-recurrence-spreadsheet': {
    statementLatex: {
      vi: 'Kiểm chứng dãy Fibonacci $a_1 = 1, a_2 = 1, a_n = a_{n-1} + a_{n-2}$ trực tiếp trên SPREADSHEET để đọc số hạng thứ 6 ($a_6$).',
      en: 'Generate Fibonacci sequence $a_1 = 1, a_2 = 1, a_n = a_{n-1} + a_{n-2}$ in SPREADSHEET and read $a_6$.',
    },
    options: ['8', '5', '13', '21'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập A1=1, A2=1 và Fill Formula =A1+A2 vào A3:A6', en: 'Set A1=1, A2=1 and Fill Formula =A1+A2 into A3:A6' },
        explanation: {
          vi: 'Mở `SPREADSHEET`, xóa `OPTN → 3`, nhập `1 = 1 =`, mở `OPTN → 1`, nhập `=A1+A2`, xuống `▼` nhập `A3:A6`, bấm `=`.',
          en: 'Open `SPREADSHEET`, clear `OPTN → 3`, enter `1 = 1 =`, open `OPTN → 1`, enter `=A1+A2`, `▼`, `A3:A6`, press `=`.',
        },
        keys: 'M_SHEET SH_CLR 1 EXE 1 EXE SH_FILLF EQ A 1 + A 2 DOWN A 3 SH_COLON A 6 EXE',
        hint: { vi: '1, 1, 2, 3, 5, 8 → A6 = 8 (Đáp án A)', en: '1, 1, 2, 3, 5, 8 → A6 = 8 (Option A)' },
        verifyMode: 'SPREADSHEET',
        verifyOutputContains: 'A6=8',
      },
    ],
  },

  'trick-129-uni-twos-complement-basen': {
    statementLatex: {
      vi: 'Tìm biểu diễn bù 2 (Two\'s Complement) 32-bit hệ HEX của số âm $-1$ trong chế độ BASE-N bằng lệnh `NEG 1`.',
      en: 'Find the 32-bit HEX two\'s complement representation of $-1$ in BASE-N using `NEG 1`.',
    },
    options: ['\\text{FFFFFFFF}', '\\text{80000001}', '\\text{FFFFFFFE}', '\\text{7FFFFFFF}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở BASE-N → tính NEG 1 và chuyển sang HEX', en: 'Open BASE-N → compute NEG 1 and view in HEX' },
        explanation: {
          vi: 'Bấm `MENU → 3`, bấm `OPTN → 6` (`NEG`), nhập `1 =`, rồi bấm `x^□` (HEX) xem chuỗi bit `FFFFFFFF`!',
          en: 'Press `MENU → 3`, `OPTN → 6` (`NEG`), `1 =`, then press `x^□` (HEX) to inspect `FFFFFFFF`!',
        },
        keys: 'M_BASEN BNEG 1 EXE B_HEX',
        hint: { vi: 'HEX: FFFFFFFF (DEC: −1, Đáp án A)', en: 'HEX: FFFFFFFF (DEC: −1, Option A)' },
        verifyMode: 'BASE_N',
        verifyOutputContains: 'FFFFFFFF',
      },
    ],
  },

  'trick-130-uni-circuit-2loop-complex': {
    statementLatex: {
      vi: 'Mạch AC có điện áp $U = 100\\angle 0^\\circ$ V và dòng $I = 2\\angle -60^\\circ$ A. Tính công suất biểu kiến phức $S = U \\cdot I^*$ trong CMPLX (DEG).',
      en: 'Given AC voltage $U = 100\\angle 0^\\circ$ V and current $I = 2\\angle -60^\\circ$ A, compute complex power $S = U \\cdot I^*$ in CMPLX (DEG).',
    },
    options: ['100 + 100\\sqrt{3}i', '100 - 100\\sqrt{3}i', '200 + 100i', '100\\sqrt{3} + 100i'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Đổi DEG và tính 100 × conj(2∠−60°) trong CMPLX', en: 'Set DEG and compute 100 × conj(2∠−60°) in CMPLX' },
        explanation: {
          vi: 'Bấm `DEG`, mở `MENU → 2`, bấm `100 × conj(2 ∠ -60) =`. Đọc công suất tác dụng $P = 100\\text{ W}$ và phản kháng $Q = 100\\sqrt{3}\\text{ var}$.',
          en: 'Set `DEG`, open `MENU → 2`, compute `100 × conj(2 ∠ -60) =`. Reads $P = 100\\text{ W}$ and $Q = 100\\sqrt{3}\\text{ var}$.',
        },
        keys: 'DEG M_CMPLX 100 * CCONJ 2 ANG -60 ) EXE',
        hint: { vi: 'S = 100 + 173.205i VA (Đáp án A)', en: 'S = 100 + 173.205i VA (Option A)' },
        verifyMode: 'CMPLX',
        verifyOutputContains: '100 + 173.20',
      },
    ],
  },

  'trick-131-uni-chem-ph-equilibrium-solve': {
    statementLatex: {
      vi: 'Axit yếu $0.1\\text{ M}$ có $K_a = 10^{-5}$. Giải chính xác phương trình cân bằng $\\frac{x^2}{0.1 - x} = 10^{-5}$ bằng SOLVE rồi tính $\\text{pH} = -\\log(x)$.',
      en: 'A $0.1\\text{ M}$ weak acid has $K_a = 10^{-5}$. Solve $\\frac{x^2}{0.1 - x} = 10^{-5}$ via SOLVE and compute $\\text{pH} = -\\log(x)$.',
    },
    options: ['\\text{pH} \\approx 3.00', '\\text{pH} \\approx 2.00', '\\text{pH} \\approx 4.00', '\\text{pH} \\approx 5.00'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Giải cân bằng X²/(0.1 − X) = 10⁻⁵ bằng SOLVE', en: 'Solve X²/(0.1 − X) = 10⁻⁵ via SOLVE' },
        explanation: {
          vi: 'Vào `COMP`, nhập $\\frac{X^2}{0.1 - X} = 1\\times 10^{-5}$, bấm `SHIFT + CALC`, đoán `0.001 =`.',
          en: 'In `COMP`, enter $\\frac{X^2}{0.1 - X} = 1\\times 10^{-5}$, press `SHIFT + CALC`, guess `0.001 =`.',
        },
        keys: 'M_COMP AC FRAC X SQR RIGHT 0.1 - X RIGHT EQ 1 E10 -5 SOLVE 0.001 EXE',
        hint: { vi: '[H⁺] ≈ 0.000995 M', en: '[H⁺] ≈ 0.000995 M' },
        verifyMode: 'COMP',
        verifyOutputContains: '0.00099',
      },
      {
        title: { vi: 'Tính pH = −log(Ans)', en: 'Compute pH = −log(Ans)' },
        explanation: {
          vi: 'Bấm `AC`, rồi `−log(Ans) =` để đọc ngay $\\text{pH} \\approx 3.002$.',
          en: 'Press `AC`, then `−log(Ans) =` to read $\\text{pH} \\approx 3.002$.',
        },
        keys: 'AC NEG LOG ANS RIGHT EXE',
        hint: { vi: 'pH ≈ 3.002 (Đáp án A)', en: 'pH ≈ 3.002 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '3.002',
      },
    ],
  },

  'trick-132-uni-lab-error-student-dms': {
    statementLatex: {
      vi: 'Bốn lần đo chu kỳ con lắc cho kết quả $2.01, 2.03, 1.99, 2.01$ giây. Dùng STAT 1-Var (tắt Freq) tính giá trị trung bình $\\bar{x}$ và độ lệch chuẩn mẫu $s_x$.',
      en: 'Four pendulum period measurements give $2.01, 2.03, 1.99, 2.01$ s. Use 1-Var STAT (Freq OFF) to compute mean $\\bar{x}$ and $s_x$.',
    },
    options: ['\\bar{x} = 2.01\\text{ s}', '\\bar{x} = 2.02\\text{ s}', '\\bar{x} = 2.00\\text{ s}', '\\bar{x} = 1.99\\text{ s}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở STAT → 1, tắt Freq, nhập 4 số đo và bấm OPTN → 2', en: 'Open STAT → 1, turn Freq OFF, enter 4 readings and press OPTN → 2' },
        explanation: {
          vi: 'Bấm `MENU → 6 → 1`, tắt Freq (`OPTN → 4`), nhập `2.01 = 2.03 = 1.99 = 2.01 =`, rồi bấm `OPTN → 2`.',
          en: 'Press `MENU → 6 → 1`, toggle Freq OFF (`OPTN → 4`), enter `2.01 = 2.03 = 1.99 = 2.01 =`, then `OPTN → 2`.',
        },
        keys: 'M_STAT 1 ST_FREQ 2.01 EXE 2.03 EXE 1.99 EXE 2.01 EXE ST_CALC',
        hint: { vi: 'n = 4, x̄ = 2.01 s (Đáp án A)', en: 'n = 4, x̄ = 2.01 s (Option A)' },
        verifyMode: 'STAT',
        verifyOutputContains: 'n=4 mean=2.01',
      },
    ],
  },
};
