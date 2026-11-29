import type { CalculatorTrick } from './types';

export const TRICKS_UNIVERSITY: CalculatorTrick[] = [
  {
    id: 'trick-93-uni-limit-00001',
    code: '93',
    level: 'university',
    categoryKey: 'calculus_uni',
    category: { vi: 'Giải tích Đại học', en: 'University Calculus' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Khử dạng vô định 0/0, ∞/∞, 1^∞ Giải tích 1 bằng CALC x₀ ± 10⁻⁶',
      en: 'Resolve 0/0, ∞/∞, 1^∞ Indeterminate Limits via CALC x₀ ± 10⁻⁶',
    },
    trigger: {
      vi: 'Giới hạn hàm số $\\lim_{x\\to x_0} f(x)$ dạng $0/0$ hoặc $(1 + ax)^{b/x}$.',
      en: 'Evaluate indeterminate limits in Calculus I quickly.',
    },
    magicNumbers: {
      vi: ['X = x₀ ± 10⁻⁶', 'Dạng 1^∞ → ln(Ans)', 'Bật RAD'],
      en: ['X = x₀ ± 10⁻⁶', 'Form 1^∞ → ln(Ans)', 'Set RAD'],
    },
    keySequence: ['KEY_FRAC', 'KEY_CALC', 'KEY_1', 'KEY_EXP', 'KEY_NEG', 'KEY_6', 'KEY_EXE'],
    procedure: {
      vi: 'Nhập hàm vào `COMP`, `CALC` tại $x_0 + 10^{-6}$ và $x_0 - 10^{-6}$ (khớp nhau là giới hạn tồn tại). Với dạng $1^\\infty$, bấm `ln(Ans)` để nhận ngay số mũ của $e$!',
      en: 'Probe $x_0 \\pm 10^{-6}$ via `CALC`; for $1^\\infty$ forms take `ln(Ans)` to identify the exponent of $e$.',
    },
    trapWarning: {
      vi: 'Không chọn $10^{-14}$ (gây mất chữ số triệt tiêu `1 - cos(10^-14) = 0`). Mức **$10^{-5}$–$10^{-6}$** là tối ưu.',
      en: 'Avoid $10^{-14}$ (floating-point cancellation); stick to $10^{-5}$–$10^{-6}$.',
    },
    linkedProblemId: 'uni-01-limit-calc',
  },
  {
    id: 'trick-94-uni-matrix-det-rank',
    code: '94',
    level: 'university',
    categoryKey: 'linear_algebra',
    category: { vi: 'Đại số tuyến tính', en: 'Linear Algebra' },
    modeFocus: 'MATRIX',
    speedTag: 'uni',
    title: {
      vi: 'Định thức Det, Hạng Rank & kiểm tra độc lập tuyến tính tới cấp 4×4 (MATRIX)',
      en: 'Determinant, Matrix Rank & Linear Independence up to 4×4 in MATRIX',
    },
    trigger: {
      vi: 'Tính $\\det(A)$, $\\text{rank}(A)$, kiểm tra hệ véc-tơ độc lập tuyến tính / cơ sở của $\\mathbb{R}^3, \\mathbb{R}^4$.',
      en: 'Compute $\\det(A)$, $\\text{rank}(A)$, or test whether vectors form a basis.',
    },
    magicNumbers: {
      vi: ['Det(MatA) ≠ 0 ⇒ ĐLTT', 'OPTN → ▼ → 2 (Det)', 'OPTN → ▼ → 5 (Rank)'],
      en: ['Det(MatA) ≠ 0 ⇒ Lin. Indep.', 'OPTN → ▼ → 2 (Det)', 'OPTN → ▼ → 5 (Rank)'],
    },
    keySequence: ['KEY_MODE', 'KEY_4', 'KEY_1', 'KEY_3', 'KEY_3', 'KEY_AC', 'KEY_OPTN', 'KEY_DOWN', 'KEY_2', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Xếp các véc-tơ thành hàng của `MatA`, bấm `AC` → `OPTN → ▼ → 2 (Det)` hoặc `5 (Rank)`. Nếu $\\det(A) \\ne 0$ (hoặc $\\text{rank}(A) = n$) thì hệ độc lập tuyến tính!',
      en: 'Enter vectors as rows of `MatA`, press `AC`, then check `Det(MatA) ≠ 0` or `Rank(MatA) = n`.',
    },
    trapWarning: {
      vi: 'Với ma trận chứa tham số $m$: thế trực tiếp từng giá trị $m$ ở 4 đáp án vào `MatA` rồi bấm `Det(MatA)` kiểm tra bằng `0`!',
      en: 'For parameterized matrices, substitute each candidate $m$ and test `Det(MatA) = 0`.',
    },
    linkedProblemId: 'uni-02-matrix-det',
  },
  {
    id: 'trick-95-uni-matrix-inverse-axb',
    code: '95',
    level: 'university',
    categoryKey: 'linear_algebra',
    category: { vi: 'Đại số tuyến tính', en: 'Linear Algebra' },
    modeFocus: 'MATRIX',
    speedTag: 'uni',
    title: {
      vi: 'Tìm Ma trận nghịch đảo A⁻¹ & giải phương trình ma trận AXB = C trong 1 dòng',
      en: 'Matrix Inverse A⁻¹ & One-Line Matrix Equation Solver AXB = C',
    },
    trigger: {
      vi: 'Tính $A^{-1}$, giải $AX = B$ ($X = A^{-1}B$) hoặc $AXB = C$ ($X = A^{-1}CB^{-1}$).',
      en: 'Compute $A^{-1}$ or solve $AX = B$ / $AXB = C$ directly.',
    },
    magicNumbers: {
      vi: ['MatA^(-1)', 'MatA^(-1)*MatC*MatB^(-1)'],
      en: ['MatA^(-1)', 'MatA^(-1)*MatC*MatB^(-1)'],
    },
    keySequence: ['KEY_AC', 'KEY_OPTN', 'KEY_3', 'KEY_SHIFT', 'KEY_POW', 'KEY_EXE'],
    procedure: {
      vi: 'Lưu `MatA, MatB, MatC`, bấm `AC` ra màn hình tính ma trận. Bấm `MatA` + `SHIFT + x^□` (`^(-1)`) rồi nhân theo đúng thứ tự `MatA^(-1) * MatC * MatB^(-1) =`!',
      en: 'Store matrices, press `AC`, and evaluate `MatA^(-1) * MatC * MatB^(-1)` in exact order.',
    },
    trapWarning: {
      vi: 'Nhân ma trận **không giao hoán**: $AX = B \\Rightarrow A^{-1}B$, còn $XA = B \\Rightarrow BA^{-1}$!',
      en: 'Order matters: $AX = B \\Rightarrow X = A^{-1}B$, whereas $XA = B \\Rightarrow X = BA^{-1}$.',
    },
    linkedProblemId: 'uni-06-matrix-inverse',
  },
  {
    id: 'trick-96-uni-eigenvalues-eqn',
    code: '96',
    level: 'university',
    categoryKey: 'linear_algebra',
    category: { vi: 'Đại số tuyến tính', en: 'Linear Algebra' },
    modeFocus: 'EQN',
    speedTag: 'uni',
    title: {
      vi: 'Tìm nhanh Giá trị riêng (Eigenvalues) ma trận 2×2 & 3×3 bằng PT đặc trưng + EQN',
      en: 'Fast 2×2 & 3×3 Matrix Eigenvalues via Characteristic Polynomial + EQN',
    },
    trigger: {
      vi: 'Tìm các giá trị riêng $\\lambda_1, \\lambda_2, \\lambda_3$ của ma trận vuông $A$ cấp 2 hoặc 3 để chéo hóa.',
      en: 'Find eigenvalues of 2×2 or 3×3 matrices for diagonalization.',
    },
    magicNumbers: {
      vi: ['2×2: λ² − tr(A)λ + det(A) = 0', '3×3: λ³ − tr(A)λ² + M₂λ − det(A) = 0'],
      en: ['2×2: λ² − tr(A)λ + det(A) = 0', '3×3: λ³ − tr(A)λ² + M₂λ − det(A) = 0'],
    },
    keySequence: ['KEY_MODE', 'KEY_9', 'KEY_2', 'KEY_3', 'KEY_EXE'],
    procedure: {
      vi: 'Với cấp 2: vào `EQN` bậc 2 nhập `(1, -tr(A), det(A))`. Với cấp 3: tính `det(A)` trong `MATRIX`, tính vết `tr(A) = a₁₁+a₂₂+a₃₃` và tổng 3 định thức con chính cấp 2 $M_2$, rồi nhập `(1, -tr(A), M₂, -det(A))` vào `EQN` bậc 3 ra ngay 3 giá trị riêng!',
      en: 'For 2×2 solve $\\lambda^2 - \\text{tr}(A)\\lambda + \\det(A)=0$; for 3×3 solve $\\lambda^3 - \\text{tr}(A)\\lambda^2 + M_2\\lambda - \\det(A)=0$ in cubic `EQN`.',
    },
    trapWarning: {
      vi: 'Nhớ kiểm chứng lại: tổng các giá trị riêng luôn bằng **vết** $\\text{tr}(A)$ và tích bằng **định thức** $\\det(A)$!',
      en: 'Sanity-check: $\\sum \\lambda_i = \\text{tr}(A)$ and $\\prod \\lambda_i = \\det(A)$.',
    },
    linkedProblemId: 'uni-02-matrix-det',
  },
  {
    id: 'trick-97-uni-matrix-power-check',
    code: '97',
    level: 'university',
    categoryKey: 'linear_algebra',
    category: { vi: 'Đại số tuyến tính', en: 'Linear Algebra' },
    modeFocus: 'MATRIX',
    speedTag: 'uni',
    title: {
      vi: 'Tìm quy luật lũy thừa ma trận bậc cao $A^n$ bằng tính nhanh $A^2, A^3, A^4$ trong MATRIX',
      en: 'Discover Closed-Form Matrix Power $A^n$ by Computing $A^2, A^3, A^4$ in MATRIX',
    },
    trigger: {
      vi: 'Cho ma trận $A$, hỏi công thức ma trận $A^n$ (hoặc $A^{100}$) trong 4 đáp án phụ thuộc $n$.',
      en: 'Match $A^n$ to 1 of 4 closed-form matrix expressions in $n$.',
    },
    magicNumbers: {
      vi: ['MatA^2', 'MatA^3', 'Đối chiếu đáp án tại n = 2, 3'],
      en: ['MatA^2', 'MatA^3', 'Check options at n = 2, 3'],
    },
    keySequence: ['KEY_AC', 'KEY_OPTN', 'KEY_3', 'KEY_SQR', 'KEY_EXE'],
    procedure: {
      vi: 'Nhập `MatA`, bấm `MatA^2 =` (lưu `MatAns`), rồi bấm `MatAns * MatA =` ra ngay `A^3`. Thay `n = 2` và `n = 3` vào 4 đáp án — đáp án nào khớp cả 2 ma trận là chốt chắc 100%!',
      en: 'Compute `MatA^2` and `MatAns * MatA` (`A^3`), then substitute `n = 2, 3` into the 4 matrix options.',
    },
    trapWarning: {
      vi: 'Tránh chỉ thử ở $n = 1$ vì cả 4 đáp án thường cố tình khớp nhau tại $n = 1$!',
      en: 'Never rely solely on $n = 1$; always check $n = 2$ and $n = 3$.',
    },
    linkedProblemId: 'uni-06-matrix-inverse',
  },
  {
    id: 'trick-98-uni-2var-limit-paths',
    code: '98',
    level: 'university',
    categoryKey: 'calculus_uni',
    category: { vi: 'Giải tích Nhiều biến (ĐH)', en: 'Multivariable Calculus' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Giới hạn hàm 2 biến $\\lim_{(x,y)\\to(0,0)} f(x,y)$: Kiểm chứng tồn tại theo 2 đường $y=kx$ & $y=x^2$',
      en: '2-Variable Limits: Test Path Dependence Along $y = kx$ and $y = x^2$',
    },
    trigger: {
      vi: 'Xét sự tồn tại của $\\lim_{(x,y)\\to(0,0)} \\dfrac{xy}{x^2+y^2}$ hoặc $\\dfrac{x^2y}{x^4+y^2}$ (Giải tích 2).',
      en: 'Test whether a 2-variable limit exists at $(0, 0)$ in Calculus II.',
    },
    magicNumbers: {
      vi: ['CALC X = 0.001, Y = 0.001 (y=x)', 'CALC X = 0.001, Y = 0.002 (y=2x)', 'CALC X = 0.001, Y = 10⁻⁶ (y=x²)'],
      en: ['CALC X = 0.001, Y = 0.001 (y=x)', 'CALC X = 0.001, Y = 0.002 (y=2x)', 'CALC X = 0.001, Y = 10⁻⁶ (y=x²)'],
    },
    keySequence: ['KEY_FRAC', 'KEY_X', 'KEY_ALPHA', 'KEY_SD', 'KEY_RIGHT', 'KEY_X', 'KEY_SQR', 'KEY_ADD', 'KEY_ALPHA', 'KEY_SD', 'KEY_SQR', 'KEY_CALC', 'KEY_EXE'],
    procedure: {
      vi: 'Nhập hàm 2 biến chứa `X` và `Y` (`ALPHA + S⇔D`). Bấm `CALC` 3 lần: (1) `X=0.001, Y=0.001`; (2) `X=0.001, Y=0.002`; (3) `X=0.001, Y=0.000001` ($y=x^2$). Nếu 3 kết quả **khác nhau** ⇒ chắc chắn **không tồn tại giới hạn**!',
      en: 'Use 2-variable `CALC` along $(10^{-3}, 10^{-3})$, $(10^{-3}, 2\\cdot 10^{-3})$, and $(10^{-3}, 10^{-6})$. Different outputs prove the limit does not exist!',
    },
    trapWarning: {
      vi: 'Nếu cả 3 đường cùng hội tụ về một số $L$ (như `0`), hãy thử thêm đường cực $x = r\\cos\\theta, y = r\\sin\\theta$ để củng cố kết luận.',
      en: 'If all 3 paths agree, also probe polar coordinates to confirm consistency.',
    },
    linkedProblemId: 'uni-01-limit-calc',
  },
  {
    id: 'trick-99-uni-partial-derivatives',
    code: '99',
    level: 'university',
    categoryKey: 'calculus_uni',
    category: { vi: 'Giải tích Nhiều biến (ĐH)', en: 'Multivariable Calculus' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Tính Đạo hàm riêng $\\frac{\\partial f}{\\partial x}, \\frac{\\partial f}{\\partial y}$ & Gradient $\\nabla f(x_0, y_0)$ bằng d/dx',
      en: 'Compute Partial Derivatives $\\partial f/\\partial x, \\partial f/\\partial y$ & Gradient via d/dx',
    },
    trigger: {
      vi: 'Cho $z = f(x, y)$, tính $z\'_x(1, 2)$, $z\'_y(1, 2)$, đạo hàm theo hướng $\\vec{u}$, hoặc vi phân toàn phần $dz$.',
      en: 'Evaluate partial derivatives, gradient vectors, or directional derivatives at $(x_0, y_0)$.',
    },
    magicNumbers: {
      vi: ['Cố định Y = y₀ → d/dx tại X = x₀', 'Đổi vai trò để lấy f\'_y'],
      en: ['Fix Y = y₀ → d/dx at X = x₀', 'Swap roles for f\'_y'],
    },
    keySequence: ['KEY_SHIFT', 'KEY_INT', 'KEY_X', 'KEY_SQR', 'KEY_MUL', 'KEY_2', 'KEY_RIGHT', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Muốn tính $f\'_x(x_0, y_0)$: thay thẳng số $y_0$ vào vị trí biến $y$ rồi bấm `SHIFT + ∫` (`d/dx`) tại `X = x₀`. Muốn tính $f\'_y(x_0, y_0)$: thay số $x_0$ vào $x$, viết biến $y$ thành `X` rồi bấm `d/dx` tại `X = y₀`!',
      en: 'Fix $y = y_0$ and apply `d/dx` at $x_0$ for $f_x$; fix $x = x_0$, rename $y \\to X$, and apply `d/dx` at $y_0$ for $f_y$.',
    },
    trapWarning: {
      vi: 'Đạo hàm theo hướng véc-tơ $\\vec{u}$ phải nhân với **véc-tơ đơn vị** $\\frac{\\vec{u}}{|\\vec{u}|}$ (`UnitV(VctA)` trong `VECTOR`)!',
      en: 'Remember to normalize the direction vector via `UnitV(VctA)` for directional derivatives.',
    },
    linkedProblemId: 'hs-08-antideriv-diff',
  },
  {
    id: 'trick-100-uni-improper-int-both',
    code: '100',
    level: 'university',
    categoryKey: 'calculus_uni',
    category: { vi: 'Giải tích Đại học', en: 'University Calculus' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Tích phân suy rộng loại 1 (cận +∞) & loại 2 (gần điểm kỳ dị a + 10⁻⁶)',
      en: 'Type-1 (to +∞) & Type-2 (Near Singularity a + 10⁻⁶) Improper Integrals',
    },
    trigger: {
      vi: 'Tính $\\int_0^{+\\infty} e^{-2x}dx$ (loại 1) hoặc $\\int_0^1 \\frac{dx}{\\sqrt{x}}$ (loại 2 có kỳ dị tại $0$).',
      en: 'Evaluate convergent improper integrals of Type 1 or Type 2 numerically.',
    },
    magicNumbers: {
      vi: ['Loại 1: cận trên 15..20', 'Loại 2: cận dưới a + 10⁻⁶'],
      en: ['Type I: upper limit 15..20', 'Type II: lower limit a + 10⁻⁶'],
    },
    keySequence: ['KEY_INT', 'KEY_SHIFT', 'KEY_LN', 'KEY_NEG', 'KEY_2', 'KEY_X', 'KEY_RIGHT', 'KEY_RIGHT', 'KEY_0', 'KEY_RIGHT', 'KEY_1', 'KEY_5', 'KEY_EXE'],
    procedure: {
      vi: 'Loại 1 (suy giảm mũ): thay $+\\infty$ bằng `15` rồi thử `20` kiểm chứng hội tụ. Loại 2 (kỳ dị tại $a$): thay cận $a$ bằng `a + 0.000001` để tránh chia `0` tại biên!',
      en: 'Type 1: use moderate large bound `15`–`20`. Type 2: nudge singular endpoint to `a + 1e-6` to avoid division by zero.',
    },
    trapWarning: {
      vi: 'Nếu giá trị tăng mạnh khi đổi cận từ `15` lên `30` (hoặc từ `10⁻⁵` xuống `10⁻⁷`) thì tích phân **phân kỳ** ($+\\infty$)!',
      en: 'If the integral keeps growing noticeably as the cutoff tightens, it **diverges**!',
    },
    linkedProblemId: 'uni-07-improper-int',
  },
  {
    id: 'trick-101-uni-taylor-maclaurin',
    code: '101',
    level: 'university',
    categoryKey: 'calculus_uni',
    category: { vi: 'Giải tích Đại học', en: 'University Calculus' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Kiểm chứng khai triển Taylor / Maclaurin bậc n bằng chiêu CALC X = 0.1',
      en: 'Verify Order-n Taylor / Maclaurin Expansions via CALC X = 0.1',
    },
    trigger: {
      vi: 'Khai triển Maclaurin đến cấp $3$ hoặc $4$ của $f(x) = \\ln(1+x)\\cdot e^x$ trong 4 đáp án đa thức $P_n(x)$.',
      en: 'Identify the exact degree-$n$ Maclaurin polynomial $P_n(x)$ among 4 choices.',
    },
    magicNumbers: {
      vi: ['f(0.1) − P_n(0.1) ≈ O(10⁻(n+1))', 'Sai số nhỏ nhất là đúng!'],
      en: ['f(0.1) − P_n(0.1) ≈ O(10⁻(n+1))', 'Smallest error wins!'],
    },
    keySequence: ['KEY_CALC', 'KEY_0', 'KEY_DOT', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Tính hiệu `|f(X) − P_n(X)|` tại **`X = 0.1`** (hoặc `x₀ + 0.1` với Taylor quanh $x_0$). Đa thức đúng đến bậc $n$ sẽ có sai số cực nhỏ cỡ $10^{-(n+1)}$ (ví dụ bậc 3 sai số $\\approx 10^{-4}$), trong khi đáp án sai bậc $k$ sai số lập tức vọt lên $10^{-k}$!',
      en: 'Evaluate `|f(0.1) − Option(0.1)|`. The true order-$n$ polynomial has error $\\sim 10^{-(n+1)}$, orders of magnitude smaller than wrong options.',
    },
    trapWarning: {
      vi: 'Luôn bật **`RAD`** khi khai triển $\\sin x, \\cos x, \\tan x, \\arctan x$!',
      en: 'Always enable **`RAD`** for trigonometric Taylor expansions!',
    },
    linkedProblemId: 'uni-01-limit-calc',
  },
  {
    id: 'trick-102-uni-series-dalembert',
    code: '102',
    level: 'university',
    categoryKey: 'calculus_uni',
    category: { vi: 'Giải tích Đại học', en: 'University Calculus' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Xét hội tụ Chuỗi số bằng ∑ tổng riêng & tỷ số D\'Alembert $u_{n+1}/u_n$ tại n = 50',
      en: 'Series Convergence via Partial Sums ∑ & D\'Alembert Ratio $u_{n+1}/u_n$ at n = 50',
    },
    trigger: {
      vi: 'Xét chuỗi $\\sum u_n$ hội tụ hay phân kỳ, hoặc tính tổng gần đúng chuỗi hội tụ.',
      en: 'Test convergence via ratio test or approximate a convergent series sum.',
    },
    magicNumbers: {
      vi: ['u(51)/u(50) < 1 ⇒ hội tụ', '∑_{X=1}^{50} u(X)'],
      en: ['u(51)/u(50) < 1 ⇒ converges', '∑_{X=1}^{50} u(X)'],
    },
    keySequence: ['KEY_SHIFT', 'KEY_LOGBASE', 'KEY_FRAC', 'KEY_1', 'KEY_RIGHT', 'KEY_X', 'KEY_SQR', 'KEY_RIGHT', 'KEY_1', 'KEY_RIGHT', 'KEY_5', 'KEY_0', 'KEY_EXE'],
    procedure: {
      vi: 'Tính tỷ số $D = \\left|\\frac{u(51)}{u(50)}\\right|$: nếu $D < 1$ chuỗi hội tụ tuyệt đối; $D > 1$ chuỗi phân kỳ. Với chuỗi hội tụ cần tìm tổng, bấm `∑` từ `1` đến `50` và `100` để so sánh với 4 đáp án!',
      en: 'Check ratio $|u(51)/u(50)|$ ($<1$ converges, $>1$ diverges) and compute partial sums `∑` up to `50`/`100`.',
    },
    trapWarning: {
      vi: 'Khi $D \\approx 1$ (như $\\sum 1/n$ phân kỳ vs $\\sum 1/n^2$ hội tụ), so sánh thêm $n \\cdot u(n)$ tại $n = 100$ và $n = 1000$!',
      en: 'When $D \\approx 1$, compare against $p$-series $1/n^p$ by checking $n \\cdot u(n)$ at $n = 100, 1000$.',
    },
    linkedProblemId: 'uni-03-sigma-series',
  },
  {
    id: 'trick-103-uni-dist-ci-hypo',
    code: '103',
    level: 'university',
    categoryKey: 'probability',
    category: { vi: 'Xác suất Thống kê ĐH', en: 'University Probability & Stats' },
    modeFocus: 'DIST',
    speedTag: 'uni',
    title: {
      vi: 'Khoảng tin cậy 95%/99% & Kiểm định Z-test / t-test thay bảng tra bằng DIST',
      en: '95%/99% Confidence Intervals & Z/t-Tests Without Tables via DIST Mode',
    },
    trigger: {
      vi: 'Tìm phân vị chuẩn $z_{\\alpha/2}$ (`Inverse Normal`), xác suất chuẩn $P(a \\le X \\le b)$, hoặc kiểm định Student-$t$ (XSTK Đại học).',
      en: 'Compute Normal/Student-t probabilities and critical quantiles $z_{\\alpha/2}$ directly.',
    },
    magicNumbers: {
      vi: ['95% CI → InvNormal(Area = 0.975, σ=1, μ=0) = 1.96', '99% CI → Area = 0.995 = 2.576'],
      en: ['95% CI → InvNormal(Area = 0.975, σ=1, μ=0) = 1.96', '99% CI → Area = 0.995 = 2.576'],
    },
    keySequence: ['KEY_MODE', 'KEY_7', 'KEY_3', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → 7 (DIST)`: dùng `2: Normal CD` thay bảng Laplace; dùng `3: Inverse Normal` với `Area = 1 − α/2` (ví dụ 95% nhập `0.975`) để đọc ngay $z_{\\alpha/2} = 1.95996$; bấm `▼ → 4: Student-t CD` để tính p-value cho mẫu nhỏ!',
      en: 'Use `Normal CD` for probabilities, `Inverse Normal` at `1 − α/2` for critical $z$-values, and `▼ → Student-t CD` for small-sample $t$-tests.',
    },
    trapWarning: {
      vi: 'Bẫy XSTK kinh điển: đề cho **phương sai $\\sigma^2$** (như $N(50, 16)$), nhưng máy yêu cầu nhập **độ lệch chuẩn $\\sigma = \\sqrt{16} = 4$**!',
      en: 'Exams often give variance $\\sigma^2$ — always take $\\sqrt{\\sigma^2}$ before entering $\\sigma$!',
    },
    linkedProblemId: 'uni-04-dist-normal',
  },
  {
    id: 'trick-104-uni-ols-regression',
    code: '104',
    level: 'university',
    categoryKey: 'probability',
    category: { vi: 'Xác suất Thống kê & Kinh tế lượng', en: 'Stats & Econometrics' },
    modeFocus: 'STAT',
    speedTag: 'uni',
    title: {
      vi: 'Hồi quy tuyến tính OLS $y = a + bx$, hệ số tương quan $r$ & $R^2$ bằng STAT 2-Var',
      en: 'OLS Linear Regression $y = a + bx$, Correlation $r$ & $R^2$ via STAT 2-Var',
    },
    trigger: {
      vi: 'Cho bảng cặp dữ liệu $(x_i, y_i)$ thực nghiệm, ước lượng đường hồi quy $y = a + bx$ (hoặc mũ/logarit/bậc 2) và hệ số tương quan $r$.',
      en: 'Fit OLS linear, quadratic, exponential, or log regression models to $(x_i, y_i)$ data.',
    },
    magicNumbers: {
      vi: ['MENU → 6 → 2 (y = a+bx)', 'OPTN → 2 đọc a, b, r'],
      en: ['MENU → 6 → 2 (y = a+bx)', 'OPTN → 2 read a, b, r'],
    },
    keySequence: ['KEY_MODE', 'KEY_6', 'KEY_2', 'KEY_OPTN', 'KEY_2'],
    procedure: {
      vi: 'Vào `MENU → 6 (STAT)` chọn `2: y = a+bx` (hoặc `3: bậc 2`, `4: log`, `5: mũ`). Nhập bảng $(x_i, y_i)$ rồi bấm `OPTN → 2` đọc ngay hệ số chặn $a$, độ dốc $b$ và hệ số tương quan $r$ (bình phương ra $R^2$)!',
      en: 'Choose regression model `2`–`5` in `STAT`, enter $(x_i, y_i)$ pairs, and press `OPTN → 2` for $a, b, r$.',
    },
    trapWarning: {
      vi: 'Chú ý thứ tự hệ số trên máy là **`y = a + bx`** ($a$ là hệ số tự do, $b$ là hệ số góc — ngược ký hiệu $y = ax + b$ phổ thông!).',
      en: 'Note convention **`y = a + bx`** ($a$ is intercept, $b$ is slope).',
    },
    linkedProblemId: 'hs-15-stat-grouped-ct2018',
  },
  {
    id: 'trick-105-uni-parametric-deriv-arc',
    code: '105',
    level: 'university',
    categoryKey: 'calculus_uni',
    category: { vi: 'Giải tích Đại học', en: 'University Calculus' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Đạo hàm $y\'_x = \\frac{y\'(t)}{x\'(t)}$ & Độ dài cung đường cong tham số $L = \\int \\sqrt{x\'^2+y\'^2}dt$',
      en: 'Parametric Derivative $y\'(t)/x\'(t)$ & Arc Length $\\int \\sqrt{x\'^2+y\'^2}dt$',
    },
    trigger: {
      vi: 'Đường cong cho dưới dạng tham số $x = x(t), y = y(t)$ hỏi hệ số góc tiếp tuyến tại $t_0$ hoặc độ dài cung trên $[t_1; t_2]$.',
      en: 'Compute slope or arc length of parametric curves $(x(t), y(t))$.',
    },
    magicNumbers: {
      vi: ['d/dx(y(X), t₀) / d/dx(x(X), t₀)', '∫_a^b √(x\'² + y\'²) dX'],
      en: ['d/dx(y(X), t₀) / d/dx(x(X), t₀)', '∫_a^b √(x\'² + y\'²) dX'],
    },
    keySequence: ['KEY_FRAC', 'KEY_SHIFT', 'KEY_INT', 'KEY_RIGHT', 'KEY_SHIFT', 'KEY_INT', 'KEY_EXE'],
    procedure: {
      vi: 'Bấm trực tiếp thương `diff(y(X), t₀) / diff(x(X), t₀)` ra ngay $y\'_x(t_0)$! Tính độ dài cung: tính nhanh $x\'(t), y\'(t)$ rồi bấm `int(sqrt((x\')^2 + (y\')^2), t₁, t₂)`.',
      en: 'Evaluate `diff(y(X), t₀) / diff(x(X), t₀)` for slope, and `int(sqrt((x\')^2 + (y\')^2), t₁, t₂)` for arc length.',
    },
    trapWarning: {
      vi: 'Kiểm tra $x\'(t_0) \\ne 0$ (nếu $x\'(t_0) = 0, y\'(t_0) \\ne 0$ thì tiếp tuyến thẳng đứng!).',
      en: 'If $x\'(t_0) = 0$ while $y\'(t_0) \\ne 0$, the tangent line is vertical.',
    },
    linkedProblemId: 'uni-07-improper-int',
  },
  {
    id: 'trick-106-uni-ac-circuits-pol-cmplx',
    code: '106',
    level: 'university',
    categoryKey: 'physics_ee',
    category: { vi: 'Vật lý & Kỹ thuật điện', en: 'Physics & Electrical Engineering' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Tổng hợp mạch xoay chiều RLC phức & đổi dạng cực Pol/Rec (SHIFT + + / −)',
      en: 'AC RLC Impedance & Phasor Addition via CMPLX and Pol/Rec',
    },
    trigger: {
      vi: 'Tính dòng điện phức $\\dot{I} = \\dfrac{\\dot{U}}{R + i(Z_L - Z_C)}$, tổng hợp dao động $A_1\\angle\\varphi_1 + A_2\\angle\\varphi_2$.',
      en: 'Solve AC phasor circuits or combine harmonic oscillations in polar form.',
    },
    magicNumbers: {
      vi: ['SHIFT + + → Pol(R, Z_L − Z_C)', 'CMPLX: U∠φ / (R + (Z_L−Z_C)i) → OPTN → 5'],
      en: ['SHIFT + + → Pol(R, Z_L − Z_C)', 'CMPLX: U∠φ / (R + (Z_L−Z_C)i) → OPTN → 5'],
    },
    keySequence: ['KEY_SHIFT', 'KEY_ADD', 'KEY_3', 'KEY_SHIFT', 'KEY_RPAREN', 'KEY_4', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Cách 1 (`COMP`): dùng `SHIFT + +` (`Pol(R, Z_L - Z_C)`) ra ngay tổng trở $Z$ và góc lệch pha $\\varphi$ (tự lưu `X, Y`). Cách 2 (`CMPLX`): gõ thẳng `A1∠φ1 + A2∠φ2` rồi bấm `OPTN → 5 (▶r∠θ)` ra ngay biên độ và pha tổng hợp!',
      en: 'Use `Pol(R, X_L - X_C)` in `COMP`, or add/divide phasors directly in `CMPLX` and press `OPTN → 5 (▶r∠θ)`.',
    },
    trapWarning: {
      vi: 'Nhớ khớp đơn vị góc **`D`** (độ) hoặc **`R`** (radian) theo pha đề bài cho!',
      en: 'Match **`D`** (degrees) vs **`R`** (radians) to the phase angle units given.',
    },
    linkedProblemId: 'uni-09-pol-rec-phasor',
  },
  {
    id: 'trick-107-uni-basen-hex-bitwise',
    code: '107',
    level: 'university',
    categoryKey: 'cs_basen',
    category: { vi: 'Tin học & Kiến trúc máy tính', en: 'CS & Computer Architecture' },
    modeFocus: 'BASE_N',
    speedTag: 'uni',
    title: {
      vi: 'Chuyển hệ cơ số HEX/BIN/OCT/DEC tức thì & tính mặt nạ Bitwise (BASE-N)',
      en: 'Instant HEX/BIN/OCT/DEC Radix Conversion & Bitwise Masks in BASE-N',
    },
    trigger: {
      vi: 'Chuyển địa chỉ bộ nhớ HEX ↔ nhị phân, tính subnet mask, hoặc biểu thức bit `FF AND 0F`, `XOR`, `NOT`.',
      en: 'Hex/binary memory addresses, subnet masks, and 32-bit bitwise logic.',
    },
    magicNumbers: {
      vi: ['x² = DEC, x^□ = HEX, log = BIN, ln = OCT', 'OPTN → AND / OR / XOR / NOT'],
      en: ['x² = DEC, x^□ = HEX, log = BIN, ln = OCT', 'OPTN → AND / OR / XOR / NOT'],
    },
    keySequence: ['KEY_MODE', 'KEY_3', 'KEY_POW', 'KEY_TAN', 'KEY_TAN', 'KEY_OPTN', 'KEY_1', 'KEY_0', 'KEY_TAN', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → 3 (BASE-N)`, chọn nhanh hệ nhập bằng 4 phím cứng `x²` (DEC), `x^□` (HEX), `log` (BIN), `ln` (OCT), gọi toán tử bit bằng `OPTN`, bấm `=` đọc đồng thời cả 4 hệ cơ số!',
      en: 'Select radix with `x²`/`x^□`/`log`/`ln` in `BASE-N`, insert bitwise ops via `OPTN`, and read all 4 bases simultaneously.',
    },
    trapWarning: {
      vi: 'Chữ số HEX `A–F` nhập trực tiếp bằng hàng `(-)`, `Abs`, `logₐ`, `sin`, `cos`, `tan` không cần nhấn `ALPHA`.',
      en: 'Type HEX digits `A–F` directly via `(-)`, `Abs`, `logₐ`, `sin`, `cos`, `tan`.',
    },
    linkedProblemId: 'uni-08-base-n-hex-bit',
  },
  {
    id: 'trick-108-uni-chem-phys-const-eqn4',
    code: '108',
    level: 'university',
    categoryKey: 'physics_ee',
    category: { vi: 'Hóa học & Vật lý Đại cương', en: 'General Chemistry & Physics' },
    modeFocus: 'EQN',
    speedTag: 'uni',
    title: {
      vi: 'Giải hệ bảo toàn Hóa học 4 ẩn (EQN) & gọi nhanh 47 hằng số CODATA / 40 đơn vị',
      en: '4-Unknown Stoichiometry Systems (EQN) + 47 CODATA Constants & 40 Unit Conversions',
    },
    trigger: {
      vi: 'Bài toán hỗn hợp 3–4 chất Hóa học (bảo toàn khối lượng, mol e, nguyên tố) hoặc tính năng lượng photon $E = hc/\\lambda$ bằng hằng số vật lý chuẩn.',
      en: 'Multi-component stoichiometry systems or physics calculations requiring CODATA constants and unit conversions.',
    },
    magicNumbers: {
      vi: ['MENU → 9 → 1 → 4 (Hệ 4 ẩn)', 'SHIFT + 7 (47 CONST)', 'SHIFT + 8 (40 CONV)'],
      en: ['MENU → 9 → 1 → 4 (4-var system)', 'SHIFT + 7 (47 CONST)', 'SHIFT + 8 (40 CONV)'],
    },
    keySequence: ['KEY_SHIFT', 'KEY_7', 'KEY_EXE'],
    procedure: {
      vi: 'Giải nhanh hỗn hợp 3–4 ẩn số mol bằng `MENU → 9 → 1 → 3/4`. Khi cần hằng số $h, c_0, N_A, R, m_e, g$ bấm ngay `SHIFT + 7` (tìm theo ký hiệu và chèn chính xác ký hiệu khoa học!), hoặc `SHIFT + 8` đổi ngay 40 cặp đơn vị (atm↔Pa, eV↔J, km/h↔m/s, °C↔K)!',
      en: 'Solve 3–4 species mol systems in `EQN`, insert exact CODATA constants via `SHIFT + 7`, and convert 40 unit pairs via `SHIFT + 8`.',
    },
    trapWarning: {
      vi: 'Chú ý hệ đơn vị SI chuẩn (ví dụ bước sóng $\\lambda = 500\\text{ nm}$ phải nhập `500*10^(-9)` khi tính cùng $h$ và $c_0$)!',
      en: 'Always match SI units (e.g., enter `500 nm` as `500*10^(-9) m` when multiplying with $h$ and $c_0$).',
    },
    linkedProblemId: 'uni-05-eqn-system',
  },
];
