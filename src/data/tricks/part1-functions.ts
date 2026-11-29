import type { CalculatorTrick } from './types';

export const TRICKS_FUNCTIONS: CalculatorTrick[] = [
  {
    id: 'trick-01-asymptote-calc',
    code: '01',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số', en: 'Functions' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Quét Tiệm cận Ngang & Đứng trong 5 giây bằng ±10⁶ và x₀ ± 10⁻⁵',
      en: '5-Second Horizontal & Vertical Asymptotes via ±10⁶ and x₀ ± 10⁻⁵',
    },
    trigger: {
      vi: 'Tìm số đường tiệm cận của hàm phân thức hoặc hàm chứa căn $\\dfrac{\\sqrt{ax^2+b}}{cx+d}$.',
      en: 'Count horizontal and vertical asymptotes of rational or radical functions.',
    },
    magicNumbers: {
      vi: ['X = 10⁶', 'X = -10⁶', 'x₀ ± 10⁻⁵'],
      en: ['X = 10⁶', 'X = -10⁶', 'x₀ ± 10⁻⁵'],
    },
    keySequence: ['KEY_FRAC', 'KEY_CALC', 'KEY_1', 'KEY_EXP', 'KEY_6', 'KEY_EXE'],
    procedure: {
      vi: 'TCN: `CALC` tại `10^6` và `-10^6` — ra hằng số hữu hạn $y_0$ là có TCN $y=y_0$. TCĐ: giải mẫu $=0$ được $x_0$, `CALC` tại $x_0 + 10^{-5}$ và $x_0 - 10^{-5}$ — vọt lên $\\pm 10^5$ trở lên là TCĐ.',
      en: 'Horizontal: `CALC` at `±10^6` for finite limits. Vertical: `CALC` at $x_0 \\pm 10^{-5}$ near denominator roots to check divergence.',
    },
    trapWarning: {
      vi: 'Luôn kiểm tra cả **2 đầu** $+10^6$ và $-10^6$ với hàm chứa $\\sqrt{x^2}$ (thường cho 2 TCN đối nhau).',
      en: 'Always probe both $+10^6$ and $-10^6$ when radicals like $\\sqrt{x^2}$ appear.',
    },
    linkedProblemId: 'hs-09-asymptote-1000',
  },
  {
    id: 'trick-02-isolate-m-table',
    code: '02',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số', en: 'Functions' },
    modeFocus: 'TABLE',
    speedTag: 'clutch',
    title: {
      vi: 'Cô lập tham số m + quét TABLE tìm miền có nghiệm / nghiệm đúng mọi x',
      en: 'Isolate Parameter m + TABLE Scan for Existence / Universal Inequalities',
    },
    trigger: {
      vi: 'Tìm $m$ để $f(x) = m$ có nghiệm (hoặc $f(x) \\ge m$ đúng $\\forall x$) trên đoạn $[a; b]$.',
      en: 'Find $m$ so $f(x) = m$ has roots (or $f(x) \\ge m$ holds $\\forall x$) on $[a; b]$.',
    },
    magicNumbers: {
      vi: ['Step = (b−a)/20', 'm ∈ [MIN; MAX]', 'm ≤ MIN'],
      en: ['Step = (b−a)/20', 'm ∈ [MIN; MAX]', 'm ≤ MIN'],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_EXE', 'KEY_EXE'],
    procedure: {
      vi: 'Cô lập $m = f(x)$, vào `MENU → 8 (TABLE)`, nhập $f(x)$, nhấn `=` bỏ qua $g(x)$, đặt `Start = a`, `End = b`, `Step = (b-a)/20`. Có nghiệm $\\iff m \\in [\\text{MIN}; \\text{MAX}]$; đúng $\\forall x \\iff m \\le \\text{MIN}$.',
      en: 'Isolate $m = f(x)$, scan $[a;b]$ in `TABLE`. Existence $\\iff m \\in [\\text{MIN};\\text{MAX}]$; universal $\\ge m \\iff m \\le \\text{MIN}$.',
    },
    trapWarning: {
      vi: 'Kiểm tra kỹ ngoặc tròn `( )` hay ngoặc vuông `[ ]` khi đề xét khoảng mở $(a; b)$ thay vì đoạn $[a; b]$.',
      en: 'Check open vs closed endpoint signs on open intervals $(a; b)$.',
    },
    linkedProblemId: 'hs-10-isolate-m-table',
  },
  {
    id: 'trick-03-table-sign-roots',
    code: '03',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số', en: 'Functions' },
    modeFocus: 'TABLE',
    speedTag: 'fast',
    title: {
      vi: 'Đếm số nghiệm thực & số giao điểm đồ thị bằng chỉ báo đổi dấu TABLE',
      en: 'Count Real Roots & Intersections via TABLE Sign-Change Counter',
    },
    trigger: {
      vi: 'Hỏi số nghiệm thực của $f(x)=0$ hoặc số giao điểm $f(x)=g(x)$ trên $[a; b]$.',
      en: 'Count distinct real roots of $f(x)=g(x)$ on $[a; b]$.',
    },
    magicNumbers: {
      vi: ['h(x) = f(x) − g(x)', 'Đếm số lần đổi dấu'],
      en: ['h(x) = f(x) − g(x)', 'Count sign changes'],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_EXE', 'KEY_EXE'],
    procedure: {
      vi: 'Nhập $h(x) = f(x) - g(x)$ vào `TABLE`, quét đoạn khảo sát. Mỗi lần $h(x)$ đổi dấu giữa 2 dòng liên tiếp ứng với ít nhất 1 nghiệm thực theo định lý giá trị trung gian.',
      en: 'Scan $h(x) = f(x) - g(x)$ in `TABLE`; each sign change guarantees at least one root.',
    },
    trapWarning: {
      vi: 'Nghiệm bội chẵn (tiếp xúc trục hoành) **không đổi dấu** — cần thu nhỏ `Step` tại vùng gần 0.',
      en: 'Even-multiplicity tangent roots do not flip sign; zoom in around near-zero extrema.',
    },
    linkedProblemId: 'hs-03-table-roots',
  },
  {
    id: 'trick-04-cubic-extrema-eqn',
    code: '04',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số', en: 'Functions' },
    modeFocus: 'EQN',
    speedTag: 'fast',
    title: {
      vi: 'Đọc thẳng tọa độ Cực đại / Cực tiểu hàm bậc 2 & bậc 3 trong EQN',
      en: 'Direct Quadratic Vertex & Cubic Extrema Readout in EQN Mode',
    },
    trigger: {
      vi: 'Tìm điểm cực đại, cực tiểu hoặc giá trị cực trị của $y = ax^3+bx^2+cx+d$ không cần đạo hàm.',
      en: 'Read local max/min coordinates of quadratics and cubics without differentiating.',
    },
    magicNumbers: {
      vi: ['MENU → 9 → 2 → 3', 'Bấm = qua nghiệm'],
      en: ['MENU → 9 → 2 → 3', 'Press = through roots'],
    },
    keySequence: ['KEY_MODE', 'KEY_9', 'KEY_2', 'KEY_3', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → 9 → 2` chọn bậc `2` hoặc `3`, nhập hệ số rồi bấm `=` liên tiếp vượt qua các nghiệm — máy tự in tọa độ `Local Max` và `Local Min`.',
      en: 'Open `MENU → 9 → 2`, pick degree `2` or `3`, enter coefficients, and step past roots with `=` to view extrema.',
    },
    trapWarning: {
      vi: 'Nếu hàm bậc 3 luôn đồng biến/nghịch biến ($b^2 - 3ac \\le 0$) thì máy không hiển thị dòng cực trị.',
      en: 'Strictly monotonic cubics ($b^2 - 3ac \\le 0$) have no extrema lines.',
    },
    linkedProblemId: 'hs-11-eqn-cubic-extrema',
  },
  {
    id: 'trick-05-table-dual-fg',
    code: '05',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số', en: 'Functions' },
    modeFocus: 'TABLE',
    speedTag: 'fast',
    title: {
      vi: 'Quét song song 2 hàm f(x) & g(x) trong TABLE so sánh trực tiếp 2 đồ thị',
      en: 'Dual-Function f(x) & g(x) TABLE Mode for Side-by-Side Comparison',
    },
    trigger: {
      vi: 'So sánh $f(x)$ và $g(x)$ trên $[a;b]$ hoặc dò nhanh hoành độ giao điểm nguyên.',
      en: 'Compare two curves $f(x)$ and $g(x)$ simultaneously on $[a;b]$.',
    },
    magicNumbers: {
      vi: ['f(x) = ... =', 'g(x) = ... ='],
      en: ['f(x) = ... =', 'g(x) = ... ='],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_X', 'KEY_SQR', 'KEY_EXE', 'KEY_2', 'KEY_POW', 'KEY_X', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → 8 (TABLE)`, nhập `f(x)` bấm `=`, nhập tiếp `g(x)` bấm `=`, đặt `Start/End/Step` để đối chiếu trực tiếp 2 cột giá trị.',
      en: 'Enter both `f(x)` and `g(x)` in `TABLE` to inspect both columns row-by-row.',
    },
    trapWarning: {
      vi: 'Không đặt `Step` quá nhỏ khi bật 2 hàm song song để tránh bảng quá dài khó cuộn.',
      en: 'Pick a sensible `Step` when evaluating two functions simultaneously.',
    },
    linkedProblemId: 'hs-14-table-dual-fg',
  },
  {
    id: 'trick-06-ineq-monotonicity',
    code: '06',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số', en: 'Functions' },
    modeFocus: 'INEQ',
    speedTag: 'fast',
    title: {
      vi: 'Dùng INEQ (MENU → A) giải nhanh khoảng đồng biến / nghịch biến từ f\'(x)',
      en: 'Solve Monotonicity Intervals Directly from f\'(x) in INEQ Mode',
    },
    trigger: {
      vi: 'Cần giải $y\' \\ge 0$ hoặc $y\' \\le 0$ cho hàm đa thức bậc 3, 4, 5 mà không muốn vẽ bảng xét dấu.',
      en: 'Solve polynomial derivative sign inequalities without drawing sign charts.',
    },
    magicNumbers: {
      vi: ['MENU → A (phím (-))', 'Bậc 2 / 3 / 4'],
      en: ['MENU → A ((-) key)', 'Degree 2 / 3 / 4'],
    },
    keySequence: ['KEY_MODE', 'KEY_NEG', 'KEY_2', 'KEY_3', 'KEY_EXE'],
    procedure: {
      vi: 'Đạo hàm $y\'$, vào `MENU → A (INEQ)` chọn bậc và dấu `≥ 0` hoặc `≤ 0`, nhập hệ số để máy trả ngay tập khoảng nghiệm KaTeX.',
      en: 'Differentiate $y$, enter coefficients of $y\'$ in `INEQ (MENU → A)`, and read interval notation directly.',
    },
    trapWarning: {
      vi: 'Nhớ tách dấu hợp `∪` thành từng khoảng riêng lẻ (không kết luận hàm đồng biến trên hợp 2 khoảng!).',
      en: 'Report monotonicity on each connected interval separately, not on their union.',
    },
    linkedProblemId: 'hs-13-ineq-poly',
  },
  {
    id: 'trick-07-vdc-composite-pick-fn',
    code: '07',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số VDC 9+', en: 'Advanced Functions (9+)' },
    modeFocus: 'TABLE',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Chọn hàm f(x) giả lập từ bảng biến thiên để đếm cực trị hàm hợp f(u(x))',
      en: '9+ Trick: Construct Representative f(x) from Sign Table for Composite f(u(x))',
    },
    trigger: {
      vi: 'Đề chỉ cho đồ thị hoặc bảng xét dấu $f\'(x)$ (có cực trị tại $x_1, x_2, x_3$) và hỏi số cực trị / khoảng đơn điệu của $g(x) = f(u(x)) + v(x)$.',
      en: 'Given only the sign chart/extrema of $f\'(x)$, find extrema or monotonicity of $g(x) = f(u(x)) + v(x)$.',
    },
    magicNumbers: {
      vi: ['f\'(x) = k(x−x₁)(x−x₂)...', 'g\'(x) = u\'(x)·f\'(u(x)) + v\'(x)'],
      en: ['f\'(x) = k(x−x₁)(x−x₂)...', 'g\'(x) = u\'(x)·f\'(u(x)) + v\'(x)'],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_X', 'KEY_SUB', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Dựng hàm đại diện $f\'(x) = \\pm(x-x_1)(x-x_2)(x-x_3)$ đúng dấu bảng biến thiên (chọn hệ số $k$ sao cho khớp chiều lên/xuống). Sau đó nhập thẳng $g\'(x) = u\'(x) \\cdot f\'(u(x)) + v\'(x)$ vào `TABLE` đếm số lần đổi dấu!',
      en: 'Build $f\'(x) = \\pm\\prod(x-x_i)$ matching the sign chart, then scan $g\'(x) = u\'(x)f\'(u(x)) + v\'(x)$ in `TABLE` to count sign flips.',
    },
    trapWarning: {
      vi: 'Nếu đề có thêm số hạng $v(x)$ và cho giá trị cụ thể $f(a)=b$, cần tích phân chọn đúng hệ số tỷ lệ $k$ khớp biên độ $f(x_2)-f(x_1)$!',
      en: 'When $v(x)$ is present, calibrate the leading constant $k$ so $f(x_2)-f(x_1)$ matches the graph.',
    },
    linkedProblemId: 'hs-03-table-roots',
  },
  {
    id: 'trick-08-vdc-abs-extrema-count',
    code: '08',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số VDC 9+', en: 'Advanced Functions (9+)' },
    modeFocus: 'TABLE',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Đếm cực trị hàm trị tuyệt đối |f(x) + m| và f(|x| + m) bằng TABLE',
      en: '9+ Trick: Count Extrema of |f(x) + m| and f(|x| + m) via TABLE',
    },
    trigger: {
      vi: 'Tìm tham số $m$ nguyên để $y = |f(x) + m|$ có đúng $5$ hoặc $7$ điểm cực trị, hoặc $y = f(|x|)$ có $k$ cực trị.',
      en: 'Find integer $m$ so $|f(x)+m|$ or $f(|x|)$ has a specified number of extrema.',
    },
    magicNumbers: {
      vi: ['Số CT |f(x)+m| = a + b', 'Thử m trực tiếp trong TABLE'],
      en: ['Extrema |f(x)+m| = a + b', 'Test m directly in TABLE'],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_ABS', 'KEY_X', 'KEY_SHIFT', 'KEY_SQR', 'KEY_EXE'],
    procedure: {
      vi: 'Nhớ công thức vàng: số cực trị $|f(x)+m| = a + b$ ($a$ = số cực trị của $f(x)$, $b$ = số nghiệm bội lẻ của $f(x) = -m$). Dùng `EQN` tìm các giá trị cực trị $y_{CĐ}, y_{CT}$ của $f(x)$, rồi thử biên $m$ trực tiếp bằng `Abs(f(X)+m)` trong `TABLE`!',
      en: 'Extrema count of $|f(x)+m|$ equals $a + b$ ($a$: extrema of $f$; $b$: simple crossings of $f(x)=-m$). Read $y_{\\text{max}}, y_{\\text{min}}$ via `EQN` and verify boundary $m$ in `TABLE`.',
    },
    trapWarning: {
      vi: 'Với $y = f(|x|)$, số cực trị là $2c + 1$ với $c$ là số cực trị **dương** ($x > 0$) của $f(x)$ — không đếm cực trị có $x \\le 0$!',
      en: 'For $f(|x|)$, count is $2c+1$ where $c$ counts strictly **positive** ($x>0$) extrema of $f(x)$.',
    },
    linkedProblemId: 'hs-11-eqn-cubic-extrema',
  },
  {
    id: 'trick-09-vdc-mono-m-domain',
    code: '09',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số VDC 9+', en: 'Advanced Functions (9+)' },
    modeFocus: 'TABLE',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Tìm m để hàm số đồng biến / nghịch biến trên khoảng (a; b) bằng cô lập m',
      en: '9+ Trick: Find m for Monotonicity on (a; b) via Derivative Isolation',
    },
    trigger: {
      vi: 'Tìm $m$ nguyên để $y = f(x, m)$ đồng biến (hoặc nghịch biến) trên $(a; b)$ khi $m$ nằm bậc nhất trong $y\'$.',
      en: 'Find $m$ so $y=f(x,m)$ is increasing/decreasing on $(a;b)$ when $y\'$ is linear in $m$.',
    },
    magicNumbers: {
      vi: ['y\' ≥ 0 ⇔ m ≤ g(x)', 'TABLE trên [a; b]'],
      en: ['y\' ≥ 0 ⇔ m ≤ g(x)', 'TABLE on [a; b]'],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_FRAC', 'KEY_EXE', 'KEY_EXE'],
    procedure: {
      vi: 'Tính $y\' \\ge 0$, cô lập $m \\le g(x)$ (hoặc $m \\ge g(x)$) trên $(a; b)$. Vào `TABLE` quét $g(x)$ trên `[a; b]` với `Step = (b-a)/20`: nếu $m \\le g(x)$ lấy $m \\le \\text{MIN}$; nếu $m \\ge g(x)$ lấy $m \\ge \\text{MAX}$.',
      en: 'Isolate $m \\le g(x)$ from $y\' \\ge 0$ and scan $g(x)$ on $[a;b]$ in `TABLE` to read `MIN` (or `MAX`).',
    },
    trapWarning: {
      vi: 'Khi chia hai vế cho biểu thức chứa $x$ để cô lập $m$, nhớ kiểm tra dấu biểu thức chia trên $(a;b)$ kẻo đảo ngược chiều bất đẳng thức!',
      en: 'Check the sign of any $x$-expression you divide by on $(a;b)$ so the inequality direction stays right.',
    },
    linkedProblemId: 'hs-10-isolate-m-table',
  },
  {
    id: 'trick-10-vdc-abs-mono-m',
    code: '10',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số VDC 9+', en: 'Advanced Functions (9+)' },
    modeFocus: 'COMP',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Kiểm tra hàm trị tuyệt đối y = |f(x, m)| đồng biến trên (a; b) bằng d/dx',
      en: '9+ Trick: Verify Monotonicity of |f(x, m)| on (a; b) via d/dx Probes',
    },
    trigger: {
      vi: 'Tìm $m$ để $y = |f(x) + m|$ đồng biến trên $(1; 3)$ với 4 đáp án chứa các đoạn giá trị $m$.',
      en: 'Find $m$ so $|f(x)+m|$ is increasing on $(1;3)$ given 4 candidate parameter intervals.',
    },
    magicNumbers: {
      vi: ['d/dx tại x = 1.1, 2.0, 2.9', 'Thử m biên từ đáp án'],
      en: ['d/dx at x = 1.1, 2.0, 2.9', 'Test boundary m from options'],
    },
    keySequence: ['KEY_SHIFT', 'KEY_INT', 'KEY_ABS', 'KEY_X', 'KEY_RIGHT', 'KEY_2', 'KEY_EXE'],
    procedure: {
      vi: 'Lấy một giá trị $m$ nằm trong đáp án A nhưng không thuộc B, thế vào `d/dx(Abs(f(X)+m))` tại 3 điểm `1.1`, `2.0`, `2.9`. Nếu cả 3 đều **dương** ⇒ $m$ thỏa mãn; có 1 điểm **âm** ⇒ loại ngay đáp án chứa $m$ đó!',
      en: 'Pick a separating $m$ between options and evaluate `d/dx(Abs(f(X)+m))` at 3 interior points (`1.1`, `2.0`, `2.9`). Any negative value eliminates that option.',
    },
    trapWarning: {
      vi: 'Nhớ thử cả trường hợp $f(x)+m \\le 0$ và nghịch biến trên $(a;b)$ vì lấy trị tuyệt đối sẽ lật ngược thành đồng biến!',
      en: 'Remember that a negative decreasing $f(x)+m$ flips to an increasing $|f(x)+m|$!',
    },
    linkedProblemId: 'hs-08-antideriv-diff',
  },
  {
    id: 'trick-11-vdc-minmax-abs-param',
    code: '11',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số VDC 9+', en: 'Advanced Functions (9+)' },
    modeFocus: 'TABLE',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Tìm m để Max |f(x) + m| trên [a; b] đạt giá trị nhỏ nhất (Min-Max)',
      en: '9+ Trick: Minimize Max |f(x) + m| on [a; b] via Midrange Formula',
    },
    trigger: {
      vi: 'Tìm $m$ sao cho $\\max_{[a;b]} |f(x) + m|$ đạt GTNN (hoặc bằng hằng số $k$ cho trước).',
      en: 'Find $m$ minimizing $\\max_{[a;b]} |f(x)+m|$ or setting it equal to $k$.',
    },
    magicNumbers: {
      vi: ['M = MAX f(x), m₀ = MIN f(x)', 'Min(Max) = (M − m₀)/2', 'm* = −(M + m₀)/2'],
      en: ['M = MAX f(x), m₀ = MIN f(x)', 'Min(Max) = (M − m₀)/2', 'm* = −(M + m₀)/2'],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_EXE', 'KEY_EXE'],
    procedure: {
      vi: 'Quét `TABLE` tìm $M = \\max_{[a;b]} f(x)$ và $n = \\min_{[a;b]} f(x)$. Khi đó $\\max |f(x)+m| = \\max(|M+m|, |n+m|)$ đạt GTNN bằng $\\dfrac{M-n}{2}$ khi và chỉ khi **$m = -\\dfrac{M+n}{2}$**!',
      en: 'Find $M = \\max f$ and $n = \\min f$ in `TABLE`. The minimax occurs at $m = -(M+n)/2$ with minimum peak $(M-n)/2$.',
    },
    trapWarning: {
      vi: 'Kiểm tra kỹ xem cực trị thực của $f(x)$ có nằm giữa 2 bước `Step` của `TABLE` không — dùng `EQN` bậc 3 cho ra $M, n$ chính xác tuyệt đối.',
      en: 'Refine `M` and `n` with `EQN` if the true extremum lies between TABLE grid steps.',
    },
    linkedProblemId: 'hs-02-table-minmax',
  },
  {
    id: 'trick-12-tangent-from-point',
    code: '12',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số', en: 'Functions' },
    modeFocus: 'COMP',
    speedTag: 'clutch',
    title: {
      vi: 'Viết nhanh Tiếp tuyến tại điểm & đếm tiếp tuyến kẻ từ điểm ngoài bằng d/dx + SOLVE',
      en: 'Tangent Line & External Tangent Count via d/dx + SOLVE',
    },
    trigger: {
      vi: 'Tìm hệ số góc tiếp tuyến $k = f\'(x_0)$ hoặc đếm số tiếp tuyến kẻ từ $A(x_A; y_A)$ đến đồ thị $y=f(x)$.',
      en: 'Find tangent slope $f\'(x_0)$ or count tangents from an external point $A(x_A, y_A)$.',
    },
    magicNumbers: {
      vi: ['k = d/dx(f, x₀)', 'y₀ − k·x₀', 'TABLE phương trình tiếp điểm'],
      en: ['k = d/dx(f, x₀)', 'y₀ − k·x₀', 'TABLE tangency equation'],
    },
    keySequence: ['KEY_SHIFT', 'KEY_INT', 'KEY_X', 'KEY_RIGHT', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Tại điểm: bấm `SHIFT + ∫` tính $k = f\'(x_0)$ lưu `A`, tính tung độ góc $b = f(x_0) - A \\cdot x_0$. Từ điểm ngoài $A(x_A; y_A)$: đưa PT $f(x) - y_A = f\'(x)(x - x_A)$ vào `TABLE` đếm số nghiệm $x$ phân biệt!',
      en: 'Compute slope $k = f\'(x_0)$ via `d/dx` (`STO A`) and intercept $f(x_0)-Ax_0$. For external tangents, count distinct roots of $f(x)-y_A = f\'(x)(x-x_A)$ in `TABLE`.',
    },
    trapWarning: {
      vi: 'Với hàm phân thức $y=\\frac{ax+b}{cx+d}$, nhớ loại nghiệm trùng mẫu số $x = -d/c$.',
      en: 'Exclude any root hitting a vertical asymptote $cx+d=0$.',
    },
    linkedProblemId: 'hs-08-antideriv-diff',
  },
  {
    id: 'trick-13-biquadratic-extrema',
    code: '13',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số', en: 'Functions' },
    modeFocus: 'EQN',
    speedTag: 'fast',
    title: {
      vi: 'Giải nhanh hàm bậc 4 trùng phương y = ax⁴ + bx² + c & tam giác cực trị bằng EQN',
      en: 'Rapid Biquadratic Quartic Roots & Extrema Geometry via EQN',
    },
    trigger: {
      vi: 'Tìm số giao điểm với trục hoành hoặc diện tích/góc tam giác tạo bởi 3 điểm cực trị của $y = ax^4+bx^2+c$.',
      en: 'Find roots or the triangle formed by the 3 extrema of $y = ax^4+bx^2+c$.',
    },
    magicNumbers: {
      vi: ['MENU → 9 → 2 → 4', 'ab < 0 ⇒ 3 cực trị', 'x = ±√(-b/2a)'],
      en: ['MENU → 9 → 2 → 4', 'ab < 0 ⇒ 3 extrema', 'x = ±√(-b/2a)'],
    },
    keySequence: ['KEY_MODE', 'KEY_9', 'KEY_2', 'KEY_4', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → 9 → 2 → 4` nhập `(a, 0, b, 0, c)` đọc ngay đủ 4 nghiệm thực/phức. Để kiểm tra tam giác 3 cực trị vuông/đều: tính nhanh $A(0; c)$ và $B(\\sqrt{-b/2a}; c - b^2/4a)$ rồi dùng `VECTOR` đo góc!',
      en: 'Use degree-4 `EQN` for roots; compute extrema $A(0, c)$ and $B(\\sqrt{-b/2a}, c-b^2/4a)$ and verify angles in `VECTOR`.',
    },
    trapWarning: {
      vi: 'Khi nhập PT bậc 4 trùng phương vào `EQN`, đừng quên nhập hệ số **`0`** cho bậc $x^3$ và bậc $x$!',
      en: 'Do not skip the `0` coefficients for $x^3$ and $x$ in degree-4 `EQN`!',
    },
    linkedProblemId: 'hs-11-eqn-cubic-extrema',
  },
  {
    id: 'trick-14-graph-id-3probes',
    code: '14',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số', en: 'Functions' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Nhận diện công thức đồ thị trong 8 giây bằng 3 điểm test (0, 1, 100)',
      en: '8-Second Graph Formula Identification via 3 Probe Points (0, 1, 100)',
    },
    trigger: {
      vi: 'Đề cho hình vẽ đồ thị $y = f(x)$ đi qua các điểm lưới và hỏi đó là đồ thị của hàm số nào trong 4 đáp án.',
      en: 'Match a plotted graph passing through grid points to 1 of 4 equations.',
    },
    magicNumbers: {
      vi: ['CALC X = 0 (giao Oy)', 'CALC X = 1', 'CALC X = 100 (dấu nhánh phải)'],
      en: ['CALC X = 0 (y-intercept)', 'CALC X = 1', 'CALC X = 100 (right-tail sign)'],
    },
    keySequence: ['KEY_CALC', 'KEY_0', 'KEY_EXE', 'KEY_CALC', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Đọc 2 điểm rõ nét trên hình (như $(0; y_0)$ và $(1; y_1)$) cộng chiều nhánh phải ($x \\to +\\infty$). `CALC` nhanh tại `0`, `1`, `100` để chốt ngay đáp án khớp 100% không cần phân tích dấu $a, b, c, d$.',
      en: 'Read two grid points plus right-tail sign, then `CALC` at `0`, `1`, and `100` to identify the exact formula.',
    },
    trapWarning: {
      vi: 'Với đồ thị hàm phân thức, nhớ kiểm tra điểm làm mẫu bằng $0$ khớp đúng đường nét đứt tiệm cận đứng trên hình.',
      en: 'For rational graphs, ensure the vertical asymptote matches the dashed line.',
    },
    linkedProblemId: 'hs-09-asymptote-1000',
  },
  {
    id: 'trick-15-vdc-inflection-d2',
    code: '15',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số VDC 9+', en: 'Advanced Functions (9+)' },
    modeFocus: 'COMP',
    speedTag: 'vdc',
    title: {
      vi: 'Tính xấp xỉ Đạo hàm cấp 2 f\'\'(x₀) tìm điểm uốn & kiểm tra cực đại/cực tiểu',
      en: 'Approximate Second Derivative f\'\'(x₀) for Inflection & Concavity Tests',
    },
    trigger: {
      vi: 'Cần xác định nhanh $f\'\'(x_0) < 0$ (cực đại) hay $> 0$ (cực tiểu) hoặc kiểm tra điểm uốn cho hàm phức tạp.',
      en: 'Test concavity ($f\'\'(x_0) \\lessgtr 0$) or inflection points for complex functions.',
    },
    magicNumbers: {
      vi: ['h = 0.001', '(f(x+h) − 2f(x) + f(x−h)) / h²'],
      en: ['h = 0.001', '(f(x+h) − 2f(x) + f(x−h)) / h²'],
    },
    keySequence: ['KEY_FRAC', 'KEY_CALC', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Dùng công thức sai phân trung tâm cấp 2: $f\'\'(x_0) \\approx \\dfrac{f(x_0+0.001) - 2f(x_0) + f(x_0-0.001)}{0.001^2}$. Nếu kết quả âm là điểm cực đại/lõm; dương là cực tiểu/lồi; $\\approx 0$ là điểm uốn!',
      en: 'Compute $\\frac{f(x_0+10^{-3}) - 2f(x_0) + f(x_0-10^{-3})}{10^{-6}}$ to get $f\'\'(x_0)$ cleanly.',
    },
    trapWarning: {
      vi: 'Chọn $h = 10^{-3}$ (không chọn $10^{-6}$ vì $h^2 = 10^{-12}$ sẽ gây mất chữ số có nghĩa!).',
      en: 'Use $h = 10^{-3}$ (smaller $h$ causes catastrophic floating-point cancellation in $h^2$).',
    },
    linkedProblemId: 'hs-01-calc-log',
  },
  {
    id: 'trick-16-vdc-2var-minmax-sub',
    code: '16',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số VDC 9+', en: 'Advanced Functions (9+)' },
    modeFocus: 'TABLE',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Cực trị biểu thức 2 biến P(x, y) có ràng buộc g(x, y) = 0 bằng rút thế TABLE',
      en: '9+ Trick: Optimize 2-Variable P(x, y) Subject to g(x, y) = 0 via TABLE',
    },
    trigger: {
      vi: 'Cho ràng buộc $x^2 + y^2 = 4$ hoặc $x + 2y = 5$, tìm Min–Max của $P(x, y)$.',
      en: 'Optimize $P(x, y)$ subject to a circle/line constraint $g(x, y) = 0$.',
    },
    magicNumbers: {
      vi: ['x = R·cos(θ), y = R·sin(θ)', 'TABLE θ ∈ [0; 360] (DEG)'],
      en: ['x = R·cos(θ), y = R·sin(θ)', 'TABLE θ ∈ [0; 360] (DEG)'],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_COS', 'KEY_X', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Nếu ràng buộc là đường thẳng: rút $y$ theo $x$ rồi quét `TABLE`. Nếu ràng buộc là đường tròn $(x-a)^2+(y-b)^2=R^2$: lượng giác hóa $x = a + R\\cos X, y = b + R\\sin X$ (chế độ `DEG`) rồi quét `TABLE` từ `0` đến `360`, `Step = 15`!',
      en: 'Substitute $y(x)$ for lines, or set $x=a+R\\cos X, y=b+R\\sin X$ (`DEG`) for circles and scan `TABLE` over `[0; 360]`.',
    },
    trapWarning: {
      vi: 'Sau khi thấy đỉnh gần góc $\\theta_0$, quét tinh lại lần 2 trên `[θ₀ − 15; θ₀ + 15]` với `Step = 1` để đọc chính xác 4 chữ số!',
      en: 'Do a fine second scan around $\\theta_0 \\pm 15^\\circ$ with `Step = 1` for high accuracy.',
    },
    linkedProblemId: 'hs-02-table-minmax',
  },
  {
    id: 'trick-17-vdc-rational-quad-lin',
    code: '17',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số VDC 9+', en: 'Advanced Functions (9+)' },
    modeFocus: 'COMP',
    speedTag: 'vdc',
    title: {
      vi: 'Tìm nhanh Tiệm cận xiên y = ax + b của hàm bậc 2 / bậc 1 (CT 2018) bằng CALC 10⁶',
      en: 'Find Oblique Asymptote y = ax + b (New 2018 Curriculum) via CALC 10⁶',
    },
    trigger: {
      vi: 'Chương trình Toán 12 mới (CT 2018): tìm đường tiệm cận xiên $y = ax + b$ của $y = \\dfrac{px^2+qx+r}{cx+d}$.',
      en: 'Find slant asymptote $y = ax + b$ of rational functions in the 2018 curriculum.',
    },
    magicNumbers: {
      vi: ['a = f(10⁶) / 10⁶', 'b = f(10⁶) − a·10⁶'],
      en: ['a = f(10⁶) / 10⁶', 'b = f(10⁶) − a·10⁶'],
    },
    keySequence: ['KEY_FRAC', 'KEY_CALC', 'KEY_1', 'KEY_EXP', 'KEY_6', 'KEY_EXE'],
    procedure: {
      vi: 'Bấm `CALC` tính $a = \\lim \\frac{f(x)}{x}$ tại `X = 10^6` (lưu vào `A`). Sau đó nhập $f(X) - A \\cdot X$, `CALC` tại `X = 10^6` ra ngay hệ số $b$ của tiệm cận xiên $y = ax + b$!',
      en: 'Compute $a = f(10^6)/10^6$ (`STO A`), then evaluate $f(10^6) - A\\cdot 10^6$ to get $b$ immediately.',
    },
    trapWarning: {
      vi: 'Nếu hàm chứa căn $\\sqrt{px^2+qx+r}$, nhớ thử cả `X = -10^6` vì có thể có 2 tiệm cận xiên khác nhau ở hai đầu vô cực!',
      en: 'Probe `-10^6` as well when square roots are involved, since left and right slant asymptotes can differ.',
    },
    linkedProblemId: 'hs-09-asymptote-1000',
  },
  {
    id: 'trick-18-vdc-extrema-line-cubic',
    code: '18',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số VDC 9+', en: 'Advanced Functions (9+)' },
    modeFocus: 'EQN',
    speedTag: 'vdc',
    title: {
      vi: 'Viết nhanh đường thẳng đi qua 2 điểm cực trị hàm bậc 3 bằng EQN + Hệ 2 ẩn',
      en: 'Line Through Cubic Local Max & Min via EQN + 2-Unknown System',
    },
    trigger: {
      vi: 'Viết phương trình đường thẳng đi qua hai điểm cực đại, cực tiểu của $y = ax^3+bx^2+cx+d$ mà không cần chia đa thức $y$ cho $y\'$.',
      en: 'Find the line joining the two extrema of a cubic without polynomial long division.',
    },
    magicNumbers: {
      vi: ['EQN bậc 3 → (x₁,y₁), (x₂,y₂)', 'EQN hệ 2 ẩn → k, b'],
      en: ['EQN cubic → (x₁,y₁), (x₂,y₂)', 'EQN 2-var system → k, b'],
    },
    keySequence: ['KEY_MODE', 'KEY_9', 'KEY_2', 'KEY_3', 'KEY_EXE'],
    procedure: {
      vi: 'Bước 1: vào `MENU → 9 → 2 → 3` đọc 2 điểm cực trị $(x_1; y_1)$ và $(x_2; y_2)$. Bước 2: vào `MENU → 9 → 1 → 2` (Hệ 2 ẩn) nhập `x₁·k + 1·b = y₁` và `x₂·k + 1·b = y₂` ra ngay đường thẳng $y = kx + b$!',
      en: 'Read $(x_1, y_1)$ and $(x_2, y_2)$ from cubic `EQN`, then solve the 2×2 system $x_i k + b = y_i$ in `EQN` for $y = kx + b$.',
    },
    trapWarning: {
      vi: 'Nếu tọa độ cực trị là số vô tỉ chứa căn, hãy dùng công thức hệ số góc $k = \\frac{y_2 - y_1}{x_2 - x_1}$ với kết quả lưu biến `A, B`.',
      en: 'For irrational extrema, store full-precision coordinates in memory before computing slope.',
    },
    linkedProblemId: 'hs-11-eqn-cubic-extrema',
  },
  {
    id: 'trick-19-vdc-asymptote-param-m',
    code: '19',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số VDC 9+', en: 'Advanced Functions (9+)' },
    modeFocus: 'COMP',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Tìm m để hàm phân thức có đúng k đường tiệm cận bằng thử điểm m từ đáp án',
      en: '9+ Trick: Find m for Exact Asymptote Count by Probing Candidate Values',
    },
    trigger: {
      vi: 'Tìm $m$ để $y = \\dfrac{x - 1}{x^2 - 2mx + m + 2}$ có đúng 2 (hoặc 3) đường tiệm cận.',
      en: 'Find $m$ so a parameterized rational function has exactly 2 or 3 asymptotes.',
    },
    magicNumbers: {
      vi: ['Thay m biên', 'Giải mẫu = 0 (EQN)', 'Kiểm tra rút gọn tử'],
      en: ['Sub boundary m', 'Solve denom = 0 (EQN)', 'Check numerator cancellation'],
    },
    keySequence: ['KEY_MODE', 'KEY_9', 'KEY_2', 'KEY_2', 'KEY_EXE'],
    procedure: {
      vi: 'Thế giá trị $m$ nằm trong đáp án này nhưng không thuộc đáp án kia vào mẫu số, bấm `EQN` tìm nghiệm mẫu $x_1, x_2$, rồi `CALC` hàm ban đầu tại $x_i + 10^{-5}$: nếu mẫu triệt tiêu với tử (ra số hữu hạn) thì không phải TCĐ!',
      en: 'Plug a separating $m$ into the denominator, solve roots in `EQN`, and `CALC` at $x_i + 10^{-5}$ to verify whether a factor cancels with the numerator.',
    },
    trapWarning: {
      vi: 'Luôn kiểm tra điểm đặc biệt làm tử bằng $0$ (ví dụ $x = 1$ ở trên) — đó chính là bẫy triệt tiêu TCĐ kinh điển!',
      en: 'Always test the numerator root ($x=1$) — removable discontinuities are the classic exam trap.',
    },
    linkedProblemId: 'hs-09-asymptote-1000',
  },
  {
    id: 'trick-20-vdc-composite-maxmin',
    code: '20',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số VDC 9+', en: 'Advanced Functions (9+)' },
    modeFocus: 'TABLE',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Quét 2 tầng TABLE tìm Max–Min hàm hợp f(u(x)) trên đoạn [a; b]',
      en: '9+ Trick: Two-Stage TABLE Scan for Composite Max–Min f(u(x)) on [a; b]',
    },
    trigger: {
      vi: 'Tìm GTLN/GTNN của $y = f(\\sin x + \\cos x)$ hoặc $y = f(x^2 - 2x)$ trên đoạn $[a; b]$.',
      en: 'Find global extrema of $f(u(x))$ on $[a; b]$ using nested domain mapping.',
    },
    magicNumbers: {
      vi: ['Tầng 1: quét u(x) → [u_min; u_max]', 'Tầng 2: quét f(t) trên [u_min; u_max]'],
      en: ['Stage 1: scan u(x) → [u_min; u_max]', 'Stage 2: scan f(t) on [u_min; u_max]'],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_SIN', 'KEY_X', 'KEY_RPAREN', 'KEY_ADD', 'KEY_COS', 'KEY_X', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Tầng 1: quét `TABLE` cho hàm trong $u(x)$ trên $[a;b]$ để chốt miền giá trị $[u_{\\min}; u_{\\max}]$. Tầng 2: quét `TABLE` cho hàm ngoài $f(t)$ trên đúng đoạn $[u_{\\min}; u_{\\max}]$ vừa tìm ra!',
      en: 'Stage 1: scan inner $u(x)$ on $[a;b]$ in `TABLE` to find $[u_{\\min}, u_{\\max}]$. Stage 2: scan outer $f(t)$ on $[u_{\\min}, u_{\\max}]$.',
    },
    trapWarning: {
      vi: 'Nếu hàm trong chứa $\\sin x, \\cos x$ và đoạn $[0; \\pi]$, nhớ bật chế độ **`RAD`** trước khi quét `TABLE`!',
      en: 'Ensure **`RAD`** mode is active when scanning trig domains like $[0; \\pi]$.',
    },
    linkedProblemId: 'hs-02-table-minmax',
  },
];
