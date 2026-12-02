import type { TrickWalkthroughSpec } from './types';

/**
 * Guided walkthrough specs for Part 3 (Integrals #37-#52) & Part 4 (Complex #53-#66).
 */
export const SPECS_03_04: Record<string, TrickWalkthroughSpec> = {
  'trick-37-antideriv-diff': {
    statementLatex: {
      vi: 'Kiểm tra $F(x) = \\frac{1}{3}x^3 + \\sin(x)$ có phải nguyên hàm của $f(x) = x^2 + \\cos(x)$ bằng đạo hàm ngược tại $x = 1.2$.',
      en: 'Verify that $F(x) = \\frac{1}{3}x^3 + \\sin(x)$ is an antiderivative of $f(x) = x^2 + \\cos(x)$ at $x = 1.2$.',
    },
    options: ['\\frac{1}{3}x^3 + \\sin x + C', '\\frac{1}{3}x^3 - \\sin x + C', 'x^3 + \\sin x + C', '\\frac{1}{2}x^3 + \\cos x + C'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính d/dx(F(x)) − f(x) tại X = 1.2 (chế độ RAD)', en: 'Compute d/dx(F(x)) − f(x) at X = 1.2 (RAD)' },
        explanation: {
          vi: 'Mở `COMP` (mặc định RAD), bấm $\\frac{d}{dx}(\\frac{X^3}{3} + \\sin(X))|_{X=1.2} - (1.2^2 + \\cos(1.2))$. Kết quả bằng $0$ → đúng tuyệt đối!',
          en: 'In `COMP` (RAD), compute $\\frac{d}{dx}(\\frac{X^3}{3} + \\sin(X))|_{X=1.2} - (1.2^2 + \\cos(1.2))$. Zero confirms the match!',
        },
        keys: 'M_COMP AC DIFF FRAC X CUBE RIGHT 3 RIGHT + SIN X RIGHT RIGHT 1.2 RIGHT - ( 1.2 SQR + COS 1.2 RIGHT ) EXE',
        hint: { vi: 'Sai số = 0 → Đáp án A chính xác', en: 'Residual = 0 → Option A is exact' },
        verifyMode: 'COMP',
        verifyOutputContains: '0',
      },
    ],
  },

  'trick-38-integral-params-sto': {
    statementLatex: {
      vi: 'Biết $I = \\int_1^2 \\frac{2x + 1}{x} dx = a + b \\ln 2$ ($a, b \\in \\mathbb{Z}$). Lưu $I \\to A$ rồi kiểm tra $A - (2 + \\ln 2) = 0$.',
      en: 'Given $I = \\int_1^2 \\frac{2x + 1}{x} dx = a + b \\ln 2$ ($a, b \\in \\mathbb{Z}$), store $I \\to A$ and verify $(a, b) = (2, 1)$.',
    },
    options: ['a + b = 3', 'a + b = 2', 'a + b = 4', 'a + b = 5'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính tích phân I và lưu vào biến A', en: 'Compute integral I and store into A' },
        explanation: {
          vi: 'Vào `COMP`, bấm phím `∫` nhập $\\int_1^2 \\frac{2X+1}{X} dx$, nhấn `=` rồi bấm `STO A`.',
          en: 'In `COMP`, press `∫` for $\\int_1^2 \\frac{2X+1}{X} dx$, press `=`, and store via `STO A`.',
        },
        keys: 'M_COMP AC INT FRAC 2 X + 1 RIGHT X RIGHT RIGHT 1 RIGHT 2 RIGHT EXE STO_A',
        hint: { vi: 'A ≈ 2.693147', en: 'A ≈ 2.693147' },
        verifyMode: 'COMP',
        verifyOutputContains: '2.6931',
      },
      {
        title: { vi: 'Kiểm chứng A − ln(2) ra đúng số nguyên a = 2', en: 'Verify A − ln(2) yields integer a = 2' },
        explanation: {
          vi: 'Bấm `AC`, nhập `A − ln(2) =`. Kết quả đúng bằng $2$ → $a = 2, b = 1 \\implies a + b = 3$.',
          en: 'Press `AC`, compute `A − ln(2) =`. Exact $2$ gives $a = 2, b = 1 \\implies a + b = 3$.',
        },
        keys: 'AC A - LN 2 RIGHT EXE',
        hint: { vi: 'a = 2, b = 1 → a + b = 3 (Đáp án A)', en: 'a = 2, b = 1 → a + b = 3 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '2',
      },
    ],
  },

  'trick-39-vdc-integral-3params-exp': {
    statementLatex: {
      vi: 'Cho $I = \\int_2^3 \\frac{2}{x} dx = a \\ln 2 + b \\ln 3$. Dùng chiêu mũ hóa $e^I = 2^a 3^b$ để đọc ngay phân số $\\frac{9}{4} = 2^{-2} 3^2$.',
      en: 'Given $I = \\int_2^3 \\frac{2}{x} dx = a \\ln 2 + b \\ln 3$, exponentiate $e^I = 2^a 3^b$ to read $\\frac{9}{4} = 2^{-2} 3^2$.',
    },
    options: ['a = -2,\\; b = 2', 'a = 2,\\; b = -2', 'a = -1,\\; b = 2', 'a = 1,\\; b = 2'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính tích phân và mũ hóa ngay bằng e^(Ans)', en: 'Compute integral and exponentiate e^(Ans)' },
        explanation: {
          vi: 'Bấm $\\int_2^3 \\frac{2}{X} dx =$, sau đó bấm `SHIFT + ln` ($e^{\\square}$) nhập `Ans` rồi `=`. Máy hiển thị ngay phân số đẹp $\\frac{9}{4} = \\frac{3^2}{2^2}$!',
          en: 'Compute $\\int_2^3 \\frac{2}{X} dx =$, then compute `e^(Ans) =`. SC-X1 displays the exact fraction $\\frac{9}{4} = \\frac{3^2}{2^2}$!',
        },
        keys: 'M_COMP AC INT FRAC 2 RIGHT X RIGHT RIGHT 2 RIGHT 3 RIGHT EXE EXPE ANS RIGHT EXE',
        hint: { vi: 'e^I = 9/4 = 3² · 2⁻² → a = −2, b = 2 (Đáp án A)', en: 'e^I = 9/4 = 3² · 2⁻² → a = −2, b = 2 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '2.25',
      },
    ],
  },

  'trick-40-vdc-hidden-fn-pick': {
    statementLatex: {
      vi: 'Biết $\\int_0^2 f(x)dx = 6$. Chọn hàm mẫu hằng $f(x) = 3$ thỏa giả thiết, tính nhanh $J = \\int_0^2 [2f(x) + x]dx$.',
      en: 'Given $\\int_0^2 f(x)dx = 6$, pick representative $f(x) = 3$ and evaluate $J = \\int_0^2 [2f(x) + x]dx$.',
    },
    options: ['14', '12', '16', '10'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Thay f(x) = 3 vào tích phân J', en: 'Substitute f(x) = 3 into integral J' },
        explanation: {
          vi: 'Chọn $f(x) = 3$ (thỏa $\\int_0^2 3dx = 6$), bấm $\\int_0^2 (2\\cdot 3 + X)dx$ trong `COMP`.',
          en: 'Choose $f(x) = 3$ (satisfying $\\int_0^2 3dx = 6$) and evaluate $\\int_0^2 (6 + X)dx$ in `COMP`.',
        },
        keys: 'M_COMP AC INT 6 + X RIGHT 0 RIGHT 2 RIGHT EXE',
        hint: { vi: 'J = 14 (Đáp án A)', en: 'J = 14 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '14',
      },
    ],
  },

  'trick-41-vdc-ode-integrating-factor': {
    statementLatex: {
      vi: 'Cho $f\'(x) + f(x) = 2e^{-x}$ và $f(0) = 1$. Nhân thừa số tích phân $e^x$ có $(e^x f(x))\' = 2 \\implies f(x) = (2x+1)e^{-x}$. Tính $f(1)$ và kiểm chứng tích phân $\\int_0^1 2dx$.',
      en: 'Given $f\'(x) + f(x) = 2e^{-x}$ and $f(0) = 1$, integrating factor $e^x$ yields $e^1 f(1) - f(0) = \\int_0^1 2dx$. Compute $f(1)$.',
    },
    options: ['\\frac{3}{e} \\approx 1.1036', '\\frac{2}{e} \\approx 0.7358', '\\frac{1}{e} \\approx 0.3679', '3e'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính (1 + ∫₀¹ 2 dx) / e trong COMP', en: 'Compute (1 + ∫₀¹ 2 dx) / e in COMP' },
        explanation: {
          vi: 'Từ $e^1 f(1) - e^0 f(0) = \\int_0^1 2dx = 2$, bấm `(1 + ∫₀¹ 2 dx) ÷ e^1 =` để đọc ngay $f(1) \\approx 1.1036$.',
          en: 'From $e f(1) - 1 = \\int_0^1 2dx$, evaluate `(1 + ∫₀¹ 2 dx) ÷ e^1 =` to get $f(1) \\approx 1.1036$.',
        },
        keys: 'M_COMP AC ( 1 + INT 2 RIGHT 0 RIGHT 1 RIGHT ) / EXPE 1 RIGHT EXE',
        hint: { vi: 'f(1) = 3/e ≈ 1.10364 (Đáp án A)', en: 'f(1) = 3/e ≈ 1.10364 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '1.1036',
      },
    ],
  },

  'trick-42-vdc-int-parts-hidden': {
    statementLatex: {
      vi: 'Biết $f(0) = 1, f(1) = 3$ và $\\int_0^1 f(x)dx = 2$. Chọn $f(x) = 2x + 1$ thỏa đủ 3 điều kiện để tính $I = \\int_0^1 x f\'(x)dx$.',
      en: 'Given $f(0)=1, f(1)=3, \\int_0^1 f(x)dx=2$, pick $f(x)=2x+1$ ($f\'(x)=2$) and compute $I = \\int_0^1 x f\'(x)dx$.',
    },
    options: ['1', '2', '3', '-1'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm tích phân ∫₀¹ (X · 2) dx', en: 'Evaluate ∫₀¹ (X · 2) dx' },
        explanation: {
          vi: 'Với $f(x) = 2x + 1$, ta có $f\'(x) = 2$. Bấm $\\int_0^1 2X dx = 1$ (khớp $1\\cdot 3 - 2 = 1$).',
          en: 'With $f(x) = 2x + 1$, $f\'(x) = 2$. Evaluate $\\int_0^1 2X dx = 1$ (matches $1\\cdot 3 - 2 = 1$).',
        },
        keys: 'M_COMP AC INT 2 X RIGHT 0 RIGHT 1 RIGHT EXE',
        hint: { vi: 'I = 1 (Đáp án A)', en: 'I = 1 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '1',
      },
    ],
  },

  'trick-43-vdc-int-even-odd-bx': {
    statementLatex: {
      vi: 'Tính tích phân hàm chẵn đối xứng $I = \\int_{-1}^1 \\frac{x^2}{2^x + 1} dx$ bằng mẹo rút gọn thành $\\int_0^1 x^2 dx$.',
      en: 'Evaluate the symmetric integral $I = \\int_{-1}^1 \\frac{x^2}{2^x + 1} dx$ using the shortcut $\\int_0^1 x^2 dx$.',
    },
    options: ['\\frac{1}{3}', '\\frac{2}{3}', '\\frac{1}{2}', '1'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm trực tiếp ∫₀¹ x² dx trong 3 giây', en: 'Evaluate ∫₀¹ x² dx in 3 seconds' },
        explanation: {
          vi: 'Vì $f(x) = x^2$ là hàm chẵn, $\\int_{-a}^a \\frac{f(x)}{b^x+1}dx = \\int_0^a f(x)dx$. Bấm $\\int_0^1 X^2 dx = \\frac{1}{3}$.',
          en: 'Since $x^2$ is even, $\\int_{-a}^a \\frac{f(x)}{b^x+1}dx = \\int_0^a f(x)dx$. Evaluate $\\int_0^1 X^2 dx = \\frac{1}{3}$.',
        },
        keys: 'M_COMP AC INT X SQR RIGHT 0 RIGHT 1 RIGHT EXE',
        hint: { vi: 'I = 1/3 ≈ 0.333333 (Đáp án A)', en: 'I = 1/3 ≈ 0.333333 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '0.33333',
      },
    ],
  },

  'trick-44-area-abs-int': {
    statementLatex: {
      vi: 'Tính diện tích hình phẳng giới hạn bởi $y = x^2$ và $y = 2x$ trên $[0; 2]$ bằng 1 dòng $\\int_0^2 |x^2 - 2x|dx$.',
      en: 'Compute the area bounded by $y = x^2$ and $y = 2x$ on $[0; 2]$ using $\\int_0^2 |x^2 - 2x|dx$.',
    },
    options: ['\\frac{4}{3}', '\\frac{2}{3}', '\\frac{8}{3}', '2'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm 1 dòng ∫₀² |X² − 2X| dx', en: 'Evaluate ∫₀² |X² − 2X| dx in one line' },
        explanation: {
          vi: 'Vào `COMP`, bấm `∫`, rồi `Abs` nhập $|X^2 - 2X|$, cận `0` đến `2`, nhấn `=` (xem luôn vùng tô diện tích trên Visual Inspector!).',
          en: 'In `COMP`, press `∫` and `Abs` for $|X^2 - 2X|$ from `0` to `2`, then `=` (view shaded area in Visual Inspector!).',
        },
        keys: 'M_COMP AC INT ABS X SQR - 2 X RIGHT RIGHT 0 RIGHT 2 RIGHT EXE',
        hint: { vi: 'S = 4/3 ≈ 1.333333 (Đáp án A)', en: 'Area = 4/3 ≈ 1.333333 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '1.33333',
      },
    ],
  },

  'trick-45-volume-rotation': {
    statementLatex: {
      vi: 'Tính thể tích khối tròn xoay khi quay $y = x$ trên $[0; 2]$ quanh trục Ox: $V = \\pi \\int_0^2 x^2 dx$ (bỏ $\\pi$ để đọc phân số đẹp).',
      en: 'Find the volume of revolution of $y = x$ on $[0; 2]$ about Ox: $V = \\pi \\int_0^2 x^2 dx$ (omit $\\pi$ to read the exact fraction).',
    },
    options: ['\\frac{8\\pi}{3}', '\\frac{4\\pi}{3}', '4\\pi', '\\frac{16\\pi}{3}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính ∫₀² x² dx (bỏ π) để đọc hệ số đẹp', en: 'Evaluate ∫₀² x² dx (without π) for exact fraction' },
        explanation: {
          vi: 'Bấm $\\int_0^2 X^2 dx = \\frac{8}{3}$. Nhân thêm $\\pi$ thu ngay $V = \\frac{8\\pi}{3}$.',
          en: 'Evaluate $\\int_0^2 X^2 dx = \\frac{8}{3}$. Multiply by $\\pi$ to get $V = \\frac{8\\pi}{3}$.',
        },
        keys: 'M_COMP AC INT X SQR RIGHT 0 RIGHT 2 RIGHT EXE',
        hint: { vi: '8/3 ≈ 2.666667 → V = 8π/3 (Đáp án A)', en: '8/3 ≈ 2.666667 → V = 8π/3 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '2.66666',
      },
    ],
  },

  'trick-46-initial-value-antideriv': {
    statementLatex: {
      vi: 'Cho $F\'(x) = 3x^2 + 2$ và $F(1) = 4$. Tìm $F(3)$ trong 1 dòng bằng $F(1) + \\int_1^3 F\'(x)dx$.',
      en: 'Given $F\'(x) = 3x^2 + 2$ and $F(1) = 4$, compute $F(3)$ in one line via $F(1) + \\int_1^3 F\'(x)dx$.',
    },
    options: ['34', '30', '28', '36'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính 4 + ∫₁³ (3X² + 2) dx', en: 'Evaluate 4 + ∫₁³ (3X² + 2) dx' },
        explanation: {
          vi: 'Áp dụng $F(b) = F(a) + \\int_a^b f(x)dx$, bấm `4 + ∫₁³ (3X² + 2) dx = 34`.',
          en: 'Using $F(b) = F(a) + \\int_a^b f(x)dx$, compute `4 + ∫₁³ (3X² + 2) dx = 34`.',
        },
        keys: 'M_COMP AC 4 + INT 3 X SQR + 2 RIGHT 1 RIGHT 3 RIGHT EXE',
        hint: { vi: 'F(3) = 34 (Đáp án A)', en: 'F(3) = 34 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '34',
      },
    ],
  },

  'trick-47-vdc-piecewise-maxmin-int': {
    statementLatex: {
      vi: 'Tính $I = \\int_0^2 \\max(x, 1)dx$ bằng công thức trị tuyệt đối $\\max(a,b) = \\frac{a+b+|a-b|}{2}$.',
      en: 'Evaluate $I = \\int_0^2 \\max(x, 1)dx$ using $\\max(a,b) = \\frac{a+b+|a-b|}{2}$.',
    },
    options: ['\\frac{5}{2}', '2', '3', '\\frac{3}{2}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm tích phân ∫₀² (X + 1 + |X − 1|)/2 dx', en: 'Evaluate ∫₀² (X + 1 + |X − 1|)/2 dx' },
        explanation: {
          vi: 'Vào `COMP`, nhập $\\int_0^2 \\frac{X + 1 + |X - 1|}{2} dx = 2.5 = \\frac{5}{2}$ không cần tách cận!',
          en: 'In `COMP`, compute $\\int_0^2 \\frac{X + 1 + |X - 1|}{2} dx = 2.5 = \\frac{5}{2}$ without splitting bounds!',
        },
        keys: 'M_COMP AC INT FRAC X + 1 + ABS X - 1 RIGHT RIGHT 2 RIGHT RIGHT 0 RIGHT 2 RIGHT EXE',
        hint: { vi: 'I = 2.5 = 5/2 (Đáp án A)', en: 'I = 2.5 = 5/2 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '2.5',
      },
    ],
  },

  'trick-48-kinematics-distance': {
    statementLatex: {
      vi: 'Một vật chuyển động với vận tốc $v(t) = 6t - t^2$ (m/s). Tính quãng đường vật đi được từ $t = 0$ đến $t = 4$ giây bằng $S = \\int_0^4 |v(t)|dt$.',
      en: 'A particle moves with velocity $v(t) = 6t - t^2$ (m/s). Compute distance traveled on $[0; 4]$ via $S = \\int_0^4 |v(t)|dt$.',
    },
    options: ['\\frac{80}{3} \\approx 26.67\\text{ m}', '24\\text{ m}', '32\\text{ m}', '\\frac{64}{3}\\text{ m}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính quãng đường ∫₀⁴ |6X − X²| dx', en: 'Evaluate distance ∫₀⁴ |6X − X²| dx' },
        explanation: {
          vi: 'Bấm $\\int_0^4 |6X - X^2| dx = \\frac{80}{3} \\approx 26.67$ m.',
          en: 'Evaluate $\\int_0^4 |6X - X^2| dx = \\frac{80}{3} \\approx 26.67$ m.',
        },
        keys: 'M_COMP AC INT ABS 6 X - X SQR RIGHT RIGHT 0 RIGHT 4 RIGHT EXE',
        hint: { vi: 'S = 80/3 ≈ 26.6667 m (Đáp án A)', en: 'S = 80/3 ≈ 26.6667 m (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '26.666',
      },
    ],
  },

  'trick-49-vdc-int-composite-sub': {
    statementLatex: {
      vi: 'Biết $\\int_0^4 f(t)dt = 8$. Chọn $f(t) = 2$ (thỏa $\\int_0^4 2dt = 8$) để tính nhanh $I = \\int_0^2 f(2x)dx$.',
      en: 'Given $\\int_0^4 f(t)dt = 8$, pick $f(t) = 2$ and compute $I = \\int_0^2 f(2x)dx$.',
    },
    options: ['4', '8', '16', '2'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm ∫₀² 2 dx = 4', en: 'Evaluate ∫₀² 2 dx = 4' },
        explanation: {
          vi: 'Với hàm hằng $f(t) = 2$, $f(2x) = 2$. Bấm $\\int_0^2 2dx = 4$ (khớp $\\frac{1}{2}\\cdot 8 = 4$).',
          en: 'With constant $f(t) = 2$, $f(2x) = 2$. Evaluate $\\int_0^2 2dx = 4$ (matches $\\frac{1}{2}\\cdot 8 = 4$).',
        },
        keys: 'M_COMP AC INT 2 RIGHT 0 RIGHT 2 RIGHT EXE',
        hint: { vi: 'I = 4 (Đáp án A)', en: 'I = 4 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '4',
      },
    ],
  },

  'trick-50-vdc-int-param-upper': {
    statementLatex: {
      vi: 'Tìm cận trên $m > 0$ sao cho $\\int_0^m (2x + 1)dx = 6$. Thử nhanh đáp án $m = 2$ bằng tích phân trực tiếp.',
      en: 'Find upper bound $m > 0$ such that $\\int_0^m (2x + 1)dx = 6$ by testing $m = 2$ directly.',
    },
    options: ['m = 2', 'm = 3', 'm = 1', 'm = 4'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm ∫₀² (2X + 1) dx kiểm tra đúng bằng 6', en: 'Evaluate ∫₀² (2X + 1) dx to verify it equals 6' },
        explanation: {
          vi: 'Thay thử đáp án $m = 2$ vào cận trên tích phân: $\\int_0^2 (2X + 1)dx = 6$ khớp 100%!',
          en: 'Substitute option $m = 2$ as upper bound: $\\int_0^2 (2X + 1)dx = 6$, an exact match!',
        },
        keys: 'M_COMP AC INT 2 X + 1 RIGHT 0 RIGHT 2 RIGHT EXE',
        hint: { vi: 'Kết quả = 6 → m = 2 (Đáp án A)', en: 'Result = 6 → m = 2 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '6',
      },
    ],
  },

  'trick-51-vdc-int-rational-3params': {
    statementLatex: {
      vi: 'Tách phân thức $\\frac{3x + 1}{(x-1)(x+1)} = \\frac{A}{x-1} + \\frac{B}{x+1}$. Dùng Heaviside/Hệ 2 ẩn EQN ($A+B=3, A-B=1$) tìm $(A, B)$.',
      en: 'Decompose $\\frac{3x + 1}{(x-1)(x+1)} = \\frac{A}{x-1} + \\frac{B}{x+1}$ via 2-variable EQN ($A+B=3, A-B=1$).',
    },
    options: ['A = 2,\\; B = 1', 'A = 1,\\; B = 2', 'A = 3,\\; B = 0', 'A = 2,\\; B = -1'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Giải hệ A + B = 3 và A − B = 1 trong EQN', en: 'Solve A + B = 3 and A − B = 1 in EQN' },
        explanation: {
          vi: 'Mở `MENU → 9 → 1 → 2`, nhập `1 = 1 = 3 = 1 = -1 = 1 =`. Máy trả ngay $A = 2, B = 1$.',
          en: 'Open `MENU → 9 → 1 → 2`, enter `1 = 1 = 3 = 1 = -1 = 1 =`. Immediately returns $A = 2, B = 1$.',
        },
        keys: 'M_EQN 1 2 1 EXE 1 EXE 3 EXE 1 EXE -1 EXE 1 EXE',
        hint: { vi: 'A = 2, B = 1 (Đáp án A)', en: 'A = 2, B = 1 (Option A)' },
        verifyMode: 'EQN',
        verifyOutputContains: '2',
      },
    ],
  },

  'trick-52-vdc-leibniz-deriv-int': {
    statementLatex: {
      vi: 'Cho $g(x) = \\int_0^{x^2} (t + 1)dt$. Áp dụng định lý Leibniz $g\'(x) = f(u(x)) \\cdot u\'(x) = (x^2+1)\\cdot 2x$, tính $g\'(2)$.',
      en: 'For $g(x) = \\int_0^{x^2} (t + 1)dt$, apply Leibniz rule $g\'(x) = (x^2 + 1)\\cdot 2x$ at $x = 2$.',
    },
    options: ['20', '10', '16', '25'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính (X² + 1) × d/dx(X²) tại X = 2', en: 'Evaluate (X² + 1) × d/dx(X²) at X = 2' },
        explanation: {
          vi: 'Vào `COMP`, bấm `(2² + 1) × d/dx(X², 2) = 20`. Công thức Leibniz giải gọn trong 5 giây!',
          en: 'In `COMP`, compute `(2² + 1) × d/dx(X², 2) = 20` using Leibniz rule!',
        },
        keys: 'M_COMP AC ( 2 SQR + 1 ) * DIFF X SQR RIGHT 2 RIGHT EXE',
        hint: { vi: 'g\'(2) = 20 (Đáp án A)', en: 'g\'(2) = 20 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '20',
      },
    ],
  },

  'trick-53-cmplx-optn-basics': {
    statementLatex: {
      vi: 'Cho $z = 3 + 4i$. Dùng chế độ CMPLX + OPTN tìm số phức liên hợp $\\bar{z}$ rồi chuyển sang dạng cực $r\\angle\\theta$.',
      en: 'For $z = 3 + 4i$, use CMPLX + OPTN to compute $\\bar{z}$ and convert to polar form $r\\angle\\theta$.',
    },
    options: ['\\bar{z} = 3 - 4i', '\\bar{z} = -3 + 4i', '\\bar{z} = -3 - 4i', '\\bar{z} = 4 - 3i'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở CMPLX và gọi lệnh conj(3 + 4i) từ OPTN', en: 'Open CMPLX and invoke conj(3 + 4i) via OPTN' },
        explanation: {
          vi: 'Vào `MENU → 2` (CMPLX), bấm `OPTN → 2` (conj), nhập `3 + 4i ) =`.',
          en: 'Open `MENU → 2` (CMPLX), press `OPTN → 2` (conj), enter `3 + 4i ) =`.',
        },
        keys: 'M_CMPLX CCONJ 3 + 4 I ) EXE',
        hint: { vi: 'conj(3 + 4i) = 3 − 4i (Đáp án A)', en: 'conj(3 + 4i) = 3 − 4i (Option A)' },
        verifyMode: 'CMPLX',
        verifyOutputContains: '3 - 4i',
      },
      {
        title: { vi: 'Đổi sang dạng cực r∠θ bằng OPTN → 5', en: 'Convert to polar r∠θ via OPTN → 5' },
        explanation: {
          vi: 'Bấm `OPTN → 5` (▶r∠θ) để đọc mô-đun $r = 5$ và góc arg trực tiếp trên mặt phẳng Argand!',
          en: 'Press `OPTN → 5` (▶r∠θ) to inspect modulus $r = 5$ and angle on the Argand plane!',
        },
        keys: 'CPOLAR',
        hint: { vi: 'Dạng cực r∠θ với r = 5', en: 'Polar form r∠θ with r = 5' },
        verifyMode: 'CMPLX',
        verifyOutputContains: '\\angle',
      },
    ],
  },

  'trick-54-vdc-cmplx-circle-table': {
    statementLatex: {
      vi: 'Số phức $z$ thỏa $|z| = 1$ (đặt $z = \\cos\\theta + i\\sin\\theta$). Tìm $\\max |z - 3|$ bằng quét $\\sqrt{(\\cos x - 3)^2 + \\sin^2 x}$ trong TABLE.',
      en: 'For $|z| = 1$, find $\\max |z - 3|$ by scanning $\\sqrt{(\\cos x - 3)^2 + \\sin^2 x}$ over $[0^\\circ; 360^\\circ]$ in TABLE.',
    },
    options: ['4', '3', '2', '5'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Chuyển góc DEG và quét TABLE trên [0°; 360°]', en: 'Switch to DEG and scan TABLE over [0°; 360°]' },
        explanation: {
          vi: 'Bấm `SHIFT MENU 1` (DEG), vào `MENU → 8`, nhập $\\sqrt{(\\cos X - 3)^2 + \\sin(X)^2}$, quét `0..360` bước `30`.',
          en: 'Press `SHIFT MENU 1` (DEG), open `MENU → 8`, enter $\\sqrt{(\\cos X - 3)^2 + \\sin(X)^2}$, scan `0..360` step `30`.',
        },
        keys: 'DEG M_TABLE SQRT ( COS X RIGHT - 3 ) SQR + SIN X RIGHT SQR RIGHT EXE EXE 0 EXE 360 EXE 30 EXE',
        hint: { vi: 'MAX = 4 (tại θ = 180°), MIN = 2 (Đáp án A)', en: 'MAX = 4 (at θ = 180°), MIN = 2 (Option A)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MAX:4|MIN:2',
      },
    ],
  },

  'trick-55-vdc-cmplx-100-001i': {
    statementLatex: {
      vi: 'Cho phương trình $2z + \\bar{z} = 6 + 2i$. Gán thử $z = 100 + 0.01i$ vào `2z + conj(z)` trong CMPLX để tách hệ số $(x, y)$: thực $3x=6$, ảo $y=2$.',
      en: 'For $2z + \\bar{z} = 6 + 2i$, probe $z = 100 + 0.01i$ in `2z + conj(z)` to read coefficients directly: $3x = 6, y = 2$.',
    },
    options: ['z = 2 + 2i', 'z = 2 - 2i', 'z = 3 + 2i', 'z = 2 + i'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Lưu z = 100 + 0.01i vào A trong CMPLX', en: 'Store z = 100 + 0.01i into A in CMPLX' },
        explanation: {
          vi: 'Vào `MENU → 2`, nhập `100 + 0.01i =` rồi `STO A`.',
          en: 'Open `MENU → 2`, enter `100 + 0.01i =` and `STO A`.',
        },
        keys: 'M_CMPLX 100 + 0.01 I EXE STO_A',
        hint: { vi: 'A = 100 + 0.01i', en: 'A = 100 + 0.01i' },
        verifyMode: 'CMPLX',
        verifyOutputContains: '100 + 0.01i',
      },
      {
        title: { vi: 'Tính 2A + conj(A) để đọc ngay 3x + yi', en: 'Evaluate 2A + conj(A) to read 3x + yi' },
        explanation: {
          vi: 'Bấm `AC`, nhập `2A + conj(A) =`. Kết quả `300 + 0.01i` → $3x = 6 \\Rightarrow x=2$, $1y = 2 \\Rightarrow y=2$, vậy $z = 2 + 2i$.',
          en: 'Press `AC`, compute `2A + conj(A) =`. Output `300 + 0.01i` means $3x = 6, 1y = 2 \\implies z = 2 + 2i$.',
        },
        keys: 'AC 2 A + CCONJ A ) EXE',
        hint: { vi: '300 + 0.01i → 3x + yi = 6 + 2i → z = 2 + 2i (Đáp án A)', en: '300 + 0.01i → 3x + yi = 6 + 2i → z = 2 + 2i (Option A)' },
        verifyMode: 'CMPLX',
        verifyOutputContains: '300 + 0.01i',
      },
    ],
  },

  'trick-56-vdc-cmplx-huge-power': {
    statementLatex: {
      vi: 'Tính $z = (1 + i)^8$ trong chế độ CMPLX bằng dạng cực Moivre $r\\angle\\theta$: $(1+i) = \\sqrt{2}\\angle 45^\\circ \\implies z = 2^4 \\angle 360^\\circ$.',
      en: 'Compute $(1 + i)^8$ in CMPLX via De Moivre polar form: $\\sqrt{2}^8 \\angle (8 \\cdot 45^\\circ) = 16$.',
    },
    options: ['16', '-16', '16i', '-16i'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Đổi DEG và tính (√2)^8 ∠ (8×45°) trong CMPLX', en: 'Set DEG and evaluate (√2)^8 ∠ 360° in CMPLX' },
        explanation: {
          vi: 'Bấm `SHIFT MENU 1` (DEG), vào `MENU → 2`, bấm `2^4 ∠ 360 =` (vì $r^8 = (\\sqrt{2})^8 = 16$, góc $8\\cdot 45^\\circ = 360^\\circ$).',
          en: 'Set `DEG`, open `MENU → 2`, enter `16 ∠ 360 =` to read the exact rectangular value.',
        },
        keys: 'DEG M_CMPLX 16 ANG 360 EXE',
        hint: { vi: 'Kết quả = 16 (Đáp án A)', en: 'Result = 16 (Option A)' },
        verifyMode: 'CMPLX',
        verifyOutputContains: '16',
      },
    ],
  },

  'trick-57-vdc-cmplx-locus-3pts': {
    statementLatex: {
      vi: 'Cho $|z| = 1$ và $w = 2z + 1 + i$. Tính ảnh của tâm $z = 0$ trong CMPLX để xác định nhanh tâm đường tròn quỹ tích của $w$.',
      en: 'For $|z| = 1$ and $w = 2z + 1 + i$, evaluate the image of center $z = 0$ in CMPLX to identify the locus circle.',
    },
    options: ['I(1; 1),\\; R = 2', 'I(-1; -1),\\; R = 2', 'I(1; 1),\\; R = 4', 'I(2; 1),\\; R = 1'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính điểm ảnh w tại z = 1 và kiểm chứng khoảng cách tới tâm 1+i', en: 'Compute w(1) and check radius |w(1) − (1+i)|' },
        explanation: {
          vi: 'Vào `CMPLX`, nhập `| (2×1 + 1 + i) − (1 + i) | = 2` → quỹ tích là đường tròn tâm $I(1; 1)$, bán kính $R = 2$.',
          en: 'In `CMPLX`, evaluate `|(2×1 + 1 + i) − (1 + i)| = 2` → circle centered at $(1; 1)$ with radius $R = 2$.',
        },
        keys: 'M_CMPLX ABS ( 2 * 1 + 1 + I ) - ( 1 + I ) RIGHT EXE',
        hint: { vi: 'R = 2, tâm I(1; 1) (Đáp án A)', en: 'R = 2, center I(1; 1) (Option A)' },
        verifyMode: 'CMPLX',
        verifyOutputContains: '2',
      },
    ],
  },

  'trick-58-vdc-cmplx-sqrt-pol': {
    statementLatex: {
      vi: 'Tìm căn bậc hai của số phức $z = 3 + 4i$ bằng cách đổi cực trong CMPLX rồi tính $\\sqrt{r} \\angle (\\theta/2)$.',
      en: 'Find the square root of $z = 3 + 4i$ in CMPLX via polar form $\\sqrt{r} \\angle (\\theta/2)$.',
    },
    options: ['\\pm(2 + i)', '\\pm(2 - i)', '\\pm(1 + 2i)', '\\pm(3 + i)'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính căn bậc 2 bằng √5 ∠ (arg(3+4i)/2) trong CMPLX', en: 'Evaluate √5 ∠ (arg(3+4i)/2) in CMPLX' },
        explanation: {
          vi: 'Vào `MENU → 2`, bấm `√(|3+4i|) ∠ (arg(3+4i)/2) =`. Máy trả đúng `2 + i` → 2 căn bậc hai là $\\pm(2 + i)$.',
          en: 'Open `MENU → 2`, compute `√(|3+4i|) ∠ (arg(3+4i)/2) =`. Returns exact `2 + i` → roots $\\pm(2 + i)$.',
        },
        keys: 'M_CMPLX SQRT ABS 3 + 4 I RIGHT RIGHT ANG ( CARG 3 + 4 I ) / 2 ) EXE',
        hint: { vi: '2 + i → căn bậc hai ±(2 + i) (Đáp án A)', en: '2 + i → square roots ±(2 + i) (Option A)' },
        verifyMode: 'CMPLX',
        verifyOutputContains: '2 + i',
      },
    ],
  },

  'trick-59-cmplx-poly-roots-eqn': {
    statementLatex: {
      vi: 'Giải phương trình bậc 2 nghiệm phức $z^2 - 2z + 5 = 0$ trong EQN để đọc hai nghiệm $z_1, z_2$.',
      en: 'Solve the complex quadratic $z^2 - 2z + 5 = 0$ in EQN mode to read roots $z_1, z_2$.',
    },
    options: ['1 \\pm 2i', '2 \\pm i', '-1 \\pm 2i', '1 \\pm 4i'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở EQN bậc 2 và nhập (1, −2, 5)', en: 'Open Quadratic EQN and enter (1, −2, 5)' },
        explanation: {
          vi: 'Bấm `MENU → 9 → 2 → 2`, nhập `1 = -2 = 5 =`. Máy xuất ngay hai nghiệm phức liên hợp $1 + 2i$ và $1 - 2i$.',
          en: 'Press `MENU → 9 → 2 → 2`, enter `1 = -2 = 5 =`. Returns conjugate roots $1 + 2i$ and $1 - 2i$.',
        },
        keys: 'M_EQN 2 2 1 EXE -2 EXE 5 EXE',
        hint: { vi: 'z = 1 ± 2i (Đáp án A)', en: 'z = 1 ± 2i (Option A)' },
        verifyMode: 'EQN',
        verifyOutputContains: '1 + 2i',
      },
    ],
  },

  'trick-60-vdc-cmplx-unit-circle': {
    statementLatex: {
      vi: 'Cho $|z_1| = |z_2| = 1$ và $|z_1 + z_2| = \\sqrt{3}$. Chọn chuẩn hóa $z_1 = 1$, $z_2 = 1\\angle 60^\\circ$ để tính nhanh $|z_1 - z_2|$.',
      en: 'Given $|z_1| = |z_2| = 1$ and $|z_1 + z_2| = \\sqrt{3}$, normalize $z_1 = 1, z_2 = 1\\angle 60^\\circ$ to compute $|z_1 - z_2|$.',
    },
    options: ['1', '\\sqrt{2}', '\\sqrt{3}', '2'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Chuyển DEG và bấm |1 − (1∠60°)| trong CMPLX', en: 'Set DEG and compute |1 − (1∠60°)| in CMPLX' },
        explanation: {
          vi: 'Đổi góc `DEG`, mở `CMPLX`, bấm `Abs(1 − (1∠60)) =`. Kết quả bằng đúng $1$!',
          en: 'Set `DEG`, open `CMPLX`, evaluate `Abs(1 − (1∠60)) =`. Exact output is $1$!',
        },
        keys: 'DEG M_CMPLX ABS 1 - ( 1 ANG 60 ) RIGHT EXE',
        hint: { vi: '|z₁ − z₂| = 1 (Đáp án A)', en: '|z₁ − z₂| = 1 (Option A)' },
        verifyMode: 'CMPLX',
        verifyOutputContains: '1',
      },
    ],
  },

  'trick-61-vdc-cmplx-collinear-arg': {
    statementLatex: {
      vi: 'Kiểm tra góc giữa hai véc-tơ ứng với $z_1 = 1 + i$ và $z_2 = -1 + i$ bằng $\\arg(z_2 / z_1)$ trong CMPLX (chế độ DEG).',
      en: 'Check the angle between $z_1 = 1 + i$ and $z_2 = -1 + i$ using $\\arg(z_2 / z_1)$ in CMPLX (DEG).',
    },
    options: ['90^\\circ', '45^\\circ', '60^\\circ', '180^\\circ'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính arg((-1 + i)/(1 + i)) ở chế độ DEG', en: 'Compute arg((-1 + i)/(1 + i)) in DEG mode' },
        explanation: {
          vi: 'Bấm `DEG`, vào `MENU → 2`, bấm `OPTN → 1` (`arg(`), nhập `(-1+i)/(1+i)` đóng ngoặc rồi `=`.',
          en: 'Set `DEG`, open `MENU → 2`, press `OPTN → 1` (`arg(`), enter `(-1+i)/(1+i)` and press `=`.',
        },
        keys: 'DEG M_CMPLX CARG ( -1 + I ) / ( 1 + I ) ) EXE',
        hint: { vi: 'arg = 90° → hai véc-tơ vuông góc (Đáp án A)', en: 'arg = 90° → perpendicular vectors (Option A)' },
        verifyMode: 'CMPLX',
        verifyOutputContains: '90',
      },
    ],
  },

  'trick-62-vdc-cmplx-line-minmax': {
    statementLatex: {
      vi: 'Cho $z = x + yi$ nằm trên đường thẳng $y = x$. Tìm giá trị nhỏ nhất của $|z - 2| = \\sqrt{(x-2)^2 + x^2}$ bằng TABLE.',
      en: 'For $z = x + yi$ on the line $y = x$, minimize $|z - 2| = \\sqrt{(x-2)^2 + x^2}$ using TABLE.',
    },
    options: ['\\sqrt{2} \\approx 1.414', '2', '1', '2\\sqrt{2}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Quét √((X−2)² + X²) trên [0; 2] bước 0.5', en: 'Scan √((X−2)² + X²) on [0; 2] step 0.5' },
        explanation: {
          vi: 'Vào `TABLE`, nhập $\\sqrt{(X - 2)^2 + X^2}$, quét `0..2` bước `0.5`. Đọc ngay `MIN = 1.4142 = √2` tại $x = 1$.',
          en: 'Open `TABLE`, enter $\\sqrt{(X - 2)^2 + X^2}$, scan `0..2` step `0.5`. Read `MIN = 1.4142 = √2` at $x = 1$.',
        },
        keys: 'M_TABLE SQRT ( X - 2 ) SQR + X SQR RIGHT EXE EXE 0 EXE 2 EXE 0.5 EXE',
        hint: { vi: 'MIN ≈ 1.4142 = √2 (Đáp án A)', en: 'MIN ≈ 1.4142 = √2 (Option A)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MIN:1.414',
      },
    ],
  },

  'trick-63-vdc-cmplx-ellipse-minmax': {
    statementLatex: {
      vi: 'Điểm $M(x; y)$ thuộc Elip $\\frac{x^2}{25} + \\frac{y^2}{9} = 1$ ($x = 5\\cos\\theta, y = 3\\sin\\theta$). Quét $P = x + y = 5\\cos\\theta + 3\\sin\\theta$ bằng TABLE tìm Max.',
      en: 'For $(x, y)$ on ellipse $x = 5\\cos\\theta, y = 3\\sin\\theta$, scan $P = 5\\cos\\theta + 3\\sin\\theta$ in TABLE to find Max.',
    },
    options: ['\\sqrt{34} \\approx 5.83', '8', '5', '6'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Đổi DEG và quét 5cos(X) + 3sin(X) trên [0°; 90°]', en: 'Set DEG and scan 5cos(X) + 3sin(X) on [0°; 90°]' },
        explanation: {
          vi: 'Bấm `DEG`, vào `TABLE`, nhập `5cos(X) + 3sin(X)`, quét `0..90` bước `10`. Đọc đỉnh $\\approx 5.83 = \\sqrt{34}$ tại $\\theta = 30^\\circ$.',
          en: 'Set `DEG`, open `TABLE`, enter `5cos(X) + 3sin(X)`, scan `0..90` step `10`. Peak $\\approx 5.83 = \\sqrt{34}$.',
        },
        keys: 'DEG M_TABLE 5 COS X RIGHT + 3 SIN X RIGHT EXE EXE 0 EXE 90 EXE 10 EXE',
        hint: { vi: 'MAX ≈ 5.8301 ≈ √34 (Đáp án A)', en: 'MAX ≈ 5.8301 ≈ √34 (Option A)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MAX:5.83',
      },
    ],
  },

  'trick-64-vdc-cmplx-real-imag-condition': {
    statementLatex: {
      vi: 'Kiểm tra $w = (1 + i)^2$ có phải số thuần ảo không bằng lệnh `ReP(` trong chế độ CMPLX.',
      en: 'Check if $w = (1 + i)^2$ is purely imaginary using `ReP(` in CMPLX mode.',
    },
    options: ['\\operatorname{Re}(w) = 0', '\\operatorname{Im}(w) = 0', '\\operatorname{Re}(w) = 2', '\\operatorname{Re}(w) = -2'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm OPTN → 3 (ReP) cho (1 + i)² trong CMPLX', en: 'Run OPTN → 3 (ReP) on (1 + i)² in CMPLX' },
        explanation: {
          vi: 'Vào `MENU → 2`, bấm `OPTN → 3` (`ReP(`), nhập `(1 + i)² ) =`. Kết quả bằng $0$ → số thuần ảo!',
          en: 'Open `MENU → 2`, press `OPTN → 3` (`ReP(`), enter `(1 + i)² ) =`. Zero proves it is purely imaginary!',
        },
        keys: 'M_CMPLX CREP ( 1 + I ) SQR ) EXE',
        hint: { vi: 'ReP((1+i)²) = 0 → thuần ảo (Đáp án A)', en: 'ReP((1+i)²) = 0 → purely imaginary (Option A)' },
        verifyMode: 'CMPLX',
        verifyOutputContains: '0',
      },
    ],
  },

  'trick-65-vdc-cmplx-2x2-system': {
    statementLatex: {
      vi: 'Cho hệ phức $\\begin{cases} z + w = 3 + i \\\\ z - w = 1 + 3i \\end{cases}$. Tách phần thực–ảo thành hệ 2 ẩn phần thực ($x_1+x_2=3, x_1-x_2=1$) trong EQN để tìm $\\text{Re}(z)$.',
      en: 'Given $z + w = 3 + i$ and $z - w = 1 + 3i$, solve the real-part system ($x_1+x_2=3, x_1-x_2=1$) in EQN for $\\text{Re}(z)$.',
    },
    options: ['\\text{Re}(z) = 2', '\\text{Re}(z) = 1', '\\text{Re}(z) = 3', '\\text{Re}(z) = -1'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Giải hệ phần thực bằng EQN 2 ẩn', en: 'Solve real-part linear system in 2-var EQN' },
        explanation: {
          vi: 'Mở `MENU → 9 → 1 → 2`, nhập `1 = 1 = 3 = 1 = -1 = 1 =`. Đọc ngay $\\text{Re}(z) = 2, \\text{Re}(w) = 1$.',
          en: 'Open `MENU → 9 → 1 → 2`, enter `1 = 1 = 3 = 1 = -1 = 1 =`. Read $\\text{Re}(z) = 2, \\text{Re}(w) = 1$.',
        },
        keys: 'M_EQN 1 2 1 EXE 1 EXE 3 EXE 1 EXE -1 EXE 1 EXE',
        hint: { vi: 'Re(z) = 2, Re(w) = 1 (Đáp án A)', en: 'Re(z) = 2, Re(w) = 1 (Option A)' },
        verifyMode: 'EQN',
        verifyOutputContains: '2',
      },
    ],
  },

  'trick-66-vdc-cmplx-poly-remainder': {
    statementLatex: {
      vi: 'Tìm số dư $ax + b$ khi chia đa thức $P(x) = x^3 + 2x^2 + 3x + 4$ cho $x^2 + 1$ bằng 1 lần CALC $X = i$ trong CMPLX.',
      en: 'Find remainder $ax + b$ when dividing $P(x) = x^3 + 2x^2 + 3x + 4$ by $x^2 + 1$ via CALC $X = i$ in CMPLX.',
    },
    options: ['2x + 2', '3x + 2', '2x - 2', '4x + 2'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập P(x) trong CMPLX và tính tại X = i', en: 'Evaluate P(i) in CMPLX mode' },
        explanation: {
          vi: 'Vào `MENU → 2`, tính trực tiếp $i^3 + 2i^2 + 3i + 4 = 2 + 2i$. Đồng nhất $ai + b = 2i + 2$ → số dư là $2x + 2$!',
          en: 'Open `MENU → 2` and compute $i^3 + 2i^2 + 3i + 4 = 2 + 2i$. Matching $ai + b$ gives remainder $2x + 2$!',
        },
        keys: 'M_CMPLX I CUBE + 2 I SQR + 3 I + 4 EXE',
        hint: { vi: 'P(i) = 2 + 2i → số dư 2x + 2 (Đáp án A)', en: 'P(i) = 2 + 2i → remainder 2x + 2 (Option A)' },
        verifyMode: 'CMPLX',
        verifyOutputContains: '2 + 2i',
      },
    ],
  },
};
