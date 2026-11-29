import type { CalculatorTrick } from './types';

export const TRICKS_EXPLOG: CalculatorTrick[] = [
  {
    id: 'trick-21-calc-probe-log',
    code: '21',
    level: 'high_school',
    categoryKey: 'exp_log',
    category: { vi: 'Mũ – Logarit', en: 'Exponentials & Logarithms' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Thử số CALC (X = 3) rút gọn siêu tốc biểu thức Mũ – Căn – Logarit',
      en: 'Probe-Point CALC (X = 3) to Simplify Exp/Radical/Log Expressions',
    },
    trigger: {
      vi: 'Rút gọn biểu thức chứa căn lồng nhau, lũy thừa hữu tỉ hoặc $\\log_a(b)$ với 4 đáp án.',
      en: 'Simplify nested radicals, fractional powers, or logarithms among 4 choices.',
    },
    magicNumbers: {
      vi: ['X = 3', 'X = 2.5', 'Tránh X = 1'],
      en: ['X = 3', 'X = 2.5', 'Avoid X = 1'],
    },
    keySequence: ['KEY_CALC', 'KEY_3', 'KEY_EXE'],
    procedure: {
      vi: 'Nhập nguyên biểu thức đề bài, `CALC` với `X = 3` (lưu `A`), sau đó `CALC` 4 đáp án tại cùng `X = 3`. Đáp án nào khớp đúng `A` là chọn ngay.',
      en: 'Evaluate the original expression at `X = 3`, then match against all 4 options at the same `X = 3`.',
    },
    trapWarning: {
      vi: 'Giá trị $X$ chọn thử phải nằm trong tập xác định ($x > 0$ và tránh $x = 1$ vì $\\log_a(1)=0$).',
      en: 'Choose $X$ strictly inside the domain and avoid $X = 1$.',
    },
    linkedProblemId: 'hs-01-calc-log',
  },
  {
    id: 'trick-22-solve-sto-transcendental',
    code: '22',
    level: 'high_school',
    categoryKey: 'exp_log',
    category: { vi: 'Mũ – Logarit', en: 'Exponentials & Logarithms' },
    modeFocus: 'COMP',
    speedTag: 'clutch',
    title: {
      vi: 'SHIFT SOLVE + STO A giải phương trình siêu việt & tính biểu thức nghiệm',
      en: 'SHIFT SOLVE + STO A for Transcendental Roots & Root Expressions',
    },
    trigger: {
      vi: 'Phương trình trộn mũ và đa thức ($2^x + x = 5$) hỏi giá trị $T = x_0^2 + 2x_0$.',
      en: 'Mixed exponential-polynomial equations asking for $T(x_0)$.',
    },
    magicNumbers: {
      vi: ['ALPHA + CALC (=)', 'SHIFT + CALC (SOLVE)', 'STO → (-) [A]'],
      en: ['ALPHA + CALC (=)', 'SHIFT + CALC (SOLVE)', 'STO → (-) [A]'],
    },
    keySequence: ['KEY_ALPHA', 'KEY_CALC', 'KEY_SHIFT', 'KEY_CALC', 'KEY_1', 'KEY_EXE', 'KEY_STO', 'KEY_NEG'],
    procedure: {
      vi: 'Nhập phương trình (`ALPHA + CALC` gõ `=`), bấm `SHIFT + CALC` dò nghiệm $x_0$, lưu trọn độ chính xác vào `A` (`STO → (-)`), rồi bấm trực tiếp biểu thức $T(A)$.',
      en: 'Solve via `SHIFT + CALC`, store full precision in `A` (`STO → (-)`), then evaluate $T(A)$.',
    },
    trapWarning: {
      vi: 'Luôn nhìn dòng `L - R = 0` trên LCD để chắc chắn máy đã hội tụ đúng nghiệm thật!',
      en: 'Always confirm `L - R = 0` on the LCD before storing the root.',
    },
    linkedProblemId: 'hs-04-solve-sto',
  },
  {
    id: 'trick-23-vdc-char-fn-100',
    code: '23',
    level: 'high_school',
    categoryKey: 'exp_log',
    category: { vi: 'Mũ – Logarit VDC 9+', en: 'Advanced Exp & Log (9+)' },
    modeFocus: 'COMP',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Bắt sống Hàm đặc trưng f(u) = f(v) bằng SHIFT SOLVE gán Y = 100 rồi dịch số',
      en: '9+ Master Trick: Crack Characteristic Functions f(u)=f(v) via SOLVE at Y = 100',
    },
    trigger: {
      vi: 'Phương trình mũ–log 2 biến cồng kềnh dạng $\\log_2\\frac{2x+y+1}{x+y} = x + 2y - 1$ cần rút quan hệ tuyến tính giữa $x$ và $y$.',
      en: 'Complex 2-variable exp/log equations hiding a simple algebraic relation between $x$ and $y$.',
    },
    magicNumbers: {
      vi: ['Gán Y = 100 (hoặc 10)', 'SHIFT SOLVE tìm X', 'Dịch quan hệ X theo Y'],
      en: ['Set Y = 100 (or 10)', 'SHIFT SOLVE for X', 'Decode X-to-Y relation'],
    },
    keySequence: ['KEY_SHIFT', 'KEY_CALC', 'KEY_1', 'KEY_0', 'KEY_0', 'KEY_EXE'],
    procedure: {
      vi: 'Thay trực tiếp $y = 100$ (hoặc $y = 10$ nếu $2^y$ quá lớn gây tràn) vào phương trình, bấm `SHIFT + CALC (SOLVE)` tìm $x$. Ví dụ ra `X = 201` (với `Y = 100`) ⇒ dịch ngay **`x = 2y + 1`**! Thử kiểm chứng lại với `Y = 5` để chắc chắn 100%.',
      en: 'Substitute $y = 100$ (or $10$ for exponentials) and run `SHIFT + CALC` for $x$. E.g. `X = 201` at `Y = 100` decodes immediately to **`x = 2y + 1`**! Verify at a second point like `Y = 5`.',
    },
    trapWarning: {
      vi: 'Nếu phương trình có $2^y, 3^y$, chọn `Y = 100` sẽ gây `Math ERROR` (tràn số) — hãy hạ xuống **`Y = 5`** và **`Y = 7`**, rồi tìm đường thẳng qua 2 điểm $(x_1, 5), (x_2, 7)$ bằng `EQN`!',
      en: 'With $2^y$ or $e^y$, `Y = 100` overflows — use two safe values like `Y = 3` and `Y = 5` and fit the relation via `EQN`.',
    },
    linkedProblemId: 'hs-04-solve-sto',
  },
  {
    id: 'trick-24-vdc-deflate-roots',
    code: '24',
    level: 'high_school',
    categoryKey: 'exp_log',
    category: { vi: 'Mũ – Logarit VDC 9+', en: 'Advanced Exp & Log (9+)' },
    modeFocus: 'COMP',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Kỹ thuật "Chia nghiệm" f(x)/(X − A) tìm sạch nghiệm thứ 2, thứ 3 bằng SOLVE',
      en: '9+ Trick: Root Deflation f(x)/(X − A) to Find All Remaining Roots via SOLVE',
    },
    trigger: {
      vi: 'Phương trình mũ–log có 2 hoặc 3 nghiệm thực không đẹp, cần tính tổng $x_1 + x_2$ hoặc tích $x_1 x_2$.',
      en: 'Transcendental equations with 2–3 irrational roots asking for $x_1 + x_2$ or $x_1 x_2$.',
    },
    magicNumbers: {
      vi: ['Nghiệm 1 → STO A', 'Chia (X − A) → SOLVE tiếp → STO B'],
      en: ['Root 1 → STO A', 'Divide by (X − A) → SOLVE → STO B'],
    },
    keySequence: ['KEY_FRAC', 'KEY_X', 'KEY_SUB', 'KEY_ALPHA', 'KEY_NEG', 'KEY_SHIFT', 'KEY_CALC', 'KEY_EXE'],
    procedure: {
      vi: 'Giải nghiệm 1 bằng `SHIFT + CALC` rồi lưu vào `A` (`STO → (-)`). Sau đó bọc phân số `f(X) / (X - A) = 0` và `SHIFT + CALC` lại — máy buộc phải nhảy sang nghiệm thứ 2 (lưu vào `B`)! Lặp tiếp chia `(X - A)(X - B)` nếu có 3 nghiệm.',
      en: 'Store root 1 in `A`, then solve `f(X)/(X - A) = 0` via `SHIFT + CALC` to force convergence to root 2 (`STO B`). Repeat as needed.',
    },
    trapWarning: {
      vi: 'Nên thử các giá trị khởi tạo $X_0$ xa nhau (như `-5`, `0`, `5`) để đảm bảo không bỏ sót nghiệm âm.',
      en: 'Try spread-out guesses (`-5`, `0`, `5`) to catch negative roots too.',
    },
    linkedProblemId: 'hs-04-solve-sto',
  },
  {
    id: 'trick-25-vdc-count-int-pairs',
    code: '25',
    level: 'high_school',
    categoryKey: 'exp_log',
    category: { vi: 'Mũ – Logarit VDC 9+', en: 'Advanced Exp & Log (9+)' },
    modeFocus: 'TABLE',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Đếm số cặp số nguyên (x; y) thỏa BPT Mũ – Logarit bằng SOLVE biên + TABLE',
      en: '9+ Trick: Count Integer Pairs (x, y) in Exp/Log Inequalities via SOLVE + TABLE',
    },
    trigger: {
      vi: 'Có bao nhiêu cặp số nguyên dương $(x; y)$ thỏa $y \\le 2025$ và $\\log_2(x+y) \\ge x - y$ (câu 9.4+ kinh điển THPT QG).',
      en: 'Count integer pairs $(x, y)$ satisfying a 2-variable exp/log inequality.',
    },
    magicNumbers: {
      vi: ['Rút y theo x hoặc chặn x ∈ [1; k]', 'TABLE Step = 1 đếm từng lớp'],
      en: ['Isolate y(x) or bound x ∈ [1; k]', 'TABLE Step = 1 count per layer'],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_EXE', 'KEY_EXE', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Bước 1: dùng hàm đặc trưng (Trick `#23`) rút bất đẳng thức về $g(x) \\le y \\le h(x)$. Bước 2: chạy `TABLE` với `Step = 1` cho `f(x) = g(x)` và `g(x) = h(x)` (chế độ 2 hàm song song!), mỗi dòng nguyên $x$ đếm số nguyên `⌊h(x)⌋ − ⌈g(x)⌉ + 1`!',
      en: 'Reduce via characteristic function to $g(x) \\le y \\le h(x)$, then run dual `f(x)` & `g(x)` in `TABLE` (`Step = 1`) and sum integer counts per row.',
    },
    trapWarning: {
      vi: 'Nhớ kiểm tra điều kiện xác định của logarit (biểu thức trong $\\log > 0$) tại biên dưới để không đếm dư nghiệm ngoại lai!',
      en: 'Enforce log domain positivity strictly at the lower boundary.',
    },
    linkedProblemId: 'hs-14-table-dual-fg',
  },
  {
    id: 'trick-26-log-ineq-boundary',
    code: '26',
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
      vi: 'Tìm tập nghiệm BPT $\\log_a(f(x)) > b$ hoặc $a^{f(x)} \\le g(x)$ với 4 đáp án dạng khoảng.',
      en: 'Solve exp/log inequalities given 4 candidate intervals.',
    },
    magicNumbers: {
      vi: ['Chọn X phân tách 2 đáp án', 'Thử biên X = x₀ + 0.001'],
      en: ['Pick X splitting 2 options', 'Test boundary X = x₀ + 0.001'],
    },
    keySequence: ['KEY_LOGBASE', 'KEY_2', 'KEY_RIGHT', 'KEY_X', 'KEY_CALC', 'KEY_6', 'KEY_EXE'],
    procedure: {
      vi: 'Chuyển về `VT − VP`, bấm `CALC` tại giá trị $X$ nằm trong đáp án này nhưng không nằm trong đáp án kia. Ra đúng dấu là giữ lại, sai dấu hoặc `Math ERROR` là gạch ngay!',
      en: 'Evaluate `LHS − RHS` via `CALC` at separating probe values between the 4 options.',
    },
    trapWarning: {
      vi: 'Phân biệt ngoặc vuông `[ ]` vs ngoặc tròn `( )` bằng cách `CALC` đúng tại giá trị biên.',
      en: 'Always probe the exact boundary value to separate `[ ]` from `( )`.',
    },
    linkedProblemId: 'hs-16-log-ineq-calc',
  },
  {
    id: 'trick-27-log-3vars-sto',
    code: '27',
    level: 'high_school',
    categoryKey: 'exp_log',
    category: { vi: 'Mũ – Logarit', en: 'Exponentials & Logarithms' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Biểu diễn log_c(d) theo a = log_2(3), b = log_5(3) bằng STO A, B, C trong 10 giây',
      en: 'Express log_c(d) in Terms of a, b, c via STO A, B, C in 10 Seconds',
    },
    trigger: {
      vi: 'Đặt $a = \\log_2 3, b = \\log_5 3$, hãy biểu diễn $\\log_{15} 24$ theo $a$ và $b$.',
      en: 'Express a target logarithm in terms of given base logs $a, b, c$.',
    },
    magicNumbers: {
      vi: ['log₂(3) → STO A', 'log₅(3) → STO B', 'log₁₅(24) → STO C'],
      en: ['log₂(3) → STO A', 'log₅(3) → STO B', 'log₁₅(24) → STO C'],
    },
    keySequence: ['KEY_LOGBASE', 'KEY_2', 'KEY_RIGHT', 'KEY_3', 'KEY_EXE', 'KEY_STO', 'KEY_NEG'],
    procedure: {
      vi: 'Gán `logBase(2,3) → A`, `logBase(5,3) → B`, rồi tính mục tiêu `logBase(15,24) → C`. Bấm biểu thức từng đáp án theo `A, B` trừ đi `C` — đáp án ra `0` là trúng 100%!',
      en: 'Store the given logs in `A`, `B`, and target in `C`, then test `Option(A, B) − C = 0`.',
    },
    trapWarning: {
      vi: 'Dùng nguyên biến `A, B, C` đã lưu trên máy — không làm tròn tay ra 2 chữ số dễ nhầm đáp án sát nhau.',
      en: 'Never round intermediate logs manually — keep full precision in `A, B, C`.',
    },
    linkedProblemId: 'hs-01-calc-log',
  },
  {
    id: 'trick-28-compound-interest-sigma',
    code: '28',
    level: 'high_school',
    categoryKey: 'exp_log',
    category: { vi: 'Mũ – Logarit Thực tế', en: 'Real-World Exp & Finance' },
    modeFocus: 'COMP',
    speedTag: 'clutch',
    title: {
      vi: 'Bài toán Lãi suất kép gửi đều hàng tháng & Vay trả góp bằng ∑ và SOLVE',
      en: 'Monthly Compound Savings & Amortized Loan Payments via ∑ and SOLVE',
    },
    trigger: {
      vi: 'Gửi đều $A$ triệu đầu mỗi tháng với lãi suất $r\\%/$tháng hỏi sau $n$ tháng được bao nhiêu, hoặc vay $T$ triệu trả góp $m$ triệu/tháng sau mấy tháng hết nợ.',
      en: 'Recurring monthly compound deposits or loan amortization schedules.',
    },
    magicNumbers: {
      vi: ['Gửi đều: ∑_{X=1}^n A(1+r)^X', 'Trả góp: SOLVE tìm n'],
      en: ['Annuity: ∑_{X=1}^n A(1+r)^X', 'Loan: SOLVE for n'],
    },
    keySequence: ['KEY_SHIFT', 'KEY_LOGBASE', 'KEY_1', 'KEY_DOT', 'KEY_0', 'KEY_1', 'KEY_POW', 'KEY_X', 'KEY_EXE'],
    procedure: {
      vi: 'Gửi đều đầu tháng: bấm thẳng `∑(A*(1+r)^X, 1, n)` không cần học thuộc công thức dài! Vay trả góp: nhập `T*(1+r)^X - m*((1+r)^X - 1)/r = 0` rồi bấm `SHIFT + CALC (SOLVE)` tìm số tháng $X$!',
      en: 'Use `∑(A*(1+r)^X, 1, n)` for recurring savings, or `SHIFT + CALC` on `T(1+r)^X - m((1+r)^X-1)/r = 0` for loan payoff months.',
    },
    trapWarning: {
      vi: 'Đọc kỹ đề là lãi suất theo **năm** hay **tháng** (nếu lãi $6\\%$/năm ghép lãi tháng thì $r = 0.06 / 12 = 0.005$)!',
      en: 'Always convert annual APR to monthly rate ($r = \\text{APR}/12$) when compounding monthly.',
    },
    linkedProblemId: 'uni-03-sigma-series',
  },
  {
    id: 'trick-29-exp-log-sub-eqn',
    code: '29',
    level: 'high_school',
    categoryKey: 'exp_log',
    category: { vi: 'Mũ – Logarit', en: 'Exponentials & Logarithms' },
    modeFocus: 'EQN',
    speedTag: 'fast',
    title: {
      vi: 'Giải PT Mũ bậc 2 ẩn phụ (a·4ˣ + b·2ˣ + c = 0) & tính tích/tổng nghiệm siêu nhanh',
      en: 'Solve Quadratic-in-aˣ Exponential Equations & Sum/Product of Roots',
    },
    trigger: {
      vi: 'Phương trình $4^x - 5\\cdot 2^x + 4 = 0$ hoặc $9^x - m\\cdot 3^x + 2 = 0$ hỏi tổng $x_1 + x_2$.',
      en: 'Quadratic exponential equations asking for roots or $x_1 + x_2$.',
    },
    magicNumbers: {
      vi: ['t = aˣ > 0', 'x₁ + x₂ = logₐ(c/a)'],
      en: ['t = aˣ > 0', 'x₁ + x₂ = logₐ(c/a)'],
    },
    keySequence: ['KEY_MODE', 'KEY_9', 'KEY_2', 'KEY_2', 'KEY_EXE'],
    procedure: {
      vi: 'Giải bậc 2 theo $t = a^x$ trong `EQN` (`MENU → 9 → 2 → 2`), loại nghiệm $t \\le 0$, rồi bấm `logBase(a, t)`. Mẹo tổng nghiệm: theo Vi-ét $t_1 t_2 = c/a \\Rightarrow x_1 + x_2 = \\log_a(c/a)$!',
      en: 'Solve for $t = a^x$ in `EQN`, keep $t > 0$, then take $\\log_a(t)$. Shortcut: $x_1 + x_2 = \\log_a(c/a)$.',
    },
    trapWarning: {
      vi: 'Chỉ dùng công thức $x_1 + x_2 = \\log_a(c/a)$ khi phương trình ẩn $t$ có **2 nghiệm dương** ($\\Delta > 0, S > 0, P > 0$)!',
      en: 'Verify both roots $t_1, t_2$ are strictly positive before applying $x_1+x_2=\\log_a(c/a)$.',
    },
    linkedProblemId: 'uni-05-eqn-system',
  },
  {
    id: 'trick-30-vdc-exp-param-m',
    code: '30',
    level: 'high_school',
    categoryKey: 'exp_log',
    category: { vi: 'Mũ – Logarit VDC 9+', en: 'Advanced Exp & Log (9+)' },
    modeFocus: 'TABLE',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Biện luận số nghiệm PT Mũ–Log chứa m trên (a; b) bằng đổi biến t + TABLE',
      en: '9+ Trick: Count Parameterized Exp/Log Roots via Substitution + TABLE',
    },
    trigger: {
      vi: 'Tìm $m$ để $9^x - 2(m+1)3^x + 3m = 0$ có 2 nghiệm thực phân biệt thỏa $x_1, x_2 \\in (0; 2)$.',
      en: 'Find $m$ so a parameterized exponential equation has 2 roots inside $(0; 2)$.',
    },
    magicNumbers: {
      vi: ['Đổi x ∈ (0;2) → t = 3ˣ ∈ (1;9)', 'Cô lập m = g(t) trong TABLE'],
      en: ['Map x ∈ (0;2) → t = 3ˣ ∈ (1;9)', 'Isolate m = g(t) in TABLE'],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_FRAC', 'KEY_EXE', 'KEY_EXE'],
    procedure: {
      vi: 'Đặt $t = 3^x$, đổi khoảng $x \\in (0; 2) \\Rightarrow t \\in (1; 9)$. Cô lập $m = \\dfrac{t^2 - 2t}{2t - 3}$, nhập vào `TABLE` quét $t \\in [1; 9]$ để vẽ nhanh bảng biến thiên và đếm số giao điểm với đường ngang $y = m$!',
      en: 'Map $x \\in (0;2)$ to $t = 3^x \\in (1;9)$, isolate $m = g(t)$, and scan $g(t)$ on $[1;9]$ in `TABLE`.',
    },
    trapWarning: {
      vi: 'Chú ý điểm mẫu số $2t - 3 = 0 \\Rightarrow t = 1.5$ (tiệm cận đứng chia bảng thành 2 nhánh riêng!).',
      en: 'Watch for vertical asymptotes inside the $t$-interval splitting the graph into two branches.',
    },
    linkedProblemId: 'hs-10-isolate-m-table',
  },
  {
    id: 'trick-31-vdc-log-minmax-2var',
    code: '31',
    level: 'high_school',
    categoryKey: 'exp_log',
    category: { vi: 'Mũ – Logarit VDC 9+', en: 'Advanced Exp & Log (9+)' },
    modeFocus: 'TABLE',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Tìm Min–Max biểu thức P(x, y) sau khi giải hàm đặc trưng bằng TABLE',
      en: '9+ Trick: Optimize P(x, y) After Characteristic-Function Reduction via TABLE',
    },
    trigger: {
      vi: 'Cho phương trình mũ–log 2 biến, yêu cầu tìm GTNN/GTLN của $P = x^2 + y^2 - 2x + 3y$.',
      en: 'Given a 2-variable exp/log equation, find the min/max of a target expression $P(x, y)$.',
    },
    magicNumbers: {
      vi: ['Trick #23 → rút y(x)', 'Thế vào P(x, y(x)) → TABLE'],
      en: ['Trick #23 → isolate y(x)', 'Sub into P(x, y(x)) → TABLE'],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_X', 'KEY_SQR', 'KEY_EXE', 'KEY_EXE'],
    procedure: {
      vi: 'Dùng Trick `#23` tìm nhanh mối liên hệ $y = ax + b$ (hoặc $y = k/x$). Thế thẳng $y$ vào $P(x, y)$ để thành hàm 1 biến $P(x)$, rồi quét `TABLE` tìm `MIN / MAX` trên miền điều kiện $x > 0$!',
      en: 'Extract $y(x)$ via Trick `#23`, substitute into $P(x, y(x))$, and scan `TABLE` for exact extrema.',
    },
    trapWarning: {
      vi: 'Nhớ ràng buộc $y(x) > 0$ có thể cắt ngắn miền biến thiên của $x$ so với $(0; +\\infty)$.',
      en: 'Check $y(x) > 0$ to avoid missing domain endpoints.',
    },
    linkedProblemId: 'hs-02-table-minmax',
  },
  {
    id: 'trick-32-radioactive-growth',
    code: '32',
    level: 'high_school',
    categoryKey: 'exp_log',
    category: { vi: 'Mũ – Logarit Thực tế', en: 'Real-World Exp & Finance' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Bài toán Tăng trưởng vi khuẩn / Phân rã phóng xạ $N(t) = N_0 e^{rt}$ bằng SOLVE',
      en: 'Exponential Growth & Half-Life Decay $N(t) = N_0 e^{rt}$ via SOLVE',
    },
    trigger: {
      vi: 'Biết sau $t_1$ giờ số lượng tăng gấp $k$ lần, hỏi sau bao lâu tăng gấp $M$ lần (hoặc còn $10\\%$ khối lượng ban đầu).',
      en: 'Find doubling time, half-life, or threshold time in exponential growth/decay.',
    },
    magicNumbers: {
      vi: ['r = ln(k)/t₁ → STO A', 'SOLVE e^(A·X) = M'],
      en: ['r = ln(k)/t₁ → STO A', 'SOLVE e^(A·X) = M'],
    },
    keySequence: ['KEY_LN', 'KEY_2', 'KEY_RPAREN', 'KEY_DIV', 'KEY_3', 'KEY_EXE', 'KEY_STO', 'KEY_NEG'],
    procedure: {
      vi: 'Tính hệ số $r = \\frac{\\ln k}{t_1}$ lưu vào `A`, rồi nhập $e^{A \\cdot X} = M$ và bấm `SHIFT + CALC (SOLVE)` ra ngay thời gian $X$ chính xác!',
      en: 'Store $r = \\ln(k)/t_1$ in `A`, then solve $e^{AX} = M$ with `SHIFT + CALC`.',
    },
    trapWarning: {
      vi: 'Đảm bảo đồng nhất đơn vị thời gian (phút vs giờ, ngày vs năm) giữa $t_1$ và câu hỏi.',
      en: 'Keep time units consistent between $t_1$ and the target time.',
    },
    linkedProblemId: 'hs-04-solve-sto',
  },
  {
    id: 'trick-33-digit-count-log10',
    code: '33',
    level: 'high_school',
    categoryKey: 'exp_log',
    category: { vi: 'Mũ – Logarit', en: 'Exponentials & Logarithms' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Đếm số chữ số của lũy thừa khổng lồ $a^b$ (như $2^{2026}$) trong 3 giây bằng log₁₀',
      en: 'Count Decimal Digits of Huge Powers $a^b$ (e.g. $2^{2026}$) via log₁₀',
    },
    trigger: {
      vi: 'Số $2^{2026}$ hoặc $5^{1000}$ khi viết trong hệ thập phân có bao nhiêu chữ số?',
      en: 'How many decimal digits does $2^{2026}$ or $5^{1000}$ have?',
    },
    magicNumbers: {
      vi: ['Số chữ số = ⌊b · log(a)⌋ + 1'],
      en: ['Digits = ⌊b · log(a)⌋ + 1'],
    },
    keySequence: ['KEY_2', 'KEY_0', 'KEY_2', 'KEY_6', 'KEY_MUL', 'KEY_LOG', 'KEY_2', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Không bấm trực tiếp $2^{2026}$ (sẽ tràn `Math ERROR`). Bấm `2026 * log(2) = 609.88...` ⇒ lấy phần nguyên cộng `1` ra ngay **`610` chữ số**!',
      en: 'Compute `b * log(a)` and take `floor(result) + 1`: `2026 * log(2) = 609.88` ⇒ **`610` digits**!',
    },
    trapWarning: {
      vi: 'Phải dùng **`log`** (cơ số 10), **KHÔNG** dùng `ln` (cơ số $e$)!',
      en: 'Must use base-10 **`log`**, never natural log `ln`!',
    },
    linkedProblemId: 'hs-01-calc-log',
  },
  {
    id: 'trick-34-vdc-exp-sys-2var',
    code: '34',
    level: 'high_school',
    categoryKey: 'exp_log',
    category: { vi: 'Mũ – Logarit VDC 9+', en: 'Advanced Exp & Log (9+)' },
    modeFocus: 'COMP',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Giải hệ phương trình Mũ–Log 2 ẩn bằng rút 1 ẩn + SHIFT SOLVE',
      en: '9+ Trick: Solve 2-Variable Exp/Log Systems by Substitution + SHIFT SOLVE',
    },
    trigger: {
      vi: 'Hệ $\\begin{cases} \\log_2(x+y) = 3 \\\\ 2^x + 3^y = 17 \\end{cases}$ hỏi giá trị $x^2 + y^2$.',
      en: 'Solve coupled exponential/log 2-variable systems quickly.',
    },
    magicNumbers: {
      vi: ['Rút y = 8 − X', 'SHIFT SOLVE 2^X + 3^(8-X) = 17'],
      en: ['Isolate y = 8 − X', 'SHIFT SOLVE 2^X + 3^(8-X) = 17'],
    },
    keySequence: ['KEY_2', 'KEY_POW', 'KEY_X', 'KEY_RIGHT', 'KEY_ADD', 'KEY_3', 'KEY_POW', 'KEY_8', 'KEY_SUB', 'KEY_X', 'KEY_RIGHT', 'KEY_SHIFT', 'KEY_CALC', 'KEY_EXE'],
    procedure: {
      vi: 'Từ phương trình đơn giản hơn rút $y$ theo $X$ (ví dụ $x+y=2^3=8 \\Rightarrow y = 8-X$), thế thẳng vào phương trình thứ 2 rồi bấm `SHIFT + CALC (SOLVE)` ra $X$ (`STO A`) và $Y = 8 - A$!',
      en: 'Isolate $y(X)$ from the simpler equation, substitute into equation 2, and run `SHIFT + CALC` to get $X$ and $Y$.',
    },
    trapWarning: {
      vi: 'Nếu phương trình thứ 2 có nhiều nghiệm $X$, dùng kỹ thuật chia nghiệm `(X − A)` (Trick `#24`) để không sót nghiệm.',
      en: 'Deflate by `(X − A)` if multiple solutions exist.',
    },
    linkedProblemId: 'hs-04-solve-sto',
  },
  {
    id: 'trick-35-vdc-log-base-ineq-table',
    code: '35',
    level: 'high_school',
    categoryKey: 'exp_log',
    category: { vi: 'Mũ – Logarit VDC 9+', en: 'Advanced Exp & Log (9+)' },
    modeFocus: 'TABLE',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Giải BPT chứa ẩn ở cơ số $\\log_{x-1}(x^2-3) > 1$ bằng TABLE không cần chia 2 trường hợp',
      en: '9+ Trick: Variable-Base Log Inequalities via TABLE Without Case-Splitting',
    },
    trigger: {
      vi: 'Bất phương trình $\\log_{g(x)}(f(x)) > k$ (cơ số chứa ẩn $x$, tự luận phải chia 2 trường hợp $0<g<1$ và $g>1$).',
      en: 'Variable-base logarithmic inequalities without manual $0<g<1$ vs $g>1$ splits.',
    },
    magicNumbers: {
      vi: ['logBase(g(X), f(X)) − k', 'TABLE Step = 0.25'],
      en: ['logBase(g(X), f(X)) − k', 'TABLE Step = 0.25'],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_LOGBASE', 'KEY_X', 'KEY_SUB', 'KEY_1', 'KEY_RIGHT', 'KEY_EXE'],
    procedure: {
      vi: 'Nhập thẳng `logBase(g(X), f(X)) - k` vào `TABLE` (máy tự báo `ERROR` tại vùng vi phạm điều kiện $g(x) \\le 0, g(x)=1, f(x)\\le 0$!). Chỉ cần đọc các đoạn mà kết quả dương và đối chiếu đáp án!',
      en: 'Scan `logBase(g(X), f(X)) - k` in `TABLE`; invalid domain points show `ERROR`, and positive rows directly mark the solution intervals.',
    },
    trapWarning: {
      vi: 'Chú ý quanh điểm cơ số bằng 1 ($g(x)=1$) dấu của logarit nhảy vọt từ $-\\infty$ sang $+\\infty$ — nên thu hẹp bước nhảy quanh điểm đó.',
      en: 'Zoom in around $g(x)=1$ where the logarithm jumps between $-\\infty$ and $+\\infty$.',
    },
    linkedProblemId: 'hs-16-log-ineq-calc',
  },
  {
    id: 'trick-36-decode-100-1000',
    code: '36',
    level: 'high_school',
    categoryKey: 'exp_log',
    category: { vi: 'Mũ – Logarit & Đa thức', en: 'Exp/Log & Polynomials' },
    modeFocus: 'COMP',
    speedTag: 'clutch',
    title: {
      vi: 'Trick "Dịch số 100 / 1000" giải biểu thức 2 ẩn & tách đa thức theo bậc',
      en: 'Base-100 / Base-1000 Encoding Trick to Decode Polynomial Coefficients',
    },
    trigger: {
      vi: 'Khai triển/rút gọn biểu thức đa thức thành $px^2 + qx + r$ hoặc giải hệ thức hàm đặc trưng.',
      en: 'Decode expanded polynomial coefficients or algebraic relations via $x = 100$ or $1000$.',
    },
    magicNumbers: {
      vi: ['X = 100 (cụm 2 chữ số)', 'X = 1000 (cụm 3 chữ số)'],
      en: ['X = 100 (2-digit blocks)', 'X = 1000 (3-digit blocks)'],
    },
    keySequence: ['KEY_CALC', 'KEY_1', 'KEY_0', 'KEY_0', 'KEY_EXE'],
    procedure: {
      vi: 'Bấm `CALC` tại `X = 100` (hoặc `1000`). Tách kết quả từ phải sang trái từng cụm 2 (hoặc 3) chữ số: cụm $> 50$ thì trừ $100$ và nhớ $+1$ sang bậc cao hơn (ví dụ `9901` = `1 | -1 | 01` $\\Rightarrow x^2 - x + 1$).',
      en: 'Evaluate at `X = 100` and slice 2-digit blocks right-to-left (subtract 100 and carry +1 whenever a block exceeds 50).',
    },
    trapWarning: {
      vi: 'Nếu hệ số có độ lớn trên 50, dùng **`X = 1000`** (mỗi cụm 3 chữ số, an toàn từ $-499$ đến $+499$).',
      en: 'Switch to `X = 1000` whenever coefficients may exceed 50 in magnitude.',
    },
    linkedProblemId: 'hs-01-calc-log',
  },
];
