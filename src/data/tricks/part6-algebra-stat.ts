import type { CalculatorTrick } from './types';

export const TRICKS_ALGEBRA_STAT: CalculatorTrick[] = [
  {
    id: 'trick-81-comb-prob-1line',
    code: '81',
    level: 'high_school',
    categoryKey: 'probability',
    category: { vi: 'Tổ hợp – Xác suất', en: 'Combinatorics & Probability' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Bấm 1 dòng Tổ hợp C / Chỉnh hợp P / Giai thừa ! tự rút gọn phân số xác suất',
      en: 'One-Line nCr / nPr / x! Probability Fractions with Auto-Reduction',
    },
    trigger: {
      vi: 'Tính xác suất chọn bi/học sinh $\\dfrac{C_6^2 C_4^1}{C_{10}^3}$ ra ngay phân số tối giản.',
      en: 'Compute classical probability fractions in one line.',
    },
    magicNumbers: {
      vi: ['SHIFT + ÷ (C)', 'SHIFT + × (P)', 'SHIFT + ( (!)'],
      en: ['SHIFT + ÷ (C)', 'SHIFT + × (P)', 'SHIFT + ( (!)'],
    },
    keySequence: ['KEY_FRAC', 'KEY_6', 'KEY_SHIFT', 'KEY_DIV', 'KEY_2', 'KEY_RIGHT', 'KEY_1', 'KEY_0', 'KEY_SHIFT', 'KEY_DIV', 'KEY_3', 'KEY_EXE'],
    procedure: {
      vi: 'Bấm `□/□`, gõ tử $n(A)$ và mẫu $n(\\Omega)$ bằng `SHIFT + ÷` (`C`), `SHIFT + ×` (`P`), `SHIFT + (` (`!`). Máy tự rút gọn thành phân số tối giản.',
      en: 'Enter numerator and denominator inside `□/□` using `SHIFT + ÷`, `SHIFT + ×`, `SHIFT + (` for exact reduced fractions.',
    },
    trapWarning: {
      vi: 'Luôn gõ $n$ lớn trước, $k$ nhỏ sau (`10C3`, không gõ `3C10`).',
      en: 'Always type larger $n$ before $k$ (`10C3`).',
    },
    linkedProblemId: 'hs-12-comb-prob-ncr',
  },
  {
    id: 'trick-82-newton-binomial-table',
    code: '82',
    level: 'high_school',
    categoryKey: 'probability',
    category: { vi: 'Tổ hợp – Xác suất', en: 'Combinatorics & Probability' },
    modeFocus: 'TABLE',
    speedTag: 'clutch',
    title: {
      vi: 'Tìm hệ số số hạng chứa $x^k$ trong Nhị thức Newton $(ax^p + bx^q)^n$ bằng TABLE',
      en: 'Find Coefficient of $x^k$ in Binomial Expansion $(ax^p + bx^q)^n$ via TABLE',
    },
    trigger: {
      vi: 'Tìm hệ số của $x^5$ (hoặc số hạng không chứa $x$) trong khai triển $(2x^2 - 1/x)^9$.',
      en: 'Find a specific power coefficient or constant term in a binomial expansion.',
    },
    magicNumbers: {
      vi: ['Bậc x: p(n − X) + qX = k', 'Hệ số: nCX · a^(n−X) · b^X'],
      en: ['Power of x: p(n − X) + qX = k', 'Coeff: nCX · a^(n−X) · b^X'],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_9', 'KEY_SHIFT', 'KEY_DIV', 'KEY_X', 'KEY_EXE'],
    procedure: {
      vi: 'Giải nhanh $p(n - k) + qk = m$ tìm chỉ số $k$ (hoặc quét song song 2 hàm trong `TABLE`: `f(X)` = số mũ $x$, `g(X)` = `nCX * a^(n-X) * b^X`, `Start = 0, End = n, Step = 1`) — nhìn dòng `f(X) = m` đọc thẳng hệ số bên cột `g(X)`!',
      en: 'Use dual `TABLE` (`Step = 1`): `f(X)` = exponent of $x$, `g(X)` = `nCX * a^(n-X) * b^X`, then read `g(X)` at the row matching target exponent.',
    },
    trapWarning: {
      vi: 'Nhớ giữ nguyên **dấu âm** trong ngoặc `(-1)^X` khi hệ số $b < 0$!',
      en: 'Wrap negative $b$ in parentheses like `(-1)^X` to preserve alternating signs.',
    },
    linkedProblemId: 'hs-14-table-dual-fg',
  },
  {
    id: 'trick-83-bayes-cond-prob-ct2018',
    code: '83',
    level: 'high_school',
    categoryKey: 'probability',
    category: { vi: 'Xác suất CT 2018', en: 'Probability (2018 Curriculum)' },
    modeFocus: 'COMP',
    speedTag: 'clutch',
    title: {
      vi: 'Xác suất có điều kiện & Công thức Bayes (Toán 12 mới CT 2018) bằng 1 dòng phân số',
      en: 'Conditional Probability & Bayes Theorem (Grade 12) in One Fraction',
    },
    trigger: {
      vi: 'Bài toán xét nghiệm y tế / chọn hộp sản phẩm phế phẩm tính $P(A|B) = \\dfrac{P(A)P(B|A)}{P(A)P(B|A) + P(\\bar{A})P(B|\\bar{A})}$.',
      en: 'Medical screening or multi-urn Bayes posterior probability problems.',
    },
    magicNumbers: {
      vi: ['p₁ = P(A)·P(B|A) → STO A', 'p₂ = P(Ā)·P(B|Ā) → STO B', 'P(A|B) = A/(A+B)'],
      en: ['p₁ = P(A)·P(B|A) → STO A', 'p₂ = P(Ā)·P(B|Ā) → STO B', 'P(A|B) = A/(A+B)'],
    },
    keySequence: ['KEY_FRAC', 'KEY_ALPHA', 'KEY_NEG', 'KEY_RIGHT', 'KEY_ALPHA', 'KEY_NEG', 'KEY_ADD', 'KEY_ALPHA', 'KEY_ABS', 'KEY_EXE'],
    procedure: {
      vi: 'Tính nhánh thuận `P(A)*P(B|A) → STO A`, nhánh bù `(1-P(A))*P(B|Ā) → STO B`. Khi đó xác suất toàn phần là `A + B`, còn xác suất hậu nghiệm Bayes là `A / (A + B)` — không bao giờ nhầm số thập phân!',
      en: 'Store $P(A)P(B|A)$ in `A` and $P(\\bar{A})P(B|\\bar{A})$ in `B`; total probability is `A+B` and Bayes posterior is `A/(A+B)`.',
    },
    trapWarning: {
      vi: 'Cẩn thận tỷ lệ phần trăm (ví dụ `0.5%` = `0.005`, không phải `0.05`!).',
      en: 'Convert small percentages carefully (`0.5% = 0.005`, not `0.05`).',
    },
    linkedProblemId: 'hs-12-comb-prob-ncr',
  },
  {
    id: 'trick-84-stat-grouped-ct2018',
    code: '84',
    level: 'high_school',
    categoryKey: 'stat_prob',
    category: { vi: 'Thống kê ghép nhóm (CT 2018)', en: 'Grouped Statistics (Grade 12)' },
    modeFocus: 'STAT',
    speedTag: 'fast',
    title: {
      vi: 'Bấm trọn bộ Trung bình, Phương sai, Độ lệch chuẩn & Tứ phân vị ghép nhóm (STAT)',
      en: 'Complete Grouped-Data Mean, Std Dev & Quartiles Q1/Med/Q3 in STAT',
    },
    trigger: {
      vi: 'Bảng số liệu ghép nhóm $[a_i; b_i)$ lớp 12 hỏi $\\bar{x}, \\sigma_x, s_x, Q_1, M_e, Q_3$ và khoảng tứ phân vị $\\Delta_Q = Q_3 - Q_1$.',
      en: 'Grade 12 grouped-interval frequency tables asking for $\\bar{x}, s_x, Q_1, M_e, Q_3, \\text{IQR}$.',
    },
    magicNumbers: {
      vi: ['MENU → 6 → 6 (Ghép nhóm)', 'OPTN → 2 (Tính toán)', 'Δ_Q = Q3 − Q1'],
      en: ['MENU → 6 → 6 (Grouped)', 'OPTN → 2 (1-Var Calc)', 'IQR = Q3 − Q1'],
    },
    keySequence: ['KEY_MODE', 'KEY_6', 'KEY_6', 'KEY_OPTN', 'KEY_2'],
    procedure: {
      vi: 'Vào `MENU → 6 → 6 (Ghép nhóm [a;b))`, nhập cận dưới, cận trên và tần số từng nhóm, bấm `OPTN → 2` đọc ngay $n, \\bar{x}, \\sigma_x, s_x, Q_1, \\text{Med}, Q_3$. Lấy `Q3 − Q1` ra khoảng tứ phân vị $\\Delta_Q$!',
      en: 'Open `MENU → 6 → 6`, input bounds & frequencies, press `OPTN → 2` to read all summary statistics and `IQR = Q3 − Q1`.',
    },
    trapWarning: {
      vi: 'Giá trị ngoại lệ (outlier) là số $< Q_1 - 1.5\\Delta_Q$ hoặc $> Q_3 + 1.5\\Delta_Q$!',
      en: 'Outliers lie below $Q_1 - 1.5\\,\\text{IQR}$ or above $Q_3 + 1.5\\,\\text{IQR}$.',
    },
    linkedProblemId: 'hs-15-stat-grouped-ct2018',
  },
  {
    id: 'trick-85-vdc-factor-quartic-complex',
    code: '85',
    level: 'high_school',
    categoryKey: 'algebra',
    category: { vi: 'Đại số VDC 9+', en: 'Advanced Algebra (9+)' },
    modeFocus: 'EQN',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Phân tích đa thức bậc 4 vô nghiệm thực thành tích 2 tam thức bậc 2 bằng EQN',
      en: '9+ Trick: Factor Real Quartic with No Real Roots into 2 Real Quadratics via EQN',
    },
    trigger: {
      vi: 'Cần tách $x^4 + 2x^3 + 5x^2 + 4x + 4 = (x^2 + ax + b)(x^2 + cx + d)$ dù phương trình vô nghiệm thực.',
      en: 'Factor an irreducible-looking real quartic into two real quadratic factors.',
    },
    magicNumbers: {
      vi: ['MENU → 9 → 2 → 4 → cặp nghiệm phức liên hợp z, z̄', 'x² − 2Re(z)·x + |z|²'],
      en: ['MENU → 9 → 2 → 4 → conjugate pair z, z̄', 'x² − 2Re(z)·x + |z|²'],
    },
    keySequence: ['KEY_MODE', 'KEY_9', 'KEY_2', 'KEY_4', 'KEY_EXE'],
    procedure: {
      vi: 'Giải PT bậc 4 trong `MENU → 9 → 2 → 4`, máy trả về 2 cặp nghiệm phức liên hợp $u \\pm vi$ và $p \\pm qi$. Ghép từng cặp thành tam thức thực bằng công thức Vi-ét: **`(x² − 2u·x + u² + v²)(x² − 2p·x + p² + q²)`**!',
      en: 'Solve in degree-4 `EQN` to get conjugate pairs $u \\pm vi$ and $p \\pm qi$, then pair each into **`(x² − 2ux + u² + v²)`**!',
    },
    trapWarning: {
      vi: 'Đừng quên nhân lại hệ số cao nhất $a$ phía trước nếu hệ số của $x^4$ khác $1$!',
      en: 'Multiply by the leading coefficient $a$ if the quartic is not monic.',
    },
    linkedProblemId: 'hs-11-eqn-cubic-extrema',
  },
  {
    id: 'trick-86-binomial-dist-hs',
    code: '86',
    level: 'high_school',
    categoryKey: 'probability',
    category: { vi: 'Xác suất CT 2018', en: 'Probability (2018 Curriculum)' },
    modeFocus: 'DIST',
    speedTag: 'fast',
    title: {
      vi: 'Bấm nhanh Phép thử Bernoulli & Xác suất "ít nhất k lần" bằng DIST Binomial PD/CD',
      en: 'Bernoulli Trials & "At Least k Successes" via DIST Binomial PD / CD',
    },
    trigger: {
      vi: 'Bắn 10 phát đạn độc lập (xác suất trúng mỗi phát $p = 0.7$), tính xác suất trúng đúng 8 phát (`PD`) hoặc trúng ít nhất 7 phát (`1 − CD(6)`).',
      en: 'Compute exact $P(X=k)$ or cumulative $P(X \\ge k)$ in Bernoulli trials.',
    },
    magicNumbers: {
      vi: ['MENU → 7 → 4 (Binomial PD)', 'MENU → 7 → ▼ → 1 (Binomial CD)'],
      en: ['MENU → 7 → 4 (Binomial PD)', 'MENU → 7 → ▼ → 1 (Binomial CD)'],
    },
    keySequence: ['KEY_MODE', 'KEY_7', 'KEY_4', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → 7 (DIST)`: chọn `4: Binomial PD` cho $P(X = k)$, hoặc bấm `▼ → 1: Binomial CD` cho $P(X \\le k)$. Để tính $P(X \\ge k)$ bấm `1 − BinomialCD(k − 1, n, p)`!',
      en: 'Use `Binomial PD` for $P(X=k)$ and `1 − Binomial CD(k−1, n, p)` for $P(X \\ge k)$.',
    },
    trapWarning: {
      vi: 'Cẩn thận bẫy $k - 1$: $P(X \\ge 7) = 1 - P(X \\le 6)$, **KHÔNG** phải $1 - P(X \\le 7)$!',
      en: 'Remember $P(X \\ge k) = 1 - P(X \\le k-1)$, not $1 - P(X \\le k)$!',
    },
    linkedProblemId: 'uni-04-dist-normal',
  },
  {
    id: 'trick-87-trig-roots-table',
    code: '87',
    level: 'high_school',
    categoryKey: 'algebra',
    category: { vi: 'Lượng giác', en: 'Trigonometry' },
    modeFocus: 'TABLE',
    speedTag: 'clutch',
    title: {
      vi: 'Đếm số nghiệm Phương trình Lượng giác trên [0; 2π] trong 10 giây bằng TABLE (DEG Step 15°)',
      en: 'Count Trig Equation Roots on [0; 2π] in 10s via TABLE (DEG Step 15°)',
    },
    trigger: {
      vi: 'Phương trình $\\sin 2x + \\cos x = 0$ có bao nhiêu nghiệm trên đoạn $[0; 2\\pi]$?',
      en: 'Count distinct solutions of a trigonometric equation on $[0; 2\\pi]$.',
    },
    magicNumbers: {
      vi: ['Chuyển DEG: [0; 360], Step = 15', 'Đếm số lần = 0 hoặc đổi dấu'],
      en: ['Switch DEG: [0; 360], Step = 15', 'Count zeros or sign changes'],
    },
    keySequence: ['KEY_SHIFT', 'KEY_MODE', 'KEY_1', 'KEY_MODE', 'KEY_8', 'KEY_EXE'],
    procedure: {
      vi: 'Chuyển góc sang `DEG` (`SHIFT + MENU → 1`) cho số cực đẹp! Vào `TABLE`, quét `VT − VP` từ `Start = 0`, `End = 360`, `Step = 15`. Đếm trực tiếp số dòng bằng `0` và số lần đổi dấu!',
      en: 'Switch to `DEG`, scan `LHS − RHS` over `[0; 360]` with `Step = 15`, and count zeros plus sign changes.',
    },
    trapWarning: {
      vi: 'Nếu đề cho khoảng nửa mở $[0; 2\\pi)$ (không lấy đầu $2\\pi$), nhớ không đếm trùng nghiệm tại $360^\\circ$!',
      en: 'On half-open $[0; 2\\pi)$, do not double-count $x = 360^\\circ$ alongside $x = 0^\\circ$.',
    },
    linkedProblemId: 'hs-03-table-roots',
  },
  {
    id: 'trick-88-recurrence-fixed-point',
    code: '88',
    level: 'high_school',
    categoryKey: 'algebra',
    category: { vi: 'Dãy số & Giới hạn', en: 'Sequences & Limits' },
    modeFocus: 'SPREADSHEET',
    speedTag: 'clutch',
    title: {
      vi: 'Tính dãy truy hồi $u_{n+1} = f(u_n)$ & tìm giới hạn dãy số bằng SPREADSHEET / Ans',
      en: 'Recurrence Sequences $u_{n+1} = f(u_n)$ & Fixed-Point Limits via SPREADSHEET / Ans',
    },
    trigger: {
      vi: 'Cho $u_1 = 2, u_{n+1} = \\sqrt{2 + u_n}$, tìm $u_{10}$ hoặc $\\lim u_n$.',
      en: 'Find $u_k$, partial sum $S_k$, or limit $L$ of a recursive sequence.',
    },
    magicNumbers: {
      vi: ['SPREADSHEET A1=u₁, A2==f(A1)', 'COMP: u₁ = → f(Ans) = = =...', 'Giới hạn: SOLVE X = f(X)'],
      en: ['SPREADSHEET A1=u₁, A2==f(A1)', 'COMP: u₁ = → f(Ans) = = =...', 'Limit: SOLVE X = f(X)'],
    },
    keySequence: ['KEY_MODE', 'KEY_ABS', 'KEY_OPTN', 'KEY_1'],
    procedure: {
      vi: 'Để tính $u_n$ và tổng $S_n$: dùng `SPREADSHEET (MENU → B)` kết hợp `=SUM(A1:A10)`. Để tìm ngay $\\lim u_n$ khi dãy hội tụ: bấm `u₁ =` rồi `f(Ans)` nhấn `=` liên tục 15 lần, hoặc `SHIFT + CALC` giải thẳng phương trình điểm bất động $X = f(X)$!',
      en: 'Use `SPREADSHEET` for partial sums, or iterate `f(Ans)` with `=` / solve fixed point $X = f(X)$ via `SHIFT + CALC` for $\\lim u_n$.',
    },
    trapWarning: {
      vi: 'Phương trình điểm bất động $X = f(X)$ có thể có 2 nghiệm — chọn nghiệm cùng dấu/miền với $u_1$ bằng cách lặp `Ans` vài bước!',
      en: 'Iterate `Ans` a few steps to confirm which fixed point the sequence actually converges to.',
    },
    linkedProblemId: 'uni-03-sigma-series',
  },
  {
    id: 'trick-89-telescoping-sigma',
    code: '89',
    level: 'high_school',
    categoryKey: 'algebra',
    category: { vi: 'Dãy số & Tổng', en: 'Series & Summations' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Kiểm chứng công thức tổng quát $S_n$ của dãy số bằng ∑ tại n = 10',
      en: 'Verify Closed-Form Sum Formula $S_n$ via ∑ at n = 10',
    },
    trigger: {
      vi: 'Tính tổng $S_n = \\frac{1}{1\\cdot 2} + \\frac{1}{2\\cdot 3} + \\dots + \\frac{1}{n(n+1)}$ trong 4 đáp án chứa $n$.',
      en: 'Match a finite summation $S_n$ to one of 4 closed-form expressions in $n$.',
    },
    magicNumbers: {
      vi: ['∑_{X=1}^{10} u(X) → STO A', 'Thay n = 10 vào 4 đáp án'],
      en: ['∑_{X=1}^{10} u(X) → STO A', 'Sub n = 10 into 4 options'],
    },
    keySequence: ['KEY_SHIFT', 'KEY_LOGBASE', 'KEY_FRAC', 'KEY_1', 'KEY_RIGHT', 'KEY_X', 'KEY_EXE'],
    procedure: {
      vi: 'Thay $n = 10$ (nhỏ gọn, tính cực nhanh!), bấm `SHIFT + logₐ` (`∑`) từ `1` đến `10` lưu vào `A`, rồi thay `n = 10` vào 4 đáp án — đáp án nào khớp đúng `A` là chọn ngay!',
      en: 'Compute `∑` from `1` to `10`, store in `A`, and evaluate each closed-form choice at `n = 10`.',
    },
    trapWarning: {
      vi: 'Nếu 2 đáp án tình cờ khớp ở $n = 10$ (rất hiếm), thử thêm ở $n = 7$ để loại dứt điểm.',
      en: 'If two options tie at $n = 10$, test a second value like $n = 7$.',
    },
    linkedProblemId: 'uni-03-sigma-series',
  },
  {
    id: 'trick-90-vdc-inequality-verify',
    code: '90',
    level: 'high_school',
    categoryKey: 'algebra',
    category: { vi: 'Bất đẳng thức VDC', en: 'Inequalities (Advanced)' },
    modeFocus: 'VERIFY',
    speedTag: 'vdc',
    title: {
      vi: 'Kiểm tra nhanh Bất đẳng thức & so sánh số vô tỉ phức tạp bằng VERIFY (MENU → D)',
      en: 'Verify Inequalities & Compare Nested Radicals in VERIFY Mode (MENU → D)',
    },
    trigger: {
      vi: 'So sánh $\\sqrt{2}+\\sqrt{3}$ với $\\sqrt{10}$, hoặc kiểm tra bất đẳng thức 2–3 biến tại biên đối xứng $a=b=c$ và biên lệch $a=10, b=0.1$.',
      en: 'Compare irrational quantities or test inequalities at symmetric and skewed points.',
    },
    magicNumbers: {
      vi: ['MENU → D (VERIFY)', 'OPTN chọn =, ≠, >, <, ≥, ≤'],
      en: ['MENU → D (VERIFY)', 'OPTN pick =, ≠, >, <, ≥, ≤'],
    },
    keySequence: ['KEY_MODE', 'KEY_SIN', 'KEY_OPTN', 'KEY_4', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → D (VERIFY)`, nhập 2 vế và chọn dấu so sánh bằng phím `OPTN`, bấm `=` máy báo thẳng `TRUE` / `FALSE` cùng giá trị 2 vế.',
      en: 'Open `VERIFY (MENU → D)`, pick the relation via `OPTN`, and press `=` for an instant `TRUE` / `FALSE` verdict.',
    },
    trapWarning: {
      vi: 'Để phản bác nhanh 1 bất đẳng thức sai trong câu Đúng–Sai, chỉ cần tìm 1 bộ số lệch biên làm máy báo `FALSE`!',
      en: 'A single skewed counterexample returning `FALSE` disproves a claimed inequality.',
    },
    linkedProblemId: 'uni-10-ratio-verify',
  },
  {
    id: 'trick-91-gcd-lcm-fact-numtheory',
    code: '91',
    level: 'high_school',
    categoryKey: 'algebra',
    category: { vi: 'Số học & Chia hết', en: 'Number Theory' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Phân tích thừa số nguyên tố FACT, ƯCLN (GCD) & BCNN (LCM) đếm số ước nguyên dương',
      en: 'Prime Factorization (FACT), GCD & LCM to Count Positive Divisors',
    },
    trigger: {
      vi: 'Số $3600$ có bao nhiêu ước nguyên dương? Tìm ƯCLN / BCNN của 2 số lớn.',
      en: 'Count positive divisors of an integer or find GCD / LCM quickly.',
    },
    magicNumbers: {
      vi: ['SHIFT + Abs (FACT)', 'OPTN → Hàm → GCD / LCM', 'Số ước = (α₁+1)(α₂+1)...'],
      en: ['SHIFT + Abs (FACT)', 'OPTN → Func → GCD / LCM', 'Divisors = (α₁+1)(α₂+1)...'],
    },
    keySequence: ['KEY_3', 'KEY_6', 'KEY_0', 'KEY_0', 'KEY_EXE', 'KEY_SHIFT', 'KEY_ABS'],
    procedure: {
      vi: 'Gõ số rồi nhấn `=`, sau đó bấm `SHIFT + Abs (FACT)` để máy tách thành $p_1^{\\alpha_1} p_2^{\\alpha_2} \\dots$ (ví dụ $360 = 2^3 \\times 3^2 \\times 5^1$). Tổng số ước nguyên dương là $(\\alpha_1+1)(\\alpha_2+1)\\dots = 4\\cdot 3\\cdot 2 = 24$!',
      en: 'Evaluate the number, press `SHIFT + Abs (FACT)` to get $p_1^{\\alpha_1} p_2^{\\alpha_2}\\dots$, then multiply $(\\alpha_i + 1)$ for total divisor count.',
    },
    trapWarning: {
      vi: 'Đếm số ước **nguyên** (cả âm lẫn dương) thì nhớ nhân đôi kết quả!',
      en: 'Double the count if the question asks for all integer divisors (both positive and negative).',
    },
    linkedProblemId: 'hs-01-calc-log',
  },
  {
    id: 'trick-92-ratio-stoichiometry',
    code: '92',
    level: 'high_school',
    categoryKey: 'algebra',
    category: { vi: 'Tỉ lệ thức – Lý / Hóa', en: 'Ratios – Physics & Chem' },
    modeFocus: 'RATIO',
    speedTag: 'fast',
    title: {
      vi: 'Giải tỉ lệ thức tam suất chuẩn độ / đồng dạng bằng chế độ RATIO (MENU → C)',
      en: 'Direct Cross-Proportion Solver in RATIO Mode (MENU → C)',
    },
    trigger: {
      vi: 'Bài toán tam suất Hóa học, đồng dạng tam giác, tỉ lệ pha chế $A : B = C : X$ hoặc $A : B = X : D$.',
      en: 'Solve proportions $A:B = X:D$ or $A:B = C:X$ without cross-multiplication errors.',
    },
    magicNumbers: {
      vi: ['MENU → C (phím log)', '1: A:B = X:D', '2: A:B = C:X'],
      en: ['MENU → C (log key)', '1: A:B = X:D', '2: A:B = C:X'],
    },
    keySequence: ['KEY_MODE', 'KEY_LOG', 'KEY_2', 'KEY_3', 'KEY_EXE', 'KEY_4', 'KEY_EXE', 'KEY_9', 'KEY_EXE'],
    procedure: {
      vi: 'Bấm `MENU → C (log)`, chọn dạng `1` hoặc `2`, nhập 3 số đã biết kèm phím `=` để máy xuất ngay $X$ dưới dạng phân số tối giản.',
      en: 'Press `MENU → C`, select form `1` or `2`, enter the 3 known values, and read exact $X$.',
    },
    trapWarning: {
      vi: 'Đảm bảo hai đại lượng ở cùng một vế có cùng đơn vị (ml đi với ml, gam đi với gam).',
      en: 'Keep matching units aligned across both ratios.',
    },
    linkedProblemId: 'uni-10-ratio-verify',
  },
];
