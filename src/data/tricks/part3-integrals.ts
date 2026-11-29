import type { CalculatorTrick } from './types';

export const TRICKS_INTEGRALS: CalculatorTrick[] = [
  {
    id: 'trick-37-antideriv-diff',
    code: '37',
    level: 'high_school',
    categoryKey: 'integrals',
    category: { vi: 'Nguyên hàm – Tích phân', en: 'Antiderivatives & Integrals' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Dò Nguyên hàm bằng đạo hàm ngược d/dx(Đáp án) − f(x) tại X = 1.2',
      en: 'Reverse-Derivative Antiderivative Check: d/dx(Option) − f(x) at X = 1.2',
    },
    trigger: {
      vi: 'Tìm họ nguyên hàm $F(x) + C$ của hàm số $f(x)$ bất kỳ trong 4 đáp án.',
      en: 'Identify the correct antiderivative $F(x)+C$ among 4 options.',
    },
    magicNumbers: {
      vi: ['X = 1.2', 'X = 1.2345', 'RAD (lượng giác)'],
      en: ['X = 1.2', 'X = 1.2345', 'RAD (for trig)'],
    },
    keySequence: ['KEY_SHIFT', 'KEY_INT', 'KEY_X', 'KEY_RIGHT', 'KEY_1', 'KEY_DOT', 'KEY_2', 'KEY_EXE'],
    procedure: {
      vi: 'Tính `d/dx(Đáp án)` tại `1.2` (`STO A`) rồi trừ $f(1.2)$. Đáp án đúng tuyệt đối cho ra `0`.',
      en: 'Compute `d/dx(Option)` at `1.2`, store in `A`, and subtract $f(1.2)$ to verify `0`.',
    },
    trapWarning: {
      vi: 'Tránh $x=0,1,2$ và luôn chuyển sang **`RAD`** nếu đề chứa hàm lượng giác.',
      en: 'Avoid $0, 1, 2$ and always use **`RAD`** for trigonometric functions.',
    },
    linkedProblemId: 'hs-08-antideriv-diff',
  },
  {
    id: 'trick-38-integral-params-sto',
    code: '38',
    level: 'high_school',
    categoryKey: 'integrals',
    category: { vi: 'Nguyên hàm – Tích phân', en: 'Antiderivatives & Integrals' },
    modeFocus: 'COMP',
    speedTag: 'clutch',
    title: {
      vi: 'Gán tích phân vào A (STO A) + TABLE dò cặp tham số nguyên (a, b)',
      en: 'Store Integral in A + TABLE Scan to Crack Integer Parameters (a, b)',
    },
    trigger: {
      vi: '$\\int_p^q f(x)\\,dx = a + b\\ln 2$ hoặc $a\\pi + b$ với $a, b \\in \\mathbb{Z}$.',
      en: 'Definite integral equal to $a + b\\ln 2$ or $a\\pi + b$ with integer $a, b$.',
    },
    magicNumbers: {
      vi: ['STO A', 'TABLE f(X) = A − X·ln(2)', 'Step = 1'],
      en: ['STO A', 'TABLE f(X) = A − X·ln(2)', 'Step = 1'],
    },
    keySequence: ['KEY_INT', 'KEY_EXE', 'KEY_STO', 'KEY_NEG', 'KEY_MODE', 'KEY_8'],
    procedure: {
      vi: 'Bấm tích phân lưu vào `A`, vào `TABLE` nhập `A - X*ln(2)` với `Step = 1`. Dòng nào cho giá trị nguyên chính là cặp $(b; a)$!',
      en: 'Store the integral in `A`, scan `A - X*ln(2)` in `TABLE` (`Step = 1`), and pick the integer output row.',
    },
    trapWarning: {
      vi: 'Nếu $a, b$ là phân số mẫu 2 hoặc 3, nhân cả biểu thức với mẫu chung hoặc chỉnh `Step = 0.5`.',
      en: 'Multiply by the common denominator if $a, b$ are halves or thirds.',
    },
    linkedProblemId: 'hs-05-integral-params',
  },
  {
    id: 'trick-39-vdc-integral-3params-exp',
    code: '39',
    level: 'high_school',
    categoryKey: 'integrals',
    category: { vi: 'Tích phân VDC 9+', en: 'Advanced Integrals (9+)' },
    modeFocus: 'COMP',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Phá tích phân 3 ẩn a·ln2 + b·ln3 + c·ln5 bằng chiêu mũ hóa e^A + FACT',
      en: '9+ Master Trick: Crack a·ln2 + b·ln3 + c·ln5 via Exponentiation e^A + FACT',
    },
    trigger: {
      vi: 'Đề chống bấm máy dạng $I = a\\ln 2 + b\\ln 3 + c\\ln 5$ với $a, b, c \\in \\mathbb{Z}$ (3 tham số không dò 1 ẩn được!).',
      en: '3-parameter anti-calculator integral $I = a\\ln 2 + b\\ln 3 + c\\ln 5$ with integer $a, b, c$.',
    },
    magicNumbers: {
      vi: ['e^A = 2ᵃ · 3ᵇ · 5ᶜ', 'S⇔D ra phân số', 'SHIFT + Abs (FACT)'],
      en: ['e^A = 2ᵃ · 3ᵇ · 5ᶜ', 'S⇔D to fraction', 'SHIFT + Abs (FACT)'],
    },
    keySequence: ['KEY_INT', 'KEY_EXE', 'KEY_STO', 'KEY_NEG', 'KEY_SHIFT', 'KEY_LN', 'KEY_ALPHA', 'KEY_NEG', 'KEY_EXE', 'KEY_SHIFT', 'KEY_ABS'],
    procedure: {
      vi: 'Bấm tích phân lưu vào `A`. Tính **$e^A$**! Vì $e^A = 2^a \\cdot 3^b \\cdot 5^c$ là một **phân số hữu tỉ**, máy sẽ hiển thị ngay phân số $\\frac{p}{q}$ (ví dụ $\\frac{8}{15} = 2^3 \\cdot 3^{-1} \\cdot 5^{-1}$). Dùng `SHIFT + Abs (FACT)` phân tích tử & mẫu ra thừa số nguyên tố để đọc ngay $(a, b, c) = (3, -1, -1)$!',
      en: 'Store $I$ in `A` and evaluate **$e^A = 2^a 3^b 5^c$**, which simplifies to an exact fraction $p/q$! Prime-factorize $p$ and $q$ via `SHIFT + Abs (FACT)` to read $(a, b, c)$ instantly.',
    },
    trapWarning: {
      vi: 'Nếu đề có thêm hằng số tự do $+ d$ ($I = d + a\\ln 2 + b\\ln 3$), quét `TABLE` $e^{A - X}$ với `Step = 1` — dòng nào ra số hữu tỉ đẹp thì $X = d$!',
      en: 'If a rational term $+d$ is added, scan $e^{A-X}$ in `TABLE` (`Step = 1`) to spot the exact rational row.',
    },
    linkedProblemId: 'hs-05-integral-params',
  },
  {
    id: 'trick-40-vdc-hidden-fn-pick',
    code: '40',
    level: 'high_school',
    categoryKey: 'integrals',
    category: { vi: 'Tích phân VDC 9+', en: 'Advanced Integrals (9+)' },
    modeFocus: 'COMP',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Tích phân hàm ẩn — kỹ thuật "Chọn hàm mẫu f(x)" thỏa giả thiết',
      en: '9+ Master Trick: Hidden-Function Integrals via Representative Function Choice',
    },
    trigger: {
      vi: 'Cho $f(x)$ liên tục thỏa $\\int_0^1 f(x)\\,dx = 2$ (hoặc $f(x) + f(1-x) = x^2$), tính $\\int_0^1 x f(x^2)\\,dx$.',
      en: 'Given functional or integral constraints on unknown $f(x)$, compute a target integral.',
    },
    magicNumbers: {
      vi: ['Chọn f(x) = c (hằng số)', 'Hoặc f(x) = ax + b', 'Kiểm tra khớp giả thiết'],
      en: ['Pick f(x) = c (constant)', 'Or f(x) = ax + b', 'Verify against given identity'],
    },
    keySequence: ['KEY_INT', 'KEY_2', 'KEY_RIGHT', 'KEY_0', 'KEY_RIGHT', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Vì đáp số là một hằng số **đúng với mọi hàm $f(x)$** thỏa giả thiết, hãy chọn hàm đơn giản nhất thỏa điều kiện (ví dụ $\\int_0^1 f = 2 \\Rightarrow$ chọn $f(x) = 2$ hoặc $f(x) = 4x$). Thay hàm vừa chọn vào tích phân cần tính và bấm `∫` trong 5 giây!',
      en: 'Since the answer holds for all admissible $f(x)$, pick the simplest polynomial ($c$ or $ax+b$) satisfying the constraint, plug into the target integral, and hit `∫`.',
    },
    trapWarning: {
      vi: 'Phải kiểm tra hàm chọn thỏa **100% mọi điều kiện** đề bài (kể cả điều kiện $f(0)=1$, tính chẵn/lẻ, hoặc phương trình hàm $f(x)+f(1-x)=...$).',
      en: 'Verify your chosen $f(x)$ satisfies every single condition in the prompt.',
    },
    linkedProblemId: 'hs-05-integral-params',
  },
  {
    id: 'trick-41-vdc-ode-integrating-factor',
    code: '41',
    level: 'high_school',
    categoryKey: 'integrals',
    category: { vi: 'Tích phân VDC 9+', en: 'Advanced Integrals (9+)' },
    modeFocus: 'COMP',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Phá Phương trình vi phân $f\'(x) + p(x)f(x) = q(x)$ bằng thừa số tích phân',
      en: '9+ Trick: Crack First-Order Linear ODE $f\'(x)+p(x)f(x)=q(x)$ via Integrating Factor',
    },
    trigger: {
      vi: 'Cho $f\'(x) + 2xf(x) = 2xe^{-x^2}$ và $f(0) = 1$, tính $f(2)$ hoặc $\\int_0^1 f(x)\\,dx$.',
      en: 'Given $f\'(x) + p(x)f(x) = q(x)$ and $f(a) = y_0$, compute $f(b)$.',
    },
    magicNumbers: {
      vi: ['μ(x) = e^(∫p(x)dx)', 'μ(b)f(b) − μ(a)f(a) = ∫_a^b μ(x)q(x)dx'],
      en: ['μ(x) = e^(∫p(x)dx)', 'μ(b)f(b) − μ(a)f(a) = ∫_a^b μ(x)q(x)dx'],
    },
    keySequence: ['KEY_INT', 'KEY_SHIFT', 'KEY_LN', 'KEY_X', 'KEY_SQR', 'KEY_RIGHT', 'KEY_EXE'],
    procedure: {
      vi: 'Tính nhẩm nguyên hàm $P(x) = \\int p(x)\\,dx$, lập thừa số $\\mu(x) = e^{P(x)}$. Khi đó $(\\mu f)\' = \\mu q$, suy ra chỉ cần bấm **1 phím tích phân duy nhất**: $f(b) = \\dfrac{\\mu(a)f(a) + \\int_a^b \\mu(x)q(x)\\,dx}{\\mu(b)}$!',
      en: 'Set $\\mu(x) = e^{\\int p(x)dx}$. Then $f(b) = \\frac{\\mu(a)f(a) + \\int_a^b \\mu(x)q(x)\\,dx}{\\mu(b)}$ in a single `∫` call.',
    },
    trapWarning: {
      vi: 'Nếu đề viết dạng $a(x)f\'(x) + b(x)f(x) = c(x)$, nhớ chia cả 2 vế cho $a(x)$ trước để có $p(x) = b(x)/a(x)$!',
      en: 'Divide by the coefficient of $f\'(x)$ first so $f\'(x)$ has coefficient $1$.',
    },
    linkedProblemId: 'hs-05-integral-params',
  },
  {
    id: 'trick-42-vdc-int-parts-hidden',
    code: '42',
    level: 'high_school',
    categoryKey: 'integrals',
    category: { vi: 'Tích phân VDC 9+', en: 'Advanced Integrals (9+)' },
    modeFocus: 'COMP',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Chọn đa thức $f(x) = ax + b$ giải tích phân từng phần hàm ẩn $f(x), f\'(x)$',
      en: '9+ Trick: Linear Polynomial Choice for Hidden Integration-by-Parts',
    },
    trigger: {
      vi: 'Cho $f(1) = 2, f(3) = 5$ và $\\int_1^3 f(x)\\,dx = 6$, tính $I = \\int_1^3 x f\'(x)\\,dx$.',
      en: 'Given $f(a), f(b)$ and $\\int_a^b f(x)dx$, evaluate $\\int_a^b g(x)f\'(x)dx$.',
    },
    magicNumbers: {
      vi: ['Chọn f(x) = ax² + bx + c', 'Hệ 3 ẩn EQN → f(x) cụ thể'],
      en: ['Pick f(x) = ax² + bx + c', 'EQN 3-var system → concrete f(x)'],
    },
    keySequence: ['KEY_MODE', 'KEY_9', 'KEY_1', 'KEY_3', 'KEY_EXE'],
    procedure: {
      vi: 'Nếu có 3 dữ kiện ($f(1), f(3), \\int_1^3 f$), đặt $f(x) = ax^2 + bx + c$, dùng `EQN` hệ 3 ẩn tìm $(a, b, c)$, rồi bấm tích phân cần tìm ra kết quả chính xác tuyệt đối!',
      en: 'Match 3 conditions with $f(x)=ax^2+bx+c$ using 3-unknown `EQN`, then compute the target integral directly.',
    },
    trapWarning: {
      vi: 'Số ẩn của đa thức chọn phải bằng đúng số giả thiết độc lập (2 giả thiết → bậc nhất $ax+b$; 3 giả thiết → bậc hai $ax^2+bx+c$).',
      en: 'Match polynomial degree to the number of independent constraints.',
    },
    linkedProblemId: 'uni-05-eqn-system',
  },
  {
    id: 'trick-43-vdc-int-even-odd-bx',
    code: '43',
    level: 'high_school',
    categoryKey: 'integrals',
    category: { vi: 'Tích phân VDC 9+', en: 'Advanced Integrals (9+)' },
    modeFocus: 'COMP',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Phá tích phân hàm chẵn đối xứng $\\int_{-a}^a \\frac{f(x)}{b^x + 1}dx$ trong 3 giây',
      en: '9+ Shortcut: Symmetric Even-Function Integral $\\int_{-a}^a \\frac{f(x)}{b^x+1}dx$',
    },
    trigger: {
      vi: 'Tích phân cận đối xứng $[-a; a]$ có mẫu dạng $b^x + 1$ (như $2^x + 1, e^x + 1, 2026^x + 1$) và tử $f(x)$ là hàm chẵn.',
      en: 'Symmetric integral $[-a; a]$ with even numerator $f(x)$ and denominator $b^x + 1$.',
    },
    magicNumbers: {
      vi: ['Bằng ∫_0^a f(x) dx (bỏ hẳn bˣ+1!)'],
      en: ['Equals ∫_0^a f(x) dx (drop bˣ+1!)'],
    },
    keySequence: ['KEY_INT', 'KEY_X', 'KEY_SQR', 'KEY_RIGHT', 'KEY_0', 'KEY_RIGHT', 'KEY_2', 'KEY_EXE'],
    procedure: {
      vi: 'Bỏ hoàn toàn mẫu $b^x + 1$ (tránh tràn số khi $b = 2026$!) và bấm ngay $\\int_0^a f(x)\\,dx$ — kết quả bằng chính xác tích phân gốc!',
      en: 'Drop $b^x + 1$ completely (preventing overflow for huge $b$) and compute $\\int_0^a f(x)\\,dx$ directly!',
    },
    trapWarning: {
      vi: 'Chỉ áp dụng khi **cận đối xứng** $[-a; a]$ và tử số là **hàm chẵn** ($f(-x) = f(x)$); nếu tử là hàm lẻ thì bấm cẩn thận (không bỏ được).',
      en: 'Requires symmetric bounds $[-a; a]$ and an **even** numerator $f(-x) = f(x)$.',
    },
    linkedProblemId: 'hs-05-integral-params',
  },
  {
    id: 'trick-44-area-abs-int',
    code: '44',
    level: 'high_school',
    categoryKey: 'integrals',
    category: { vi: 'Nguyên hàm – Tích phân', en: 'Antiderivatives & Integrals' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Tính Diện tích hình phẳng giữa 2 đồ thị bằng 1 dòng ∫ |f(x) − g(x)| dx',
      en: 'One-Line Area Between Two Curves via ∫ |f(x) − g(x)| dx',
    },
    trigger: {
      vi: 'Tính diện tích hình phẳng giới hạn bởi $y = f(x), y = g(x)$ và $x = a, x = b$ (không cần xét dấu phá trị tuyệt đối!).',
      en: 'Find area bounded by $f(x), g(x), x=a, x=b$ without splitting intersections.',
    },
    magicNumbers: {
      vi: ['∫_a^b Abs(f(X) − g(X)) dx'],
      en: ['∫_a^b Abs(f(X) − g(X)) dx'],
    },
    keySequence: ['KEY_INT', 'KEY_ABS', 'KEY_X', 'KEY_SQR', 'KEY_SUB', 'KEY_X', 'KEY_RIGHT', 'KEY_EXE'],
    procedure: {
      vi: 'Nếu đề chưa cho cận $a, b$: giải $f(x) - g(x) = 0$ trong `EQN` lấy cận nhỏ nhất $a$ và lớn nhất $b$. Sau đó bấm nguyên 1 dòng `int(abs(f(X) - g(X)), a, b)`!',
      en: 'Find outer intersection bounds $a, b$ in `EQN`, then evaluate `int(abs(f(X) - g(X)), a, b)` in one line.',
    },
    trapWarning: {
      vi: 'Nếu đồ thị có điểm cắt gấp khúc bên trong $(a; b)$ làm tốc độ tích phân chậm, tách thành 2 tích phân con tại giao điểm $c$ sẽ chính xác tới 10 chữ số!',
      en: 'Splitting at interior crossings improves quadrature accuracy when sharp corners appear.',
    },
    linkedProblemId: 'hs-05-integral-params',
  },
  {
    id: 'trick-45-volume-rotation',
    code: '45',
    level: 'high_school',
    categoryKey: 'integrals',
    category: { vi: 'Nguyên hàm – Tích phân', en: 'Antiderivatives & Integrals' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Tính Thể tích khối tròn xoay V = π∫|f² − g²| dx và mẹo chia π đọc phân số đẹp',
      en: 'Solid of Revolution Volume V/π via ∫|f² − g²| dx for Exact π-Fractions',
    },
    trigger: {
      vi: 'Quay hình phẳng quanh trục $Ox$ tính thể tích $V$ (4 đáp án có dạng $\\frac{p}{q}\\pi$).',
      en: 'Volume of revolution around $Ox$ with options in the form $\\frac{p}{q}\\pi$.',
    },
    magicNumbers: {
      vi: ['Bấm ∫ không nhân π', 'Đọc thẳng phân số p/q!'],
      en: ['Integrate ∫ without π', 'Read exact p/q fraction directly!'],
    },
    keySequence: ['KEY_INT', 'KEY_ABS', 'KEY_X', 'KEY_SQR', 'KEY_RIGHT', 'KEY_EXE'],
    procedure: {
      vi: 'Đừng nhân $\\pi$ vào biểu thức (dễ ra số thập phân dài). Chỉ bấm `∫(f(X)^2 - g(X)^2, a, b)` rồi bấm `S⇔D` để đọc thẳng phân số tối giản $\\frac{p}{q}$, sau đó gắn thêm $\\pi$!',
      en: 'Omit $\\pi$ during integration so `S⇔D` gives the exact rational coefficient $p/q$, then append $\\pi$.',
    },
    trapWarning: {
      vi: 'Công thức chuẩn là $|f^2(x) - g^2(x)|$ (khi $f, g$ cùng dấu), **KHÔNG PHẢI** $(f(x) - g(x))^2$!',
      en: 'Use $|f^2 - g^2|$, NOT $(f - g)^2$!',
    },
    linkedProblemId: 'hs-05-integral-params',
  },
  {
    id: 'trick-46-initial-value-antideriv',
    code: '46',
    level: 'high_school',
    categoryKey: 'integrals',
    category: { vi: 'Nguyên hàm – Tích phân', en: 'Antiderivatives & Integrals' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Tìm nhanh F(b) khi biết đạo hàm f(x) và điều kiện đầu F(a) = y₀ bằng 1 phím ∫',
      en: 'Compute F(b) Directly from f(x) and F(a) = y₀ with One Integral',
    },
    trigger: {
      vi: 'Biết $F(x)$ là một nguyên hàm của $f(x)$ thỏa $F(1) = 3$, tính $F(4)$ (không cần tìm công thức $F(x)$!).',
      en: 'Given $F\'(x) = f(x)$ and $F(a) = y_0$, find $F(b)$ directly.',
    },
    magicNumbers: {
      vi: ['F(b) = F(a) + ∫_a^b f(x) dx'],
      en: ['F(b) = F(a) + ∫_a^b f(x) dx'],
    },
    keySequence: ['KEY_3', 'KEY_ADD', 'KEY_INT', 'KEY_X', 'KEY_RIGHT', 'KEY_1', 'KEY_RIGHT', 'KEY_4', 'KEY_EXE'],
    procedure: {
      vi: 'Áp dụng định lý Newton–Leibniz: bấm thẳng `F(a) + int(f(X), a, b)` ra ngay kết quả $F(b)$ trong 5 giây mà không cần lấy nguyên hàm!',
      en: 'Apply the Fundamental Theorem directly: evaluate `F(a) + int(f(X), a, b)`.',
    },
    trapWarning: {
      vi: 'Kiểm tra hàm $f(x)$ liên tục trên đoạn $[a; b]$ (không chứa điểm gián đoạn/tiệm cận đứng giữa $a$ và $b$)!',
      en: 'Ensure $f(x)$ has no discontinuity between $a$ and $b$.',
    },
    linkedProblemId: 'hs-05-integral-params',
  },
  {
    id: 'trick-47-vdc-piecewise-maxmin-int',
    code: '47',
    level: 'high_school',
    categoryKey: 'integrals',
    category: { vi: 'Tích phân VDC 9+', en: 'Advanced Integrals (9+)' },
    modeFocus: 'COMP',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Bấm tích phân chứa hàm max(f, g) hoặc min(f, g) bằng công thức trị tuyệt đối',
      en: '9+ Trick: Integrate max(f, g) and min(f, g) via Absolute-Value Identity',
    },
    trigger: {
      vi: 'Tính $I = \\int_a^b \\max\\{f(x); g(x)\\}\\,dx$ hoặc $\\int_a^b \\min\\{f(x); g(x)\\}\\,dx$.',
      en: 'Evaluate integrals of $\\max(f(x), g(x))$ or $\\min(f(x), g(x))$.',
    },
    magicNumbers: {
      vi: ['max(f,g) = (f + g + |f − g|)/2', 'min(f,g) = (f + g − |f − g|)/2'],
      en: ['max(f,g) = (f + g + |f − g|)/2', 'min(f,g) = (f + g − |f − g|)/2'],
    },
    keySequence: ['KEY_INT', 'KEY_FRAC', 'KEY_ABS', 'KEY_EXE'],
    procedure: {
      vi: 'Chuyển $\\max(f, g) = \\frac{f + g + |f - g|}{2}$ (và $\\min$ dùng dấu trừ trước $|f-g|$), rồi bấm nguyên 1 dòng tích phân trên máy mà không cần giải tìm giao điểm tách cận!',
      en: 'Rewrite $\\max(f,g) = (f+g+|f-g|)/2$ (minus for $\\min$) and integrate directly in one pass.',
    },
    trapWarning: {
      vi: 'Nếu số thập phân chưa đẹp, giải $f(x)=g(x)$ rồi tách 2 cận sẽ khử sai số tại điểm gãy khúc.',
      en: 'Split at $f(x)=g(x)$ if extra decimal digits are needed.',
    },
    linkedProblemId: 'hs-05-integral-params',
  },
  {
    id: 'trick-48-kinematics-distance',
    code: '48',
    level: 'high_school',
    categoryKey: 'integrals',
    category: { vi: 'Nguyên hàm – Tích phân', en: 'Antiderivatives & Integrals' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Bài toán Vật lý chuyển động: Quãng đường $S = \\int_{t_1}^{t_2} |v(t)|dt$ & Gia tốc $a = v\'(t)$',
      en: 'Kinematics Distance $S = \\int |v(t)|dt$ & Instantaneous Acceleration $v\'(t)$',
    },
    trigger: {
      vi: 'Ô tô đang chạy phanh gấp với vận tốc $v(t) = 20 - 4t$ (hoặc $a(t)$), hỏi quãng đường đi được đến khi dừng hẳn.',
      en: 'Braking distance until stop ($v(t)=0$) or distance traveled from $v(t)$.',
    },
    magicNumbers: {
      vi: ['SOLVE v(t) = 0 → t_dừng', 'S = ∫_0^(t_dừng) |v(t)| dt'],
      en: ['SOLVE v(t) = 0 → t_stop', 'S = ∫_0^(t_stop) |v(t)| dt'],
    },
    keySequence: ['KEY_INT', 'KEY_ABS', 'KEY_2', 'KEY_0', 'KEY_SUB', 'KEY_4', 'KEY_X', 'KEY_RIGHT', 'KEY_EXE'],
    procedure: {
      vi: 'Bước 1: giải $v(t) = 0$ tìm thời điểm dừng $t_0$ (`STO A`). Bước 2: bấm thẳng `int(abs(v(X)), 0, A)` ra ngay quãng đường chính xác!',
      en: 'Find stopping time $t_0$ via $v(t)=0$ (`STO A`), then evaluate `int(abs(v(X)), 0, A)`.',
    },
    trapWarning: {
      vi: 'Nhớ đổi vận tốc từ **km/h sang m/s** (chia $3.6$, hoặc dùng `SHIFT + 8` Đổi đơn vị!) trước khi bấm tích phân.',
      en: 'Convert `km/h` to `m/s` (divide by `3.6`, or use `SHIFT + 8` unit conversion) before integrating.',
    },
    linkedProblemId: 'hs-05-integral-params',
  },
  {
    id: 'trick-49-vdc-int-composite-sub',
    code: '49',
    level: 'high_school',
    categoryKey: 'integrals',
    category: { vi: 'Tích phân VDC 9+', en: 'Advanced Integrals (9+)' },
    modeFocus: 'COMP',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Phá tích phân hàm hợp $\\int_a^b f(u(x))dx$ bằng chọn hàm thỏa $\\int_p^q f(t)dt = K$',
      en: '9+ Trick: Composite Integrals $\\int f(u(x))dx$ via Constant-Function Test',
    },
    trigger: {
      vi: 'Biết $\\int_0^4 f(x)\\,dx = 8$, tính $I = \\int_0^2 f(2x)\\,dx$ hoặc $\\int_0^{\\pi/2} \\cos x \\cdot f(\\sin x)\\,dx$.',
      en: 'Given $\\int_p^q f(x)dx = K$, evaluate $\\int_a^b u\'(x)f(u(x))dx$.',
    },
    magicNumbers: {
      vi: ['Chọn f(x) = K / (q − p)', 'Bấm thẳng ∫ mục tiêu'],
      en: ['Pick f(x) = K / (q − p)', 'Evaluate target ∫ directly'],
    },
    keySequence: ['KEY_INT', 'KEY_2', 'KEY_RIGHT', 'KEY_0', 'KEY_RIGHT', 'KEY_2', 'KEY_EXE'],
    procedure: {
      vi: 'Chọn ngay hàm hằng $f(x) = \\dfrac{K}{q - p}$ (ví dụ $\\int_0^4 f = 8 \\Rightarrow$ chọn $f(x) = 2$!). Thay $f(u(x)) = 2$ vào tích phân mục tiêu và bấm máy — ra đúng tuyệt đối!',
      en: 'Pick constant $f(x) = K/(q-p)$ so $\\int_p^q f = K$, plug into the target integral, and compute directly.',
    },
    trapWarning: {
      vi: 'Chỉ dùng hàm hằng khi $u(x)$ ánh xạ đúng cận $[a;b]$ lên $[p;q]$; nếu có 2 giả thiết tích phân hãy chọn hàm bậc nhất $f(x) = mx + n$.',
      en: 'Use $f(x) = mx+n$ if two separate integral conditions are given.',
    },
    linkedProblemId: 'hs-05-integral-params',
  },
  {
    id: 'trick-50-vdc-int-param-upper',
    code: '50',
    level: 'high_school',
    categoryKey: 'integrals',
    category: { vi: 'Tích phân VDC 9+', en: 'Advanced Integrals (9+)' },
    modeFocus: 'COMP',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Tìm cận tích phân chứa ẩn $m$ ($\\int_0^m f(x)dx = k$) bằng CALC 4 đáp án',
      en: '9+ Trick: Find Unknown Integral Limit $m$ via Testing Options or SOLVE',
    },
    trigger: {
      vi: 'Tìm $m > 0$ sao cho $\\int_0^m (3x^2 - 2x)\\,dx = 4$ hoặc tìm $m$ để diện tích 2 phần bằng nhau.',
      en: 'Find upper limit $m$ matching a target integral value or area split.',
    },
    magicNumbers: {
      vi: ['int(f(X), 0, m) − k', 'Thử m từ đáp án'],
      en: ['int(f(X), 0, m) − k', 'Test m from options'],
    },
    keySequence: ['KEY_INT', 'KEY_3', 'KEY_X', 'KEY_SQR', 'KEY_SUB', 'KEY_2', 'KEY_X', 'KEY_RIGHT', 'KEY_0', 'KEY_RIGHT', 'KEY_2', 'KEY_EXE'],
    procedure: {
      vi: 'Nhập tích phân với cận trên là từng đáp án $m_A, m_B, m_C, m_D$ (dùng `▲ Replay` sửa đúng 1 số cận trên!), đáp án nào cho đúng $k$ là chốt trong 8 giây!',
      en: 'Evaluate the integral at each candidate limit using `▲ Replay` to edit only the upper bound.',
    },
    trapWarning: {
      vi: 'Nếu đề có tham số $m$ nằm trong **hàm dưới dấu tích phân** ($\\int_0^1 (x+m)e^x dx = 5$), tính hệ số $A = \\int_0^1 xe^x dx$ và $B = \\int_0^1 e^x dx$ rồi suy ra ngay $m = (5 - A)/B$!',
      en: 'If $m$ appears linearly inside the integrand, split $A + mB = k \\Rightarrow m = (k-A)/B$.',
    },
    linkedProblemId: 'hs-05-integral-params',
  },
  {
    id: 'trick-51-vdc-int-rational-3params',
    code: '51',
    level: 'high_school',
    categoryKey: 'integrals',
    category: { vi: 'Tích phân VDC 9+', en: 'Advanced Integrals (9+)' },
    modeFocus: 'EQN',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Tách phân thức hữu tỉ (Hệ số bất định Heaviside) bằng CALC & EQN',
      en: '9+ Trick: Partial Fraction Decomposition via Heaviside Cover-Up CALC',
    },
    trigger: {
      vi: 'Cần tách $\\dfrac{px+q}{(x-1)(x-2)(x-3)} = \\dfrac{A}{x-1} + \\dfrac{B}{x-2} + \\dfrac{C}{x-3}$ để lấy nguyên hàm.',
      en: 'Decompose rational functions into partial fractions instantly.',
    },
    magicNumbers: {
      vi: ['A = g(1) che (x−1)', 'CALC tại x = 1, 2, 3'],
      en: ['A = g(1) cover-up (x−1)', 'CALC at x = 1, 2, 3'],
    },
    keySequence: ['KEY_FRAC', 'KEY_CALC', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Muốn tìm hệ số $A$ trên mẫu $(x-1)$: che $(x-1)$ ở mẫu rồi bấm `CALC` phần còn lại tại `X = 1`! Tương tự che $(x-2)$ `CALC X = 2` ra ngay $B$, che $(x-3)$ `CALC X = 3` ra ngay $C$!',
      en: 'Cover up $(x-r_i)$ in the denominator and `CALC` the remaining expression at $X = r_i$ to get each coefficient directly.',
    },
    trapWarning: {
      vi: 'Chỉ dùng che mẫu nhanh cho nghiệm đơn; với nghiệm kép $(x-1)^2$, chọn 3 giá trị $x$ khác nghiệm mẫu rồi giải hệ 3 ẩn trong `EQN`.',
      en: 'For repeated linear factors $(x-1)^2$, plug 3 non-root $x$ values and solve via `EQN`.',
    },
    linkedProblemId: 'uni-05-eqn-system',
  },
  {
    id: 'trick-52-vdc-leibniz-deriv-int',
    code: '52',
    level: 'high_school',
    categoryKey: 'integrals',
    category: { vi: 'Tích phân VDC 9+', en: 'Advanced Integrals (9+)' },
    modeFocus: 'COMP',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Đạo hàm của hàm tích phân $g(x) = \\int_a^{u(x)} f(t)dt$ bằng định lý Leibniz',
      en: '9+ Trick: Differentiate Variable-Limit Integrals via Leibniz Rule',
    },
    trigger: {
      vi: 'Cho $g(x) = \\int_0^{x^2} \\sin(t^2)\\,dt$, tính $g\'(1)$ hoặc tìm cực trị của $g(x)$.',
      en: 'Compute $g\'(x_0)$ for an integral with variable upper/lower bounds.',
    },
    magicNumbers: {
      vi: ['g\'(x) = u\'(x)·f(u(x)) − v\'(x)·f(v(x))'],
      en: ['g\'(x) = u\'(x)·f(u(x)) − v\'(x)·f(v(x))'],
    },
    keySequence: ['KEY_2', 'KEY_X', 'KEY_SIN', 'KEY_X', 'KEY_POW', 'KEY_4', 'KEY_RIGHT', 'KEY_RPAREN', 'KEY_CALC', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Không cần tính tích phân! Dùng quy tắc Leibniz $g\'(x) = u\'(x)f(u(x)) - v\'(x)f(v(x))$, nhập thẳng vào `COMP` rồi bấm `CALC` tại $x_0$ (hoặc quét `TABLE` tìm cực trị $g\'(x)=0$).',
      en: 'Apply Leibniz rule $g\'(x) = u\'(x)f(u(x)) - v\'(x)f(v(x))$ and evaluate directly with `CALC` or `TABLE`.',
    },
    trapWarning: {
      vi: 'Đừng quên nhân thêm đạo hàm cận trong **$u\'(x)$** (như $2x$ với cận $x^2$)!',
      en: 'Never forget the chain-rule factor **$u\'(x)$**!',
    },
    linkedProblemId: 'hs-08-antideriv-diff',
  },
];
