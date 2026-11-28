import type { CalculatorMode } from '../types/calculator';
import type { KeyId } from '../types/keyIds';
import type { EducationLevel } from '../types/problem';

export type TrickSpeedTag = 'fast' | 'clutch' | 'uni';

export interface CalculatorTrick {
  id: string;
  code: string;
  level: EducationLevel;
  categoryKey: string;
  category: { vi: string; en: string };
  modeFocus: CalculatorMode;
  speedTag: TrickSpeedTag;
  title: { vi: string; en: string };
  trigger: { vi: string; en: string };
  magicNumbers: string[];
  keySequence: KeyId[];
  procedure: { vi: string; en: string };
  trapWarning: { vi: string; en: string };
  linkedProblemId?: string;
}

export const CALCULATOR_TRICKS: CalculatorTrick[] = [
  {
    id: 'trick-01-antideriv-diff',
    code: '01',
    level: 'high_school',
    categoryKey: 'integrals',
    category: { vi: 'Nguyên hàm – Tích phân', en: 'Antiderivatives & Integrals' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Dò Nguyên hàm bằng đạo hàm ngược d/dx(Đáp án) − f(x)',
      en: 'Reverse-Derivative Antiderivative Check: d/dx(Option) − f(x)',
    },
    trigger: {
      vi: 'Đề cho $f(x)$ phức tạp (mũ, logarit, lượng giác, hữu tỉ) và hỏi 4 đáp án họ nguyên hàm $F(x) + C$.',
      en: 'Given $f(x)$ and 4 antiderivative options $F(x) + C$.',
    },
    magicNumbers: ['X = 1.2', 'X = 1.2345', 'RAD (lượng giác)'],
    keySequence: ['KEY_SHIFT', 'KEY_INT', 'KEY_X', 'KEY_RIGHT', 'KEY_1', 'KEY_DOT', 'KEY_2', 'KEY_EXE'],
    procedure: {
      vi: 'Tính $\\left.\\frac{d}{dx}(\\text{Đáp án})\\right|_{x=1.2}$ lưu vào biến $A$, rồi tính $f(1.2) - A$. Đáp án đúng tuyệt đối cho ra $0$ (hoặc $\\approx 10^{-11}$).',
      en: 'Evaluate $\\left.\\frac{d}{dx}(\\text{Option})\\right|_{x=1.2}$, store in $A$, then subtract $f(1.2)$. The correct option yields $0$.',
    },
    trapWarning: {
      vi: 'Tránh chọn $x = 0, 1, 2$ vì dễ trùng ngẫu nhiên giữa 2 đáp án. Nếu đề có $\\sin, \\cos, \\tan$ bắt buộc đổi máy sang **RAD** (`SHIFT + MENU → 2`).',
      en: 'Avoid $x = 0, 1, 2$ (accidental collisions). Switch to **RAD** whenever trigonometric functions appear.',
    },
    linkedProblemId: 'hs-08-antideriv-diff',
  },
  {
    id: 'trick-02-asymptote-calc',
    code: '02',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số', en: 'Functions' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Quét Tiệm cận Ngang & Đứng trong 5 giây bằng 10⁶ và x₀ ± 10⁻⁵',
      en: '5-Second Asymptote Scanner via CALC ±10⁶ and x₀ ± 10⁻⁵',
    },
    trigger: {
      vi: 'Tìm số đường tiệm cận ngang/đứng của hàm phân thức hoặc hàm chứa căn $\\dfrac{\\sqrt{ax^2+b}}{cx+d}$.',
      en: 'Find horizontal/vertical asymptotes of rational or radical functions.',
    },
    magicNumbers: ['X = 10⁶', 'X = -10⁶', 'x₀ + 10⁻⁵', 'x₀ - 10⁻⁵'],
    keySequence: ['KEY_FRAC', 'KEY_CALC', 'KEY_1', 'KEY_EXP', 'KEY_6', 'KEY_EXE'],
    procedure: {
      vi: 'TCN: nhập $f(x)$, `CALC` tại $10^6$ và $-10^6$ — ra số hữu hạn $y_0$ là có TCN $y = y_0$. TCĐ: giải mẫu $= 0$ được $x_0$, `CALC` tại $x_0 + 10^{-5}$ và $x_0 - 10^{-5}$ — vọt lên $\\pm 10^5$ trở lên là TCĐ.',
      en: 'Horizontal: CALC at $\\pm 10^6$ for finite limits. Vertical: CALC at $x_0 \\pm 10^{-5}$ near denominator roots and check for blow-up.',
    },
    trapWarning: {
      vi: 'Luôn kiểm tra cả **2 đầu** $+10^6$ và $-10^6$ với hàm chứa $\\sqrt{x^2}$ (vì $\\sqrt{x^2} = |x|$ thường tạo ra 2 TCN đối nhau!).',
      en: 'Always probe both $+10^6$ and $-10^6$ when radicals like $\\sqrt{x^2}$ appear (they often yield two distinct asymptotes).',
    },
    linkedProblemId: 'hs-09-asymptote-1000',
  },
  {
    id: 'trick-03-isolate-m-table',
    code: '03',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số', en: 'Functions' },
    modeFocus: 'TABLE',
    speedTag: 'clutch',
    title: {
      vi: 'Cô lập tham số m + quét TABLE tìm miền nghiệm / biện luận',
      en: 'Isolate Parameter m + TABLE Scan for Root Intervals',
    },
    trigger: {
      vi: 'Tìm $m$ để $f(x) = m$ có nghiệm (hoặc $f(x) \\ge m$ đúng với mọi $x$) trên đoạn $[a; b]$.',
      en: 'Find $m$ so $f(x) = m$ has a root (or $f(x) \\ge m$ holds for all $x$) on $[a; b]$.',
    },
    magicNumbers: ['Step = (b − a) / 20', 'Start = a', 'End = b'],
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_EXE', 'KEY_EXE'],
    procedure: {
      vi: 'Chuyển vế đưa về $m = f(x)$, vào `MENU → 8 (TABLE)`, nhập $f(x)$, bấm `=` bỏ qua $g(x)$, đặt `Start = a`, `End = b`, `Step = (b-a)/20`. Đọc ngay `[MIN; MAX]` để kết luận $m$.',
      en: 'Rewrite as $m = f(x)$, open `TABLE (MENU → 8)`, skip $g(x)$ with `=`, scan $[a; b]$ with step $(b-a)/20$, and read `[MIN; MAX]`.',
    },
    trapWarning: {
      vi: 'Cần để ý ngoặc vuông `[ ]` hay ngoặc tròn `( )` tại 2 đầu mút $a, b$ nếu đề cho khoảng mở $(a; b)$ thay vì đoạn $[a; b]$.',
      en: 'Watch open vs closed endpoints when the problem asks on $(a; b)$ rather than $[a; b]$.',
    },
    linkedProblemId: 'hs-10-isolate-m-table',
  },
  {
    id: 'trick-04-calc-100-factor',
    code: '04',
    level: 'high_school',
    categoryKey: 'exp_log',
    category: { vi: 'Mũ – Logarit', en: 'Exponentials & Logarithms' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Mẹo thử số đặc biệt CALC (X = 3 hoặc 100) rút gọn Mũ – Logarit',
      en: 'Probe-Point CALC (X = 3 or 100) to Simplify Exp/Log Expressions',
    },
    trigger: {
      vi: 'Rút gọn biểu thức chứa lũy thừa căn bậc $n$, $\\log_a(b)$ hoặc so sánh 4 đáp án đồng nhất thức.',
      en: 'Simplify radical/log expressions or verify algebraic identities among 4 options.',
    },
    magicNumbers: ['X = 3', 'X = 2.5', 'A = 2, B = 3'],
    keySequence: ['KEY_CALC', 'KEY_3', 'KEY_EXE'],
    procedure: {
      vi: 'Nhập nguyên biểu thức đề bài trừ đi đáp án (hoặc bấm `CALC` cho $X = 3$, ghi nhớ số kết quả rồi `CALC` 4 đáp án tại cùng $X = 3$). Kết quả khớp 100% là chọn.',
      en: 'Evaluate the original expression at $X = 3$ via `CALC`, then evaluate each option at the same $X = 3$ to pick the exact match.',
    },
    trapWarning: {
      vi: 'Giá trị $X$ chọn thử phải thỏa điều kiện xác định (ví dụ $\\log(x-2) \\Rightarrow$ chọn $X > 2$, tránh $X = 1$ vì $\\log_a(1)=0$ dễ gây trùng).',
      en: 'Ensure your probe $X$ satisfies the domain (e.g., $x > 2$ for $\\log(x-2)$) and avoid $X = 1$.',
    },
    linkedProblemId: 'hs-01-calc-log',
  },
  {
    id: 'trick-05-solve-sto-transcendental',
    code: '05',
    level: 'high_school',
    categoryKey: 'exp_log',
    category: { vi: 'Mũ – Logarit', en: 'Exponentials & Logarithms' },
    modeFocus: 'COMP',
    speedTag: 'clutch',
    title: {
      vi: 'SHIFT SOLVE + STO A giải phương trình siêu việt & tìm nghiệm thứ 2',
      en: 'SHIFT SOLVE + STO A for Transcendental Roots & Root Deflation',
    },
    trigger: {
      vi: 'Phương trình trộn mũ + đa thức ($2^x + x = 5$) hoặc cần tính $T = x_1^2 + x_2^2$ từ các nghiệm không đẹp.',
      en: 'Mixed exponential-polynomial equations or symmetric expressions in irrational roots.',
    },
    magicNumbers: ['X₀ = 1', 'X₀ = -5', 'Chia (X − A)'],
    keySequence: ['KEY_ALPHA', 'KEY_CALC', 'KEY_SHIFT', 'KEY_CALC', 'KEY_EXE', 'KEY_STO', 'KEY_NEG'],
    procedure: {
      vi: 'Nhập phương trình (dấu `=` bằng `ALPHA + CALC`), bấm `SHIFT + CALC` nhập $X_0$, lưu nghiệm vào `A` (`STO → (-)`). Muốn tìm nghiệm thứ 2: nhập `f(x)/(X - A) = 0` rồi `SHIFT + CALC` lại!',
      en: 'Enter equation (`ALPHA + CALC` for `=`), run `SHIFT + CALC`, store root in `A`. To find a second root, deflate by solving `f(x)/(X - A) = 0`.',
    },
    trapWarning: {
      vi: 'Luôn kiểm tra dòng `L - R = 0` trên LCD! Nếu `L - R` khác 0 (ví dụ $0.35$) nghĩa là máy chưa hội tụ về nghiệm thật — hãy đổi $X_0$.',
      en: 'Always verify `L - R = 0` on the LCD; nonzero residual means the guess did not converge to a root.',
    },
    linkedProblemId: 'hs-04-solve-sto',
  },
  {
    id: 'trick-06-table-sign-roots',
    code: '06',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số', en: 'Functions' },
    modeFocus: 'TABLE',
    speedTag: 'fast',
    title: {
      vi: 'Đếm số nghiệm thực bằng số lần đổi dấu f(x) trong TABLE',
      en: 'Count Real Roots via TABLE Sign Changes (IVT)',
    },
    trigger: {
      vi: 'Hỏi số giao điểm của 2 đồ thị $y=f(x)$ và $y=g(x)$, hoặc số nghiệm thực trên đoạn $[a; b]$.',
      en: 'Count intersections of two curves or real roots on $[a; b]$.',
    },
    magicNumbers: ['Start = -5', 'End = 5', 'Step = 0.5'],
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_EXE', 'KEY_EXE'],
    procedure: {
      vi: 'Chuyển hết sang 1 vế $h(x) = f(x) - g(x)$, quét `TABLE` trên khoảng khảo sát. Mỗi lần $h(x)$ đổi dấu từ âm sang dương (hoặc ngược lại) giữa 2 dòng liên tiếp ứng với ít nhất 1 nghiệm.',
      en: 'Scan $h(x) = f(x) - g(x)$ in `TABLE`. Each sign flip between adjacent rows guarantees a root inside that subinterval.',
    },
    trapWarning: {
      vi: 'Nghiệm kép (tiếp xúc trục hoành, như $(x-1)^2 = 0$) **không đổi dấu**! Hãy kiểm tra thêm các điểm $f(x) = 0$ hoặc thu nhỏ `Step` gần cực trị.',
      en: 'Even-multiplicity (tangent) roots do not flip sign; inspect near-zero local extrema carefully.',
    },
    linkedProblemId: 'hs-03-table-roots',
  },
  {
    id: 'trick-07-cubic-extrema-eqn',
    code: '07',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số', en: 'Functions' },
    modeFocus: 'EQN',
    speedTag: 'fast',
    title: {
      vi: 'Đọc thẳng tọa độ Cực đại / Cực tiểu hàm bậc 2 & bậc 3 trong EQN',
      en: 'Instant Quadratic & Cubic Extrema Readout in EQN Mode',
    },
    trigger: {
      vi: 'Tìm tọa độ đỉnh parabol hoặc điểm cực đại, cực tiểu của hàm bậc 3 $y = ax^3+bx^2+cx+d$.',
      en: 'Find parabola vertex or cubic local max/min coordinates quickly.',
    },
    magicNumbers: ['MENU → 9 → 2 → 3', 'Bấm = qua nghiệm'],
    keySequence: ['KEY_MODE', 'KEY_9', 'KEY_2', 'KEY_3', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → 9 → 2` chọn bậc `2` hoặc `3`, nhập các hệ số rồi bấm `=` liên tục vượt qua các nghiệm $x_1, x_2, x_3$ — máy tự in tọa độ `Local Max` và `Local Min` mà không cần đạo hàm.',
      en: 'Open `MENU → 9 → 2`, pick degree `2` or `3`, enter coefficients, and step past the roots with `=` to read `Local Max` and `Local Min`.',
    },
    trapWarning: {
      vi: 'Nếu hàm bậc 3 đồng biến/nghịch biến trên $\\mathbb{R}$ ($\\Delta_{y\'} \\le 0$) thì máy chỉ hiện nghiệm và không in dòng cực trị.',
      en: 'If the cubic is strictly monotonic ($b^2 - 3ac \\le 0$), no extrema rows appear.',
    },
    linkedProblemId: 'hs-11-eqn-cubic-extrema',
  },
  {
    id: 'trick-08-integral-params-sto',
    code: '08',
    level: 'high_school',
    categoryKey: 'integrals',
    category: { vi: 'Nguyên hàm – Tích phân', en: 'Antiderivatives & Integrals' },
    modeFocus: 'COMP',
    speedTag: 'clutch',
    title: {
      vi: 'Gán tích phân vào A (STO A) để tìm tham số nguyên a, b trong 15 giây',
      en: 'Store Definite Integral in A (STO A) to Crack Integer Parameters a, b',
    },
    trigger: {
      vi: 'Đề dạng $\\int_p^q f(x)\\,dx = a + b\\ln 2$ hoặc $a\\pi + b\\sqrt{3}$ với $a, b \\in \\mathbb{Z}$ (hoặc $\\mathbb{Q}$).',
      en: 'Definite integral expressed as $a + b\\ln 2$ or $a\\pi + b$ with integer/rational $a, b$.',
    },
    magicNumbers: ['STO A', 'TABLE g(b) = A - b·ln(2)'],
    keySequence: ['KEY_INT', 'KEY_EXE', 'KEY_STO', 'KEY_NEG'],
    procedure: {
      vi: 'Bấm tích phân xác định rồi lưu kết quả vào `A` (`STO → (-)`). Sau đó vào `TABLE` nhập $f(X) = A - X\\ln 2$ (với `Step = 1`) — dòng nào $f(X)$ ra đúng số nguyên thì đó là cặp $(b; a)$!',
      en: 'Compute the integral, store in `A`, then scan $f(X) = A - X\\ln 2$ with integer `Step = 1` in `TABLE` to spot the exact integer pair $(b, a)$.',
    },
    trapWarning: {
      vi: 'Nếu đề cho $a, b$ là phân số tối giản mẫu nhỏ (như $\\frac{p}{2}, \\frac{p}{3}$), chỉnh `Step = 0.5` hoặc nhân biểu thức với mẫu số chung.',
      en: 'For rational parameters with small denominators, use `Step = 0.5` or multiply by the common denominator.',
    },
    linkedProblemId: 'hs-05-integral-params',
  },
  {
    id: 'trick-09-complex-optn-polar',
    code: '09',
    level: 'high_school',
    categoryKey: 'complex',
    category: { vi: 'Số phức', en: 'Complex Numbers' },
    modeFocus: 'CMPLX',
    speedTag: 'fast',
    title: {
      vi: 'Số phức CMPLX + OPTN: Liên hợp, Mô-đun và dạng lượng giác r∠θ',
      en: 'Complex Mode + OPTN: Conjugate, Modulus, and Polar Form r∠θ',
    },
    trigger: {
      vi: 'Tìm $z$, $\\bar{z}$, $|z|$, phần thực/ảo hoặc nâng lũy thừa bậc cao $(1+i)^{20}$ bằng dạng cực $r\\angle\\theta$.',
      en: 'Find $z$, $\\bar{z}$, $|z|$, real/imaginary parts, or polar form $r\\angle\\theta$.',
    },
    magicNumbers: ['ENG → i', 'OPTN → 2 (Conjg)', 'OPTN → 5 (▶r∠θ)'],
    keySequence: ['KEY_MODE', 'KEY_2', 'KEY_OPTN', 'KEY_2', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → 2 (CMPLX)`, phím `ENG` gõ nhanh đơn vị ảo $i$. Bấm `OPTN` để gọi `1:Arg(`, `2:Conjg(`, `3:ReP(`, `4:ImP(`, `5:▶r∠θ`, `6:▶a+bi`. Dùng `Abs` tính ngay mô-đun $|z|$.',
      en: 'Open `MENU → 2 (CMPLX)`, use `ENG` for $i$, and `OPTN` for `Arg`, `Conjg`, `ReP`, `ImP`, and `▶r∠θ`.',
    },
    trapWarning: {
      vi: 'Mẹo tìm số phức thỏa phương trình bậc nhất có cả $z$ và $\\bar{z}$: gán $z = 100 + 0.01i$ rồi giải hệ 2 ẩn phần thực & ảo trong `EQN`!',
      en: 'For linear equations mixing $z$ and $\\bar{z}$, substitute $z = a + bi$ and solve the 2×2 real system in `EQN`.',
    },
    linkedProblemId: 'hs-06-complex-modulus',
  },
  {
    id: 'trick-10-oxyz-cross-product',
    code: '10',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxyz', en: '3D Geometry (Oxyz)' },
    modeFocus: 'VECTOR',
    speedTag: 'fast',
    title: {
      vi: 'Tích có hướng, diện tích tam giác & thể tích tứ diện Oxyz bằng VECTOR',
      en: 'Oxyz Cross Product, Triangle Area & Tetrahedron Volume in VECTOR',
    },
    trigger: {
      vi: 'Viết phương trình mặt phẳng qua 3 điểm $A, B, C$, tính $S_{\\triangle ABC} = \\frac{1}{2}|[\\vec{u},\\vec{v}]|$, hoặc thể tích khối hộp $|[\\vec{u},\\vec{v}]\\cdot\\vec{w}|$.',
      en: 'Plane normal vectors, triangle area $\\frac{1}{2}|\\vec{u}\\times\\vec{v}|$, or scalar triple product volume.',
    },
    magicNumbers: ['VctA × VctB', 'OPTN → ▼ → · (Dot)', 'Abs(VctAns)'],
    keySequence: ['KEY_MODE', 'KEY_5', 'KEY_1', 'KEY_3', 'KEY_AC', 'KEY_OPTN', 'KEY_3', 'KEY_MUL', 'KEY_OPTN', 'KEY_4', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → 5 (VECTOR)` tạo `VctA` (3D), bấm `OPTN → 1` tạo tiếp `VctB` (3D), bấm `AC` sang màn hình tính: `OPTN → 3 (VctA) × OPTN → 4 (VctB) =` ra ngay tích có hướng (lưu tự động vào `VctAns`).',
      en: 'Define 3D `VctA` and `VctB`, press `AC`, then compute `VctA × VctB`. Result auto-stores in `VctAns` for chaining dot products or norm.',
    },
    trapWarning: {
      vi: 'Phím nhân `×` trong `VECTOR` là **tích có hướng**; tích vô hướng nằm ở `OPTN → ▼ → 2 (·)` — đừng nhầm 2 phím này!',
      en: 'The `×` key computes the **cross product**; dot product `·` is inside `OPTN → ▼ → 2`.',
    },
    linkedProblemId: 'hs-07-vector-oxyz',
  },
  {
    id: 'trick-11-comb-prob-1line',
    code: '11',
    level: 'high_school',
    categoryKey: 'probability',
    category: { vi: 'Tổ hợp – Xác suất', en: 'Combinatorics & Probability' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Bấm 1 dòng Tổ hợp C / Chỉnh hợp P / Giai thừa ! rút gọn phân số',
      en: 'One-Line Combinatorics (nCr / nPr / x!) with Automatic Fraction Reduction',
    },
    trigger: {
      vi: 'Bài toán xác suất cổ điển, chọn tổ hợp bi/học sinh, hệ số khai triển nhị thức Newton $C_n^k a^{n-k} b^k$.',
      en: 'Classical probability fractions, permutations, and binomial coefficients.',
    },
    magicNumbers: ['SHIFT + ÷ (C)', 'SHIFT + × (P)', 'SHIFT + ( (!)'],
    keySequence: ['KEY_FRAC', 'KEY_6', 'KEY_SHIFT', 'KEY_DIV', 'KEY_2', 'KEY_RIGHT', 'KEY_1', 'KEY_0', 'KEY_SHIFT', 'KEY_DIV', 'KEY_3', 'KEY_EXE'],
    procedure: {
      vi: 'Bấm phím phân số `□/□` nhập thẳng cả tử $n(A)$ và mẫu $n(\\Omega)$ bằng `SHIFT + ÷` (`C`), `SHIFT + ×` (`P`), `SHIFT + (` (`!`). Máy tự rút gọn thành phân số tối giản.',
      en: 'Enter numerator $n(A)$ and denominator $n(\\Omega)$ inside a single fraction using `SHIFT + ÷` (`C`), `SHIFT + ×` (`P`), and `SHIFT + (` (`!`).',
    },
    trapWarning: {
      vi: 'Chú ý thứ tự: **$n$ lớn gõ trước, $k$ nhỏ gõ sau** (`10C3`, không phải `3C10` — gõ ngược máy báo `Math ERROR`).',
      en: 'Always enter the larger $n$ before $k$ (`10C3`, never `3C10`).',
    },
    linkedProblemId: 'hs-12-comb-prob-ncr',
  },
  {
    id: 'trick-12-ineq-stat-ct2018',
    code: '12',
    level: 'high_school',
    categoryKey: 'stat_prob',
    category: { vi: 'Thống kê & Bất PT (CT 2018)', en: 'Stats & Inequalities (2018 Curriculum)' },
    modeFocus: 'INEQ',
    speedTag: 'clutch',
    title: {
      vi: 'Xét dấu đạo hàm bằng INEQ & Tính tứ phân vị ghép nhóm bằng STAT',
      en: 'Derivative Sign Intervals in INEQ & Grouped Quartiles Q1/Med/Q3 in STAT',
    },
    trigger: {
      vi: 'Giải bất phương trình bậc 2–4 xét đồng biến/nghịch biến (`INEQ`), hoặc tìm $Q_1, M_e, Q_3, \\bar{x}, s$ của mẫu số liệu ghép nhóm $[a_i; b_i)$ lớp 12 mới (`STAT`).',
      en: 'Polynomial sign inequalities (`INEQ`) or grouped-interval quartiles/std dev (`STAT`).',
    },
    magicNumbers: ['MENU → A (INEQ)', 'MENU → 6 → 6 (Ghép nhóm)'],
    keySequence: ['KEY_MODE', 'KEY_NEG', 'KEY_2', 'KEY_3', 'KEY_EXE'],
    procedure: {
      vi: 'Với BPT đa thức: `MENU → A → bậc → dạng dấu → nhập hệ số`. Với mẫu ghép nhóm CT 2018: `MENU → 6 → 6 (Ghép nhóm [a;b))` → nhập cận dưới, cận trên, tần số → `OPTN → 2` đọc ngay $\\bar{x}, \\sigma_x, s_x, Q_1, \\text{Med}, Q_3$.',
      en: 'For inequalities: `MENU → A`. For grouped stats: `MENU → 6 → 6`, enter bounds & frequencies, then `OPTN → 2` for $\\bar{x}, \\sigma_x, s_x, Q_1, \\text{Med}, Q_3$.',
    },
    trapWarning: {
      vi: 'Trong thống kê, phân biệt rõ **độ lệch chuẩn mẫu có hiệu chỉnh** $s_x$ (chia $n-1$) và **độ lệch chuẩn tổng thể** $\\sigma_x$ (chia $n$) theo đúng yêu cầu đề!',
      en: 'Distinguish sample standard deviation $s_x$ (dividing by $n-1$) vs population $\\sigma_x$ (dividing by $n$).',
    },
    linkedProblemId: 'hs-13-ineq-poly',
  },
  {
    id: 'trick-13-uni-limit-00001',
    code: '13',
    level: 'university',
    categoryKey: 'calculus_uni',
    category: { vi: 'Giải tích Đại học', en: 'University Calculus' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Khử dạng vô định 0/0, ∞/∞, 1^∞ bằng CALC x₀ ± 10⁻⁶',
      en: 'Resolve 0/0, ∞/∞, 1^∞ Indeterminate Limits via CALC x₀ ± 10⁻⁶',
    },
    trigger: {
      vi: 'Giới hạn hàm số $\\lim_{x\\to x_0} f(x)$ dạng $0/0$ hoặc $(1 + ax)^{b/x}$ trong Giải tích 1.',
      en: 'Indeterminate limits in Calculus I such as $\\frac{\\sin(kx)}{x}$ or $(1+ax)^{b/x}$.',
    },
    magicNumbers: ['X = 10⁻⁶', 'X = -10⁻⁶', 'Kiểm tra RAD'],
    keySequence: ['KEY_FRAC', 'KEY_CALC', 'KEY_1', 'KEY_EXP', 'KEY_NEG', 'KEY_6', 'KEY_EXE'],
    procedure: {
      vi: 'Nhập hàm vào `COMP`, `CALC` tại $x_0 + 10^{-6}$ (và $x_0 - 10^{-6}$ để chắc chắn giới hạn 2 phía bằng nhau). Với dạng $1^\\infty$, lấy `ln(Ans)` để nhận diện lũy thừa của $e$.',
      en: 'Evaluate at $x_0 \\pm 10^{-6}$ via `CALC`. For $1^\\infty$ forms, apply `ln(Ans)` to read the exact exponent of $e$.',
    },
    trapWarning: {
      vi: 'Đừng chọn bước quá nhỏ như $10^{-14}$ vì sai số triệt tiêu dấu phẩy động (`1 - cos(10^-14) = 0`)! Mức **$10^{-5}$ đến $10^{-6}$** là điểm vàng chính xác nhất.',
      en: 'Avoid overly tiny steps like $10^{-14}$ (catastrophic floating-point cancellation). Stick to $10^{-5}$–$10^{-6}$.',
    },
    linkedProblemId: 'uni-01-limit-calc',
  },
  {
    id: 'trick-14-uni-matrix-det-rank',
    code: '14',
    level: 'university',
    categoryKey: 'linear_algebra',
    category: { vi: 'Đại số tuyến tính', en: 'Linear Algebra' },
    modeFocus: 'MATRIX',
    speedTag: 'uni',
    title: {
      vi: 'Định thức Det, Hạng Rank & kiểm tra độc lập tuyến tính (tới cấp 4×4)',
      en: 'Determinant, Matrix Rank & Linear Independence Check (up to 4×4)',
    },
    trigger: {
      vi: 'Tính $\\det(A)$, $\\text{rank}(A)$, xét hệ véc-tơ có độc lập tuyến tính hay tạo thành cơ sở không gian $\\mathbb{R}^3, \\mathbb{R}^4$.',
      en: 'Compute $\\det(A)$, $\\text{rank}(A)$, or test linear independence / basis in $\\mathbb{R}^3, \\mathbb{R}^4$.',
    },
    magicNumbers: ['Det(MatA) ≠ 0 ⇒ ĐLTT', 'OPTN → ▼ → 2 (Det)', 'OPTN → ▼ → 5 (Rank)'],
    keySequence: ['KEY_MODE', 'KEY_4', 'KEY_1', 'KEY_3', 'KEY_3', 'KEY_AC', 'KEY_OPTN', 'KEY_DOWN', 'KEY_2', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Xếp tọa độ các véc-tơ thành các hàng của `MatA` (`MENU → 4 → 1`). Bấm `AC` sang màn hình tính, gọi `OPTN → ▼ → 2 (Det)` hoặc `5 (Rank)`. Nếu $\\det(A) \\ne 0$ (hoặc $\\text{rank}(A) = n$) thì hệ độc lập tuyến tính!',
      en: 'Place vector coordinates as rows of `MatA`, press `AC`, then invoke `OPTN → ▼ → Det(` or `Rank(`. Full rank ($\\det \\ne 0$) confirms linear independence.',
    },
    trapWarning: {
      vi: 'Với bài tìm tham số $m$ để $\\det(A) = 0$: thử thế từng giá trị $m$ ở 4 đáp án vào `MatA` rồi bấm `Det(MatA)` — đáp án nào cho ra `0` là trúng ngay!',
      en: 'For parameter $m$ questions, plug each option’s $m$ into `MatA` and check `Det(MatA) = 0`.',
    },
    linkedProblemId: 'uni-02-matrix-det',
  },
  {
    id: 'trick-15-uni-matrix-inverse',
    code: '15',
    level: 'university',
    categoryKey: 'linear_algebra',
    category: { vi: 'Đại số tuyến tính', en: 'Linear Algebra' },
    modeFocus: 'MATRIX',
    speedTag: 'uni',
    title: {
      vi: 'Tìm Ma trận nghịch đảo A⁻¹ & giải phương trình ma trận AX = B',
      en: 'Matrix Inverse A⁻¹ & Solving Matrix Equations AX = B',
    },
    trigger: {
      vi: 'Tính $A^{-1}$, ma trận chuyển vị $A^T$, tích $A \\cdot B$, hoặc giải $AX = B \\iff X = A^{-1}B$.',
      en: 'Compute $A^{-1}$, $A^T$, $AB$, or solve $AX = B$ via $X = A^{-1}B$.',
    },
    magicNumbers: ['MatA^(-1)', 'MatA^(-1) * MatB', 'Trn(MatA)'],
    keySequence: ['KEY_AC', 'KEY_OPTN', 'KEY_3', 'KEY_SHIFT', 'KEY_POW', 'KEY_EXE'],
    procedure: {
      vi: 'Lưu `MatA` (và `MatB` nếu cần), bấm `AC` ra màn hình tính ma trận. Gọi `OPTN → 3 (MatA)` rồi bấm `SHIFT + x^□` (`x⁻¹`) để tính $A^{-1}$ (hoặc nhân tiếp `× OPTN → 4 (MatB)` cho $A^{-1}B$).',
      en: 'Store `MatA` (and `MatB`), press `AC`, call `MatA` via `OPTN → 3`, attach `SHIFT + x^□` (`^(-1)`), and press `=` (or multiply by `MatB`).',
    },
    trapWarning: {
      vi: 'Phép nhân ma trận **không giao hoán**: $AX = B \\Rightarrow X = A^{-1}B$, còn $XA = B \\Rightarrow X = BA^{-1}$!',
      en: 'Matrix multiplication is non-commutative: $AX = B \\Rightarrow X = A^{-1}B$, while $XA = B \\Rightarrow X = BA^{-1}$.',
    },
    linkedProblemId: 'uni-06-matrix-inverse',
  },
  {
    id: 'trick-16-uni-sigma-improper',
    code: '16',
    level: 'university',
    categoryKey: 'calculus_uni',
    category: { vi: 'Giải tích Đại học', en: 'University Calculus' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Xấp xỉ Chuỗi số ∑ và Tích phân suy rộng cận +∞',
      en: 'Numerical Infinite Series ∑ & Improper Integrals to +∞',
    },
    trigger: {
      vi: 'Tính tổng chuỗi hội tụ $\\sum_{n=1}^{\\infty} u_n$ hoặc tích phân suy rộng $\\int_0^{+\\infty} f(x)\\,dx$.',
      en: 'Evaluate convergent infinite series or improper integrals to $+\\infty$.',
    },
    magicNumbers: ['Cận chuỗi N = 50..100', 'Cận tích phân 15..20'],
    keySequence: ['KEY_SHIFT', 'KEY_LOGBASE', 'KEY_X', 'KEY_RIGHT', 'KEY_1', 'KEY_RIGHT', 'KEY_5', 'KEY_0', 'KEY_EXE'],
    procedure: {
      vi: 'Với chuỗi số: dùng `SHIFT + logₐ` (`∑`) tính tổng riêng đến $N = 50$ và $N = 100$ để thấy giá trị hội tụ. Với tích phân $\\int_0^{+\\infty} e^{-kx}\\,dx$: thay $+\\infty$ bằng $15$ hoặc $20$ và so đối chiếu với 4 đáp án.',
      en: 'Use `∑` up to $N = 50, 100$ for series convergence; use moderate upper bounds ($15$–$20$) for exponentially decaying improper integrals.',
    },
    trapWarning: {
      vi: 'Không thay cận tích phân bằng $10^6$ vì thuật toán cầu phương số sẽ bỏ sót vùng gần $0$ nơi hàm tập trung diện tích!',
      en: 'Never replace $+\\infty$ with $10^6$ inside numerical quadrature — the adaptive grid misses the peak near $0$.',
    },
    linkedProblemId: 'uni-07-improper-int',
  },
  {
    id: 'trick-17-uni-dist-normal',
    code: '17',
    level: 'university',
    categoryKey: 'probability',
    category: { vi: 'Xác suất Thống kê ĐH', en: 'University Probability & Stats' },
    modeFocus: 'DIST',
    speedTag: 'uni',
    title: {
      vi: 'Thay hoàn toàn bảng tra Laplace / Gauss & phân phối Nhị thức bằng DIST',
      en: 'Replace Z-Tables & Binomial Tables Completely using DIST Mode',
    },
    trigger: {
      vi: 'Tính $P(a \\le X \\le b)$ cho $X \\sim N(\\mu, \\sigma^2)$, tìm phân vị $z_\\alpha$ (`Inverse Normal`), hoặc xác suất Nhị thức / Poisson / Student-t.',
      en: 'Compute Normal CDF probabilities, inverse quantiles $z_\\alpha$, Binomial, Poisson, or Student-t.',
    },
    magicNumbers: ['Lower = -1.96', 'Upper = 1.96', 'σ = √(Var)', '▼ Trang 2/2'],
    keySequence: ['KEY_MODE', 'KEY_7', 'KEY_2', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → 7 (DIST)`, chọn `2: Normal CD` (hoặc bấm `▼` sang trang 2 cho `Binomial CD`, `Poisson`, `Student-t`). Nhập lần lượt `Lower`, `Upper`, `σ`, `μ` rồi bấm `=` đọc thẳng xác suất $p$.',
      en: 'Open `MENU → 7 (DIST)`, select `2: Normal CD` (or `▼` for page 2), fill `Lower, Upper, σ, μ`, and press `=` for exact $p$.',
    },
    trapWarning: {
      vi: 'Bẫy kinh điển XSTK: Đề thường cho **phương sai $\\sigma^2$** (ví dụ $N(50, 16)$), nhưng máy đòi nhập **độ lệch chuẩn $\\sigma = \\sqrt{16} = 4$**!',
      en: 'Classic trap: exams give variance $\\sigma^2$ (e.g. $N(50, 16)$), whereas `DIST` requires standard deviation $\\sigma = 4$.',
    },
    linkedProblemId: 'uni-04-dist-normal',
  },
  {
    id: 'trick-18-uni-recurrence-sheet',
    code: '18',
    level: 'university',
    categoryKey: 'calculus_uni',
    category: { vi: 'Dãy số & Hệ tuyến tính', en: 'Recurrences & Linear Systems' },
    modeFocus: 'SPREADSHEET',
    speedTag: 'uni',
    title: {
      vi: 'Tính nhanh dãy số truy hồi $u_{n+1} = f(u_n)$ bằng SPREADSHEET & Ans',
      en: 'Rapid Recurrence Sequences $u_{n+1} = f(u_n)$ via SPREADSHEET & Ans Loop',
    },
    trigger: {
      vi: 'Cho $u_1 = a$, $u_{n+1} = 2u_n + 1$, hỏi $u_{10}$ hoặc tổng $S_{10} = \\sum_{k=1}^{10} u_k$.',
      en: 'Given $u_1 = a$ and $u_{n+1} = f(u_n)$, find $u_k$ or partial sum $S_k$.',
    },
    magicNumbers: ['A1 = u₁', 'A2 = =2*A1+1', 'B1 = =SUM(A1:A5)'],
    keySequence: ['KEY_MODE', 'KEY_ABS', 'KEY_OPTN', 'KEY_1'],
    procedure: {
      vi: 'Cách 1 (`SPREADSHEET`, `MENU → B`): nhập $u_1$ vào `A1`, công thức truy hồi vào `A2`, bấm `OPTN → 1` điền xuống hàng loạt và dùng `=SUM(A1:A5)`. Cách 2 (`COMP`): gõ $u_1$ bấm `=`, sau đó nhập `2Ans + 1` rồi bấm `=` liên tiếp để đếm từng số hạng!',
      en: 'Method 1 (`SPREADSHEET`): enter $u_1$ in `A1`, formula in `A2`, use `OPTN → 1` Fill & `=SUM(...)`. Method 2 (`COMP`): enter $u_1 =$, then `2Ans+1` and tap `=` repeatedly.',
    },
    trapWarning: {
      vi: 'Khi dùng vòng lặp `Ans` trong `COMP`, hãy đếm số lần bấm `=` thật chính xác (bấm lần 1 ra $u_2$, bấm lần $k-1$ ra $u_k$).',
      en: 'When looping `Ans` in `COMP`, count presses carefully: press 1 gives $u_2$, press $k-1$ gives $u_k$.',
    },
    linkedProblemId: 'uni-05-eqn-system',
  },
  {
    id: 'trick-19-log-ineq-boundary',
    code: '19',
    level: 'high_school',
    categoryKey: 'exp_log',
    category: { vi: 'Mũ – Logarit', en: 'Exponentials & Logarithms' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Loại 3 đáp án Bất phương trình Mũ – Logarit trong 5 giây bằng điểm biên CALC',
      en: 'Eliminate 3 Exp/Log Inequality Options in 5s via Boundary CALC Probes',
    },
    trigger: {
      vi: 'Tìm tập nghiệm bất phương trình $\\log_a(f(x)) > b$ hoặc $a^{f(x)} \\le g(x)$ với 4 đáp án dạng khoảng khác nhau.',
      en: 'Solve $\\log_a(f(x)) > b$ or exponential inequalities with 4 interval choices.',
    },
    magicNumbers: ['X = điểm thuộc A nhưng không thuộc B', 'X = 6, X = 4'],
    keySequence: ['KEY_LOGBASE', 'KEY_2', 'KEY_RIGHT', 'KEY_X', 'KEY_CALC', 'KEY_6', 'KEY_EXE'],
    procedure: {
      vi: 'Chuyển hết về 1 vế `VT − VP`. So sánh 4 đáp án, chọn một số nằm ở đáp án này nhưng không nằm ở đáp án kia rồi bấm `CALC`. Ra dương/âm đúng chiều dấu là giữ lại, sai chiều hoặc `Math ERROR` là gạch ngay!',
      en: 'Move all terms to `LHS − RHS` and `CALC` at probe points that separate the 4 candidate intervals.',
    },
    trapWarning: {
      vi: 'Nếu gặp bài đòi hỏi ngoặc vuông `[5; +∞)` vs ngoặc tròn `(5; +∞)`, nhớ thử chính xác tại biên $X = 5$ (và $X = 5 + 0.001$).',
      en: 'To separate closed `[5; +∞)` from open `(5; +∞)`, always test both $X = 5$ and $X = 5.001$.',
    },
    linkedProblemId: 'hs-16-log-ineq-calc',
  },
  {
    id: 'trick-20-table-dual-fg',
    code: '20',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số', en: 'Functions' },
    modeFocus: 'TABLE',
    speedTag: 'fast',
    title: {
      vi: 'Quét song song 2 hàm f(x) & g(x) trong TABLE dò giao điểm & so sánh đồ thị',
      en: 'Dual-Function f(x) & g(x) TABLE Mode for Intersections & Comparisons',
    },
    trigger: {
      vi: 'So sánh $f(x)$ và $g(x)$, kiểm tra $f(x) > g(x)$ trên đoạn $[a; b]$, hoặc dò giao điểm nguyên của hai đồ thị.',
      en: 'Compare two curves $f(x)$ and $g(x)$ simultaneously across $[a; b]$.',
    },
    magicNumbers: ['f(x) = ... =', 'g(x) = ... =', 'Đối chiếu 2 cột'],
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_X', 'KEY_SQR', 'KEY_EXE', 'KEY_2', 'KEY_POW', 'KEY_X', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → 8 (TABLE)`, nhập `f(x)` bấm `=`, sau đó nhập tiếp `g(x)` (không bỏ qua) rồi cài `Start`, `End`, `Step`. Màn hình sẽ mở cột thứ 3 `g(x)` để so sánh trực tiếp từng hàng.',
      en: 'Open `TABLE (MENU → 8)`, enter `f(x)`, press `=`, enter `g(x)`, and inspect both columns side-by-side.',
    },
    trapWarning: {
      vi: 'Khi bật đồng thời cả 2 hàm `f(x)` và `g(x)`, tránh đặt `Step` quá nhỏ làm vượt giới hạn số dòng tối đa của bảng.',
      en: 'When evaluating two functions together, choose a reasonable `Step` to stay within the table row limit.',
    },
    linkedProblemId: 'hs-14-table-dual-fg',
  },
  {
    id: 'trick-21-decode-100-001',
    code: '21',
    level: 'high_school',
    categoryKey: 'exp_log',
    category: { vi: 'Hàm số & Đa thức', en: 'Functions & Polynomials' },
    modeFocus: 'COMP',
    speedTag: 'clutch',
    title: {
      vi: 'Trick "Dịch số 100 / 1000" giải biểu thức 2 ẩn & tách đa thức theo bậc',
      en: 'Base-100 / Base-1000 Encoding Trick for Symbolic Factoring & 2-Var Expressions',
    },
    trigger: {
      vi: 'Cần khai triển nhanh biểu thức đa thức (hoặc biểu thức chứa $a, b$) về dạng $px^2 + qx + r$ hoặc tìm hệ số sau khi nhân/rút gọn.',
      en: 'Decode polynomial coefficients or symbolic expansions instantly using $x = 100$ or $x = 1000$.',
    },
    magicNumbers: ['X = 100 (mỗi bậc 2 chữ số)', 'X = 1000 (mỗi bậc 3 chữ số)', 'X = 0.01'],
    keySequence: ['KEY_CALC', 'KEY_1', 'KEY_0', 'KEY_0', 'KEY_EXE'],
    procedure: {
      vi: 'Nhập biểu thức chứa `X`, bấm `CALC` gán `X = 100` (hoặc `1000`). Đọc kết quả từ phải sang trái theo từng cụm 2 (hoặc 3) chữ số: ví dụ `10201` (với `X=100`) tách thành `1 | 02 | 01` ⇒ $x^2 + 2x + 1$. Nếu cụm > 50 thì trừ 100 và nhớ +1 sang bậc trên!',
      en: 'Evaluate the expression at `X = 100` and slice digits from right to left in 2-digit blocks (carrying +1 whenever a block exceeds 50, representing negative coefficients).',
    },
    trapWarning: {
      vi: 'Nếu hệ số có thể vượt quá 50 (ví dụ hệ số 72), hãy nâng từ `X = 100` lên **`X = 1000`** để mỗi cụm rộng 3 chữ số (chứa an toàn từ $-499$ đến $+499$).',
      en: 'If coefficients can exceed 50 in magnitude, switch from `X = 100` to `X = 1000` (safe range $-499..+499$).',
    },
    linkedProblemId: 'hs-01-calc-log',
  },
  {
    id: 'trick-22-stat-grouped-reg',
    code: '22',
    level: 'high_school',
    categoryKey: 'stat_prob',
    category: { vi: 'Thống kê ghép nhóm (CT 2018)', en: 'Grouped Statistics (Grade 12)' },
    modeFocus: 'STAT',
    speedTag: 'fast',
    title: {
      vi: 'Bấm trọn bộ Trung bình, Phương sai, Độ lệch chuẩn & Tứ phân vị ghép nhóm (STAT)',
      en: 'Full Grouped-Data Mean, Variance, Std Dev & Quartiles in STAT Mode',
    },
    trigger: {
      vi: 'Câu hỏi trắc nghiệm / Đúng–Sai chương trình Toán 12 mới cho bảng tần số ghép nhóm $[a_1; a_2), [a_2; a_3), ...$',
      en: 'Grade 12 grouped-interval frequency tables asking for $\\bar{x}, \\sigma_x, s_x, Q_1, M_e, Q_3$.',
    },
    magicNumbers: ['MENU → 6 → 6', 'OPTN → 2 (Tính toán)'],
    keySequence: ['KEY_MODE', 'KEY_6', 'KEY_6', 'KEY_OPTN', 'KEY_2'],
    procedure: {
      vi: 'Vào `MENU → 6 → 6 (Ghép nhóm [a;b))`, nhập cận dưới, cận trên và tần số từng nhóm. Bấm `OPTN → 2` để máy tự xuất đồng thời $n, \\bar{x}, \\sigma_x, s_x, Q_1, \\text{Med}, Q_3$.',
      en: 'Open `MENU → 6 → 6`, fill lower bound, upper bound, and frequency per class, then press `OPTN → 2`.',
    },
    trapWarning: {
      vi: 'Nhớ đọc kỹ đề hỏi **phương sai** ($s^2$ hay $\\sigma^2$) hay **độ lệch chuẩn** ($s$ hay $\\sigma$); nếu đề hỏi phương sai hãy lấy độ lệch chuẩn bình phương lên!',
      en: 'Check whether the question asks for variance ($s^2, \\sigma^2$) or standard deviation ($s, \\sigma$).',
    },
    linkedProblemId: 'hs-15-stat-grouped-ct2018',
  },
  {
    id: 'trick-23-uni-basen-bitwise',
    code: '23',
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
      vi: 'Đổi địa chỉ bộ nhớ HEX sang nhị phân, tính subnet mask, hoặc kiểm tra phép toán bit `AND / OR / XOR / NOT`.',
      en: 'Hex-to-binary address conversion, subnet masks, and 32-bit bitwise logic.',
    },
    magicNumbers: ['x² = DEC', 'x^□ = HEX', 'log = BIN', 'ln = OCT'],
    keySequence: ['KEY_MODE', 'KEY_3', 'KEY_POW', 'KEY_TAN', 'KEY_TAN', 'KEY_OPTN', 'KEY_1', 'KEY_0', 'KEY_TAN', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → 3 (BASE-N)`, bấm phím cứng `x²` (DEC), `x^□` (HEX), `log` (BIN), `ln` (OCT) để chọn hệ nhập. Bấm `OPTN` để chèn `AND / OR / XOR / NOT`, nhấn `=` đọc đồng thời cả 4 hệ cơ số!',
      en: 'Open `MENU → 3`, select radix via `x²`/`x^□`/`log`/`ln`, insert bitwise ops via `OPTN`, and read all 4 bases at once.',
    },
    trapWarning: {
      vi: 'Chữ số thập lục phân `A–F` nhập nhanh bằng hàng phím `(-)`, `Abs`, `logₐ`, `sin`, `cos`, `tan` (không cần bấm `ALPHA`).',
      en: 'Hex digits `A–F` are typed directly using the `(-)`, `Abs`, `logₐ`, `sin`, `cos`, `tan` keys without pressing `ALPHA`.',
    },
    linkedProblemId: 'uni-08-base-n-hex-bit',
  },
  {
    id: 'trick-24-uni-pol-rec-phasor',
    code: '24',
    level: 'university',
    categoryKey: 'physics_ee',
    category: { vi: 'Vật lý & Kỹ thuật điện', en: 'Physics & Electrical Engineering' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Chuyển đổi tọa độ cực Pol/Rec & tổng hợp mạch điện xoay chiều',
      en: 'Polar/Rectangular Conversion (Pol/Rec) for Phasors & AC Circuits',
    },
    trigger: {
      vi: 'Tính tổng trở phức $Z = R + j(Z_L - Z_C) \\to |Z|\\angle\\varphi$, tổng hợp dao động điều hòa hoặc phân tích lực theo hai trục $Ox, Oy$.',
      en: 'Convert AC impedance $R + jX$ to polar magnitude & phase angle, or decompose 2D force vectors.',
    },
    magicNumbers: ['SHIFT + + → Pol(x,y)', 'SHIFT + - → Rec(r,θ)', 'Tự lưu r→X, θ→Y'],
    keySequence: ['KEY_SHIFT', 'KEY_ADD', 'KEY_3', 'KEY_SHIFT', 'KEY_RPAREN', 'KEY_4', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Chọn góc `DEG` (`SHIFT + MENU → 1`) hoặc `RAD` (`2`). Bấm `SHIFT + +` gọi `Pol(x, y)` để ra biên độ $r$ và góc pha $\\theta$ (tự lưu vào `X, Y`), hoặc `SHIFT + -` gọi `Rec(r, θ)` để chiếu lại ra $(x, y)$.',
      en: 'Set `DEG` or `RAD`, press `SHIFT + +` for `Pol(x, y)` (auto-stores `r → X, θ → Y`) or `SHIFT + -` for `Rec(r, θ)`.',
    },
    trapWarning: {
      vi: 'Luôn kiểm tra ký hiệu **`D`** (độ) hay **`R`** (radian) trên thanh trạng thái LCD trước khi bấm `Pol` / `Rec`!',
      en: 'Always double-check the top LCD **`D`** vs **`R`** indicator before running `Pol` or `Rec`.',
    },
    linkedProblemId: 'uni-09-pol-rec-phasor',
  },
];
